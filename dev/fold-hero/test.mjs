// Harness for the folding hero. Run from the repo root: node dev/fold-hero/test.mjs
// Drives headless Chromium (Playwright, dev-only) against demo.html, which
// loads the site's own assets/js/fold-hero.js. Every check prints a measured number. Exit 0 only if all pass.
//
// Thresholds are fixed here on purpose. Do not loosen them to get a pass.
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEMO = pathToFileURL(path.join(HERE, 'demo.html')).href;
const SCRIPT = path.join(HERE, '..', '..', 'assets', 'js', 'fold-hero.js');

const V_THRESH = 3;        // px/s. "At rest" means max bead speed below this.
const SETTLE_MS = 5000;    // check 3
const RECOVER_MS = 3000;   // check 4
const FRAME_MS = 16;       // check 5
const BAIL_MS = 2000;      // check 8
const MAX_BYTES = 15360;   // check 9
const DESKTOP = { width: 1280, height: 720 };

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch (e) {
  console.error('HARNESS CANNOT RUN: playwright not found (' + e.message + ')');
  process.exit(2);
}

// Runs in the page before any page script. Counts animation frames and draws
// from outside the hero script, and samples its state after every frame.
function instrument() {
  const m = (window.__m = { raf: 0, work: [], stamps: [], draws: 0, frames: [], first: 0, last: 0 });
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) =>
    raf((t) => {
      const a = performance.now();
      cb(t);
      const b = performance.now();
      m.raf++;
      m.work.push(b - a);
      m.stamps.push(t);
      if (!m.first) m.first = a;
      m.last = b;
      sample(b);
    });
  const clear = CanvasRenderingContext2D.prototype.clearRect;
  CanvasRenderingContext2D.prototype.clearRect = function () {
    m.draws++;
    return clear.apply(this, arguments);
  };
  // Proper intersection of segments (a,b) and (c,d).
  function cross(ax, ay, bx, by, cx, cy, dx, dy) {
    const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    const d1 = o(cx, cy, dx, dy, ax, ay), d2 = o(cx, cy, dx, dy, bx, by);
    const d3 = o(ax, ay, bx, by, cx, cy), d4 = o(ax, ay, bx, by, dx, dy);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  function sample(t) {
    const el = document.getElementById('fold-hero');
    const S = el && el._fold;
    if (!S) return;
    // Count crossings between non-adjacent segments, on the points as drawn.
    let hits = 0;
    const X = S.X, Y = S.Y, n = S.n;
    for (let i = 0; i < n - 1; i++)
      for (let j = i + 2; j < n - 1; j++)
        if (cross(X[i], Y[i], X[i + 1], Y[i + 1], X[j], Y[j], X[j + 1], Y[j + 1])) hits++;
    // S.v is max bead displacement per physics step, in bond lengths.
    m.frames.push({ t, v: S.v * S.s * S.hz, hits, zz: S.zz });
  }
}

