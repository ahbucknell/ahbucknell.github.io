# CLAUDE.md

## What this is

A static personal academic website for Angus Bucknell, hosted on GitHub Pages at `www.ahbucknell.com` (CNAME configured). No build system, no package manager, no CI/CD — files are served directly by GitHub Pages.

## Previewing locally

- Run via `python3 -m http.server 8000 &` and bump if already in use.
- Keep it running across the session; don't restart unless it died.
- Never open via file:// this is forbidden by Playwright MCP.
- Kill the process at session end or on request.

### Browser checks
- When checking/previewing, use the Playwright MCP instead of taking screenshots.
- Do this when checking CSS/layout changes, console errors, interactive elements.
- Always validate a final render before marking a task as done.

Prefer `browser_snapshot` (accessibility tree) over screenshots — only screenshot for actual visual/pixel checks. Check each page individually, don't assume shared layout.


## Design

- **Direction**: Technical / Specimen-label — grid-paper-toned light backgrounds, near-black ink, ochre accent, bracket `[tag]` labels, monospace metadata
- **Palette**: ochre accent (`--accent: #c2780f`), bright ochre (`--accent-bright: #e0962f`), ink (`--ink: #16181a`), light bg (`--bg: #eef0ec`), near-black dark bg (`--bg-dark: #14161a`)
- **Typography**: Work Sans (`--sans`, headings + body) + IBM Plex Mono (`--mono`, labels/metadata/buttons), loaded from Google Fonts
- CSS variables are defined in `assets/css/style.css` under `:root`

## File structure

- **`index.html`** — homepage (hero, about, news, experience, publications preview, contact)
- **`research.html`** — expanded research detail page. **Currently ORPHANED** (noindex + nofollow, out of sitemap, zero inbound links) with old pre-brief content + placeholder figures. Awaiting a copy rewrite before re-integration — see the POST-DEPLOYMENT BACKLOG in `TODO.md`. Do not link to it until then.
- **`publications.html`** — full publications & conference output page
- **`assets/css/style.css`** — all styles
- **`assets/js/main.js`** — scroll-reveal observer + hero canvas animation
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

The hero canvas (`#network-canvas`) runs an abstract particle-network animation — drifting nodes (hub + regular) connected by proximity edges. Defined in `assets/js/main.js` as a self-invoking `draw()` loop using `requestAnimationFrame`.

## Conventions

- All external links use `target="_blank" rel="noopener noreferrer"`.
- Publication items (`a.pub-item`) are full-row anchor links to DOIs.
- `*` in author lists denotes co-first authorship; noted by `.pub-note` above the list.
- Scroll-reveal uses `.reveal` + `.reveal-delay-{1–5}` classes with an `IntersectionObserver`.
