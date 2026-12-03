# STYLE.md — OTP 17–45 briefing, report and demo

Reading this as: a decision briefing and printed report for Dr Non and the OTP Director-General, read at a desk or on paper, plus an operator demo console, in the **Institutional** register (demo: Index).
Dials (variance / motion / density): briefing and report 4 / 1 / 5; demo 4 / 1 / 6.

## Hierarchy (glance path)

| Surface | 1st (entry, heaviest) | 2nd (on the exit) | 3rd |
|---|---|---|---|
| Briefing `/` | Recommendation headline (left 7) with its dateline; reasons and two actions on the right 5, closed by a 3px ink rule | Cost ranges against the 500,000 THB ceiling, on paper | Sections |
| Report `/report.html` | Masthead on paper: title and dateline left 7, the proposal and actions right 5 | Executive summary lede | Figures, in reading order |
| Demo `/demo.html` | Outcome word (ผ่าน / ไม่ผ่าน / ส่งเจ้าหน้าที่ตรวจ) | Reason code and trace | Review queue, audit log |

Tab order follows that order, and DOM order equals visual order at every width (no `order` tricks).

Revised 3 Dec after the owner called the first version slop: the chart used to sit inside a dark field that filled the whole first screen on phone (~1,850 px), with a floating countdown number, a detached A/B/C legend and a 0–2,100,000 axis that crushed every bar near the 500,000 decision into the left quarter. Now the field holds only the answer (~330 px desktop); the chart is on paper with a 0–1,000,000 scale (ceiling at the centre), a cut mark on bars past 1,000,000 whose exact figure stays in an aligned value column, and the column name on each row. English heading glosses are visually hidden (kept for screen readers).

Revised again 3 Dec (field guide non.3): the navy field band, the small line above each title and the amber bar down the side of the answer matched the guide's banned specimens NG-01 (eyebrow) and NG-02 (colour down one side) on a navy card, and the owner called the screen slop. The field colour is retired. Leads are paper and ink; the date facts sit in a dateline under the title; the answer has no side bar; the recommended chart group is marked by its label and weight; the 16 demo scenarios are ruled rows, not boxes; sr-only English heading glosses are gone.

Signature (§12): the amber 500,000 THB ceiling line that runs through every cost row, and the 3px ink rule that closes each lead. Nothing else is decorated.

## Grid

12-column grid, 24 px gutter, max 1200 px content width. Spacing scale (4 px base): 4 8 12 16 24 32 48. No other spacing values.
Briefing sections are 7 + 5 (body + aside) or 12; prose never exceeds 65ch. Report prints in two columns on A4 (gap 8 mm); figures span both columns or sit in one, never float off the column lines.
Report on screen: each section is 7 + 5 (text + figure or notes); figure 1 and the question table span 12. In print the 12-col grid becomes two CSS columns; a small figure or flow step never splits, a long figure may cross a column so no half-blank pages appear. On phone, diagrams scale to the column (no sideways scroll); the cost chart puts labels above its bars.

## Type

Two families: **Prompt** (Thai, non-looped; body and headings) and **Jost** (Latin, numerals with tabular figures). No monospace family: hashes and reason codes use Jost with tabular figures.
Sizes: 13 (sources, meta), 16 (body), 24 (section heads), 40 (headline/display). Steps 16→24 = 1.5×, 24→40 = 1.67×. The demo's outcome word is the one 56 px display size. Five sizes per surface at most. Phone (≤860 px): 13 / 16 body and h3 (600) / 20 h2 (600) / 32 h1, so each heading level sits above body text and h1 is 1.6× h2. The demo outcome word is 40 px in the three-column console (1200 px+).
Reason for keeping 13: every figure and claim carries a visible source line, and those lines must not compete with body text.

## Colour (Wada chord)

```
Intent: a calm civic document where one reference line, the 500,000 THB ceiling, decides the reading.
Relationship: a deep cool field against one warm luminous pointer; dark/light and cool/warm at once.
Chord: Dark Tyrian Blue · Yellow Orange — Sanzo Wada, A Dictionary of Color Combinations Vol. 1, plate 002
       (source-verified in wada-colour-chords/references/field-guide.md). Values below are reconstructions, not samples.
Roles:  --paper #f6f4ef ground · --ink #161616 text · --muted #565656 secondary text · --rule / --rule-2 hairlines
        --amber #c27a00 pointer on paper (marks only) · --amber-ink #7a4a00 pointer text on paper
        --amber-lit #f2a227 pointer on the field
        --field #17263d retired 3 Dec (see revision note); kept only as a token, not painted.
        --pass #1d6b3a · --fail #a12622 status, demo only, always paired with a word. MANUAL_REVIEW uses ink plus its word.
Budget: paper+ink ~97%, amber <3%, status only where a result exists.
Amber's jobs: (1) the 500,000 THB ceiling and margins under 2% of it; (2) the recommended option. Nothing else is amber. Focus rings are ink on paper and paper on the field; a pressed chip is marked in ink.
```

Contrast (WCAG, measured with the relative-luminance formula):
- ink on paper 16.5:1 · muted on paper 6.7:1 · amber-ink on paper 6.8:1 · amber mark on paper 3.1:1 (non-text, ≥3:1)
- pass on paper 5.9:1 · fail on paper 6.8:1
- paper on field 13.8:1 · amber-lit on field 7.2:1 · field-muted #b9c2d0 on field 8.5:1
- field hue 216° (outside the 240–290° purple/indigo band)

Grayscale and colour-blind check: no meaning is carried by colour alone. Over-ceiling segments are outlined, not filled, and say "เกิน"; the recommended row says "แนะนำ"; status words always print.

Rejected: a status blue for MANUAL_REVIEW (collides with the companion field); Tailwind amber #f59e0b on paper (2.0:1, fails the 3:1 mark rule).

## Shape and motion

Radius 0. No shadows, gradients, glass or blur. 1 px hairlines. Motion: none, apart from the browser's own focus ring; `prefers-reduced-motion` is honoured by having nothing to reduce.

## Controls

Isolated primary actions 44 px high, sized to their label. Dense controls (scenario chips, review buttons, selects) 32 px, per the MSH ruling.
