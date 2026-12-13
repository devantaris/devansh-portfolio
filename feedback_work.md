# Portfolio Feedback & Progress Checklist (`feedback_work.md`)

_Last updated: 2026-12-13_

**Overall Progress:**
- **In-Scope Copy, Landing & Recruiter Refresh (Sections 1–3):** **18 / 19 items done** (`95%` complete — only bold inline metrics in Experience bullets remain optional).
- **Deferred Scope (Section 4 — `/engineer/`, `/student/`, `/client/`):** **Intentionally paused** per owner instruction (`2026-12-13`).
- **Repo Hygiene Backlog (Section 5):** **0 / 4 items done** (not yet scheduled).

Legend: `[x]` Done · `[ ]` Pending · `[-]` Intentionally deferred / out of current scope

---

## 1. Core Positioning & Copy Fixes (Global)

- [x] **Role target:** Change `Backend Engineer · Applied ML` to **`SDE · Applied ML`** (`data/profile.json`, `scripts/build-gallery.mjs`, `public/recruiter/index.html`).
- [x] **Location:** Change `Greater Noida, India` / `Greater Noida` to **`India`** (`public/gateway.html`, `scripts/build-gallery.mjs`, `public/recruiter/index.html`, `data/experience.json`).
- [x] **Remove em dashes (`—`):**
  - [x] Replace `—` in project titles (`data/projects.json`) with clean two-line title + subtitle rendering (`scripts/build-gallery.mjs`).
  - [x] Replace `—` in experience bullets/degree (`data/experience.json`) and certifications (`data/certifications.json`).
  - [x] Replace `—` in landing page `<title>` and section headings (`scripts/build-gateway.mjs`, `public/recruiter/index.html`).

---

## 2. Landing Page (`/`) Copy & Tour Framing

