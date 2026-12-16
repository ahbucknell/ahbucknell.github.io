# CLAUDE.md

## What this is

A static personal academic website for Angus Bucknell, hosted on GitHub Pages at `www.ahbucknell.com` (CNAME configured). No build system, no package manager, no CI/CD — files are served directly by GitHub Pages.

## Previewing locally

- Run via `python3 -m http.server 8000 &` and bump if already in use.
- Keep it running across the session; don't restart unless it died.
- Kill the process at session end or on request.
- Do **not** use Playwright/browser automation to verify changes — verify by
  reading the HTML/CSS. The user previews in their own browser.

## Design

- **Direction**: Technical / Specimen-label — grid-paper-toned light backgrounds, near-black ink, ochre accent, bracket `[tag]` labels, monospace metadata
- **Palette**: ochre accent (`--accent: #c2780f`), bright ochre (`--accent-bright: #e0962f`), ink (`--ink: #16181a`), light bg (`--bg: #eef0ec`), near-black dark bg (`--bg-dark: #14161a`)
- **Typography**: Work Sans (`--sans`, headings + body) + IBM Plex Mono (`--mono`, labels/metadata/buttons), loaded from Google Fonts
- CSS variables are defined in `assets/css/style.css` under `:root`

## File structure

- **`index.html`** — homepage (hero, about, news, experience, publications preview, contact)
- **`research.html`** — expanded research detail page. Copy is written and on-brief (three topics: Binder Design incl. immune-engineering · Effector Structure · Starships). **Still ORPHANED** (noindex + nofollow, out of sitemap, zero inbound links) pending two things: real figures to replace the three placeholders, and the re-integration step (drop noindex, add to sitemap, wire nav links in all 4 HTML files). Do not link to it until re-integrated.
- **`publications.html`** — full publications & conference output page
- **`assets/css/style.css`** — all styles
- **`assets/js/main.js`** — scroll-reveal observer
- **`assets/js/fold-hero.js`** — hero canvas: folding bead-chain animation (self-contained, no deps)
- **`dev/fold-hero/`** — demo page (`demo.html#dev` = tuning sliders), acceptance harness (`node dev/fold-hero/test.mjs`, needs Playwright) and `REVIEW.md` open questions. Excluded from the published site via `_config.yml`.
- **`assets/js/nav.js`** — active-link highlight + mobile nav toggle + theme-color meta swap on scroll. **Nav + footer markup is inlined statically in every page** (no runtime fetch, so the site works with JS off); edit the nav/footer in all 4 HTML files when changing it.
- **`images/headshot.jpeg`** — portrait photo used in the About section
- **`images/`** — institution logos and research figures (not currently referenced by the site, kept for future use)

## Content sections in index.html

Sections in DOM order (anchor nav is sticky, inserted between Hero and About):

Background alternates every seam. **`#about` is the only light-bg content
section** (deliberate, for emphasis); everything else is dark or paper.

| Anchor | Background | Content |
|--------|-----------|---------|
| `#hero` | dark | Full-viewport hero with animated canvas + name/title + single primary CTA |
| `<nav>` | light | Sticky nav (sticks once hero scrolls off) |
| `#about` | light | Two-column: headshot + combined bio block (personal → affiliation → research paragraph → sci-comm) |
| `#news` | dark | Dated news/updates strip |
| `#experience` | paper | Timeline of research positions (degree info folded into matching entries, no separate Education section) |
| `#publications` | dark | Publications & pre-prints list (first item is the featured card) |
| `#contact` | paper | Two-column: intro text + contact links (email, GitHub, ORCID, Scholar, Bluesky) |
| `<footer>` | dark | Name + affiliation + funding statement (linked to UKRI grant page) |

The old `#research` "What I'm working on now" section was removed (its content
moved to research.html; the bio's research paragraph replaces it here). Do not
recreate it.

## Cross-file sync traps

Duplicated content — change one, change all, or it drifts:

- **Publication list** lives in 4 places: `index.html` `#publications` (2-item
  preview, first is the featured card), `publications.html` (full list +
  abstracts), `cv.html` reference list, and `research.html` `#references`
  (orphaned — sync when it's re-wired).
- **Conference/talk list** in 2: `publications.html` + `cv.html`.
- **Name / role / affiliation** in every `<title>`, the OG/Twitter tags,
  JSON-LD, the nav name, the footer, `cv.html` header, and the hero.

## Hero animation

The hero canvas (`#fold-hero`) runs a toy 2D bead chain that collapses from an extended coil into a fixed compact fold (deterministic sequence, same shape every load); a fine pointer pushes it and it recovers, and scrolling (any device) gives it a zero-mean bending kick so it jiggles in place. Defined in `assets/js/fold-hero.js`; its header comment says what is safe to tune. Colours/position come from CSS custom properties on `#fold-hero` in `style.css` (`--hero-ink`, `--hero-accent`, `--hero-x`, `--hero-y`). It pauses off-screen and in hidden tabs, draws one static frame under reduced motion, and drops to a static frame if the device misses frame budget.

After changing `fold-hero.js`, run `node dev/fold-hero/test.mjs` (must exit 0). Never loosen its thresholds. This harness is the one sanctioned headless-browser use; still don't use Playwright to check site pages.

## Conventions

- All external links use `target="_blank" rel="noopener noreferrer"`.
- Publication items (`a.pub-item`) are full-row anchor links to DOIs.
- `*` in author lists denotes co-authorship; noted by `.pub-note` above the list.
- Scroll-reveal uses `.reveal` + `.reveal-delay-{1–5}` classes with an `IntersectionObserver`.
