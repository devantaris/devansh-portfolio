---
name: Devansh Kumar — Gallery
description: A backend engineer's portfolio hung as a solo exhibition on a bright gallery wall.
colors:
  dot: "#d81e1e"
  ink: "#121212"
  ink-2: "#474745"
  ink-3: "#6b6b68"
  wall: "#f7f7f5"
  wall-2: "#efefec"
  line: "rgba(18, 18, 18, .14)"
  line-2: "rgba(18, 18, 18, .28)"
  print-mat: "#ffffff"
  paint: "#f4f2ec"
  c-navy: "#1d2742"
  c-oxblood: "#5a1515"
  c-forest: "#123d2c"
  c-charcoal: "#353533"
  c-indigo: "#2b2250"
  c-black: "#161616"
typography:
  display:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(56px, min(8.6vw, 15.5vh), 132px)"
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.045em"
  display-opening:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(48px, 6.7vw, 96px)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.04em"
  subtitle:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(30px, min(3.6vw, 6vh), 52px)"
    fontWeight: 300
    lineHeight: 1.06
    letterSpacing: "-0.028em"
  numeral:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(56px, 7vw, 96px)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.045em"
    fontFeature: "'tnum' 1"
  headline:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(36px, 4.4vw, 60px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  canvas-figure:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "15cqi"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.03em"
    fontFeature: "'tnum' 1"
  lede:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  title-tour:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'ss01'"
  small:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.08em"
rounded:
  square: "0px"
  dot: "50%"
spacing:
  margin: "clamp(24px, 5.6vw, 104px)"
  gutter: "clamp(16px, 2vw, 28px)"
  s1: "8px"
  s2: "16px"
  s3: "24px"
  s4: "32px"
  s5: "48px"
  s6: "72px"
  s7: "112px"
  s8: "168px"
  bar-h: "64px"
  mat: "clamp(14px, 2.2vw, 30px)"
components:
  button:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.square}"
    padding: "0 20px"
    height: "44px"
  button-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
    typography: "{typography.small}"
    rounded: "{rounded.square}"
    padding: "0 20px"
    height: "44px"
  button-solid-hover:
    textColor: "{colors.ink}"
  wall-label:
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    width: "34ch"
  canvas:
    backgroundColor: "{colors.c-black}"
    textColor: "{colors.paint}"
    typography: "{typography.canvas-figure}"
    rounded: "{rounded.square}"
  print:
    backgroundColor: "{colors.print-mat}"
    rounded: "{rounded.square}"
    padding: "{spacing.mat}"
  red-dot:
    backgroundColor: "{colors.dot}"
    rounded: "{rounded.dot}"
    size: "0.62em"
  keypad-key:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    size: "48px"
  keypad-key-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall}"
  tour-row:
    textColor: "{colors.ink}"
    typography: "{typography.title-tour}"
    padding: "clamp(8px, 1.2vh, 12px) 0"
  floor-plan-room:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    height: "16px"
  floor-plan-room-current:
    textColor: "{colors.ink}"
  floor-plan-dot:
    backgroundColor: "{colors.dot}"
    rounded: "{rounded.dot}"
    size: "7px"
  top-bar:
    backgroundColor: "{colors.wall}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    height: "{spacing.bar-h}"
---

# Design System: Devansh Kumar — Gallery

## Overview

**Creative North Star: "The Solo Exhibition"**

The site uses the bright off-white gallery aesthetic for the landing page (`/`) and recruiter view (`/recruiter/`). The landing page presents the name, SDE & Applied ML positioning, and a 5-view keypad (`Choose a view`). The recruiter portfolio is structured as six clearly segmented sections separated by full-width rules and alternating wall tones (`#f7f7f5` and `#efefec`): Overview (portrait + bio + facts + quick links), `01` Selected Work (horizontal walk + More Projects), `02` Experience (timeline + consolidated IEEE photo strip), `03` Papers & Publications, `04` Certifications, `05` Technical Stack, and `06` Contact. Each flagship project hangs as a monochrome canvas with one real metric painted on it beside a crisp facts label. Photographs are matted silver prints that develop to colour on hover or focus.