- [x] **Subtitle:** Update `"Systems that know their limits"` → **`SDE & Applied ML`** (`public/gateway.html`).
- [x] **Meta line:** Update `"Solo exhibition · 2024 — ongoing · Greater Noida"` → **`India · B.Tech CSE '28 · Open to 2027 SWE & ML roles`** (`public/gateway.html`).
- [x] **Intro statement:** Update to *"SDE and Applied ML builder focused on fintech backends, RAG systems, fullstack systems, apps and production ML. Pick the view built for what you're here for:"* (`public/gateway.html`).
- [x] **Footer status line:** Update `"Now showing · 5 tours, one body of work"` → **`5 views · one body of work`** (`scripts/build-gateway.mjs`, `public/gateway.html`).
- [x] **Selector heading:** Rename `"Audio guide"` → **`Choose a view`** (`public/gateway.html`).
- [x] **Keypad options (only #2 and #5 changed per owner):**
  - [x] Option `2`: Rename `"I build software"` → **`Project Arsenal`** (`Engineer · deep dives, trade-offs & code`) (`data/personas.json`, `public/gateway.html`).
  - [x] Option `5`: Rename `"Just looking around"` → **`Interactive Cosmos`** (`3D exploration of all projects`) (`data/personas.json`, `public/gateway.html`).
  - [-] Options `1`, `3`, `4`: Kept unchanged (`I'm hiring`, `I'm a student`, `I need something built`).

---

## 3. Recruiter View (`/recruiter/`) — Copy, Structure, Pacing & Visuals

### Overview / Opening Wall
- [x] **Opening statement:** Updated to *"SDE & Applied ML engineer building distributed payment systems, fraud decision engines, fullstack applications, and citation-grounded RAG pipelines. IEEE published co-author; former IEEE Student Branch Chair."* (`data/profile.json`, `public/recruiter/index.html`).
- [x] **Facts & above-the-fold links:** Updated Role (`SDE · Applied ML`), Based in (`India`), Status (`Available 2027 · SWE & ML roles`), CTAs (`Selected Work`, `Resume (PDF)`), and inline Quick Links (`GitHub`, `LinkedIn`, `Email`).

### Section Naming & Separation
- [x] **Drop museum/room jargon:** Replaced `Room I–IV`, `Intermission`, `Exit`, `Medium`, `Dimensions`, `Catalogue` with **`01 Selected Work`**, **`More Projects`**, **`02 Experience`**, **`03 Papers & Publications`**, **`04 Certifications`**, **`05 Technical Stack`**, **`06 Contact`**, `Stack`, `Metric`, and `Resume (PDF)`.
- [x] **Separate Papers and Certificates:** Split former `Room III — Writings & Certificates` into two standalone sections (`#papers` and `#certificates`).

### Segmentation, Navigation & Scroll Pacing
- [x] **Visual segmentation:** Added full-width `1px` rules (`--line-2`), numbered headers (`01`–`06`), and alternating `#f7f7f5` / `#efefec` surface bands (`public/recruiter/gallery-room.css`).
- [x] **Tighter scroll rhythm:** Reduced section vertical padding (`--s6` / `--s7` instead of `--s8`) and widened `.entry-text` measure in `02 Experience`.
- [x] **Section navigation bar:** Replaced abstract floor-plan boxes (`I II III IV EXIT`) with text anchor links (`Work`, `Experience`, `Papers`, `Certs`, `Stack`, `Contact`) and active red dot tracking (`gallery-room.css`, `gallery-room.js`), including clean mobile bottom-rail fit (`390×844` verified with zero horizontal overflow).
- [ ] **Inline metric emphasis in Experience:** Bold key lead metrics inside `02 Experience` bullets (e.g., `500+ leads/week`, `60fps on 120Hz`, `₹1.48L+ sponsorships`, `3,000–4,000+ attendees`) for faster skimming.

### Image Placements
- [x] **Remove Intermission (`Untitled (Red Square)`):** Removed the mid-page snow photo from `/recruiter/` (`scripts/build-gallery.mjs`, `public/recruiter/index.html`).
- [x] **Remove duplicate closing portrait:** Removed the repeated Triverse 3.0 photo from `06 Contact` (`scripts/build-gallery.mjs`).
- [x] **Consolidate IEEE Chronology photos:** Combined `Certificate of Appreciation`, `IEEE Student Branch, Bennett University`, and `Triverse, launch screen` into a single horizontal 3-up strip inside `02 Experience`.

---

## 4. Deferred Improvements ("For Claude" Deep Dive — Not Scheduled Yet)

> _Excluded from the current pass per owner instruction (`2026-12-13`). Check off when ready to tackle._

- [-] **4.1 `/recruiter/` minimal dossier:** Core copy, jargon removal, and quick links completed in §3; further compression (e.g., removing horizontal scroll walk or demo screenshots) not requested yet.
- [ ] **4.2 `/engineer/` → Full Project Arsenal:** Expand beyond the 4 metro-line systems (`MARI`, `LedgerSwitch`, `LegalIQ`, `CryptoFlow`) to include a filterable directory of all 11 projects (absorbing/retiring the orphaned Next.js `/projects/` page).
- [ ] **4.3 `/student/` positioning & content:** Decide between rebranding the tour label to match the personal journey (`How I Got Here` / `The Path So Far`) vs. adding student playbook sections (*What worked vs. what to skip*, *Curated resource loadout*).
- [ ] **4.4 `/client/` zero-friction brief & social proof:**
  - [ ] Replace `mailto:` redirect (`Open email with my brief`) with direct in-page `fetch()` submission (e.g., Web3Forms / Formspree) + inline confirmation state.
  - [ ] Add pre-filled **"Send via WhatsApp"** CTA (`https://wa.me/917007484933?text=...`) built from selected parts, timeline, and brief.
  - [ ] Add **Delivered Builds & Reviews** (`Inspection & Sign-off`) section above *Before you start* for freelance testimonials and proof of work.

---

## 5. Repo & Technical Hygiene Backlog (from `FEEDBACK.md`)

- [ ] **Fix ESLint (`npm run lint`):** Resolve 5 `@typescript-eslint/no-this-alias` errors in `public/client/client.js` and 20 unused-var/expression warnings across `public/*/*.js`, `lib/projectHudRenderer.ts`, and `scripts/fetch-github-contributions.mjs`.
- [ ] **Orphaned `/projects/` & `robots.ts`:** Restyle, redirect, or retire `app/projects/page.tsx` + `components/Navigation.tsx` (broken `#about` / `/universe` links), and align `app/robots.ts` with `app/sitemap.ts`.
- [ ] **Prevent persona data drift:** Generate metrics/links in `/engineer/`, `/student/`, `/client/`, and `/explore/` from `data/*.json` instead of hardcoding them in HTML/JS.
- [ ] **Asset cleanup:** Update or remove stale `public/resume.docx` (`2026-03-03`) and move raw source JPEGs (`WhatsApp Image...`, `1791743349713.jpeg`, `mbcgh.jpeg`) out of `public/images/gallery/`.
