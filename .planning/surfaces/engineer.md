# Surface brief — Engineer view (`/engineer/`)

Scope: the developer-facing view of the portfolio — how the systems are built, where they bend, what the numbers were. Mode: Experience (the work leads). Audience: engineers/developers (peers, senior engineers screening a candidate). Action: understand one system deeply, then open its repo.
Content truth: only facts from the repos' READMEs and data/projects.json. Diagrams may simplify; numbers are never invented.
Decision (user, 2026-12-10): Transit map world.

## Direction contract

THESIS: Every system is a metro line and every request is a train — architecture you watch running, not boxes and arrows. Refuses the dark-terminal "hacker" dev portfolio and the docs-site clone.

OWN-WORLD: Vignelli/Beck transit diagram: warm-white map ground, thick 45°/90° route lines in saturated line colours (one per system), white station discs with black rims, interchange capsules, a neo-grotesk signage face set tight; route bullets (circled letters) as the icon system; black information panels like platform signage.

STORY: The visitor sees all systems running at once, picks a line, rides a request through its stations (each station = a real component with its job and trade-off), triggers a failure, watches the system respond, then opens the repo.

FIRST VIEWPORT: Full-bleed network map with live trains on every line; line legend as route bullets; headline set as a station-name board; primary action "Ride a line".

FORM: Transit diagram (position 1 of 7: transit map > datasheet > PCB > die shot > flame graph > packet capture > RFC). seed: none (roll not executed: launcher withheld; directions derived by hand, user chose)

Signature interaction: "Signal failure" — on LedgerSwitch, degrade PSP_A; trains back up, circuit breaker trips, traffic reroutes to PSP_B within ~10s (mirrors the README's failover demo: 96.4% captured vs 87.7% PSP success). MARI: low-confidence trains divert to the ABSTAIN siding.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
