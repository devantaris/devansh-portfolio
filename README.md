# Devansh Kumar — DEVANTARIS Blueprint v2026.D

[![Next.js 16](https://img.shields.io/badge/Next.js-16.1.6-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.0-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![GSAP 3](https://img.shields.io/badge/GSAP-3.15-88ce02?style=flat-square&logo=greensock)](https://greensock.com/)
[![GitHub Actions](https://img.shields.io/badge/Live_Sync-GitHub_Actions_Cron_(4h)-2088FF?style=flat-square&logo=githubactions)](https://github.com/devantaris)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

> **Architecting systems that think.** A high-performance, single-page engineering portfolio rendered as an interactive technical blueprint. Features real-time telemetry, automated competitive coding sync, an interactive 2D canvas particle physics footer, and a 6-sheet architectural workflow.

---

## 🚪 Visitor Gateway (`/`)

`devansh.qzz.io` opens on an exhibition entrance: the title wall and an audio-guide keypad (press 1–5) with five tours. Each tour is one view of the same portfolio:

| Door | Path | Status |
|---|---|---|
| I'm hiring: recruiter / hiring manager | `/recruiter/` | **Live**: Gallery. The full portfolio as a solo exhibition (silver-print portrait, projects as monochrome canvases with wall labels) |
| I build software: engineer / developer | `/engineer/` | **Live**: transit map. Each system is a metro line, requests ride as trains, and "signal failure" replays LedgerSwitch's PSP failover |
| I'm a student: fellow student / junior | `/student/` | **Live**: pixel-art game overworld. Walk the path level by level, open loot chests of resources |
| I need something built: client / freelance | `/client/` | **Live**: flat-pack assembly manual. Parts list, animated build steps, brief form → email |
| Just looking around: curious visitor | `/explore/` | **Live**: three.js cosmos. Projects as planets, click to warp |

- Doors and copy live in `data/personas.json`. `npm run gateway` (also part of `npm run build`) regenerates `public/gateway.html`, plus an "in drafting" page from `scripts/templates/soon.html` for any persona whose `status` is `soon`.
- Views are hand-built static pages in `public/<id>/` (vanilla JS; GSAP from cdnjs on the client view, three.js from jsdelivr on the cosmos). Each view's design brief is in `.planning/surfaces/<id>.md`. The Gallery recruiter page is generated from `data/*.json` by `scripts/build-gallery.mjs`; `build-blueprint.mjs` mirrors the archived Blueprint to `public/blueprint/index.html`.
- Returning visitors see their last pick marked (`localStorage` key `dk-persona`). Picking a row stamps it "ISSUED" before navigating.
- Design rules for all of these pages: [DESIGN.md](DESIGN.md).

---

## 📐 Blueprint Architecture (6-Sheet System)

The portfolio is structured around the **DEVANTARIS Blueprint Engine** (`public/blueprint.html`), presenting work through the visual language of precision systems engineering drawings.

```
┌────────────────────────────────────────────────────────────────────────┐
│ DEVANTARIS // BLUEPRINT SPECIFICATION SHEET DIRECTORY                  │
├─────────┬────────────────────────────┬─────────────────────────────────┤
│ Sheet   │ Section                    │ Core Architecture & Mechanics   │
├─────────┼────────────────────────────┼─────────────────────────────────┤
│ 01 / 06 │ Index & System Identity    │ Isometric Block Diagram & Audio │
│ 02 / 06 │ Selected Work              │ Production Projects & Demos     │
│ 03 / 06 │ Live Code Activity         │ Heatmap, LeetCode & CodeChef    │
│ 04 / 06 │ Research & Certifications  │ Papers, Book & Credentials      │
│ 05 / 06 │ Path & Toolkit             │ Career Timeline & Skills        │
│ 06 / 06 │ Contact Matrix             │ Direct Telemetry & Dispatch     │
└─────────┴────────────────────────────┴─────────────────────────────────┘
```

### Sheet 01 / 06 — Index & System Identity (`#hero`)
- **Interactive Isometric Systems Diagram:** Live packet routing across an architectural pipeline (`FastAPI` → `Celery` → `Redis` → `Postgres` with active `Abstain / Hold` epistemic uncertainty routing).
- **Uncertainty Waveform:** Dynamic SVG sinusoidal probability distribution visualizer.
- **System Telemetry:** Real-time localized coordinates, scale indicators (`Scale 1:1`), dark/light blueprint theme toggle, verified engineering stamp, direct resume download, and quick contact modal.

### Sheet 02 / 06 — Selected Work (`#work`)
- **MARI (Staged Fraud Engine):** Risk × uncertainty routing over 284,807 transactions into 5 decision states; 0.9851 ROC-AUC, 100% DECLINE precision, zero false auto-blocks (`FastAPI`, `XGBoost`, `Isolation Forest`, `Dempster-Shafer`, `SHAP`). Paper under review at IEEE Access.
- **LedgerSwitch (Payment Switch):** Multi-PSP payment switch on a double-entry ledger; 147 TPS at 0% errors, exactly-once charging, ~10s PSP failover with Thompson-sampling routing (`Java 21`, `Spring Boot`, `PostgreSQL`, `Kafka`, `Redis`).
- **LegalIQ (Legal RAG):** Sovereign multi-tenant legal RAG with bge-m3 + BM25 fusion; +69.4% Recall@1 over an OpenAI baseline on LegalBench-RAG, NLI citation guard (`FastAPI`, `pgvector`, `Ollama`, `vLLM`).
- **Vivek (Hate-Speech XAI):** Team capstone; reward-aligned Qwen2.5 LoRA + MuRIL lifting Hinglish accuracy from 55% to 90% (`PyTorch`, `GRPO/DPO`).
- **CryptoFlow (Medical Data Pipeline):** 6-stage cryptographic pipeline (~120 MB/s), cross-modal HMAC binding, Dolev-Yao threat model, 7/7 attack vectors blocked.
- **SatyaLabel (Compliance Scanner, SIH 2026):** Dual-engine OCR with an explainable clause-level rule engine and PostGIS geo-tagging.
- More on `/projects`: EduSupervision, GrindOS, DeadlineWatch, SkillSync, Biome.

### Sheet 03 / 06 — Live Code Activity (`#code-activity`)
- **Rolling 365-Day GitHub Contribution Heatmap:**
  - Dynamic SVG renderer with 5 blueprint intensity tiers.
  - Hover crosshairs and reactive tooltip HUD positioning.
  - Timezone-immune rolling calendar parser.
- **LeetCode Telemetry:** Direct Alfa LeetCode API integration binding total solved metrics, difficulty breakdown (Easy / Medium / Hard), active days, and calendar streak counters.
- **CodeChef Competitive Standing:** Automated live scraper extracting current rating, 2-star badge, division status (Div 3), highest rating, and latest contest ranking.

### Sheet 04 / 06 — Research, Publications & Certifications (`#research`)
- *"Knowing When Not to Decide"* — first author, under review at IEEE Access.
- *"From Signals to Skeletons"* — co-author, IEEE InterSys 2026 ([DOI](https://doi.org/10.1109/intersys69825.2026.11565413)).
- *Simply Universe* — co-authored book.
- Certifications: Stanford/DeepLearning.AI ML Specialization, Microsoft AI & ML Engineering, AWS Academy (Generative AI, Cloud, Cloud Security), FastAPI & Backend Development, IBM ML Professional Certificate.

### Sheet 05 / 06 — Path & Toolkit (`#path`)
- **Career timeline:** Software Engineer Intern at BuildIt · former Chairperson, IEEE Student Branch Bennett University · Undergraduate Research · Application Developer at Raahi · B.Tech CSE, Bennett University (CGPA 8.75).
- **Toolkit grid:** 8 skill groups generated from `data/skills.json`.

### Sheet 06 / 06 — Contact Matrix (`#contact`)
- Direct modal email dispatch trigger, raw mailto dispatch, verified PGP/ORCID references, and social telemetry links.

---

## ⚡ Halftone Particle Canvas Footer

The site concludes with a high-performance **2D Canvas particle physics simulation** rendered behind the semantic 4-column footer:
- **Physics Particle Grid:** Wordmark dots for `DEVANTARIS` that dynamically disperse and reform in response to mouse movement and touch impulses.
- **Ambient Wave Optics:** Continuous harmonic wave propagation across the grid with theme-aware ink and accent color sampling.
- **Responsive Navigation Grid:** 4-column desktop links (Work, Signals, Sheets, Direct) that smoothly collapse into an accessible 2-column mobile layout.
- **Live Clock & Telemetry:** Dynamic Indian Standard Time (IST) / UTC system clock and smooth back-to-top viewport reset.

---

## 🧾 Editing Content

All site content lives in `data/*.json` — **don't hand-edit the content in `public/blueprint.html`**.

| File | Drives |
|---|---|
| `data/profile.json` | Hero rows, bio, contact links, `<head>` SEO/Open Graph/JSON-LD |
| `data/projects.json` | Sheet 02 cards (entries with a `blueprint` block, by `order`), `/projects` page |
| `data/publications.json`, `data/certifications.json` | Sheet 04 rows |
| `data/experience.json` | Sheet 05 timeline |
| `data/skills.json` | Sheet 05 toolkit grid |
| `data/coding-stats.json` | LeetCode fallback numbers (CodeChef fallbacks come from `public/data/codechef.json`) |
| `data/personas.json` | Gateway doors and "in drafting" pages (`npm run gateway`) |

After editing, run `npm run blueprint` (also runs as part of `npm run build`). `scripts/build-blueprint.mjs` rewrites only the regions between `<!-- gen:* -->` / `/* gen:* */` markers in `public/blueprint.html` and mirrors it to `public/blueprint/index.html`. `node scripts/build-blueprint.mjs --check` fails if the HTML is out of date.

---

## 🔄 Automated Live Sync Pipeline

To maintain 100% up-to-date competitive coding and contribution metrics without manual intervention, the repository uses a multi-tier synchronization architecture:

```
┌────────────────────────────────────────────────────────┐
│ GitHub Actions Cron Workflow (.github/workflows)       │
│ Trigger: Runs automatically every 4 hours (0 */4 * * *) │
└──────────────────────────┬─────────────────────────────┘
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
┌──────────────────────────┐┌──────────────────────────┐
│ scripts/update-codechef  ││ scripts/fetch-github-     │
│ Scrapes rating, stars,   ││ contributions.mjs        │
│ division & contest rank  ││ Parses 365-day SVG cells │
└────────────┬─────────────┘└────────────┬─────────────┘
             │                           │
             ▼                           ▼
┌──────────────────────────────────────────────────────┐
│ Writes to public/data/ (codechef.json & github.json) │
│ Injects pre-rendered count attributes into HTML      │
│ Commits & pushes back to origin via GitHub Actions   │
└──────────────────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────┐
│ Client-side Hybrid Hydration in blueprint.html:      │
│ 1. Instant verified cache load from public/data/     │
│ 2. Parallel fetch to Alfa LeetCode API               │
│ 3. Zero-latency check against GitHub Public Events   │
└──────────────────────────────────────────────────────┘
```

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| **Core Framework** | [Next.js 16.1](https://nextjs.org/) (App Router, Static Export `output: export`) |
| **UI Library & Language** | [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/), PostCSS, Blueprint CSS Custom Properties |
| **Typography** | `DM Mono`, `Archivo`, `Fraunces`, `Space Mono`, `Plus Jakarta Sans` |
| **Animation Engine** | [GSAP 3](https://greensock.com/) (ScrollTrigger), [Framer Motion](https://www.framer.com/motion/) |
| **Canvas Graphics** | Custom HTML5 2D Canvas Particle Physics Engine |
| **Smooth Scrolling** | [Lenis](https://lenis.darkroom.engineering/) |
| **Automation & Scraping**| Node.js ESM (`update-codechef.mjs`, `fetch-github-contributions.mjs`) |
| **CI / CD & Scheduling** | GitHub Actions Workflow (`0 */4 * * *` Cron), Vercel Static CDN |

---

## 📂 Project Structure

```
portfolio-devansh/
├── .github/
│   └── workflows/
│       ├── deploy-v2.yml            # CI build & deployment pipeline
│       └── update-codechef.yml      # 4-hour scheduled live stats sync
├── app/
│   ├── error.tsx                    # System fault HUD error boundary
│   ├── globals.css                  # Tailwind CSS v4 & custom variables
│   ├── layout.tsx                   # Font preloading & metadata configuration
│   ├── not-found.tsx                # Technical 404 handler
│   ├── page.tsx                     # Zero-latency redirect to /blueprint.html
│   ├── robots.ts                    # SEO crawler rules
│   └── sitemap.ts                   # Static sitemap generator
├── components/
│   ├── CustomCursor.tsx             # Interactive blueprint crosshair cursor
│   ├── LenisProvider.tsx            # Smooth scroll provider
│   └── Navigation.tsx               # Technical navigation bar
├── data/                            # Core structured profile & project records
│   ├── experience.json              # Career timeline & milestones
│   ├── profile.json                 # Engineering biography & contact details
│   ├── projects.json                # Project specifications & technical impact
│   ├── publications.json            # Research papers & book
│   ├── certifications.json          # Professional certifications
│   ├── coding-stats.json            # LeetCode fallback numbers
│   └── skills.json                  # Technical competency matrices
├── public/
│   ├── gateway.html                 # Visitor chooser served at "/"
│   ├── blueprint.html               # DEVANTARIS Blueprint v2 single-page engine
│   ├── recruiter/                   # Gallery portfolio (generated regions, build-gallery.mjs)
│   ├── blueprint/index.html         # Archived Blueprint mirror served at /blueprint/
│   ├── assets/gallery.css           # Shared Gallery-world tokens and components
│   ├── engineer|student|client|explore/index.html  # "In drafting" pages (generated)
│   ├── data/
│   │   ├── codechef.json            # Cached CodeChef rating & contest stats
│   │   └── github-contributions.json# 365-day parsed contribution cell matrix
│   └── resume.pdf                   # Production curriculum vitae
├── scripts/
│   ├── build-blueprint.mjs          # data/*.json → blueprint.html content generator
│   ├── fetch-github-contributions.mjs # GitHub contributions parser
│   ├── fix-basepath.mjs             # Base path normalizer for GitHub Pages / Vercel
│   └── update-codechef.mjs          # Live CodeChef profile scraper
├── vercel.json                      # URL rewrite & permanent redirect rules
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js:** v20.x or higher
- **npm:** v10.x or higher

### Installation
```bash
git clone https://github.com/devantaris/devansh-portfolio.git
cd devansh-portfolio
npm install
```

### Development
Start the local Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser. The root URL automatically serves the blueprint engine.

### Syncing Live Data Manually
To test or trigger the automated scrapers locally:
```bash
# Fetch latest CodeChef stats
node scripts/update-codechef.mjs

# Fetch rolling GitHub contribution cells
node scripts/fetch-github-contributions.mjs
```

### Production Build
The build pipeline automatically refreshes external telemetry before generating the static export:
```bash
npm run build
```
This executes:
1. `node scripts/update-codechef.mjs` — Scrapes and writes latest contest standings.
2. `node scripts/fetch-github-contributions.mjs` — Parses rolling annual commits.
3. `node scripts/build-blueprint.mjs` — Writes data/*.json content into the blueprint.
4. `next build` — Generates optimized static HTML/CSS/JS export in `out/`.
5. `node scripts/fix-basepath.mjs` — Copies `blueprint.html` to `out/index.html` and normalizes asset paths.

---

## 🌐 Deployment & Routing

The portfolio is deployed statically with clean URL rewrites:
- `/` serves the exhibition entrance (`public/gateway.html`); `/recruiter/` serves the Gallery portfolio; `/blueprint/` keeps the previous Blueprint design as an archive; `/landing`, `/universe` and `/stderr` redirect to `/`.
- Configured via [vercel.json](vercel.json) with permanent 301 redirects and asset rewrite rules.
- Compatible with GitHub Pages sub-path deployments through `scripts/fix-basepath.mjs`.

---

## 📬 Telemetry & Contact

- **Name:** Devansh Kumar (`@devantaris`)
- **Email:** [work.devanshkumar@gmail.com](mailto:work.devanshkumar@gmail.com)
- **LinkedIn:** [linkedin.com/in/devansh-kumar-3b3701217](https://linkedin.com/in/devansh-kumar-3b3701217)
- **GitHub:** [@devantaris](https://github.com/devantaris)
- **LeetCode:** [@vantaris](https://leetcode.com/u/vantaris/)
- **CodeChef:** [s24cseu0828](https://www.codechef.com/users/s24cseu0828)
- **Google Scholar:** [Devansh Kumar Citations](https://scholar.google.com/citations?user=K6k6CfcAAAAJ)
- **ORCID:** [0009-0008-0687-5963](https://orcid.org/0009-0008-0687-5963)
- **Live Portfolio:** [devansh.qzz.io](https://devansh.qzz.io)
- **Resume:** [devantaris.github.io](https://devantaris.github.io)
