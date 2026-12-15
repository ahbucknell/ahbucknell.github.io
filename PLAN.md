# PLAN

## What this is

Angus Bucknell's personal academic site, positioned for fellowship/postdoc
applications. Plain HTML/CSS/JS on GitHub Pages — no framework, no build step.
Audience is fellowship & postdoc committees: fast access to CV, evidence of
activity (news), and research depth matter more than flash.

## Direction & identity

- **Technical / Specimen-label** identity: ochre accent + near-black ink + mono
  bracket `[tag]` labels. Distinctive but professional — motifs stay quiet and
  body text stays highly readable. When in doubt, err conservative.
- **Hero canvas is the folding chain** (`assets/js/fold-hero.js`, Dec 2026),
  replacing the earlier particle network. Ambient, not a screensaver: faint,
  slow, one gesture, specimen-sheet corner ticks kept. Brief, harness and
  open questions in `dev/fold-hero/`.
- Positioning leads on **structural bioinformatics + experimental biology**;
  protein design is a pillar but does not lead. Same weighting everywhere.

## Key decisions (with rationale)

- **Section backgrounds alternate every seam.** `#about` is the *only* light-bg
  content section, deliberately, for emphasis; News + Publications are dark,
  Experience + Contact are paper. Two same-tone sections must never touch.
- **Grid-paper texture and `[01 — ]` section numbering were tried and removed**
  (too busy / off-putting). If reaching for background texture or catalogue
  numbering again, this was already rejected once.
- **research.html copy is written** (three topics: Binder Design incl.
  immune-engineering · Effector Structure · Starships) but the page is **still
  orphaned** (noindex, out of sitemap, no inbound links) pending real figures
  for the three placeholders + the re-integration step (drop noindex, add to
  sitemap, wire nav links in all 4 HTML files). The homepage `#research`
  section was deleted; the bio's research paragraph carries that content on
  the index.
- Nav + footer are **inlined statically in every HTML file** (no runtime fetch)
  so the site works with JS off — edit all files together.

## Non-goals

- No framework, no build step — stays plain HTML/CSS/JS on GitHub Pages.
- No dark-mode toggle; the alternating dark/light/paper sections are the design.
- No palette or typeface change.
