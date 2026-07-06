# TODO

## Fable adversarial review (2026-07-06) — PI / fellowship-assessor POV

Ran a Fable sub-agent as a skeptical fellowship panellist. Verdict: scaffolding
is clean, accessible, professional; won't hurt the candidate but under-sells
fundability. Credited the a11y work (skip links, :focus-visible, reduced-motion
on reveals + canvas, aria-hidden, single h1s) — don't regress it.

### Addressing now (green cluster) — DONE 2026-07-06 (aef4286)
- [x] **(1, MAJOR) Inline nav + footer into every page.** Dropped the fetch()
      in nav.js; deleted assets/partials/*; nav.js now only does active-link
      highlight + mobile toggle + theme-color. Site works with JS off; no more
      stale-partial cache pain. NOTE: users who loaded the old fetch-based
      nav.js need one hard-refresh to drop it (harmless).
- [x] **(2, MINOR) 404.html fonts** now async (preload+swap) like the others.
- [x] **(3, MINOR) apple-touch-icon** → dedicated images/apple-touch-icon.png
      (180×180); all 4 pages point at it.
- [x] **(4, MINOR) Title-tag pattern** locked: home "Lorem Ipsum — Dolor Sit
      Amet"; subpages "Research/Publications/CV · Lorem Ipsum". Name string now
      consistent (fixed the research.html "Lorem Dolor" drift). Real name still
      pending (SEO-blocked bucket below).
- [x] **Research-statement scaffold** — `.research-lead` block: homepage
      #research intro + a "Research overview" section on research.html. Lorem
      for now, HTML comments mark them for real copy.

### Flagged, deferred (owner's call / blocked on real content)
- [x] **(CRITICAL) Google Scholar link** — added 2026-07-06 to contact block,
      CV header, and JSON-LD `sameAs` (real URL, user 7G6P_c4AAAAJ). Fable's
      re-review top pick.
- [x] **Entity consolidation** — `sameAs` now also lists the TSL institutional
      profile (tsl.ac.uk/about/people/angus-bucknell, verified 200) and LinkedIn
      (/in/ahbucknell/). LinkedIn returns HTTP 999 to curl (anti-bot), not a
      dead link — fine in a browser.
- [x] ~~Awards/funding section~~ — owner has none; deliberately NOT scaffolded.
- [x] ~~Per-publication `ScholarlyArticle` JSON-LD~~ — DEPRIORITIZED 2026-07-06.
      Low real-world value for a personal site: Google renders no rich results
      for ScholarlyArticle in web search, and Google Scholar ignores JSON-LD
      (reads `citation_*` meta tags off the publisher's canonical PDF, which we
      don't host). Real clickable DOIs already capture the practical value.
      Revisit only if a specific consumer needs it.
- [x] ~~CV "Invited talks" placement~~ — N/A 2026-07-06: owner has no invited
      talks yet. Revisit when the section has real content.
- [ ] Software & data as first-class outputs; Teaching/Mentoring section
      (blocked on real content).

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

## Content port (real-content branch) — DONE 2026-07-06
Ported all real content from `main` onto the new design (branch `real-content`,
6838b58→ad81864). All 5 pages 0 lorem, 0 console errors. cv.html cross-validated
against the live cv.pdf (papers, talks, DOIs, committee, sci-comm, education all
match). AWAITING OWNER REVIEW before merge to main. Open sub-items:
- [ ] research.html: 3 figures are still "Figure placeholder" — need real images
- [ ] Review DRAFTED copy (I synthesised, not from main): homepage #research
      lead + research.html Research overview statement. Make them yours.
- [ ] News strip: seeded 2 items from real pubs — add recent talks/awards for
      currency (it's the freshest-content section)
- [ ] Confirm featured homepage pub: currently Tangerine (preprint). Swap to
      Sanctuary (mBio, co-first) if preferred.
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

## SEO — done via content port (2026-07-06, real-content branch)
- [x] **Real `<title>` tags** — home "Angus Bucknell — PhD Candidate, TSL";
      subpages "Research/Publications/CV · Angus Bucknell".
- [x] **Real meta `description`s** per page.
- [x] **Descriptive nav + section titles** — now the real characterful titles
      from main (e.g. "What I'm working on now", "Decoding the mechanisms of
      fungal invaders").
- [x] **Expand JSON-LD Person** — real name, jobTitle (PhD Candidate),
      affiliation (The Sainsbury Laboratory + url), knowsAbout, full sameAs.
- [ ] Still open: make the research/publications visually-hidden h1s visible
      or fold into a real page header (they now sit above visible h2s, so
      low priority).
- [x] ~~Per-publication `ScholarlyArticle`/`CreativeWork` structured data~~ —
      deprioritized (see Fable section above for rationale).

## Verify outside the repo
- [x] GitHub Pages redirects verified 2026-07-06: apex `ahbucknell.com`
      (http + https) and `http://www` all 301 → `https://www.ahbucknell.com/`.
      HTTPS enforced, signals consolidated. No action needed.

## Deferred (discussed, not committed to)
- [ ] "Code / Software" page — repos/tools with one-line descriptions