const results = [];
function report(n, name, pass, detail) {
  results.push(pass);
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${n}. ${name}: ${detail}`);
}
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[s.length >> 1] : NaN;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = (page, f) => page.evaluate(f);
const inkPixels = (page) =>
  page.evaluate(() => {
    const c = document.getElementById('fold-hero');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let k = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i]) k++;
    return k;
  });

const browser = await chromium.launch();
async function open(opts = {}, throttle = 0) {
  const ctx = await browser.newContext({ viewport: DESKTOP, ...opts });
  await ctx.addInitScript(instrument);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  page error: ' + e.message));
  if (throttle) {
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
  }
  await page.goto(DEMO);
  return { ctx, page };
}

async function check(n, name, fn) {
  try {
    await fn();
  } catch (e) {
    report(n, name, false, 'threw: ' + e.message);
  }
}

// --- 9. Size (cheap, so first) ---------------------------------------------
await check(9, 'Size', async () => {
  // The demo loads the site's own script, so there is one copy to measure.
  const js = readFileSync(SCRIPT, 'utf8');
  const linked = readFileSync(path.join(HERE, 'demo.html'), 'utf8').includes('src="../../assets/js/fold-hero.js"');
  const bytes = Buffer.byteLength(js);
  report(9, 'Size', bytes < MAX_BYTES && linked,
    `${bytes} bytes of JS (limit ${MAX_BYTES}); demo loads assets/js/fold-hero.js: ${linked}`);
});

// --- 1. Deterministic fold --------------------------------------------------
await check(1, 'Deterministic fold', async () => {
  const hashes = [];
  for (let k = 0; k < 10; k++) {
    const { ctx, page } = await open();
    await page.waitForFunction(() => document.getElementById('fold-hero')._fold.zz, null, { timeout: 20000 });
    const pos = await state(page, () => {
      const S = document.getElementById('fold-hero')._fold;
      return Array.from(new Uint8Array(new Float64Array([...S.x, ...S.y]).buffer));
    });
    hashes.push(createHash('sha256').update(Buffer.from(pos)).digest('hex').slice(0, 16));
    await ctx.close();
  }
  const uniq = new Set(hashes).size;
  report(1, 'Deterministic fold', uniq === 1, `${uniq} distinct hash(es) over 10 cold loads (${hashes[0]})`);
});

// --- 2, 3, 4. Collapse, settle, recover ------------------------------------
const lastAbove = (frames, from, to) => {
  let t = -1;
  for (const f of frames) if (f.t >= from && f.t <= to && f.v >= V_THRESH) t = f.t;
  return t;
};
async function collapse(label, opts) {
  const { ctx, page } = await open(opts);
  await sleep(9000);
  const frames = await state(page, () => window.__m.frames);
  const end = frames[frames.length - 1].t;
  const hits = frames.reduce((a, f) => a + f.hits, 0);
  const la = lastAbove(frames, 0, end);
  const tail = Math.max(...frames.filter((f) => f.t > SETTLE_MS).map((f) => f.v));
  const peak = Math.max(...frames.map((f) => f.v));
  return { ctx, page, frames: frames.length, hits, settle: la, tail, peak, end, label };
}
let desk;
await check(3, 'Settles', async () => {
  desk = await collapse('desktop 1280x720', {});
  const phone = await collapse('phone 390x700', { viewport: { width: 390, height: 700 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  await phone.ctx.close();
  for (const r of [desk, phone]) {
    report(2, `No self-intersection, collapse (${r.label})`, r.hits === 0 && r.frames > 100,
      `${r.hits} crossings over ${r.frames} frames`);
    report(3, `Settles (${r.label})`, r.settle < SETTLE_MS && r.peak >= V_THRESH,
      `last above ${V_THRESH}px/s at ${(r.settle / 1000).toFixed(2)}s (limit ${SETTLE_MS / 1000}s); peak ${r.peak.toFixed(0)}px/s; max after 5s ${r.tail.toFixed(2)}px/s, watched to ${(r.end / 1000).toFixed(1)}s`);
  }
});
await check(4, 'Recovers', async () => {
  const { page } = desk;
  const box = await page.locator('#fold-hero').boundingBox();
  const f0 = await state(page, () => window.__m.frames.length);
  // Aim at the middle of the fold as drawn, wherever the page has put it.
  const mid = await state(page, () => {
    const S = document.getElementById('fold-hero')._fold, avg = (a) => a.reduce((p, q) => p + q, 0) / a.length;
    return [avg(S.X), avg(S.Y)];
  });
  const cx = box.x + mid[0], cy = box.y + mid[1];
  await page.mouse.move(cx - 260, cy - 20);
  await page.mouse.move(cx + 260, cy + 20, { steps: 40 }); // ends well clear of the fold
  const tEnd = await state(page, () => performance.now());
  await sleep(5500);
  const frames = (await state(page, () => window.__m.frames)).slice(f0);
  const hits = frames.reduce((a, f) => a + f.hits, 0);
  const peak = Math.max(...frames.map((f) => f.v));
  const la = lastAbove(frames, tEnd, Infinity);
  const took = la < 0 ? 0 : la - tEnd;
  report(2, 'No self-intersection, pointer sweep', hits === 0, `${hits} crossings over ${frames.length} frames`);
  report(4, 'Recovers', peak >= V_THRESH && took < RECOVER_MS,
    `sweep kicked it to ${peak.toFixed(0)}px/s; back under ${V_THRESH}px/s ${(took / 1000).toFixed(2)}s after sweep end (limit ${RECOVER_MS / 1000}s), watched 5.5s`);
  await desk.ctx.close();
});

// --- 10. Scroll jiggle (added with the scroll feature) -----------------------
// Scrolling must wake the fold, bend it without crossings, let it settle within
// the same limit as a pointer sweep, and leave it roughly where it was.
for (const [label, opts] of [['desktop 1280x720', {}], ['phone 390x700', { viewport: { width: 390, height: 700 }, isMobile: true, hasTouch: true }]]) {
  await check(10, `Scroll jiggle (${label})`, async () => {
    const { ctx, page } = await open(opts);
    await page.waitForFunction(() => document.getElementById('fold-hero')._fold.zz, null, { timeout: 20000 });
    const mid = () => state(page, () => {
      const S = document.getElementById('fold-hero')._fold, avg = (a) => a.reduce((p, q) => p + q, 0) / a.length;
      return [avg(S.X), avg(S.Y), S.s];
    });
    const m0 = await mid();
    const f0 = await state(page, () => window.__m.frames.length);
    // A brisk scroll down and back up, staying within the hero.
    for (const dy of [40, 40, 40, 40, -40, -40, -40, -40]) { await state(page, `scrollBy(0, ${dy})`); await sleep(30); }
    const tEnd = await state(page, () => performance.now());
    await sleep(5000);
    const frames = (await state(page, () => window.__m.frames)).slice(f0);
    const m1 = await mid();
    const hits = frames.reduce((a, f) => a + f.hits, 0);
    const peak = Math.max(0, ...frames.map((f) => f.v));
    const la = lastAbove(frames, tEnd, Infinity);
    const took = la < 0 ? 0 : la - tEnd;
    const drift = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) / m0[2]; // in bond lengths
    report(10, `Scroll jiggle (${label})`, peak >= V_THRESH && hits === 0 && took < RECOVER_MS && drift < 2,
      `scroll kicked it to ${peak.toFixed(0)}px/s; ${hits} crossings over ${frames.length} frames; back under ${V_THRESH}px/s ${(took / 1000).toFixed(2)}s after scrolling stopped (limit ${RECOVER_MS / 1000}s); centre drifted ${drift.toFixed(2)} bond lengths (limit 2)`);
    await ctx.close();
  });
}

// --- 5. Frame budget --------------------------------------------------------
await check(5, 'Frame budget', async () => {
  const { ctx, page } = await open({}, 4);
  await sleep(6000);
  const m = await state(page, () => ({ work: window.__m.work, stamps: window.__m.stamps, still: document.getElementById('fold-hero')._fold.still }));
  const gaps = m.stamps.slice(1).map((t, i) => t - m.stamps[i]);
  const med = median(m.work);
  report(5, 'Frame budget', med < FRAME_MS && m.work.length > 200 && !m.still,
    `median frame work ${med.toFixed(2)}ms at 4x CPU throttle (limit ${FRAME_MS}ms), worst ${Math.max(...m.work).toFixed(2)}ms, ${m.work.length} frames in 6s; median rAF interval ${median(gaps).toFixed(2)}ms; bailed out: ${m.still}`);
  await ctx.close();
});

// --- 6. Idles ---------------------------------------------------------------
await check(6, 'Idles', async () => {
  const { ctx, page } = await open();
  const count = () => state(page, () => window.__m.raf);
  const during = async (ms) => {
    const a = await count();
    await sleep(ms);
    return (await count()) - a;
  };
  await sleep(1000);
  const live = await during(500);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(500);
  const off = await during(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(500);
  const back = await during(500);
  // Synthetic: a truly hidden tab gets no frames from the browser anyway, so
  // this fakes the hidden state on a visible page to test the script itself.
  const setHidden = (h) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, h);
  await setHidden(true);
  await sleep(300);
  const hid = await during(1500);
  await setHidden(false);
  await sleep(300);
  const shown = await during(500);
  report(6, 'Idles', off === 0 && hid === 0 && live > 0 && back > 0 && shown > 0,
    `${off} frames in 1.5s off-screen, ${hid} frames in 1.5s hidden (synthetic visibilitychange); for contrast ${live}/${back}/${shown} frames per 0.5s before/after scroll back/after unhide`);
  await ctx.close();
});

// --- 7. Reduced motion ------------------------------------------------------
await check(7, 'Reduced motion', async () => {
  const { ctx, page } = await open({ reducedMotion: 'reduce' });
  await sleep(2000);
  const m = await state(page, () => ({ raf: window.__m.raf, draws: window.__m.draws }));
  const ink = await inkPixels(page);
  report(7, 'Reduced motion', m.raf === 0 && m.draws === 1 && ink > 0,
    `${m.raf} animation frames, ${m.draws} draw(s), ${ink} inked pixels`);
  await ctx.close();
});

// --- 8. Bail-out ------------------------------------------------------------
await check(8, 'Bail-out fires', async () => {
  let line = 'no throttle rate up to 128x made the loop miss budget', pass = false;
  for (const rate of [8, 16, 32, 64, 128]) {
    const { ctx, page } = await open({}, rate);
    await sleep(5000);
    const a = await state(page, () => ({ ...window.__m, frames: 0, work: 0, still: document.getElementById('fold-hero')._fold.still }));
    await sleep(2000);
    const b = await state(page, () => ({ raf: window.__m.raf, draws: window.__m.draws }));
    const ink = await inkPixels(page);
    await ctx.close();
    const gaps = a.stamps.slice(1).map((t, i) => t - a.stamps[i]);
    const med = median(gaps);
    if (!(med > 16.7 * 1.2) && !a.still) continue; // not hard enough, go harder
    const ran = a.last - a.first;
    pass = med > 16.7 * 1.2 && ran < BAIL_MS && b.raf === a.raf && b.draws === a.draws && ink > 0 && a.still;
    line = `at ${rate}x throttle median rAF interval ${med.toFixed(1)}ms; loop ran ${(ran / 1000).toFixed(2)}s from first to last frame (limit ${BAIL_MS / 1000}s), ${a.raf} frames; ${b.raf - a.raf} frames and ${b.draws - a.draws} draws in the next 2s; ${ink} inked pixels remain`;
    break;
  }
  report(8, 'Bail-out fires', pass, line);
});

await browser.close();
const failed = results.filter((p) => !p).length;
console.log(`\n${results.length - failed}/${results.length} assertions passed`);
process.exit(failed ? 1 : 0);
