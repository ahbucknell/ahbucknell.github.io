# TODO

## Design upgrade — Phases 1–4 (see PLAN.md). Reviewed in browser 2026-07-06.

Browser review done (bundled Chromium via Playwright MCP) at desktop 1440 +
mobile 390, all sections, 0 console errors. Owner then pulled back two Phase-1
motifs — see "Revisions" in PLAN.md. Committed 2f32cb9.
Preview: `python3 -m http.server 8000`.

### Phase 1 — Identity texture & typography  ✅ built
- [~] ~~Graph-paper texture on light; ochre dot grid on dark~~ — REMOVED
      2026-07-06 (too busy). Sections now flat.
- [~] ~~Section numbering `[01 — …]`~~ — REMOVED 2026-07-06 (off-putting).
      Sections open directly on their `<h2>`.
- [x] Figure-plate caption bar (`fig. 01`) under the headshot
- [x] Hero specimen framing (corner registration ticks; mono index line
      removed 2026-07-06)
- [x] Canvas tuned calmer (80→55 nodes, slower drift, longer link radius)
- [x] Dropped forced `min-height:100vh` on content sections (hero keeps it);
      body measure token (~65ch)

### Phase 2 — Micro-interaction & motion polish  ✅ built
- [x] Hover states: pub rows (indent + left rule), research items, cv links
- [x] `prefers-reduced-motion` guards (CSS + JS: reveals shown, canvas frozen)
- [x] `:focus-visible` ochre ring + skip-to-content link on all 4 pages

### Phase 3 — Content surfaces  ✅ built (lorem placeholders)
- [x] News/updates strip on homepage (4 lorem items)
- [x] "cv (pdf) ↓" highlighted action in nav → production PDF URL
- [x] Featured-publication card on homepage list (kept elevation; `[featured]`
      flag removed 2026-07-06 — section is already selected papers)
- [x] research.html: wired into nav; homepage research
      CTA un-hidden

### Phase 4 — Hygiene  ✅ built
- [x] Favicon (assets/favicon.svg, specimen-bracket mark)
- [x] Meta description, canonical, Open Graph + Twitter cards on all pages
- [x] JSON-LD Person on homepage
- [x] Canvas `aria-hidden`, portrait alt text
- [x] Font loading reviewed — kept preconnect + display=swap (no self-host)

## Follow-ups / blocked on real content
- [ ] Replace all lorem news items with real updates
- [ ] research.html: swap 3 figure placeholders for real figures; rewrite copy
- [x] cv.pdf verified live (HTTP 200, application/pdf, ~70KB) 2026-07-06
- [x] #cv contact section → renamed #contact 2026-07-06 (dbe301e). Kept the
      section (nav CV dropdown now points at cv.html/pdf, not this anchor).

## SEO — done this pass
- [x] `<h1>` on every page (cv name promoted to h1; research/publications get
      a screen-reader-only h1 via `.visually-hidden`)
- [x] `<main>` landmark on all 4 pages
- [x] `sitemap.xml` (4 URLs) + `robots.txt` pointing to it
- [x] Headshot: intrinsic `width`/`height`, `loading="lazy"`, `decoding="async"`

## SEO — deferred, no real copy needed (do when you get to it)
- [x] **(6) Fonts render-blocking** — fixed 2026-07-06 via async load
      (`rel=preload as=style` + `onload` swap + `<noscript>` fallback) on all
      4 pages. Verified both families load/apply, 0 console errors.
      Self-hosting woff2 remains a future max-privacy upgrade if wanted.
- [~] **(7) OG share image / headshot.** Resized headshot DONE 2026-07-06
      (1456px/1.98MB → 900px/146KB, q72; img width/height → 900). STILL TODO:
      dedicated ~1200×630 OG card (name + role + institution on specimen
      background) — blocked on real copy; og/twitter/apple-touch still reuse
      the (now-smaller) 1:1 headshot for the interim.

## SEO — blocked on real content
- [ ] **Real `<title>` tags** — biggest academic-SEO lever. People search your
      NAME. Pattern: `Name — Role, Institution` (~50–60 chars); homepage leads
      with the name. Currently lorem.
- [ ] **Real meta `description`s** per page (currently lorem).
- [x] **Descriptive nav + section titles** — done 2026-07-06 for Fable review
      setup. Nav labels (About/News/Research/Experience/Publications) + all h2
      section titles + the visually-hidden h1s are now real, generic, and
      biology-free. Body copy, hero, `<title>`/meta still lorem (see below).
- [ ] **Expand JSON-LD Person**: real `name`, `jobTitle`, `affiliation` (+ url),
      `knowsAbout` (research topics), correct `sameAs`.
- [ ] Once real: make the research/publications h1s visible (they're
      screen-reader-only now) or fold into a real page header.
- [ ] Consider per-publication `ScholarlyArticle`/`CreativeWork` structured data.

## Verify outside the repo
- [x] GitHub Pages redirects verified 2026-07-06: apex `ahbucknell.com`
      (http + https) and `http://www` all 301 → `https://www.ahbucknell.com/`.
      HTTPS enforced, signals consolidated. No action needed.

## Deferred (discussed, not committed to)
- [ ] "Code / Software" page — repos/tools with one-line descriptions
