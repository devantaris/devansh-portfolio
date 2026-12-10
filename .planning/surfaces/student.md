# Surface brief — Student view (`/student/`)

Scope: the view for fellow students and juniors — the path from first contest to shipping systems, what helped, what to skip. Mode: Experience. Audience: CSE students 1–3 years behind (mostly Indian engineering colleges). Action: follow the path, grab resources, reach out.
Content truth: milestones, dates, ratings and numbers only from data/*.json, public/data/*.json and READMEs. First-person reflections are drafts and must be listed for the owner to confirm.
Decision (user, 2026-12-10): Game overworld world.

## Direction contract

THESIS: The journey is a game overworld you play through — levels are real milestones, loot is real resources, and the next level is visibly yours to unlock. Refuses the vertical dot-timeline "my journey" page.

OWN-WORLD: A hand-built 2D overworld in a crisp pixel/tile language: a winding path across biomes (school town → campus → contest arena → IEEE castle → internship docks → research tower → "you are here"), chunky tile palette with one bright HUD colour, pixel display face for HUD and level names, a readable humanist body face for the actual advice; HUD with XP bar, inventory, level counter.

STORY: The visitor starts at "Level 1", scrolls (or uses arrow keys) to walk the path, each level pops a dialogue box with what happened, what it took and one lesson; loot chests hold resources; the end screen hands the controller to them ("Your turn").

FIRST VIEWPORT: Title-screen moment — the map in parallax behind a "PRESS START" prompt with the player avatar idle on Level 1; HUD already visible; Start begins the walk.

FORM: Game overworld map (position 2 of 7 in the hand-derived list; chosen by the user over the notebook). seed: none (roll not executed: launcher withheld)

Signature interaction: scroll-driven walk — the avatar moves along the path with walk-cycle animation, the camera follows, levels unlock with a burst and a dialogue box; keyboard (←/→, Enter) and touch both drive it.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
