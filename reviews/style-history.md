# Style history, 3 to 13 December 2026

Superseded. The current rules are one page: [`STYLE.md`](../STYLE.md). This file keeps the reasons behind the 12-page site.

## `app/STYLE.md`, final version

Reading this as: a decision briefing and printed report for Dr Non and the OTP Director-General, read at a desk or on paper, plus an operator demo console, in the **Institutional** register drawn as a **comic broadsheet** (demo: Index).
Dials (variance / motion / density): briefing and report 4 / 1 / 5; demo 4 / 1 / 6.

## Integrated ticketing chapter, 10 December

The overview uses a column grid with the SD station scene and its tap as the visual entry. Follow the passenger and the settlement trails to the eligibility link. Anuphan is the Thai face for the current edition. References to earlier type choices below describe the previous edition. The narrator is Dr Non. The Director-General’s role is credited in text per the 9 December art decision.

## Hierarchy (glance path)

| Surface | 1st (entry, heaviest) | 2nd (on the exit) | 3rd |
|---|---|---|---|
| Briefing `/` | Navy hero panel: white headline, the condition on the yellow band, narrator bubble | The strip under it: dates, the Lot A price (wins) with its range bar, two actions | Numbered sections 1–7: three-panel path, method switcher, cost chart |
| Report `/report.html` | Navy masthead panel: title left 7, narrator bubble with the proposal and the print action right 5 | Executive summary lede | Figures, in reading order |
| Demo `/demo.html` | Synthetic scenario | Outcome, reason code and trace | Review queue and audit log |

Tab order follows that order, and DOM order equals visual order at every width (no `order` tricks).

Revised 3 Dec after the owner called the first version slop: the chart used to sit inside a dark field that filled the whole first screen on phone (~1,850 px), with a floating countdown number, a detached A/B/C legend and a 0–2,100,000 axis that crushed every bar near the 500,000 decision into the left quarter. Now the field holds only the answer (~330 px desktop); the chart is on paper with a 0–1,000,000 scale (ceiling at the centre), a cut mark on bars past 1,000,000 whose exact figure stays in an aligned value column, and the column name on each row. English heading glosses are visually hidden (kept for screen readers).

Revised again 3 Dec (field guide non.3): the navy field band, the small line above each title and the amber bar down the side of the answer matched the guide's banned specimens NG-01 (eyebrow) and NG-02 (colour down one side) on a navy card, and the owner called the screen slop. The field colour is retired. Leads are paper and ink; the date facts sit in a dateline under the title; the answer has no side bar; the recommended chart group is marked by its label and weight; the 16 demo scenarios are ruled rows, not boxes; sr-only English heading glosses are gone.

Revised 4 Dec (owner override of the 3 Dec paper-only ruling): the owner called the paper-and-ink version slop for having no hierarchy and nothing to tell it from any AI page, asked for the Wada palette back and pointed at their own AISC 2026 Kyoto comic slides as the model. The named choices, each kept against the field guide on purpose:

