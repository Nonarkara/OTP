# STYLE.md: deliberate choices. Do not strip.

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
