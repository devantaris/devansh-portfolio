# Portfolio Feedback & Known Problems

_Logged: 2026-12-13_

---

## 1. Content, Copy & UX Problems (Owner Review)

### Generic Copy & Positioning
- **Content and tags feel generic** across the site.
- **"I design software that knows their limits"** (`/recruiter/`) and **"Systems that know their limits"** (`/`) are too generic.
- **Role targeting:** Should explicitly target **SDE** and **Applied ML** (instead of generic framing).
- **Location:** Change **"Greater Noida, India"** / **"Greater Noida"** to **"India"** — no need to specify Greater Noida.
- **Overuse of em dashes (`—`):** Remove em dashes where they appear everywhere in titles, subtitles, and copy.

### Landing Page (`/`)
- **"Systems that know their limits"** subtitle is generic.
- **"Solo exhibition · 2024 — ongoing · Greater Noida"** line needs to be replaced.
- **"Fraud engines that abstain when the evidence is thin..."** statement paragraph sounds generic.

### Recruiter View (`/recruiter/`)
- **Section naming:** `"Room I"`, `"Room II"`, `"Room III"`, `"Room IV"` sound ugly — replace with better section names.
- **Section segmentation:** Rooms/sections are not neatly and cleanly segmented from one another.
- **Scroll rhythm & pacing:** Scrolling top to bottom feels like one long, boring, scattered stretch that a visitor can skim past without reading anything.
- **"Exit" label:** The last section/navigation option (`Exit`) sounds bad and needs a better name/framing.
- **Image placements:** Photo/print placements across the page feel poorly positioned.

---

## 2. Notes & Questions for Claude

1. **Recruiter (`/recruiter/`):** Keep it minimal and straight to the point.
2. **"I build software" (`/engineer/`):** Dislike the title/tour name `"I build software"`. Should this be reframed as a **Projects Gallery** or **Arsenal** containing all projects?
3. **"I'm a student" (`/student/`):** The view is gamified, but it mainly just shows my journey and nothing else. Should it be tagged/named `"I'm a student"` at all, or something else?
4. **"I need something built" (`/client/`):** Looks really cool and is the strongest surface overall, with two improvements needed:
   - **Remove `mailto:` redirect friction:** `"Open email with my brief"` redirects the user out to an email client and breaks retention. Replace with an in-page direct send (form backend such as Web3Forms / Formspree / Resend / serverless endpoint) and/or a pre-filled WhatsApp message option (`wa.me` button) — need suggestions on the best zero-friction flow.
   - **Add a Reviews / Proof of Work section:** Include a section for client reviews/testimonials and proof of completed freelance work once projects are delivered.
5. *(Open item)*

---

## 3. Technical & Codebase Issues (Repo Audit)

- **ESLint failing (`npm run lint`):** Exits with **5 errors, 20 warnings** (`@typescript-eslint/no-this-alias` in `public/client/client.js`, plus unused vars/expressions across `public/*/*.js`, `lib/projectHudRenderer.ts`, and `scripts/fetch-github-contributions.mjs`).
- **Orphaned `/projects/` route & broken `Navigation.tsx` links:** `app/projects/page.tsx` still uses the legacy dark/cyan/purple theme, is not linked from the Gallery or persona pages, and mounts `components/Navigation.tsx` whose anchors (`#about`, `#projects`, `#experience`, `#blog`, `#stats`) do not exist on `/projects/` and whose `SYSTEM ◈` link points to `/universe` (which redirects to `/`).
- **Persona data drift risk:** `build-gateway.mjs`, `build-gallery.mjs`, and `build-blueprint.mjs` generate from `data/*.json`, whereas `/engineer/`, `/student/`, `/client/`, and `/explore/` have project metrics, stack tags, and repo URLs hardcoded inside their HTML/JS files.
- **Duplicate portrait in `/recruiter/`:** Opening Wall and Exit both use the same Triverse 3.0 photograph (tight crop vs wide crop).
- **Stale `public/resume.docx`:** Last modified `2026-03-03` (unlike `public/resume.pdf` updated `2026-12-10`).
- **Unused raw image sources in `public/images/gallery/`:** Raw JPEGs (`WhatsApp Image 2026-*.jpeg`, `1791743349713.jpeg`, `mbcgh.jpeg`, ~778 KB total) are shipped in `public/` alongside the generated `.webp` derivatives.
- **Outdated `app/robots.ts`:** Explicitly lists `['/', '/blueprint.html', '/projects/']` rather than aligning with `app/sitemap.ts` (`/recruiter/`, `/engineer/`, `/student/`, `/client/`, `/explore/`, `/blueprint/`).
