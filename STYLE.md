# STYLE.md: the rules in force

Owner: Dr Non Arkaraprasertkul. Written 13 December 2026. Earlier rulings and their reasons: `reviews/style-history.md`. How to draw the people: `app/ART-STYLE.md`.

## The one rule

One question per reading screen, one screen per question, each fact stated once in each language. Five public HTML routes. Distinguish the dates of the Thai policy materials from newer rider guidance. Retiring content means a row in `reviews/one-answer/fact-ledger.md` and a redirect, and `app/site.test.js` checks both.

| Page | Question | Enters on | Ends on |
|---|---|---|---|
| `/` | How does a ticket get you through a gate? | A passenger at the reader | A next action and direct entries to the world, history and briefing |
| `/#answer` | What should สนข. do, for how much? | The dated proposal | The three decisions, in amber |
| `/ride.html` | What happens to a passenger? | The scene | The amount paid, then the button |
| `/report.html` | How do you know? | The title panel | The appendices, closed until opened |
| `/demo.html` | Does it work? | The request | The result, then the staff queue |
| `/deck.html` | The same answer in five slides | The cast | The three decisions, in amber |

## Layout

- 1248 px wrap, 24 px side padding (16 on phones). Spacing 4 8 12 16 24 32 48.
- The guide and the ride open on one framed panel. Each selectable screen contains one working question. Use the column grid for diagrams, timelines, comparisons and receipts.
- Reading order, tab order and source order are the same at every width.
- At normal type, each declared primary screen fits its viewport. On the briefing screen both prices and all three decisions belong together. Preserve natural reflow at enlarged type and zoom.
- Prose stops at 65ch. Isolated primary actions are 44 px high, dense controls 32 px. One amber button per screen.

## Type

Anuphan for Thai, Jost for figures and Latin, both served from this site. Web sizes 13 16 20 24 32 40; table text may be 14. The slides have their own canvas and scale: 13 18 22 28 36 44 56. Line height is at least 1.5 for Thai body text.

## Colour

Paper #f6f4ef, ink #161616, navy #1b2440 for frames and fields, amber #f99d1b for the one thing to act on and the 500,000 baht line. Sienna, green and blue belong to the three methods in the report's cost chart; blue also draws route lines. Pass and fail are green and red, always with the word.

## Shape and motion

Square corners, no shadows, no motion beyond what a press causes. Animate a specific change shown by the lesson after the reader presses the control. Step text remains available with reduced motion.

## Pictures

Illustrated people are fictional and the page says so, except the approved narrator drawing of Dr Non in the report. Never draw a real official. Thai text is never baked into a picture.

## Files

`base.css` holds what every page shares. Each page adds one file of its own. All stylesheets together stay under 1,200 lines.

## Voice

Plain Thai, English and Japanese for the guide and navigation. Say what is proposed, what is still undecided and who decides it. Names of agencies in full at first use. Identify underlying Thai sources with their original language.

## Protected voice
- phrase "ข้อเสนอโดย ดร.นน เพื่อการพิจารณาของ สนข. และประชาชน": the owner's byline.
- marker "Sanzo Wada": palette attribution, plate 312.

## Allow
- font "Anuphan": non-looped Thai face.
- font "Jost": Latin and tabular figures.
- colour #f6f4ef: paper.
- colour #1b2440: navy frame and field.
- colour #f99d1b: amber, action and ceiling.
- colour #ae5224: real-time method.
- colour #709390: batch method.
- colour #005b8d: hybrid method and route lines.

## Waivers
- Boxes fit their content: waived for the square numbered badge, by the owner, 10 December 2026. A 32 px square around one numeral cannot meet the ratio.
