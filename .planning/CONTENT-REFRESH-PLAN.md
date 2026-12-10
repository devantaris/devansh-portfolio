# Portfolio Content Refresh — Implementation Plan

_Audit date: 2026-12-10_

**Sources checked:** GitHub (profile, 28 repos, READMEs), resume site devantaris.github.io (the newest and most complete source), ORCID, LeetCode, CodeChef, live site devansh.qzz.io.
**Not reachable:** LinkedIn (needs sign-in), Google Scholar (blocked automated access).

---

## 0. Root issue: content lives in two places

The live homepage is the hand-written **`public/blueprint.html`** (`/` rewrites to it). All its content is hard-coded in JS arrays near line 630:

| Array | Section |
|---|---|
| `PJ` | Sheet 02, Selected Work (4 projects) |
| `RS` | Sheet 04, Research |
| `TL` | Sheet 05, Path |
| `SS` | Hero stat strip |
| Hero `<div>` rows (~line 370) | Role, Stack, Leadership, Status |

`data/*.json` only feeds the Next.js `/projects` page and metadata. The two sources have drifted apart; for example, the json says IEEE TDSC while the blueprint says IEEE Access. `public/blueprint/index.html` is a byte-identical copy of the blueprint.

**Recommendation (Phase 0):** make `data/*.json` the single source of truth. Add `scripts/build-blueprint.mjs`, which injects `PJ/RS/TL/SS` from the JSON into `blueprint.html` and copies it to `blueprint/index.html`. Run it in `npm run build` before `next build`. Every later phase then edits JSON only.
_Cheaper alternative:_ hand-edit both places in every phase below.

---

## 1. Experience / Path (`data/experience.json` + `TL`)

| Item | Now on site | Correct (per resume site) |
|---|---|---|
| BuildIt title | Software Developer Intern | **Software Engineer Intern** |
| BuildIt dates | "MAR 2026 – PRESENT" (json) and "Mar–Jun 2026" (blueprint) | **Mar 2026 – Jul 2026** |
| BuildIt location | Gurugram | **Noida** (please confirm) |
| Raahi dates | Oct 2025 – Mar 2026 | **Oct 2025 – Dec 2025** (please confirm) |
| IEEE role | Chairperson, Sep 2025 – May 2026 (json) | **Former Chairperson, Sep 2025 – Aug 2026** |
| **NEW** | — | **Undergraduate Research · Bennett University (2025–2026)**: co-authored IEEE InterSys 2026 pose-estimation gait review; led the comparative analysis and literature synthesis |
| Education | "IBM ML cert + FastAPI spec" | Move certifications to their own block (see §4) and keep CGPA and coursework |

Also make the hero "Leadership" row say "Ex-IEEE BU Chair", and use the same Global AI Summit figure everywhere. The hero says 3,500+; elsewhere it says 3,000–4,000+.

## 2. Projects (`data/projects.json` + `PJ`)

**Proposed featured set (6).** It mirrors your pinned repos, plus LedgerSwitch.

1. **MARI**: refresh the metrics. Lead with **0.9851 ROC-AUC on 284,807 txns** and the 5 decision states, then 16.07% of abstentions cleared by the SVM, 44.44% of escalations automated by D-S, and 74.4% Brier reduction. Change the subtitle "IEEE TDSC (targeting)" to **"IEEE Access · under review"**. Add Railway and Docker.
2. **LedgerSwitch** _(new, Java)_: payment switch with a double-entry ledger and multi-PSP routing. Java 21 / Spring Boot 3.5 / Postgres / Kafka / Redis. Metrics: 147 TPS at 0% errors, exactly-once charging under 100-thread idempotency races, ~10s PSP failover, 96.4% capture vs 87.7% PSP success, 62 tests, Thompson-sampling routing. Code link only (no demo).
3. **LegalIQ** _(new; repo `Ai-Legal-Document-Intelligence-System`)_: sovereign multi-tenant legal RAG. LegalBench-RAG **Recall@1 +69.4%**, MRR 0.284, NLI citation guard, Word track-changes redlines, 5-role RBAC.
4. **Vivek** _(new)_: reward-aligned Hinglish hate-speech detection. Qwen2.5-1.5B LoRA + GRPO/DPO, Hinglish accuracy 55% → 90%, Macro-F1 0.95, BPSN fairness up to +0.270, <65 ms API, 101 tests. ⚠ The README says this was a 4-person team capstone, so credit the team ("team of 4, I built X").
5. **CryptoFlow**: change "5-stage" to **6-stage** (the README added a DST/DEL uncertainty stage, +3 ms). Add the Dolev-Yao model, 76 tests and the arXiv preprint. Qualify "<0.1% overhead" with "for bundles ≥1 MB".
6. **SatyaLabel**: keep it and the SIH 2026 tag. Its repo has no README; add one.

