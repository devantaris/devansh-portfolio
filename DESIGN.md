---
name: Devantaris Blueprint
description: A backend engineer's portfolio issued as a set of engineering drawings on gridded blueprint paper.
colors:
  paper: "#f1ede2"
  ink: "#14213d"
  drafting-blue: "#2748c9"
  highlighter: "#ffd60a"
  stamp-red: "#d7263d"
  grid-minor: "rgba(39,72,201,.1)"
  grid-major: "rgba(39,72,201,.2)"
  rule: "rgba(39,72,201,.5)"
  iso-top: "#fbf9f2"
  iso-left: "#d9dff5"
  iso-right: "#aebbe8"
  night-paper: "#0b2a73"
  night-ink: "#f3f6ff"
  night-blue: "#9db9ff"
  night-stamp: "#ff6b7d"
  night-grid-minor: "rgba(157,185,255,.1)"
  night-grid-major: "rgba(157,185,255,.2)"
  night-rule: "rgba(157,185,255,.55)"
  night-iso-top: "#3a5fc9"
  night-iso-left: "#2849a6"
  night-iso-right: "#1a3680"
typography:
  display:
    fontFamily: "Archivo, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(66px, min(20vw, 31vh), 310px)"
    fontWeight: 800
    lineHeight: 0.8
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(52px, 10.5vw, 160px)"
    fontWeight: 800
    lineHeight: 0.84
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, 'Arial Narrow', Impact, sans-serif"
    fontSize: "clamp(28px, 4.2vw, 56px)"
    fontWeight: 800
    lineHeight: 0.88
    fontVariation: "'wdth' 62"
  title-row:
    fontFamily: "Archivo, 'Arial Narrow', sans-serif"
    fontSize: "clamp(24px, 2.3vw, 34px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "0.005em"
    fontVariation: "'wdth' 75"
  figure:
    fontFamily: "Archivo, 'Arial Narrow', Impact, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 75"
  stamp:
    fontFamily: "Archivo, Impact, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.1em"
    fontVariation: "'wdth' 75"
  body:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  lede:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "11px"
    fontWeight: 400
    letterSpacing: "0.16em"
  label-sm:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "10.5px"
    fontWeight: 500
    letterSpacing: "0.14em"
  ruler:
    fontFamily: "'DM Mono', ui-monospace, Menlo, monospace"
    fontSize: "9px"
    fontWeight: 400
    letterSpacing: "0.1em"
rounded:
  square: "0px"
spacing:
  frame-inset: "10px"
  grid-minor: "20px"
  grid-major: "100px"
  page-gutter: "clamp(26px, 4vw, 56px)"
  sheet-gutter: "clamp(26px, 5vw, 72px)"
  sheet-block: "clamp(80px, 14vh, 150px)"
  gap-xs: "6px"
  gap-sm: "8px"
  gap-md: "10px"
  gap-lg: "14px"
  card-pad: "20px"
components:
  button-top:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 16px"
    height: "38px"
  button-top-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  button-action:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 18px"
    height: "44px"
  button-action-hover:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
  button-solid:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 18px"
    height: "44px"
  button-solid-hover:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
  chip-purpose:
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.square}"
    padding: "5px 10px"
  chip-tag:
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.square}"
    padding: "2px 8px"
  pill-issued:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    padding: "5px 12px"
  pill-under-review:
    textColor: "{colors.stamp-red}"
    typography: "{typography.label-sm}"
    padding: "5px 12px"
  title-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.square}"
  title-block-label:
    textColor: "{colors.drafting-blue}"
    width: "96px"
    padding: "7px 10px"
  stamp:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.stamp-red}"
    typography: "{typography.stamp}"
    rounded: "{rounded.square}"
    padding: "3px 14px"
  register-row:
    textColor: "{colors.ink}"
    height: "clamp(64px, 8.2vh, 80px)"
    padding: "10px 14px 10px 0"
  register-row-hover:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
  figure-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "{spacing.card-pad}"
  top-bar:
    textColor: "{colors.drafting-blue}"
    typography: "{typography.label}"
  monogram:
    textColor: "{colors.ink}"
    size: "34px"
---

# Design System: Devantaris Blueprint

## Overview

**Creative North Star: "The Issued Drawing Set"**

