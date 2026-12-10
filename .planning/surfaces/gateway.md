# Surface brief — Visitor gateway (`/`)

Scope: new entry surface in front of the existing Blueprint portfolio, plus "in drafting" (coming soon) pages for personas without a design yet.
Mode: Persuade (visitor decides and acts — pick a door). Established world: Blueprint (`public/blueprint.html`), inherited unchanged.

Audience & job: five visitor types — recruiter/hiring, engineer/developer, fellow student, freelance client, just exploring — each picks why they came and lands on the version of the portfolio made for them. Today only Recruiter is live (the Blueprint); the other four land on an honest "in drafting" sheet that still routes them to the full portfolio, resume and email.
Constraints: one portfolio, many views; no new portfolio content; static HTML; works on Vercel (devansh.qzz.io) and GitHub Pages sub-path; persona list lives in `data/personas.json`.
Decisions (user, 2026-12-10): 5 doors; Blueprint opens for Recruiter; returning visitors see the chooser with their last pick marked.

## Direction contract

THESIS: The entry is the drawing set's issue register: every set of drawings is "issued for" a purpose, and the visitor names theirs. Refuses the category default of a centred "Hi, who are you?" over a row of equal persona cards.

OWN-WORLD: Blueprint paper (#f1ede2) with 20/100px blue grid, inset frame and 1–6 / A–F rulers; ink #14213d, drafting blue #2748c9, highlighter yellow #ffd60a, stamp red #d7263d; Archivo condensed display, DM Mono for register data; 1.5px ink rulings, square corners, no shadows, no cards.

STORY: The visitor learns whose portfolio this is and that it adapts to them, picks the row that matches why they came, sees it stamped "ISSUED", and lands in their view. Coming-soon visitors understand what their view will hold and still reach the full portfolio in one click.

FIRST VIEWPORT: Top bar (mark left; theme + resume right). Upper band: huge condensed "WHO'S VISITING?" left; drawing title block right (project, drawn by, sheet, rev, issue status). Below, full-width ruled register of five rows — purpose code · who (large) · what you'll get · state — the live row first and solid, drafting rows marked dashed. All five rows above the fold at 1440×900; on mobile the register follows the heading.

FORM: Drawing issue register + title block (own derivation, position 1 of 5: register > transmittal letter > sheet index > revision cloud map > stamp rack). seed: none (roll not executed: the Impeccable launcher is a downloaded binary and was deliberately not run; structures were derived by hand)

Signature interaction: choosing a row thumps a red rubber stamp "ISSUED" onto it (scale/rotate settle, ~300ms) before navigating; reduced motion navigates immediately. Hover sweeps the highlighter band across the row, as the Blueprint's `mark` does.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