**Demote to secondary (`/projects` page):** EduSupervision, SkillSync, Biome, Raahi, Portfolio.
**Add as secondary:** deadlinewatch (Gmail→LLM→Telegram deadline agent; 20/20 extraction accuracy) and GrindOS (`leetcode` repo, live at leetcode-psi.vercel.app; SM-2 DSA tracker). Scholar Pulse (`scholarai`) is optional because it looks like a take-home.
**Skip:** MLOps-Mini-Project, NFA-to-DFA, project-14 and my-coding-journey (coursework); fireflies-clone (assignment clone).

**Fixes to existing entries**
- EduSupervision code link `github.com/devantaris/edu-supervision` is **404**. Change it to `/EduSupervision`. Also replace "containerized full stack" with the truth: only Postgres, PgBouncer and Redis run in Docker. Add Gemini 2.0 Flash as the AI engine.
- SkillSync demo `skill-sync-steel-rho.vercel.app` is **404**. Redeploy it or drop the demo link. The README doesn't show the "double-entry ledger / ACID / HMAC webhook" claims, so verify them in code or soften them. Remove "Decentralized".
- Biome: the README never mentions "procedural generation / Canvas API". Replace them with the real features (PWA, Firestore sync, Electron mini-timer, rarity tiers).
- Raahi project links to `flutter-ott-app`, a personal WIP OTT app, not the Raahi product. Relabel it or drop the link.

## 3. Research & Publications (`data/publications.json` + `RS`)

- **ADD** "From Signals to Skeletons…" — IEEE InterSys 2026, co-author, DOI 10.1109/intersys69825.2026.11565413. Link to the DOI. It's already in the blueprint but missing from the JSON.
- **FIX** "Knowing When Not to Decide": change "Targeting IEEE TDSC" to **Under review (IEEE Access)**. Please confirm the venue, because the resume says only "Under Review".
- **ADD** CryptoFlow arXiv preprint, if it's actually posted (please confirm).
- Simply Universe: the "SEE CITATION" link points to your resume site. Replace it with the Pothi book URL.
- Vivek camera-ready paper (ACL format): list it only if it's been submitted somewhere.

## 4. Certifications (new block, or split off from publications)

| Certification | Date |
|---|---|
| Stanford Online / DeepLearning.AI ML Specialization | Oct 2026 **(new)** |
| Microsoft AI & ML Engineering Professional Certificate | Oct 2026 **(new)** |
| AWS Academy: Generative AI Foundations | Sep 2026 **(new)** |
| AWS Academy: Cloud Foundations + Cloud Security Foundations | Feb 2026 **(new)** |
| IBM ML Professional Certificate (TYJU31W22CSJ) | Feb 2026 (keep) |
| FastAPI & Backend Development (Packt/Coursera) | Mar 2026 (keep). The current link goes to your resume site; use the Coursera verify URL. |

## 5. Skills (`data/skills.json`)

- **Add category "AI, LLMs & NLP":** PyTorch, LoRA/PEFT, GRPO/DPO, MuRIL, RAG, NLI, Ollama, vLLM.
- **Add to ML:** XGBoost, SHAP, Isolation Forest, Dempster-Shafer, Deep Evidential Learning.
- **Add Java backend:** Spring Boot, Kafka, Resilience4j.
- **Add Security & Auth:** AES-GCM, HMAC, RSA-OAEP, JWT, Argon2, Dolev-Yao.
- **Add infra:** Kubernetes, MLflow, AWS, Prometheus/Grafana, Linux, Railway.
- **Add databases:** pgvector, PostGIS.
- **Trim:** Zustand, Electron and Firebase are minor; move them to secondary.

## 6. Profile, hero and stats (`data/profile.json` + hero)

