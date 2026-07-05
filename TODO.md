# TODO

## Design upgrade — Phases 1–4 (see PLAN.md). Built, pending visual review.

Playwright MCP was not connected this session, so changes were validated by
static checks (HTTP 200 on all pages/assets, CSS brace balance, valid JSON-LD,
unslop scan = 0). **Still needs an eyes-on pass in a browser** at desktop +
mobile widths before committing. Preview: `python3 -m http.server 8000`.

### Phase 1 — Identity texture & typography  ✅ built
- [x] Graph-paper texture on light sections; ochre dot grid on dark sections
- [x] Section numbering in labels (`[01 — …]`) across index/research/publications
- [x] Figure-plate caption bar (`fig. 01`) under the headshot
- [x] Hero specimen framing (corner registration ticks + mono index line)
- [x] Canvas tuned calmer (80→55 nodes, slower drift, longer link radius)
- [x] Dropped forced `min-height:100vh` on content sections (hero keeps it);
      body measure token (~65ch)

### Phase 2 — Micro-interaction & motion polish  ✅ built
- [x] Hover states: pub rows (indent + left rule), research items, cv links
- [x] `prefers-reduced-motion` guards (CSS + JS: reveals shown, canvas frozen)
- [x] `:focus-visible` ochre ring + skip-to-content link on all 4 pages

### Phase 3 — Content surfaces  ✅ built (lorem placeholders)
- [x] News/updates strip on homepage (section 02, 4 lorem items)
- [x] "cv (pdf) ↓" highlighted action in nav → production PDF URL
- [x] Featured-publication card on homepage list
- [x] research.html: section numbering + wired into nav; homepage research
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
- [ ] Confirm cv.pdf exists at the production URL used in nav/cv.html
- [ ] Decide whether the homepage still needs the #cv contact section now that
      the nav no longer links to it (footer + cv page cover contact)

## Deferred (discussed, not committed to)
- [ ] "Code / Software" page — repos/tools with one-line descriptions
