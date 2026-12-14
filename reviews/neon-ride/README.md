# Common ticketing ride and verification handoff

The publication at 97595aa provided the five-page baseline. The older saved draft at 1a5f714 contributed the distinction among the verifier, the fare system and the officer’s optional assistant. The report now uses a selectable-text route that reads down on phones and across on wide screens. The paused CSS on the older branch scales its 960-unit SVG labels down with the canvas. The published route relies on the existing Thai type scale and keeps the technical Option 3 data diagram alongside it. The saved draft’s single-check claim was replaced by the distinction between batch refunds and a privilege with a validity period.

The ride opens on the scene, followed by the passenger, current step, receipt and action. On the smallest phone, the scene becomes a short band and the journey keeps a single reading column. At 320 × 568 the default senior button ends at y=509.4, and the student and veteran buttons end at y=556.4. The original student action ended at y=744.6. Longer later messages can require scrolling on this viewport.

At 390 × 844 the report measured 12.4 screens against its 13-screen budget. The visual gate found zero failures and recorded the existing deck void on portrait tablets. The revised five-slide PDF and 12-page A4 report carry the example and the diagram. The report gained one page. The figure was verified in grayscale with selectable Thai text. [Report print proof](report-gray-03.webp) · [Slide 2](deck-2.webp)

The browser regression follows all 12 rider and outcome combinations, including staff approval, rejection at the gate and restart. Restoring the original fixed ฿15 explanation for the student causes the browser regression to fail. The old report link and the new verification flow were tested at 195 CSS px with zero document overflow. The flow follows the intended order in a Chromium accessibility tree snapshot. [Raw browser results](browser-results.jsonl) · [Visual gate](visual-gate.json)

Run the site with `PORT=4918 node app/server.js`, then run:

```sh
python3 tools/review-neon-ride.py http://127.0.0.1:4918
node app/tools/check-visual.mjs --url http://127.0.0.1:4918
python3 tools/cost_model.py --check
node .non-slop/bin/non-slop.mjs scan .
cd app && npm test -- --test-concurrency=1
```

[Student fare breakdown](ride-money-320.webp) · [Ride on a phone](ride-first-390.webp) · [Phone verification flow](flow-390.webp) · [Wide verification flow](flow-1440.webp)

[Independent reader walkthrough](independent-review.md) · [Exported slide 2](deck-pdf-2.webp)

## Publication

The public host matched all 24 responses for release `d97deaa`. Both synthetic visitor sessions operated independently, and the retired knowledge-base route and linked source document resolved as expected. The public tunnel is on the Mac Studio. The first local switch was rolled back after the public edge kept serving `97595aa`. Staging and promotion on the Studio passed, and `97595aa` remains the verified rollback revision. [Public response hashes](public-results.json)

## Cross-browser follow-up

The same 12 ride outcomes and five viewport sizes passed in Chromium and WebKit. At 320 and 390 CSS px with doubled text the ride reflowed without horizontal overflow, and the focused action still advanced by keyboard. Both engines resolved the retired eligibility link and exposed the three verification steps in reading order at 195 CSS px. A second run on the public site in WebKit confirmed the 12 outcomes, the report flow at four widths and the link from slide 2. The two local runs below used the same browser files as the published revision.

The cached Firefox automation binaries timed out at launch on this Mac. A retry with the newer binary showed a graphics compositor startup failure before a page loaded. WebKit results come from Playwright. The native Safari and VoiceOver session and the three-reader Thai trial are still pending.

```sh
python3 tools/review-neon-ride.py http://127.0.0.1:4918 --engine webkit
```

[Chromium results](chromium-follow-up.jsonl) · [WebKit results](webkit-follow-up.jsonl) · [Thai reader and VoiceOver session sheet](reader-trial.md)
