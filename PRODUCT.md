# Product — devansh.qzz.io

Personal portfolio of **Devansh Kumar**: B.Tech CSE at Bennett University (2028), backend engineer and applied-ML builder (fraud decisioning, payment ledgers, legal RAG, secure pipelines), former IEEE Student Branch Chairperson. Open to SWE roles and internships for 2027.

## Surfaces

| Route | Surface | Mode |
|---|---|---|
| `/` | **Visitor gateway**: "Who's visiting?" issue register with five doors | Persuade |
| `/recruiter/` | **Blueprint**: the full portfolio (work, code activity, research, path, contact) | Experience |
| `/engineer/`, `/student/`, `/client/`, `/explore/` | **In drafting**: honest coming-soon sheets for views not built yet | Persuade |
| `/projects/` | Next.js project archive | Read |

## Audiences

1. **Recruiter / hiring manager**: needs proof of shipped work, experience, resume and contact, fast. Live today (the Blueprint).
2. **Engineer / developer**: wants architecture, trade-offs and code. In drafting.
3. **Fellow student / junior**: wants the path, resources and lessons. In drafting.
4. **Client (freelance)**: wants scope, process and a way to start a project. In drafting.
5. **Curious visitor**: here for the design and the story. In drafting.

"Live" means the persona's door opens a finished design. "In drafting" means a coming-soon sheet that says what the view will hold and still offers the full portfolio, resume and email in one click. One body of work serves every view; no persona gets a separate portfolio.

## Truth and constraints

- Content truth: `data/*.json` (profile, projects, experience, publications, certifications, skills, personas). The HTML is generated from it (`npm run blueprint`, `npm run gateway`).
- Claims must be verifiable from the resume site, repos or publications; team projects are credited as such.
- Static output only. Hosts: Vercel at devansh.qzz.io (root) and GitHub Pages at `devantaris.github.io/devansh-portfolio/` (sub-path), so in-site links stay relative.
- Visual system: see `DESIGN.md` (the Blueprint engineering-drawing world).
