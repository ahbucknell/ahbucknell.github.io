# Folding hero: review notes

`node dev/fold-hero/test.mjs` exits 0. Everything below is outside what the harness can judge. These are open questions for a human, not claims.

## Needs your eyes

1. **Calm or screensaver?** Open the homepage (or `dev/fold-hero/demo.html`). The collapse takes about 3 to 3.5s, then the fold only wobbles very slightly. Is the collapse too quick or too busy? Is the idle wobble visible at all, or too dead? (`breathe` in the dev panel scales it.)
2. **Is the hero text comfortable to read over it?** On the site the fold is a dim grey ribbon on the dark hero (see Integration below). On a phone the fold sits directly behind the body copy, which is the worst case. If in doubt, pick a fainter `--hero-ink`.
3. **Framing at 320px and 1920px.** I only saw these as headless screenshots. On wide screens the demo moves the fold right of the text with `--hero-x: .72`. Is that where you want it, or centred?
4. **Swipe test on a real phone.** The harness emulates a coarse pointer, not a finger. Check that scrolling over the hero feels completely normal.
5. **The page with JS disabled.** By construction the hero is just its text with an empty transparent canvas behind. Worth one look on the real site.

## Things I am less sure about

- **Does it read as "protein"?** The settled shape is a compact, looped ribbon. To my eye it is closer to a 2D squiggle than a structure figure. `bend` (straighter runs) and `att` (tighter packing) are the two sliders that change its character most. Try `dev/fold-hero/demo.html#dev`.
- **The accent.** One fixed stretch of the chain (beads 42% to 50% along) is drawn in `--hero-accent`. It is not tied to bead type. Is one highlighted stretch the right use of the accent, or would you rather have none?
- **Pointer feel.** The push fades about a second after the pointer stops moving, so a resting cursor does not hold a hole open. A sweep tends to shove the whole fold sideways as much as part it. Right feel, or should `push` and `reach` change?
- **Ribbon weight.** `width` is 0.3 bond lengths. It may want to be thinner on phones.

## What the harness does and does not prove

- **Frame budget (check 5)** times the script's work per frame (physics plus canvas calls) at 4x CPU throttle: about 0.7ms median here. It does not measure raster or compositing, and a throttled server is not a 2022 phone. Headless rAF is locked to 60Hz, so the interval itself cannot be the assertion. A real device test is still worth doing.
- **Hidden tab (check 6)** uses a synthetic `visibilitychange` on a visible page. That tests the script's own pause logic. A truly hidden tab gets no frames from the browser anyway.
- **Self-intersection (check 2)** tests the straight segments between beads as drawn, on every frame of the collapse (desktop and phone layouts) and of the pointer sweep. The ribbon is a smoothed curve through those beads, so it is not literally the same line.
- **Determinism (check 1)** holds per layout. The bead count scales with canvas width (60 to 110), so a phone and a desktop get different folds. Each is the same on every load. Folds are not guaranteed identical across different browsers' maths.
- I added a few assertions beyond the nine (phone layout for checks 2 and 3, the sweep for check 2, demo and drop-in scripts byte-identical). None were removed or loosened.

## Model choices you may want to veto

- **Cooling.** A plain force model crept at a few px/s for many seconds and failed "settles in 5s". Now all forces fade to zero between 2.5s and 4s after the last disturbance, and the physics then sleeps. Pointer movement warms it back up. It is a schedule, not physics. The brief said toy, so I think this is fair, but it is your call.
- **Idle drift is drawn, not simulated.** Once asleep, a slow near-identity affine wobble is applied at draw time. Cheap, deterministic, and cannot cause crossings. It is not thermal motion.
- **Attraction is long-range** (falls off slowly with distance), so the extended coil collapses in seconds rather than zipping up slowly from local contacts.
- **Repulsion is a hard-core constraint**, not a soft force. That is what makes "no self-intersection" hold.

## Integration (done, December 2026)

- Script lives at `assets/js/fold-hero.js`, loaded from `index.html` before `main.js`. It replaced the old particle-network canvas (`#network-canvas`), whose code was removed from `main.js`.
- Canvas is `<canvas id="fold-hero">` in `index.html` `#hero`. Styles and colours are in `style.css` under "Hero".
- Site colours for the dark hero: `--hero-ink: #3a3c3c`, `--hero-accent: #8a5a1c`. Phone: centred, `opacity: 0.55`. 861px and up (the site's desktop breakpoint): `--hero-x: 0.72`, `opacity: 0.4` (it overlaps the text column, so it is kept as a faint texture). These were picked by reading the CSS, not by eye, so they are the first thing to check.
- `demo.html` loads the site script directly, so there is one copy. It still uses its own pale demo palette.
- `dev/` is excluded from the published site by `_config.yml`.
- Run the harness from the repo root: `node dev/fold-hero/test.mjs` (needs Playwright installed; dev-only).
- Previous home: a standalone `interactive-hero` repo, never committed to. Files were recovered from the build session and verified with the harness before moving.
