# Surface brief — Gallery world: landing (`/`) and recruiter portfolio (`/recruiter/`)

Scope: redesign of the two main surfaces in one new visual world, replacing the Blueprint (which moves to `/blueprint/` as an archived design). Landing = Persuade (pick a tour). Recruiter = Experience leaning Read (a recruiter must find work, experience, resume, contact in seconds).
Audience: recruiters and hiring managers first; everyone at the landing.
Decisions (user, 2026-12-10): Gallery exhibition world; keep blueprint at /blueprint/; photos are the designer's call (edits allowed): silver-gelatin prints of the owner's portrait and award photo, colour develops on hover.
Content truth: all text from data/*.json (generated in), READMEs for project facts; no invented numbers.

## Direction contract

THESIS: The portfolio is a solo exhibition — every system hangs as a work with a museum wall label, and the visitor walks the show. Refuses the dev-portfolio hero + card grid and the "minimal portfolio" of a name over a list of links.

OWN-WORLD: Bright cool-white gallery wall (#f7f7f5) and concrete-grey floor band; near-black vinyl lettering in one grotesk (Hanken Grotesk), set small and exact; museum wall labels (title bold, year, medium, dimensions, short text) hung on a strict 12-column grid with generous negative space; projects as On Kawara–style monochrome canvases (deep navy, oxblood, forest, charcoal, indigo, black) with their one real figure painted in off-white; the red "sold" dot (#d81e1e) as the only accent, used for availability and the current room; works cast soft, offset gallery shadows; photos as matted silver-gelatin prints.

STORY: Landing: the visitor reads the exhibition title on the entrance wall and chooses an audio-guide tour (1–5) for who they are. Recruiter: the opening wall (portrait + statement + red dot "Available 2027"), Room I Works (canvases with wall labels, walked horizontally), Room II Chronology (years as large numerals, roles beside), Room III Writings & Certificates (vitrine list), Room IV Materials (skills index), Exit with the catalogue (resume PDF) and contact.

FIRST VIEWPORT:
- Landing — entrance wall: exhibition title "Devansh Kumar" with subtitle "Systems that know their limits · 2024—" set large flush-left in the upper-left third; a slim audio-guide keypad block lower-right with five numbered tours (1 Recruiter · 2 Engineer · 3 Student · 4 Client · 5 Explore), keys pressable with 1–5; red dot + "Now showing"; the rest is wall. Primary action: tour 1.
- Recruiter — opening wall: silver portrait print (matted, ~5 columns) left, statement + facts (role, school, availability) right, aligned to the print's top and bottom edges; floor plan minimap bottom-left; catalogue (resume) link top-right.

FORM: Gallery exhibition (position 1 of 3 offered: gallery > Swiss grid > Braun instrument; chosen by the user). seed: none (roll not executed: launcher withheld; user chose from hand-derived directions)

Signature interactions: gallery lighting — the cursor is a soft spotlight on the wall and works brighten as it passes; canvases hang with a weighted settle; prints "develop" from silver to colour on hover/focus; landing keypad keys depress with a click and the chosen tour's wall label slides in before the room opens; Room I is a horizontal walk along one wall (scroll-pinned) with a floor-plan minimap tracking position.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