- **Navy field (#1b2440) as a framed panel, not a band.** One per page (briefing hero, report masthead). It sits inside `.wrap` with a 3px frame, so nothing bleeds to the viewport edge. Reason: the entry has to win at a squint, and the slides use the same field.
- **Yellow band and tag label (Wada Yellow Orange #f99d1b).** The band carries the condition of the headline, and the tag names the document. This is the deliberate NG-01 exception: the tag says who the draft is for and that the people drawn are fictional, which is content, not a decorative eyebrow.
- **Numbered yellow badges with 3px navy borders** on every section head (`.no` 44 px, `.badge` 32 px in panels). Reason: the reader can say "section 3" in a meeting.
- **Comic panels joined by chevrons** for the three-step path. Reason: who checks what is a sequence, and the chevron reads as one.
- **Speech bubbles** (white, 3px navy frame, tail to the speaker) for the narrator's one-line takeaways. Each bubble states something the section proves; none is filler.
- **Illustration slots** (`.art-slot`): labelled, hatched placeholders. Image agents fill them from `ART-BRIEF.md`. Dr Non appears in the narrator slots. The restored SD manga portrait in the briefing opening depicts the Director-General from the owner’s reference photos. Other characters are fictional.

Revised again 4 Dec (owner: "still AI slop"). Measured defects, each fixed in the "Slop pass" block of `style.css`: the hero figure made the art column taller than the copy (~150 px of empty navy, now ~40 px); the three step panels stretched to the tallest, leaving ~100 px of white under panels 1 and 3 (now `align-items: start`, art capped at 190 px); the hiring link sat under a gap made by the spanning roles list; the officer bubble floated right of section 5 above its own heading, with the left half empty (now under the heading, figure left); the audit status put one closed disclosure beside a void (now one column); on phone each step was a ~500 px card (now art 88 px beside the text), the hero stacked bubble over figure (now side by side) and the Lot A price broke "บาท" onto its own line. Briefing at 375 px: 8,279 → 7,610 px.

Independent review the same day (REVISE, 12 findings) → "Review pass" blocks in `style.css`/`report.css`: the price is the 2nd level (36 px on 20 px dates, one line; 26/18 on phone) and sits above the 844 px fold at 390 because the phone hero drops its figure and bubble (they restated the band; the narrator still speaks in §3); section heads step down to 24/700 on a 1 px rule with a 32 px badge, so the 3 px frame belongs to the hero and panels only; step numbers in panels are plain numerals; §2 steps lose their card frame; the method tabs follow the table's 1-2-3 order; the yellow band is one block; the picked demo scenario is an ink rule, not a solid fill; the report masthead starts at the top with a 120 px figure, and drops its bubble on phone. Not done: §3 source block and §6 column keep their reading measure (the space beside them is page margin, not a box); report Figure 1/2 on phone still need their own layout.

Re-check the same day (8 of 12 fixed, REVISE): the cost chart now lists Lot A, then options 1-2-3 like the tabs and table; the demo's task sentence is its 20 px lede and the audit log is a sub-head under the queue, with 1 px rules like the briefing; the scenario rows sit back on the column edge; the report masthead's right column runs bubble-at-top, actions-on-the-last-line; the wrapped yellow band uses cloned padding equal to half the line gap (measured: rects touch at 1024 and 390), so it reads as one ragged block with no empty yellow.

Report figures on phone, 4 Dec: Figure 1 scrolled sideways at 390 and Figure 2's labels shrank to ~9 px. At ≤480 each now swaps for a twin built from the same words: Figure 1 becomes a numbered path (dot markers on a rule, so the diagram's own step numbers stay the only numbers), Figure 2 a 340-wide timeline whose labels measure 13.7 px inside the 358 px column. The wide SVG stays the only version on screen above 480 and in print (`.has-twin > .phone-fig { display: none }`). Review the same day (REVISE): dropping the floor to 380 px shrank labels to 11.6 px at 1024, and from 768 to 860 the figures grew labels of 22–24 px, larger than the h2. Now the floor stays 400 px and figures are capped at 480 px (labels 13–14.2 px everywhere). Between 861 and 1140 px, where the 5-column side is narrower than 440 px, Figures 1 and 2 span the row. On phone, Figure 1's key line is hidden because the path list spells it out, and Figure 2's "+3 วันทำการ" dash is 28 px, so it no longer reads as a stray hyphen. Not done: 320 px (Figure 2 labels 11 px), which is not a claimed width.

Signature (§12): the amber 500,000 THB ceiling line that runs through every cost row, the yellow numbered badge, and the 3px navy frame on panels.

## Reading hierarchy, 4 December

The briefing uses the existing framed navy field for the recommendation, the refund condition and one primary action. The price and dates sit together on paper. The Director-General’s approved portrait credits the request and shares the lead. The process keeps three comic panels with a wider middle panel for the two checks. Extended comparison, costs, hiring and audit detail use native disclosures. The evidence route uses a numbered reading column and lets users trace three simulated handoffs. Motion marks a selection and runs only once per change, with a reduced-motion override.

## Grid

12-column grid, 24 px gutter, max 1200 px content width. Spacing scale (4 px base): 4 8 12 16 24 32 48. No other spacing values.
Briefing sections are 7 + 5 (body + aside) or 12; prose never exceeds 65ch. Report prints in two columns on A4 (gap 8 mm); figures span both columns or sit in one, never float off the column lines.
Report on screen: each section is 7 + 5 (text + figure or notes); figure 1 and the question table span 12. In print the 12-col grid becomes two CSS columns; a small figure or flow step never splits, a long figure may cross a column so no half-blank pages appear. On phone, diagrams scale to the column (no sideways scroll); the cost chart puts labels above its bars.

## Type

Two families: **Prompt** (Thai, non-looped; body and headings) and **Jost** (Latin, numerals with tabular figures). No monospace family: hashes and reason codes use Jost with tabular figures.
Sizes: 13 (sources, meta), 16 (body), 24 (section heads), 40 (headline/display). Steps 16→24 = 1.5×, 24→40 = 1.67×. The demo's outcome word is the one 56 px display size. Five sizes per surface at most. Phone (≤860 px): 13 / 16 body and h3 (600) / 20 h2 (600) / 32 h1, so each heading level sits above body text and h1 is 1.6× h2. The demo outcome word is 40 px in the three-column console (1200 px+).
Reason for keeping 13: every figure and claim carries a visible source line, and those lines must not compete with body text.

## Colour

Wada plate 312 from the local Palette catalogue supplies Burnt Sienna (#ae5224) for full real-time, Artemesia Green (#709390) for nightly batch and Helvetia Blue (#005b8d) for hybrid. Carry those colours through the cost rows and comparison headings. Lot A uses ink and its stage label. Describe each pricing basis and mark the recommended option in Thai.

Paper (#f6f4ef) and ink (#161616) carry the page. Reserve Yellow Orange (#f99d1b) for the ceiling, with dark amber (#7a4a00) along its edge for contrast. Use ink labels with the green, which measures 3.05:1 on paper. Sienna measures 4.74:1 and blue 6.63:1. Keep solid and outlined bars, exact prices and signed margins for grayscale and print. The synthetic console uses labelled pass, fail and referral states.

Navy (#1b2440) is the field and frame colour; white text on it measures 15.3:1. Yellow Orange carries navy text (7.19:1), never white. The Director-General’s portrait identifies the source of the brief and sits beside a factual caption. On phones it follows the price and actions. Draw the eligibility process using selectable Thai text, with the art beside it, never instead of it.

## Shape and motion

Radius 0. No shadows, gradients, glass or blur. Frames 3 px navy; hairlines 1 px inside tables and lists. The hatched fill appears only on an empty illustration slot. In print the navy panels become white with a border, and the art slots in the masthead are dropped. Motion: none, apart from the browser's own focus ring; `prefers-reduced-motion` is honoured by having nothing to reduce.

## Controls

Isolated primary actions 44 px high, sized to their label. Dense controls (scenario chips, review buttons, selects) 32 px, per the MSH ruling.

## ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน · 4 December

The approved redesign uses an asymmetric column grid. First comes the decision, then the refund condition and its link to the handoff. The original Director-General manga sits beside the decision on desktop and follows it on phone. The eligibility result and refund end in separate labelled rows. Cool blue identifies the result sent to the bank. A warm paper tint and a double rule identify the payment path. An interrupted case names the hold in text.

The systems analysis leads with the Bang Wa timetable trace and dates its source. The report opens with a shorter title and keeps the full figures and print layout. The demo opens with one synthetic example and offers the full catalogue on demand. The project byline gives Dr Non credit throughout the proposal. The existing Wada green, sienna and blue still identify the models, and yellow orange marks the cost ceiling.

Unified broadsheet & systems slop-kill pass (4 December): scoped form text-field sizing off radios/checkboxes (fixing crushed Thai `#cases` radio labels), consolidated all surfaces onto the 7-step type scale (`13/16/20/24/32/40/56 px`, `32 px` phone `h1` across briefing/systems/report/demo) and Wada/paper tokens with zero left-border card stripes, aligned `.publication-mast-inner` flush to the `1248 px` `.wrap` edge, paired the systems analysis onto the `7 + 5` broadsheet grid with consistent `.no` badges and centered `"→"` handoff arrows, removed the redundant starter banner on `/demo.html` in favour of running the starter `PASS_SENIOR_60` case on pristine load with synced `aria-pressed="true"` state, hardened `check-visual.mjs` (`768 px`, `FM-02`, `SP-15`), emptied `non-slop-baseline.json` (`check-slop.sh` 0 points), and passed independent MSH visual review (`Verdict: PASS`, `29/29` tests).

## Reader tasks · 5 December

The reader follows a column grid from the recommendation and its refund condition to the proposed handoff. On phones, the registry choices sit directly above the two changing outputs. On desktop, the choices and outputs share the third column. The navy frame identifies the proposal, while lighter registration and registry rows lead to the result. The existing Wada swatches distinguish the three model summaries.

The report links directly to the assumptions that can add cost. The synthetic console runs a check after a reader requests it and restores the case name and result together on reload.

## Root `STYLE.md`, version of 4 December 2026

Owner: Dr Non Arkaraprasertkul. Last checked: 2026-12-04.

Everything here was chosen on purpose for the OTP 17–45 common-ticket eligibility briefing, systems analysis, printed proposal report, and synthetic verification demo. Full typography, colour, spacing, and broadsheet tokens live in [app/STYLE.md](app/STYLE.md).

## Type
- Display: Anuphan (Thai, non-looped, weights 500–700) paired with Jost (Latin headings and tabular numerals).
- Body: Anuphan (16 px, line-height 1.6 Thai) and Jost (tabular-nums for Baht figures, CIDs, and HMAC hashes). No monospace family.

## Colour
- Ground #f6f4ef (warm paper), ink #161616, muted #565656, rules #d6d1c6 / #ebe7de.
- Framing & emphasis: Navy #1b2440 (framed opening and section rules) + Wada Yellow Orange #f99d1b (headline emphasis, section badges `.no`, and the 500,000 THB procurement ceiling) with dark amber #7a4a00 on hairlines.
- Option identity (Sanzo Wada Plate 312, Palette catalogue): Burnt Sienna #ae5224 (real-time Option 1), Artemesia Green #709390 (nightly batch Option 2), Helvetia Blue #005b8d (hybrid Option 3).

## Devices
- Comic broadsheet framing: framed #1b2440 opening panel inside `.wrap`, `#f99d1b` numbered `.no` badges, speech bubbles for narrator takeaways, and an approved SD narrator of Dr Non in the report and cost sections, and fictional passengers and station staff in the manga interchange and payment lessons.
- Selectable Thai HTML text paired beside illustrations (never baked into raster art).

The overview and deck use a dense manga composition. The full fictional cast, card and reader share the interchange scene. A separate navy column holds selectable Thai type, and the route below traces passenger movement into fare calculation, operator settlement and a distinct passenger-refund branch. The student lab uses the real sequence of actions to arrange its counter, gate and fare receipt. Inspiration from the supplied Super League studies is limited to composition, ink and pacing.

The student fare lab uses three connected manga panels. The active scene, its action, and the resulting receipt share one working frame. The live request count and trip count stay visible beneath it. The optional system view shows the evidence path and event history for the same journey. Student, senior and veteran are simulated cards.

## Layout
- 12-column grid, max 1200 px content width inside 1248 px `.wrap` (24 px padding), spacing scale 4 / 8 / 12 / 16 / 24 / 32 / 48 px, 65ch max prose measure.
- Seven-step type scale: 13 / 16 / 20 / 24 / 32 / 40 / 56 px.

## Voice
- TH: Direct, plain Institutional Thai explaining what is agreed, what awaits agency confirmation, and how synthetic data differs from live registries (`ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน`).

## Protected voice
- phrase "ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน": owner byline naming Dr Non Arkaraprasertkul as author and OTP + the public as readers.
- marker "Sanzo Wada": intentional palette attribution from the Palette Wada plate 312 series.

## Allow
- font "Anuphan": non-looped Thai primary UI and editorial face.
- font "Jost": geometric Latin and tabular-numeral companion face.
- colour #f6f4ef: warm broadsheet paper ground.
- colour #1b2440: navy framing panel and structural rule colour.
- colour #f99d1b: Wada Yellow Orange ceiling and highlight colour.
- colour #ae5224: Wada Plate 312 Burnt Sienna for real-time option data series.
- colour #709390: Wada Plate 312 Artemesia Green for batch option data series.
- colour #005b8d: Wada Plate 312 Helvetia Blue for hybrid option data series.
- colour #fff4df: key-row highlight in the knowledge-base matrices — a lighter warm tint of the house paper, not a second ground.
- colour #d9381e: bottleneck and unconfirmed markers in the deck diagrams — a semantic status colour, always paired with a label, never the only signal.

## Waivers
- L1 (boxes fit content) is waived for the numbered `.no` badge, 10 December 2026, by the owner. A 32 px square holding one numeral measures 3.05–3.92× its content width against L1's 2× limit, and no square badge can satisfy the rule as written. The device stays on all eight surfaces. Audit row 5 therefore carries a recorded exception, not a pass.
