/* Folding hero.
 *
 * WHAT IT IS: a toy bead chain in 2D. Position Verlet with a fixed timestep.
 * Bonds and a hard-core minimum distance between non-adjacent beads are
 * position-based constraints, relaxed a few times per step. A weak spring
 * between beads i-1 and i+1 resists sharp bends. A cooling schedule
 * fades all forces out a few seconds after the last disturbance, which stops
 * slow creep. Beads of type A in the fixed
 * sequence SEQ attract each other, which drives the collapse. Once nothing
 * moves, the physics sleeps, and a slow, tiny affine wobble at draw time keeps
 * the settled shape from freezing dead. The pointer pushes beads away,
 * and scrolling gives the chain a small bending kick ("jiggle").
 *
 * WHAT IT IS NOT: a simulation of a protein, or of anything real. No units, no
 * temperature, no solvent, no energy function worth the name. A and B are just
 * labels. It is tuned to look plausible, not to be correct.
 *
 * WHERE IT GOES: needs <canvas id="fold-hero" aria-hidden="true"></canvas>
 * inside the hero element, and this file loaded after it. On the site that is
 * index.html #hero, with the styles in style.css under "Hero". The hero needs
 * position: relative and its own reserved height. The canvas needs
 *   position:absolute; inset:0; width:100%; height:100%; pointer-events:none
 * and the hero's text needs position: relative so it sits on top.
 * Demo, dev panel and acceptance harness live in dev/fold-hero/.
 *
 * CSS CUSTOM PROPERTIES (read off the canvas, so set them there or above it):
 *   --hero-ink     chain colour. Fallback: the canvas's computed `color`.
 *   --hero-accent  the one highlighted stretch. Fallback: same as ink.
 *   --hero-x, --hero-y  centre of the fold as a 0..1 fraction of the canvas.
 *                  Fallback: 0.5 each.
 * Use opaque colours. To fade the piece, pick a fainter colour or put CSS
 * opacity on the canvas. Translucent strokes show the joins.
 *
 * SAFE TO CHANGE: everything in P below, and SEQ (any string of A and B, it
 * repeats if short). Changing either gives a different fold. Re-run
 * dev/fold-hero/test.mjs afterwards. Leave HZ, the iteration count and the sleep rule alone unless
 * you know why you are touching them.
 */