Every page is a sheet from one engineer's drawing set. It is laid on warm blueprint paper under a two-weight blue grid, boxed by an inset border frame with 1–6 / A–F zone rulers. Pages are numbered as sheets ("Sheet 02 / 06", "Sheet 00 · Issue register") and signed with a title block and a revision code (Rev 2026.D). Each element is something you would find on a real drawing: dimension lines, figure numbers, isometric blocks drawn in construction lines, rubber stamps, revision rows and a register of issued sets. The voice is precise and a little dry. Pages use a monospaced drafting hand for data and a very condensed, heavy uppercase face for anything said out loud.

Three inks do all the work. Navy ink rules the structure. Drafting blue labels and annotates. Highlighter yellow and stamp red are spot inks that mark what matters: a highlighter swipe on the key word, a red stamp when something is verified or issued. The paper stays flat and the corners stay square. Hierarchy comes from ruling weight (1.5px ink against 1px blue hairlines) and the huge jump in scale between condensed display type and 9–13px mono text.

A night theme turns the same sheet into a cyanotype: deep blueprint blue paper with pale ink. It is toggled from the top bar and kept in `localStorage` under `dk-theme`. Highlighter yellow does not change between themes.

**Key Characteristics:**
- Gridded paper, an inset frame and zone rulers on every surface, fixed behind the content.
- Archivo at 800 weight, 62–75% width, uppercase, for display and titles. DM Mono for everything else.
- Uppercase, widely tracked (0.08–0.22em) mono labels in drafting blue.
- Square corners and 1.5px ink rulings. Depth comes from line weight, not elevation.
- Highlighter band and rubber stamp as the only spot accents.
- Motion that draws the sheet: rules extend, strokes draw in, the highlighter sweeps, the stamp thumps.

## Colors

A three-ink drafting palette (navy, drafting blue, paper) with two spot inks, mirrored by a cyanotype night theme.