The room does nearly all the work. The wall is a cool off-white, the lettering is near-black vinyl in a single grotesk, set small and exact, and there is a lot of empty wall. Only hung works sit off the wall: canvases and prints cast a soft gallery shadow, lit from the upper left. Everything else is flat. Text, lists and chrome are lettered straight onto the wall, and blocks are grouped by the 12-column grid, a single 1px rule and space, never by boxes. The one colour outside the paintings is the red "sold" dot. It marks availability and where you are in the floor plan.

Motion makes the room feel physical. The lights come up when the page loads, a soft spotlight follows the pointer, canvases settle on their wire, wall-label lines fade up one at a time, prints develop, and in Room I the wall slides past while the visitor stays still. All of it is extra: with reduced motion the page is the same readable document.

The four persona views each have their own world and are not governed by this file: /engineer/ (transit map), /student/ (game overworld), /client/ (assembly manual) and /explore/ (cosmos). Each is documented in `.planning/surfaces/<id>.md`. The earlier Blueprint world is archived at /blueprint/ and recorded at the end of this file.

**Key Characteristics:**
- A bright, cool gallery wall (#f7f7f5) with near-black lettering and a lot of empty space.
- One typeface, Hanken Grotesk, from 300 to 700 weight. Hierarchy comes from size and weight, never from a second family.
- A strict 12-column grid with fluid margins. Nested grids reuse the same gutter, so every line falls on a page column.
- Projects as 4:3 monochrome canvases, each with one real figure painted in off-white.
- Matted silver prints that develop to colour on hover and focus.
- The red dot is the only accent.
- Only works cast shadows. Nothing is a card.

## Colors

A colourless room: wall white, vinyl black and two greys, with six deep canvas grounds and one red dot.

### Primary
- **Sold-Dot Red** (#d81e1e): The only accent, and it only ever appears as a dot. It marks availability ("Available 2027") on the opening wall and at the exit, the "Now showing" status and now-playing tour on the landing page, the "Last visit" marker on a tour, and the visitor's position in the floor plan.

### Neutral
- **Vinyl Black** (#121212): All headings, wall-label titles and values, button borders and solid fills, the 1px ink rule that opens a list or a guide, text selection and focus outlines.
- **Graphite** (#474745): Secondary reading text: statements, the subtitle, wall-label year, meta and body, list venues, room numbers ("Room I —").
- **Label Grey** (#6b6b68): Metadata keys, the small uppercase label voice, tour audiences, floor-plan room numbers. At 5.2:1 on the wall it is the lightest colour text may take.
- **Gallery White** (#f7f7f5): The wall: page background, top bar, keypad keys, the theme colour.
- **Shadowed Wall** (#efefec): Alternating section background for `02` Experience, `04` Certifications, and `06` Contact (and subtle surface shift).
- **Hairline / Rule** (ink at 14% and 28% alpha): Hairlines are list dividers, the scrolled bar edge and the walk progress line. Rules are year dividers, floor-plan room walls and the scrollbar.
- **Print Mat** (#ffffff): The mat around every photograph.

### Canvas Grounds
One ground per work, used only as the field of a canvas: **Navy** (#1d2742), **Oxblood** (#5a1515), **Forest** (#123d2c), **Charcoal** (#353533), **Indigo** (#2b2250), **Black** (#161616, the default). The figure on each is **Canvas Paint** (#f4f2ec), a warm off-white. These colours never leave the canvas.

### Named Rules
**The Sold Dot Rule.** Red is a dot and only a dot: a .62em circle beside text, or the 7px marker in the floor plan. Red text, red fills, red borders and red links do not exist. It always means "available", "now" or "you are here".

**The Lightest Grey Rule.** No text is lighter than Label Grey (#6b6b68). Hierarchy uses the three inks (black, graphite, label grey) and stops there.

**The Grounds Stay On Canvas Rule.** The six canvas colours are paint, not palette. They never colour a section, a button or a word.

## Typography

**Display Font:** Hanken Grotesk, variable 300–700 (with 'Helvetica Neue', Arial, sans-serif)
**Body Font:** Hanken Grotesk, with stylistic set `ss01` on the body
**Label/Mono Font:** none. Labels are Hanken Grotesk at 12px, uppercase and tracked.

**Character:** Gallery vinyl: one neutral grotesk cut tight at large sizes (negative tracking down to -0.045em) and set small, plain and exact for labels and facts. Weight carries tone. Light 300 is for the subtitle, the room numbers and the year numerals. Bold 700 is for wall-label titles and the mark.

### Hierarchy
- **Display** (600, clamp(56px, min(8.6vw, 15.5vh), 132px), line-height 0.9, -0.045em): The exhibition title on the entrance wall, set on two lines. The viewport-height cap keeps the entrance wall to one screen.
- **Display Opening** (500, clamp(48px, 6.7vw, 96px), line-height 0.9, -0.04em): The name on the recruiter opening wall, trimmed to cap height so it aligns with the top of the print.
- **Subtitle** (300, clamp(30px, min(3.6vw, 6vh), 52px), line-height 1.06): The line under the exhibition title, in graphite, max 13em, balanced.
- **Numeral** (300, clamp(56px, 7vw, 96px), line-height 1, tabular): The year numerals in the chronology, sticky beside the roles.
- **Headline** (500, clamp(36px, 4.4vw, 60px), line-height 1.04, -0.03em): Room titles. The room number before the name is set in 300 graphite ("Room II —").
- **Canvas Figure** (500, 15% of the canvas width, line-height 0.95, -0.03em, tabular): The one figure painted on a canvas.
- **Lede** (400, 20px, line-height 1.45, max 42ch): The single statement on the opening wall.
- **Title** (700, 16px, line-height 1.3): Wall-label titles, chronology roles and list heads ("Writings", "Also in the collection").
- **Tour title** (600, 18px, line-height 1.25): Tour names on the audio guide.
- **Body** (400, 16px, line-height 1.6, max 36–62ch): Statements, entries and the exit status. Materials values run at 18px, max 70ch.
- **Small** (400, 14px, line-height 1.5): Wall-label text, venues, dates, top-bar links and button lettering (600).
- **Label** (500, 12px, 0.08em, uppercase, label grey): The label voice: exhibition dates, "Now showing", "Press 1 – 5", floor-plan rooms (11px, 600, 0.06em).

### Named Rules
**The Single Typeface Rule.** Hanken Grotesk is the only family. No monospace, no serif, no display face. Tabular figures handle numbers.

**The Small And Exact Rule.** Facts are set small (14–16px) and plain, like a wall label. Size is saved for a few things: the title, the room names, the year numerals and the figure on each canvas.

## Layout

Every block sits on one **12-column grid**, with fluid side margins of clamp(24px, 5.6vw, 104px) and a gutter of clamp(16px, 2vw, 28px). Nested grids repeat the same gutter, so their lines fall on the page's columns. Spacing follows an 8-point scale (8 / 16 / 24 / 32 / 48 / 72 / 112 / 168px). Sections on the recruiter view are separated by a full-width 1px rule (`--line-2`), alternating `#f7f7f5` / `#efefec` grounds, and 72px vertical padding (`--s6`), with 112px (`--s7`) on larger breaks.

- **Entrance wall (landing):** one 100svh viewport in three rows: the top bar, the wall and the floor line. The title takes columns 1–7 at the top left. The statement takes columns 1–4, sitting on the bottom of the wall. The audio guide takes columns 8–12 and is aligned to the bottom. The rest stays empty.
- **Overview (recruiter):** the portrait print takes columns 1–4. The name and statement take columns 6–12 at the print's top edge, and the facts, actions and quick profile links sit at its bottom edge. A fixed 64px top bar holds the mark (columns 1–3), section links (`Work`, `Experience`, `Papers`, `Certs`, `Stack`, `Contact` in columns 4–8) and site links (columns 9–12).
- **Works:** the canvas takes columns 1–6 and the wall label 8–11, aligned to the bottom. In the horizontal walk, the canvas is 5 columns wide, capped by viewport height at a 4:3 ratio. The label is 3 columns, and works are 2 columns plus 3 gutters apart.
- **Ruled lists** (also in the collection, writings, certificates, materials): a 3-column head on the left and a 9-column list on the right.
- **Chronology:** the year numeral takes columns 1–4 and stays sticky, with entries in columns 5–12. A print takes entry columns 6–8.
- **Breakpoints:** the landing page restacks at 1100px and goes to one column at 760px. The recruiter page shortens bar labels at 1279px, switches to one reading column with the floor plan as a fixed 60px rail along the bottom at 1023px, and gives the prints full width at 599px. The horizontal walk runs only at ≥1024px wide and between 620px and 1600px tall, with motion allowed.

## Elevation & Depth

The wall is flat. Only hung works leave it: canvases and matted prints cast one soft, offset gallery shadow that falls right and down, as if lit from the upper left. While a canvas is still settling on its wire it hangs a little lower and tilted, with a lighter shadow. Chrome gets only hairline edges: the top bar shows a 1px rule once the page scrolls, and the mobile floor-plan rail has a 1px rule on its top edge. Light on the wall comes from the spotlight, a soft-light radial gradient that follows the pointer, not from elevation.

### Shadow Vocabulary
- **Hung work** (`0 1px 1px rgba(0,0,0,.06), 6px 14px 28px -10px rgba(0,0,0,.32), 18px 38px 60px -30px rgba(0,0,0,.28)`): Every canvas and every print, at rest.
- **Hanging** (`0 1px 1px rgba(0,0,0,.05), 10px 26px 40px -14px rgba(0,0,0,.26)`): A canvas before it settles. It eases to the hung-work shadow.
- **Bar edge** (`0 1px 0 var(--line)`): The fixed top bar after the first 8px of scroll. The mobile floor-plan rail uses the same value upward.

### Named Rules
**The Only Works Cast Shadows Rule.** A shadow means "this hangs on the wall". Canvases and prints have one. Labels, lists, buttons and chrome never do.

**The No Card Rule.** Nothing on the wall is boxed. Grouping comes from the grid, a 1px rule and empty wall. A bordered or shaded container around content breaks the room.

## Shapes

Every corner is square (0px). The only circles are the red dots. Lines are 1px: Vinyl Black for the rule that opens a list, a guide or a heading, a 14% hairline between rows, and a 28% rule for year dividers and floor-plan rooms. Canvases are 4:3. Each one has a faint woven texture and a soft highlight towards the top left. Photographs are cropped to their print and sit inside a white mat.

## Components

### Wall Label
The museum label that sits beside every work, and the system's voice for facts.
- **Structure:** title (Title, 700, 16px), year line (graphite), a definition list ("Medium", "Dimensions") with a 7.5em key column (6.6em beside a canvas), keys in label grey and values with tabular numbers, a short text in graphite, then links in 600 with an underline that thickens to 2px on hover.
- **Measure:** 14px, line-height 1.5, max 34ch. The opening-wall facts reuse the same list at 16px with a 7em key column.
- **Motion:** the lines fade up 7px, one after another (0.7s, 75ms apart, after a 120ms delay) once 20% of the label is in view.

### Canvas
One work, one figure. A 4:3 square-cornered field in one canvas ground with the figure painted in Canvas Paint. A small uppercase unit can sit under the figure (11–13px, 0.12em, 78% opacity). It casts the hung-work shadow and carries a woven texture and highlight. It is decorative (`aria-hidden`), and the figure appears again in the label's "Dimensions" line. A canvas arrives hanging: lifted 12–14px and rotated -0.7° or 0.6° (alternating), then it settles over 1.25s on the hang ease, which overshoots slightly.

### Print with Develop
A matted silver-gelatin photograph. A white mat (clamp(14px, 2.2vw, 30px), or 10–18px for the smaller award print) holds the black-and-white image. A colour copy is stacked exactly over it at 0 opacity and develops in over 1.4s on hover or `:focus-within`. Prints take keyboard focus (`tabindex="0"`, outline offset 6px), so keyboard and touch visitors can develop them too. Each print has a wall label under it.

### Red Dot
A .62em circle in Sold-Dot Red, set inline just above the baseline before the words it qualifies ("Available 2027", "Now showing", "Last visit"). In the floor plan it is a 7px marker that walks through the rooms.

### Buttons
Wall vinyl. A plain rectangle with a 1px rule and no ornament.
- **Shape:** square (0px), 1px Vinyl Black border, at least 44px tall, 0 20px padding, Small type at 600 with 0.01em tracking.
- **Outline (default):** transparent, ink text. On hover it fills ink and the text turns wall white (0.3s, standard ease).
- **Solid (primary):** ink fill with wall-white text, for the first action on a wall ("Walk the works", "Download the catalogue"). On hover it inverts to outline.
- **Trailing icon:** 14px inline SVG, stroke 1.4. It nudges 3px forward on hover (0.4s), or 2px down for a download or scroll-down arrow.
- **Focus:** 2px ink outline, 4px offset (global).

### Keypad Tour Row (audio guide)
The landing page's chooser, styled as a gallery audio-guide keypad.
- **Panel:** a head with "Audio guide" (12px, 600, uppercase) and "Press 1 – 5" in the label voice, over a 1px ink rule. Five ruled rows follow, separated by hairlines.
- **Row:** a three-column grid (48px key, text, arrow) with a 24px gap. The tour name is Tour title type, the audience is Small in label grey, and the arrow is an 18px stroke arrow that moves 4px forward and darkens on hover or focus (0.45s).
- **Key:** a 48px square with a 1px ink border, a wall-white face and a 22px numeral (500, tabular). At rest it stands 2px proud of its base. Hover and focus fill it with ink. Pressing it sinks it flush (0.12s), and the page navigates 340ms later. The number keys 1–5 press the matching key from anywhere on the page. With reduced motion, navigation is immediate.
- **Now playing:** on hover or focus, the chosen tour's wall label (red dot, "Tour n · name", one line of description) slides up above the panel (0.45s fade, 0.6s rise). It is hidden at 760px and below.
- **Last visit:** the previous choice, stored in `localStorage` under `dk-persona`, carries a dot and a "Last visit" label.

### Floor-Plan Minimap
The recruiter page's navigation: the show drawn as a plan.
- **Rooms:** five boxes in a row (Works, Chronology, Writings, Materials, Exit). Each is 16px tall with a 1px rule border, and neighbours share walls (-1px overlap). Widths are weighted by the size of each room (2.6 / 1.5 / 1.5 / 1.1 / 1.15). Gaps in the end walls mark the entrance and the exit.
- **Labels:** room numerals under each box (11px, 600, 0.06em, uppercase, label grey), with the full room name for screen readers.
- **States:** hover darkens the label and fills the box with Shadowed Wall. The current room (`aria-current="location"`) has an ink label and a label-grey border.
- **Dot:** the 7px red dot moves through the plan in proportion to scroll position, including through the horizontal walk.
- **Mobile (≤1023px):** a fixed 60px rail along the bottom with a hairline top edge, max 420px wide, safe-area aware.

### Horizontal Walk
Room I on a desktop: the visitor stays put while the wall slides past. The section is as tall as the viewport plus the track's overflow. Inside it, a sticky frame of 100svh holds the room title, the track and a 1px progress line that fills with ink from the left. The track's position is eased towards the scroll position (factor 0.16 per frame) while pinned, and snaps into place otherwise. Focusing a link on a work that is out of view moves straight to it. Works are revealed by their position on the wall, not by intersection. On narrow screens, short screens and with reduced motion, the room is a vertical hang with 72–112px between works.

### Spotlight
A fixed, pointer-following radial light (560 × 460px, white from 55% down to 0, `mix-blend-mode: soft-light`). On the landing page it sits behind the content and follows the pointer with easing. On the recruiter page it sits above the works and below the chrome (z 20), and fades in to 0.9 on the first pointer move. It is absent on touch devices and with reduced motion.

### Top Bar
The mark ("Devansh Kumar", 700, 14–15px) on the left and plain text links on the right (Small): Catalogue (PDF), Contact, and on the recruiter page All views. Links underline on hover. On the recruiter page the bar is fixed at 64px on a wall-white background and gains the bar-edge hairline when the page scrolls. Below 1024px it scrolls away with the page.

### Lights On
On first load a near-black veil lifts off the page in about a second, with a brief flicker as the banks of lights come on. Content stays readable underneath. The recruiter page plays it once per session.

## Do's and Don'ts

### Do:
- **Do** place every block on the 12-column grid with the shared margin (clamp(24px, 5.6vw, 104px)) and gutter (clamp(16px, 2vw, 28px)), and make nested grids reuse the gutter so their lines fall on page columns.
- **Do** space on the 8-point scale (8 / 16 / 24 / 32 / 48 / 72 / 112 / 168px), and give rooms 168px of empty wall between them.
- **Do** present a project as a canvas plus a wall label: one real figure on the canvas, and the facts (title, year, Medium, Dimensions, short text, links) on the label.
- **Do** present photographs as matted silver prints that develop to colour on hover and focus, and make them focusable.
- **Do** keep the red dot for availability, the current or now-playing item, and the visitor's position.
- **Do** use Vinyl Black for the 1px rule that opens a list and 14% hairlines between rows.
- **Do** use the standard ease (cubic-bezier(.2, .7, .1, 1)) for state changes, and the hang ease (cubic-bezier(.34, 1.36, .5, 1)) only for canvases settling.
- **Do** make every piece of motion optional: the page must read completely with `prefers-reduced-motion: reduce` and without JavaScript.

### Don't:
- **Don't** put content in cards, panels or bordered boxes. Group with the grid, a 1px rule and space.
- **Don't** give anything but a canvas or a print a shadow.
- **Don't** use red as text, a fill, a border or a link colour, and don't add a second accent.
- **Don't** introduce a second typeface. Hanken Grotesk carries display, body and labels.
- **Don't** set text lighter than Label Grey (#6b6b68).
- **Don't** round corners. The only circles are the dots.
- **Don't** use the canvas grounds outside a canvas.

## Archived system: Blueprint (served at /blueprint/)

The previous world, kept as a "previous exhibition" and served from `public/blueprint.html` at /blueprint/. It is frozen. New surfaces must not draw from it. The Blueprint gateway (issue register) and drafting pages are retired along with their components (Issue Register Row, purpose chips, Drafting Plate).

**North Star: "The Issued Drawing Set."** Each section is a sheet from an engineer's drawing set on warm blueprint paper under a blue grid of 20px and 100px squares. The sheet has a 1px rule-blue frame inset 10px from the viewport, zone rulers (1–6 across the top, A–F down the side) and a title block with a revision code. Navy ink rules the structure and drafting blue annotates. Highlighter yellow and stamp red are spot inks: a swipe behind a key word, and a rubber stamp for a verified state. A night theme turns the sheet into a cyanotype. It is stored in `localStorage` under `dk-theme`.

### Tokens
```yaml
colors:            # light / night, via --bg --ink --blue --ln --lm --l2 --hi --st
  paper: "#f1ede2"           # night-paper: "#0b2a73"
  ink: "#14213d"             # night-ink:   "#f3f6ff"
  drafting-blue: "#2748c9"   # night-blue:  "#9db9ff"
  highlighter: "#ffd60a"     # same in both themes; text on it is always #14213d
  stamp-red: "#d7263d"       # night-stamp: "#ff6b7d"
  grid-minor: "rgba(39,72,201,.1)"   # night: rgba(157,185,255,.1)
  grid-major: "rgba(39,72,201,.2)"   # night: rgba(157,185,255,.2)
  rule: "rgba(39,72,201,.5)"         # night: rgba(157,185,255,.55)
  iso-top: "#fbf9f2"   # night: "#3a5fc9"
  iso-left: "#d9dff5"  # night: "#2849a6"
  iso-right: "#aebbe8" # night: "#1a3680"
typography:
  display:  { fontFamily: "Archivo, 'Arial Narrow', Impact, sans-serif", fontSize: "clamp(66px, min(20vw, 31vh), 310px)", fontWeight: 800, lineHeight: 0.8, fontVariation: "'wdth' 62" }
  headline: { fontFamily: "Archivo", fontSize: "clamp(52px, 10.5vw, 160px)", fontWeight: 800, lineHeight: 0.84, fontVariation: "'wdth' 62" }
  title:    { fontFamily: "Archivo", fontSize: "clamp(28px, 4.2vw, 56px)", fontWeight: 800, lineHeight: 0.88, fontVariation: "'wdth' 62" }
  figure:   { fontFamily: "Archivo", fontSize: "40px", fontWeight: 800, lineHeight: 1, fontVariation: "'wdth' 75" }
  stamp:    { fontFamily: "Archivo, Impact, sans-serif", fontSize: "22px", fontWeight: 800, letterSpacing: "0.1em", fontVariation: "'wdth' 75" }
  body:     { fontFamily: "'DM Mono', ui-monospace, Menlo, monospace", fontSize: "13px", fontWeight: 400, lineHeight: 1.5 }
  label:    { fontFamily: "'DM Mono'", fontSize: "11px", fontWeight: 400, letterSpacing: "0.16em" }   # label-sm 10.5px/500/0.14em
  ruler:    { fontFamily: "'DM Mono'", fontSize: "9px", letterSpacing: "0.1em" }
rounded: { square: "0px" }
spacing: { frame-inset: "10px", grid-minor: "20px", grid-major: "100px", page-gutter: "clamp(26px, 4vw, 56px)", sheet-gutter: "clamp(26px, 5vw, 72px)", sheet-block: "clamp(80px, 14vh, 150px)", card-pad: "20px", gaps: "6 / 8 / 10 / 14px" }
```

### Components still served
- **Buttons:** square, 1.5px navy border, uppercase mono label. The top-bar button (38px) inverts to ink on hover. The action button (44–46px) fills highlighter yellow with fixed navy text. The solid button is filled navy. Focus is a 2px drafting-blue outline at a 3px offset.
- **Figure card:** square, paper fill, 1.5px ink border, 20px padding. A "Fig. 0n" header strip sits over a 1px rule-blue line.
- **Title block:** a 1.5px ink frame on paper with 10.5px uppercase rows. The 98px field-name column is drafting blue, separated by 1px rule-blue hairlines.
- **Stamp:** a 3px stamp-red border, Archivo 800 at 22px, rotated -9°, on a paper knockout. It thumps in from scale 3.4 at -32° (320ms, power4.in) and shakes the page 6px five times.
- **Tags and status pills:** tags have a 1px rule-blue border and 2px 8px padding. "Published" is a highlighter fill with a navy border. "Under review" has a dashed stamp-red border.
- **Dimension line, scroll rail, contact modal, timeline and GitHub heatmap.** The heatmap borrows GitHub's green scale for that one chart only.

### Rules it kept
Square corners only. Depth is drawn with line weight (1.5px ink over 1px blue) rather than with shadows. Dashed lines mean pending and solid lines mean issued. Yellow and red are spot inks, never backgrounds. Archivo is set only at 800, condensed and uppercase, and DM Mono carries every other word. Text on highlighter yellow is always #14213d. The shared mobile breakpoint is 760px, with compaction at 540, 440 and 400px.