- Tagline and description: rewrite them around the resume summary: _backend + distributed systems + applied ML/LLM; published IEEE co-author; first author under review; ex-IEEE Chair_.
- Hero "Stack" row: add Java/Spring and LLM tooling, or rotate it.
- `SS` stat strip: consider `0.9851 ROC-AUC · 147 TPS ledger · +69% Recall@1 · 100+ led`.
- `githubStats`: change PUBLIC REPOSITORIES from 18 to **28** and ANNUAL CONTRIBUTIONS from "370+" to **~855**. Better, compute both at build time. "RESEARCH CITATIONS 15+" can't be verified (Scholar blocked me), so please confirm it or remove it.
- Language mix: add Java, which is now significant.
- Status: "Open to Software Roles & Internships · 2026". Change it to **2027**, or state the target (e.g. "Summer 2027 SWE internships").
- `siteUrl`: set it to **https://devansh.qzz.io** (your live custom domain). Also update `NEXT_PUBLIC_SITE_URL`, the sitemap and robots, and add a `CNAME` if Pages serves the domain.

## 7. Live-stat fallbacks (hard-coded in the blueprint)

The fallback numbers render when the APIs fail; the LeetCode API returned 429 during this audit.
- LeetCode: 37 solved / 23 / 12 / 2 → **57 solved (33 E / 22 M / 2 H)**, 37 active days, 13-day max streak, contest rating 1,480.
- CodeChef: 1414 / peak 1425 / Starters 262 → **1415 / peak 1453 / Starters 265, rank 1506**. The cron updates `codechef.json`, but the inline fallback is stale.
- GitHub contributions fallback is 888; GitHub now shows 855.

## 8. Resume, SEO, footer

- `public/resume.pdf` dates from **May 29, 2026** and predates LegalIQ, Vivek, LedgerSwitch, the InterSys paper and the new certifications. Regenerate it from the resume site, and also `resume.docx`.
- Blueprint meta: add OG/Twitter tags, a canonical URL to devansh.qzz.io, and Person JSON-LD with `sameAs` links (GitHub, LinkedIn, ORCID, Scholar, LeetCode, CodeChef).
- Footer "Work" list: update it to the new featured set. Add a CodeChef link to the contact row.
- README.md: the project list and "6-sheet" description should match the new content.

## 9. Off-site hygiene (outside this repo)

- GitHub bio ("Hey there, here's a declaration int j;") and the 🌴 "On vacation" status: replace them with a one-line pitch and a link to devansh.qzz.io.
- Add descriptions and topics to the pinned repos. Most have none.
- Add a README to SatyaLabel. Fix the cryptoflow README clone URL, which says `your-username`.
- Consider renaming `vivek` and `Ai-Legal-Document-Intelligence-System` to readable names (e.g. `vivek-hate-speech`, `legaliq`).

---

## Suggested execution order

1. **Phase 0**: JSON → blueprint generator (or decide to hand-edit).
2. **Phases 1–5**: content edits in the JSON. Answer the open questions below first.
3. **Phases 6–7**: profile, stats and fallbacks.
4. **Phase 8**: resume PDF, SEO and README.
5. Verify: `npm run build`, open the blueprint and `/projects`, click every link, then check mobile.

## Open questions for you

1. BuildIt: Noida or Gurugram? End date Jun or Jul 2026?
2. Raahi end date: Dec 2025 or Mar 2026?
3. Fraud paper venue: IEEE Access? Is the CryptoFlow arXiv preprint live (and what's the link)?
4. Is "15+ research citations" real?
5. Status line: what are you open to now (e.g. Summer 2027 internships / full-time)?
6. LinkedIn: anything there that isn't on the resume site (recommendations, honors, volunteering)? Sign in to LinkedIn in the in-app browser and I'll diff it.

---

## Status (2026-12-10)

Phases 0–9 complete. Phase 9 outcome: GitHub bio + website set, vacation status cleared,
descriptions/topics on mari, Ledger-Switch, legaliq, vivek-hate-speech, cryptoflow, SatyaLabel,
EduSupervision; SatyaLabel root README added; cryptoflow README clone URL/citation fixed;
`vivek` → `vivek-hate-speech` and `Ai-Legal-Document-Intelligence-System` → `legaliq`
(GitHub redirects the old URLs).