### Primary
- **Drafting Ink Navy** (#14213d): All text, 1.5px structural rulings, button borders, solid button fills, isometric block outlines. Also the fixed text color on highlighter yellow in both themes.
- **Drafting Blue** (#2748c9): Annotation color. Labels, sheet numbers, the top bar, ruler numerals, title-block field names, dimension lines, focus outlines and construction strokes.

### Secondary
- **Highlighter Yellow** (#ffd60a): The swipe behind a key word (`mark`, the hero surname, the gateway lede name), the hover fill of action buttons and register rows, text selection, the "Published" status pill, pen tips in drawings. Identical in both themes.

### Tertiary
- **Stamp Red** (#d7263d): Reserved for rubber stamps ("Verified", "Issued", "In drafting"), the dashed "Under review" pill, the modal close hover and error states. Night value: **Faded Stamp Pink** (#ff6b7d).

### Neutral
- **Blueprint Paper** (#f1ede2): Page background and the fill behind every component that has to mask the grid (cards, title blocks, buttons, stamps, dimension labels).
- **Grid Minor / Grid Major** (drafting blue at 10% and 20% alpha): The 20px and 100px grid lines.
- **Rule Blue** (drafting blue at 50% alpha): The inset frame, inner hairlines in title blocks, card headers, tag borders, list dividers and the scroll-progress rail.
- **Iso Top / Iso Left / Iso Right** (#fbf9f2 / #d9dff5 / #aebbe8): The three face shades of isometric blocks in the hero drawing and the drafting plate.
- **Night set:** Cyanotype Blue paper (#0b2a73), Night Ink (#f3f6ff), Night Blue (#9db9ff), night grid and rule alphas built on #9db9ff, night iso faces (#3a5fc9 / #2849a6 / #1a3680).

### Named Rules
**The Fixed Ink On Yellow Rule.** Text that sits on highlighter yellow is always navy #14213d, hard-coded, never `var(--ink)`. The night theme turns ink pale, and pale text on yellow would disappear.

**The Spot Ink Rule.** Yellow and red are marks, not surfaces. Yellow appears as a swipe or as a hover or active fill. Red appears only as a stamp or a warning. Neither is ever a section background.

**The Heatmap Exception.** The GitHub contribution heatmap uses GitHub's green scale (#9be9a8 to #216e39 in light, #0e4429 to #39d353 in night). It is a borrowed data convention, scoped to that one chart, and is not part of the palette.

## Typography

**Display Font:** Archivo, variable width axis 62–125 and weights 700–900 loaded (with 'Arial Narrow', Impact, sans-serif)
**Body Font:** DM Mono 400/500 (with ui-monospace, Menlo, monospace)
**Label/Mono Font:** DM Mono, the same face set uppercase and tracked

**Character:** Poster-condensed, heavy uppercase lettering against a typewriter-like drafting hand. Headlines read like the title on a drawing sheet. Data reads like the notes in its margin.

### Hierarchy
- **Display** (800, wdth 62, clamp(66px, min(20vw, 31vh), 310px), line-height 0.8): The hero name only. The gateway question uses the same face at clamp(64px, min(9.4vw, 15vh), 136px)/0.82, and drafting sheets use clamp(48px, 6.6vw, 96px)/0.86.
- **Headline** (800, wdth 62, clamp(52px, 10.5vw, 160px), line-height 0.84): Sheet titles. Usually one highlighted word, max-width 11em.
- **Title** (800, wdth 62–75, clamp(28px, 4.2vw, 56px), line-height 0.88): Figure-card titles, timeline entries, revision rows (wdth 72). Register-row names use **Title Row** (wdth 75, clamp(24px, 2.3vw, 34px)/0.95).
- **Figure** (800, wdth 75, 40px, line-height 1): Big numbers in metric strips. Larger stat numerals scale to clamp(46px, 6vw, 84px).
- **Stamp** (800, wdth 75, 22–26px, tracking 0.1–0.14em, uppercase): Rubber-stamp lettering only.
- **Body** (400, 13px, line-height 1.5–1.65): Paragraphs in cards and rows, max-width around 46ch in register rows.
- **Lede** (400, 13.5px, line-height 1.65, max 60–62ch): The single intro paragraph under a gateway or drafting heading.
- **Label** (400–500, 10.5–11px, tracking 0.12–0.16em, uppercase): Top bar, buttons, sheet numbers, title-block fields, captions, chips.
- **Ruler** (9px, tracking 0.1em): Zone numerals and letters along the frame.

### Named Rules
**The Two Hands Rule.** Archivo is only ever 800 weight, condensed (wdth 62–75) and uppercase. DM Mono carries every other word. No third family, and no sentence-case Archivo.

**The Tracked Label Rule.** Anything uppercase and set in mono is tracked at least 0.08em. Field names and annotations are drafting blue; values stay navy ink.

## Layout

Every surface sits on fixed sheet furniture: the grid (20px minor and 100px major cells), a 1px rule-blue frame inset 10px from the viewport, and zone rulers (1–6 across the top, A–F down the left, 9px drafting blue). Content stacks above these at z-index 2 and higher.

- **Page padding:** 26px top, gutter clamp(26px, 4vw, 56px). Long-scroll sheets use clamp(80px, 14vh, 150px) vertical and clamp(26px, 5vw, 72px) horizontal padding.
- **Max width:** gateway and drafting pages cap at 1320px. The Blueprint hero is full-bleed at 100svh (min 600px).
- **Structure:** A top bar spans the full width (mark left, tools right). Below it is a two-column band with a heading on the left and a title block or drawing plate on the right (gateway columns: 1fr and 280–360px). Full-width ruled lists (the register, revision rows, the planned-for table) follow.
- **Figures:** Cards flow in an auto-fit grid, minmax(min(100%, 310px), 1fr), gap clamp(18px, 3vw, 36px).
- **Rhythm:** Small gaps of 6 / 8 / 10 / 14px between controls. Sections are separated by large clamp()-based vertical space, not by boxes.
- **Breakpoints:** 760px is the shared mobile break. Grids collapse to one column, the zone rulers and decorative seal and rail hide, buttons shrink to 34px tall and 10px text, and the register row folds into purpose and state on one line with name and description below. Page-specific breaks are at 980px (gateway register), 860px (drafting sheet), 540px (modal form), 440px and 400px (top-bar compaction).

## Elevation & Depth

The system is flat paper. Depth is drawn, not lit: 1.5px navy rulings for structure, 1px rule-blue hairlines for subdivisions, dashed strokes for anything provisional or in construction, and isometric blocks shaded with the three iso tones. Elements that sit over the grid take a paper fill so they read as being drawn on the sheet, not floating above it.

### Named Rules
**The Drawn Depth Rule.** Hierarchy comes from line weight (1.5px ink over 1px blue) and the paper fill that masks the grid. New surfaces add no shadows.

**The Dashed Means Pending Rule.** A dashed border or underline marks something not yet final: drafting-state purpose chips, "In drafting" states, the "Under review" pill, hidden isometric faces and construction lines. Solid means issued.

## Shapes

Every corner is square (0px). The only rounded or angled forms are drawn ones: the rotating circular seal, the 15px diamond timeline nodes (rotated 45 degrees, turning 225 degrees and filling yellow when active), the isometric blocks, and stamps tilted at -8 to -9 degrees. Borders come in three weights: 1px hairlines, 1.5px rulings and controls, and 3px stamps. Dimension lines are 1px drafting blue with 13px end ticks, and their label sits on a paper knockout.

## Components

### Buttons
Rectangular, ink-ruled and uppercase, like the label tabs on a drawing.
- **Shape:** square corners (0px), 1.5px navy border.
- **Top-bar button:** paper fill, 38px tall, 0 16px padding, 11px label at 0.16em tracking. Hover inverts to an ink fill with paper text (0.2s).
- **Action button:** paper fill, 44–46px tall, 0 18px padding, 11.5–12px label at 0.12–0.14em tracking. Hover fills highlighter yellow, and the text and border turn fixed navy.
- **Solid button:** navy fill with paper text, used for the first or primary action (the first hero nav link, Contact, modal submit, "Open the full portfolio"). On the Blueprint its hover goes to highlighter yellow.
- **Trailing arrow:** a 13px inline SVG northeast arrow (stroke 1.7) that nudges translate(2px, -2px) on hover over 0.35s with the settle ease.
- **Focus:** 2px drafting-blue outline, 3px offset.

### Chips
- **Purpose chip:** transparent, 1.5px currentColor border, 5px 10px padding, 10.5px label at 0.16em tracking, no wrapping. Solid for an issued set, dashed for one still in drafting.
- **Tag chip:** 1px rule-blue border, 2px 8px padding, 10.5px mono, sentence case. Tags wrap with a 6px gap.
- **Status pill:** 1.5px border, 5px 12px padding. "Published" is a highlighter fill with a navy border. "Under review" is a dashed stamp-red border with red text.

### Cards / Containers
- **Figure card:** square, paper fill, 1.5px ink border, 20px padding, 14px internal gap. The header strip is "Fig. 0n" in blue on the left with a subject on the right, ruled with a 1px rule-blue line. It holds a title-scale heading, body text, a small drawn diagram, tags, and an action button at the bottom.
- **Ruled lists** stand in for boxes elsewhere. Revision rows (76px number column, title, status pill) and the planned-for table both use 1px rule-blue dividers under a 1.5px ink top rule.

### Inputs / Fields
- **Style:** paper fill, 1.5px rule-blue border, square, 9px 12px padding, 12px mono. The label above is 10px uppercase drafting blue at 0.14em tracking.
- **Focus:** the border turns navy ink. (The current build also adds a blue offset shadow; see Elevation.)

### Navigation
- **Top bar:** a flex row, 11px uppercase at 0.16em tracking in drafting blue, with bold or emphasized parts in navy. On the left is the mark: a 34px square monogram box ("DK", Archivo 800 at 15px, 1.5px ink border) on gateway and drafting pages, or the spinning wireframe cube and "Sheet 01 / Devantaris" on the Blueprint. On the right are the theme toggle, Resume, and on the Blueprint also Views and Contact.
- **Footer links:** uppercase mono at 72% opacity. On hover they go to full opacity and a 1px drafting-blue underline draws in from the left (0.3s).
- **Scroll rail (Blueprint):** a 140px vertical hairline on the right edge that fills with ink as the page scrolls, labeled "0n / 06" in vertical text.

### Title Block (signature)
A drawing title block holds the page's metadata. It has a 1.5px ink frame on a paper fill, with uppercase 10.5px rows. Each row has a fixed 96–98px field-name column in drafting blue, separated by a vertical hairline, and a value column in ink. Typical fields are Role, Focus, Stack, Status on the Blueprint, and Project, Drawn by, Sheet, Issued, Rev on the gateway. A "big" row can set its value in Archivo 800 at 22px (the Rev code). On mobile it drops rows after the fourth.

### Stamp (signature)
A rubber stamp: a 3px stamp-red border with red Archivo 800 lettering at 22–26px, wide tracking, uppercase, rotated -9 degrees (-8 degrees on the drafting plate). It takes a paper fill so it knocks out whatever is beneath it. On light paper in the gateway it uses multiply blending instead, so it reads as ink. It lands with a **thump**: from scale 1.8–1.9 at -15 degrees to scale 1 at its resting tilt, in 0.30–0.32s on the settle ease, reaching full opacity at 60%. The Blueprint hero version falls harder (scale 3.4, -32 degrees, 0.32s power4.in) and shakes the page 6px five times. A stamp marks a completed state ("Verified", "Issued", "In drafting"). It is never decoration.

### Issue Register Row (signature)
A full-width row in a ruled list (1.5px ink top rule, then an ink hairline at 55% opacity under each row). It has four columns: a 160px purpose chip, the name in Title Row type with a blue mono role line under it, a description (max 46ch), and a 160px state column. The row is clamp(64px, 8.2vh, 80px) tall. On hover or focus a highlighter band sweeps left to right across the whole row (background-size 0% to 100%, 0.5s settle ease), the text turns fixed navy, and the row indents 14px. A live state is a solid ink tab, 40px tall. A drafting state is blue text with a dashed underline. A small "Your last visit" tag marks the returning visitor's previous choice. Choosing a row stamps it "Issued" and navigates about 380ms later. With reduced motion it navigates immediately.

### Dimension Line
A 1px drafting-blue line with 13px end ticks. Its uppercase 10.5px label sits on a paper knockout, for example "06 sheets · 1 engineer · rev 2026.D" above the hero name. It extends from the left (scaleX, 1.1s) when the hero is drawn.

### Drafting Plate
An SVG drawing of the sheet partway through: an inner border and title block drawn with stroke-dashoffset, a dashed construction outline, a partly shaded isometric block, a yellow pen nib, a "— TBD —" dimension, and an "In drafting" stamp. Lines draw in order (0.15s, 0.45s, 0.75s, 1.05s, 1.35s delays, 1.1s each). The faces fade in at 1.5s and the stamp thumps at 1.9s.

## Do's and Don'ts

### Do:
- **Do** put every surface on the sheet furniture: the 20px and 100px grid, the 1px frame inset 10px, and the 1–6 / A–F zone rulers (hidden below 760px).
- **Do** number surfaces as sheets in a set ("Sheet 0n / 06", "Sheet 00 · Issue register") and sign them with the current revision (Rev 2026.D).
- **Do** set display and title text in Archivo 800, condensed to wdth 62–75, uppercase, with line-height between 0.8 and 0.95.
- **Do** highlight at most one key word per heading with the highlighter band (yellow linear-gradient at 0 88%, sized 100% × 55–62%) and fixed navy #14213d text.
- **Do** give anything that sits over the grid a paper fill so it masks the grid lines.
- **Do** use dashed lines for provisional or in-drafting states and solid lines for issued ones.
- **Do** honor both themes through the shared custom properties (--bg, --ink, --blue, --ln, --lm, --l2, --hi, --st) and read and write `dk-theme` in `localStorage` before first paint.
- **Do** wrap entrance and draw-in animations in `prefers-reduced-motion: no-preference`, and navigate without the stamp when motion is reduced.
- **Do** draw arrows and pictograms as inline SVG strokes (13px, stroke 1.7, currentColor).

### Don't:
- **Don't** round corners. Every box, button, chip and field is square (0px).
- **Don't** add drop or offset shadows on new surfaces. Depth is drawn with rulings and dashes.
- **Don't** put the theme ink (`var(--ink)`) on highlighter yellow. Use #14213d.
- **Don't** use yellow or red as a section or card background. They are spot inks for swipes, hovers, stamps and warnings.
- **Don't** stamp anything that has not reached a state. The stamp is reserved for Verified, Issued or In drafting.
- **Don't** introduce a third typeface or set Archivo in lowercase or a light weight.
- **Don't** add a heading label that is not a real sheet number or purpose code above a headline.
