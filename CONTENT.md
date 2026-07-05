# Content to write — delta doc

Scope: **only** the slots that are new this session and have **no equivalent on
`main`**, so they can't be recovered by diffing. Everything else (hero, about,
research items, experience, publications, CV body) already exists as real copy
on `main` — restore those with `git diff main -- <file>`, not from here.

Kept placeholder-neutral on purpose (slots + constraints, no real copy). The
design is volume-matched, so respect the length budgets or layout will break.

---

## 1. New content blocks (nothing on main to diff)

### index.html — News strip (`#news`, section 02)
Brand new section. 4 items; keep to ~4 so it stays a strip.
- Each item: **date** (mono, format `Mon YYYY`) + **1 sentence body**, ~15–25 words.
- Some bodies link out (preprint, talk, journal) — keep 0–1 links per item.
- Content should be real, dated updates (preprint posted, talk/poster accepted,
  paper out, award). This is the "still active" signal for committees.

### index.html — Figure-plate caption (About, under headshot)
- `.fig-plate-id` = `fig. 01` (leave as-is, it's a label).
- `.fig-plate-cap` = short italic caption, ~4–8 words. Currently "Lorem ipsum dolor".

### research.html + publications.html — hidden page `<h1>`
- Screen-reader-only (`.visually-hidden`); real text still matters for SEO.
- One line each naming the page topic. Pattern: `<Topic> — <short qualifier>`.
- When real copy lands, decide: keep hidden, or promote to a visible page header.

### 404.html — error page copy
- Short. Functional English (matches existing UI like "Download PDF").
- Heading + one line + a "back home" link. No real prose needed; can stay generic.

---

## 2. SEO metadata layer (main never had this — write real values once)

Applies to **all four pages** unless noted. `main`'s real `<title>` already
follows the target pattern — mirror it.

- **`<title>`** — `Name — Role, Institution` (~50–60 chars). Homepage leads with
  the name (people search the name). Currently lorem; real value is on `main`.
- **`meta description`** — 1 sentence, ~150–160 chars, per page, distinct.
  Homepage: who + where + what. Sub-pages: what that page contains.
- **Open Graph** (`og:title`, `og:description`, `og:url` [keep], `og:image`) and
  **Twitter** (`twitter:title/description/image`) — real title/description per
  page. `og:url` values are already correct; don't change them.
- **JSON-LD `Person`** (index.html only) — real `name`, `jobTitle`,
  `affiliation` (+ add `url` for the org), optional `knowsAbout` (research
  topics), and confirm `sameAs` (GitHub / ORCID / Bluesky already real).
- **`og:image` / share card** — see TODO item 7: a dedicated 1200×630 image;
  until then all pages reuse the headshot.

---

## 3. Cross-file SYNC TRAPS (easy to get wrong)

The **publication list appears in four places** — update all four together or
they drift:
1. `index.html` `#publications` (2-item preview; first is the featured card)
2. `publications.html` `#papers` (full list + abstracts)
3. `cv.html` `#cv-publications` (reference list)
4. `research.html` `#references` (subset, tied to in-text `.cite` numbers)

The **conference/talk list** appears in two:
1. `publications.html` `#conferences`
2. `cv.html` `#cv-conferences`

The **name / role / affiliation** appears in: every `<title>`, the OG/Twitter
tags, JSON-LD, the nav name, the footer, `cv.html` header, and the hero. Change
once → change everywhere.

---

## 4. Verify (not content, but do before relying on the above)
- Confirm `cv.pdf` exists at the URL used in nav + `cv.html`.
- Confirm apex `ahbucknell.com` → `www` 301 + HTTPS enforced (GitHub Pages).
- Do NOT deploy this branch until the lorem is replaced — lorem meta/JSON-LD
  would surface in search results and link previews.
