# PLAN

## Scope & direction (decided 2026-07-05)

Design-upgrade pass for the portfolio site ahead of fellowship/postdoc
applications. Decisions:

- **Deepen, don't replace.** The Technical/Specimen-label identity (ochre +
  ink + mono bracket tags) stays. An unslop-ui audit scored the site 0 —
  the identity is distinctive; the upgrade is texture, typography, motion
  polish, and audience-focused content surfaces.
- **Hero particle network stays** (owner preference). Polish it rather than
  replace: tune density/drift, frame it with specimen-sheet details.
- Audience is fellowship & postdoc committees: fast access to CV, evidence
  of activity (news), and research depth matter more than flash.
- **Unique but professional.** Distinctiveness must never tip into gimmick:
  motifs stay quiet (low-contrast textures, small mono annotations), body
  text stays highly readable, and anything a reviewer might find cute
  rather than credible gets cut. When in doubt, err conservative.
- Constraint: all body copy on this branch is volume-matched lorem ipsum.
  Design/layout work proceeds; anything needing real copy (research.html
  rewrite, news items) is blocked until content lands.

## Revisions (2026-07-06)

Owner review pulled back two Phase-1 motifs as too busy / off-putting:

- **Grid texture removed entirely** — graph-paper lines on light/paper
  sections, the ochre dot grid on dark sections, and the 404 dots. Sections
  are now flat, relying on background-colour alternation alone. (Reverses
  Phase 1 item 1.)
- **Section numbering removed** — the `[01 — …]` `.section-label` on every
  panel is gone from index/publications/research (markup + CSS). Sections
  open directly on their `<h2>`. (Reverses Phase 1 item 2.)
- **Featured-pub `[featured]` flag removed** — the selected-papers section is
  already "featured", so the tag was redundant. The card keeps its subtle
  ochre elevation; its tint now runs flush to the divider (dropped the 4px
  gap). The specimen bracket-tag motif survives on hero eyebrow, pub
  journal/status, and experience `[tags]`.

## Phases

### Phase 1 — Identity texture & typography
1. Real graph-paper texture on light/paper sections (layered CSS
   gradients: faint major grid + fainter minor grid, very low contrast).
   Dark sections stay clean or get a barely-visible dot grid.
2. Section numbering in labels: `[01 — lorem ipsum]` style, mono; adds the
   "catalogued" feel and gives the nav a matching index.
3. Figure-plate treatment for images (headshot now, research figures
   later): mono `fig. 01` caption bar under the existing ink border.
4. Hero specimen-sheet framing: corner registration ticks, mono
   coordinate/metadata strip; canvas tuned (fewer nodes, slower drift).
5. Type rhythm: consistent measure (~65ch) for body, tighter tracking on
   display sizes, drop `min-height: 100vh` on content-light sections in
   favour of content-driven padding (hero keeps full viewport).

### Phase 2 — Micro-interaction & motion polish
6. Hover states: pub rows (arrow slide + row tint), research items (ochre
   left-rule reveal), cv-link rows (shift + accent).
7. `prefers-reduced-motion` guard for scroll-reveal, canvas animation, and
   scroll-hint pulse. Currently absent — accessibility gap.
8. `:focus-visible` states in accent + a skip-to-content link.

### Phase 3 — Audience-focused content surfaces
9. News/updates strip on homepage (from TODO): mono dated list, 3–5
   items, low-maintenance. Layout now, real items blocked on content.
10. One-click CV: "download cv (pdf)" surfaced in nav and/or hero CTAs —
    committees should never hunt for it.
11. Featured-publication treatment: top pub gets a slightly elevated card
    on the homepage list.
12. research.html finish (existing TODO — blocked on content rewrite).

### Phase 4 — Hygiene
13. Head metadata: favicon, description, Open Graph/Twitter cards, JSON-LD
    `Person` schema.
14. Font loading: preconnect exists; add preload for the two families or
    self-host to cut a request chain.
15. Accessibility sweep: contrast-check ochre on dark at small sizes, alt
    text, landmark roles.

## Non-goals
- No framework, no build step — stays plain HTML/CSS/JS on GitHub Pages.
- No dark-mode toggle; the alternating dark/light sections are the design.
- No palette or typeface change.