(function () {
  var c = document.getElementById('fold-hero'), g = c && c.getContext && c.getContext('2d');
  if (!g) return;

  var P = {
    att: 5e-4,    // A-A attraction strength. Higher = faster, tighter collapse.
    range: 10,    // attraction length scale, in bond lengths.
    bend: 0.03,   // bending stiffness. Higher = straighter runs, wider turns.
    core: 1,      // hard-core distance between non-adjacent beads, in bond lengths. Keep >= 0.9.
    damp: 0.93,   // fraction of velocity kept per step. Lower = more treacle.
    cool: 2.5,    // seconds of free motion from a cold start before the forces fade out.
    push: 0.03,   // pointer push strength.
    reach: 7,     // pointer radius, in bond lengths.
    size: 0.6,    // rough diameter of the settled fold, as a fraction of the shorter edge.
    width: 0.3,   // ribbon width, in bond lengths.
    breathe: 1,   // idle wobble amount. 0 = dead still.
    jiggle: 0.02  // how hard scrolling shakes the fold. 0 = off.
  };
  var SEQ = 'AABAABBAAABABBAABAAABBABAABBAAABAABABBAAABBAABAAABABBAABAABBAAAB';
  var HZ = 120, STEP = 1000 / HZ, CAP = 0.12;

  var S = c._fold = { P: P, hz: HZ, v: 0, zz: false, still: false, n: 0, s: 1 };
  var n = 0, x, y, ox, oy, fx, fy, X, Y, A, nb, JX, JY, jig = 0, s = 1, w = 0, h = 0, cx, cy, ink, accent;
  var heat = 0, mx = 0, my = 0, calm = 0, age = 0, clock = 0, acc = 0, last = 0, raf = 0, tick = 0;
  var seen = !window.IntersectionObserver, T = [], sum = 0;

  // Starting shape: a meander whose heading swings by +-a radians.
  function coil(a) {
    var i, t, u = 0, v = 0, lo = 0, hi = 0, q = 15.7 / n;
    for (i = 0; i < n; i++) {
      x[i] = u; y[i] = v;
      if (u < lo) lo = u;
      if (u > hi) hi = u;
      t = a * Math.sin(q * i + 0.6) + 0.3 * Math.sin(q * i * 1.7 + 2);
      u += Math.cos(t); v += Math.sin(t);
    }
    return hi - lo;
  }

  function init() {
    var i, k, a, lo = 0.2, hi = 1.75, u = 0, v = 0, tall = h > w;
    var span = 1.4 * (tall ? Math.min(cy, h - cy) : Math.min(cx, w - cx)) / s;
    x = S.x = new Float64Array(n); y = S.y = new Float64Array(n);
    ox = new Float64Array(n); oy = new Float64Array(n);
    fx = new Float64Array(n); fy = new Float64Array(n);
    X = S.X = new Float64Array(n); Y = S.Y = new Float64Array(n);
    nb = new Uint16Array(n * 40);
    // Scroll-kick pattern: varies along the chain and averages to zero, so a
    // scroll bends the fold instead of shoving it off-centre.
    JX = new Float64Array(n); JY = new Float64Array(n);
    for (u = v = i = 0; i < n; i++) { u += JX[i] = 0.5 * Math.cos(i * 0.29 + 1); v += JY[i] = Math.sin(i * 0.45); }
    for (i = 0; i < n; i++) { JX[i] -= u / n; JY[i] -= v / n; }
    u = v = 0;
    for (A = [], i = 0; i < n; i++) if (SEQ.charAt(i % SEQ.length) === 'A') A.push(i);
    // Pick the swing so the coil spans most of the long edge.
    for (k = 0; k < 20; k++) { a = (lo + hi) / 2; if (coil(a) > span) lo = a; else hi = a; }
    for (i = 0; i < n; i++) { u += x[i] / n; v += y[i] / n; }
    for (i = 0; i < n; i++) {
      a = x[i] - u; k = y[i] - v;
      ox[i] = x[i] = tall ? k : a; oy[i] = y[i] = tall ? a : k;
    }
    S.n = n; S.zz = false; S.v = 0; calm = heat = age = jig = 0;
  }

  function step() {
    var i, j, a, b, k, m, dx, dy, d, f, u = 0, v = 0, na = A.length, core = P.core, r2;
    for (i = 0; i < n; i++) { u += x[i]; v += y[i]; }
    u *= -2e-4 / n; v *= -2e-4 / n; // weak pull of the centroid back to centre
    for (i = 0; i < n; i++) { fx[i] = u + jig * JX[i]; fy[i] = v + jig * JY[i]; }
    jig *= 0.8; // a scroll kick lasts a few steps
    // A-A attraction
    for (a = 0; a < na; a++) for (i = A[a], b = a + 1; b < na; b++) {
      j = A[b]; dx = x[j] - x[i]; dy = y[j] - y[i];
      d = Math.sqrt(dx * dx + dy * dy) + 1e-9;
      f = P.att / (1 + d / P.range) / d;
      fx[i] += dx * f; fy[i] += dy * f; fx[j] -= dx * f; fy[j] -= dy * f;
    }
    // bending: push i-1 and i+1 towards two bond lengths apart
    for (i = 2; i < n; i++) {
      j = i - 2; dx = x[i] - x[j]; dy = y[i] - y[j];
      d = Math.sqrt(dx * dx + dy * dy) + 1e-9;
      f = P.bend * (2 - d) / d;
      fx[i] += dx * f; fy[i] += dy * f; fx[j] -= dx * f; fy[j] -= dy * f;
    }
    // pointer: push away, fading smoothly to nothing at the edge of its reach
    if (heat > 0.01) {
      r2 = P.reach * P.reach;
      for (i = 0; i < n; i++) {
        dx = x[i] - mx; dy = y[i] - my; d = dx * dx + dy * dy;
        if (d < r2) {
          d = Math.sqrt(d) + 1e-9; f = 1 - d / P.reach; f = P.push * heat * f * f / d;
          fx[i] += dx * f; fy[i] += dy * f;
        }
      }
      heat *= 0.96;
    }
    // Cooling: P.cool seconds after the last disturbance, every force fades to
    // nothing over 1.5s. All forces scale together, so the balance holds and
    // slow creep just stops instead of dragging on. The pointer warms it up again.
    f = Math.min(1, Math.max(0, (++age - P.cool * HZ) / 180)); f = (1 - f) * (1 - f);
    // Verlet, with a speed cap so nothing can tunnel
    for (i = 0; i < n; i++) {
      u = (x[i] - ox[i]) * P.damp + fx[i] * f; v = (y[i] - oy[i]) * P.damp + fy[i] * f;
      d = u * u + v * v;
      if (d > CAP * CAP) { d = CAP / Math.sqrt(d); u *= d; v *= d; }
      ox[i] = x[i]; oy[i] = y[i]; x[i] += u; y[i] += v;
    }
    // candidate hard-core pairs for this step
    r2 = (core + 0.5) * (core + 0.5); m = 0;
    for (i = 0; i < n; i++) for (j = i + 2; j < n; j++) {
      dx = x[j] - x[i]; dy = y[j] - y[i];
      if (dx * dx + dy * dy < r2 && m < nb.length) { nb[m++] = i; nb[m++] = j; }
    }
    // constraints: bonds, then hard core
    for (k = 0; k < 4; k++) {
      for (i = 1; i < n; i++) {
        j = i - 1; dx = x[i] - x[j]; dy = y[i] - y[j];
        d = Math.sqrt(dx * dx + dy * dy) + 1e-9; f = (d - 1) / d / 2;
        x[j] += dx * f; y[j] += dy * f; x[i] -= dx * f; y[i] -= dy * f;
      }
      for (a = 0; a < m; a += 2) {
        i = nb[a]; j = nb[a + 1]; dx = x[j] - x[i]; dy = y[j] - y[i]; d = dx * dx + dy * dy;
        if (d < core * core) {
          d = Math.sqrt(d) + 1e-9; f = (core - d) / d / 2;
          x[i] -= dx * f; y[i] -= dy * f; x[j] += dx * f; y[j] += dy * f;
        }
      }
    }
    for (d = 0, i = 0; i < n; i++) {
      u = x[i] - ox[i]; v = y[i] - oy[i]; u = u * u + v * v;
      if (u > d) d = u;
    }
    S.v = Math.sqrt(d);
    // sleep once nothing has moved for half a second
    if (S.v < 4e-4 && heat <= 0.01 && Math.abs(jig) < 1e-5) { if (++calm > 60) S.zz = true; } else calm = 0;
  }

  function draw(t) {
    var i, b = P.breathe, e1 = 0.012 * b * Math.sin(t * 2.3e-4), e2 = 0.012 * b * Math.sin(t * 1.7e-4 + 1),
      e3 = 0.02 * b * Math.sin(t * 1.3e-4 + 2), a0 = n * 0.42 | 0, a1 = n * 0.5 | 0;
    g.clearRect(0, 0, w, h);
    for (i = 0; i < n; i++) {
      X[i] = cx + s * (x[i] * (1 + e1) + y[i] * (e2 - e3));
      Y[i] = cy + s * (x[i] * (e2 + e3) + y[i] * (1 - e1));
    }
    g.lineCap = g.lineJoin = 'round';
    // one short curve per bead, midpoint to midpoint, so the width can vary
    for (i = 0; i < n; i++) {
      g.beginPath();
      if (i) g.moveTo((X[i - 1] + X[i]) / 2, (Y[i - 1] + Y[i]) / 2); else g.moveTo(X[0], Y[0]);
      if (i < n - 1) g.quadraticCurveTo(X[i], Y[i], (X[i] + X[i + 1]) / 2, (Y[i] + Y[i + 1]) / 2);
      else g.lineTo(X[i], Y[i]);
      g.lineWidth = s * P.width * (1 + 0.3 * Math.sin(i * 0.35 + 1));
      g.strokeStyle = i >= a0 && i < a1 ? accent : ink;
      g.stroke();
    }
  }

  // Size the backing store, read the theme, and (re)build the chain if needed.
  function fit() {
    var r = window.devicePixelRatio || 1, st = getComputedStyle(c), m;
    w = c.clientWidth; h = c.clientHeight;
    if (!w || !h) return;
    c.width = Math.round(w * r); c.height = Math.round(h * r);
    g.setTransform(r, 0, 0, r, 0, 0);
    ink = st.getPropertyValue('--hero-ink').trim() || st.color;
    accent = st.getPropertyValue('--hero-accent').trim() || ink;
    cx = w * (parseFloat(st.getPropertyValue('--hero-x')) || 0.5);
    cy = h * (parseFloat(st.getPropertyValue('--hero-y')) || 0.5);
    m = Math.max(60, Math.min(110, Math.round(w / 11)));
    S.s = s = P.size * Math.min(w, h) / (1.4 * Math.sqrt(m));
    if (m !== n) { n = m; init(); }
    tick = 0;
  }

  // Static tier: run to rest in a tight loop and draw one frame.
  function paint() {
    if (!S.still || !n) return;
    for (var k = 0; !S.zz && k < 6000; k++) step();
    draw(0);
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    var d = last ? t - last : 0, k = 0;
    last = t;
    // Adaptive bail-out: if the first second or so of frames is over budget, go static.
    if (T && d) {
      T.push(d); sum += d;
      if (T.length > 59 || sum > 1000) {
        T.sort(function (a, b) { return a - b; });
        d = T[T.length >> 1]; T = 0;
        if (d > 20) { S.still = true; heat = 0; run(); paint(); return; }
      }
    }
    acc += Math.min(d || 2 * STEP, 50);
    while (acc >= STEP && k++ < 5) { acc -= STEP; clock += STEP; if (!S.zz) step(); }
    if (acc >= STEP) acc = 0;
    if (S.zz && tick++ & 1) return; // asleep: the wobble only needs every other frame
    if (n) draw(clock);
  }

  // The loop runs only while on screen, tab visible, and not in the static tier.
  function run() {
    var on = seen && !document.hidden && !S.still;
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  var timer, mq = window.matchMedia || function () { return {}; };
  function refit() { fit(); paint(); }
  S.fit = refit; S.init = init;
  function later() { clearTimeout(timer); timer = setTimeout(refit, 150); }

  S.still = !!mq('(prefers-reduced-motion: reduce)').matches;
  refit();
  addEventListener('resize', later);
  var dark = mq('(prefers-color-scheme: dark)');
  if (dark.addEventListener) dark.addEventListener('change', later);
  if (S.still) return;

  if (window.IntersectionObserver) new IntersectionObserver(function (e) {
    seen = e[e.length - 1].isIntersecting; run();
  }).observe(c);
  document.addEventListener('visibilitychange', run);
  run();

  // Scroll jiggle, all devices. Scrolling down makes the fold lag, like jelly.
  // Passive and never cancels anything, so scrolling itself is untouched.
  var sy = window.pageYOffset;
  addEventListener('scroll', function () {
    var d = window.pageYOffset - sy;
    sy = window.pageYOffset;
    if (!seen || !P.jiggle || !d) return;
    jig = Math.max(-0.03, Math.min(0.03, jig + d / s * P.jiggle));
    S.zz = false; calm = 0; age = Math.min(age, (P.cool - 1) * HZ);
  }, { passive: true });

  // Pointer tier: fine pointers only. On touch, scroll wins and this stays off.
  if (!mq('(pointer: coarse)').matches) addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = c.getBoundingClientRect(), u = e.clientX - r.left, v = e.clientY - r.top;
    if (u < 0 || v < 0 || u > r.width || v > r.height) return;
    mx = (u - cx) / s; my = (v - cy) / s; heat = 1; S.zz = false; calm = 0; age = Math.min(age, (P.cool - 1) * HZ);
  }, { passive: true });
})();
