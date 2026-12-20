# Illustrated ticketing edition

## Editorial ownership

The field guide starts a passenger at the reader, follows the transaction to a receipt, then shows what the Thai proposal needs from each organization. Thai, English and Japanese wording travels with the same reading address. Historical proposal and source material keep their dates and original language. The 14 December government guidance has its own four rider views.

The [editorial and source register](../../tools/edition-content.mjs) owns each guide claim, its illustration role and primary citation. The paired cases use the same reader question. The [slide wording](../../tools/edition-slides.mjs) summarizes the five slides for screen reading. The Thai report and original slide layouts are preserved in print.

## Illustration credits

Fictional characters based on OTP’s existing approved cast. Dr Non’s narrator remains in the legacy report cover. Sanzo Wada Plate 312 supplies the house colour reference. New original cartoon panels were created with built-in ImageGen, selected against the depicted action and encoded into responsive WebP. The technical cutaway and movement diagrams are drawn in code with live translated labels.

| Asset | Brief |
|---|---|
| `app/public/art/edition-tap{,-phone}.webp` | A cheerful silver-haired Thai grandmother with dark teal shirt introduces her young granddaughter in pale lilac shirt with green backpack to a Bangkok metro gate. Both see the blank amber card held flat just above the clearly visible rectangular reader, the open gate beyond. Human action and contact point are central. |
| `app/public/art/edition-stripe{,-phone}.webp` | Close-up of a child’s hand sliding a cream paper ticket with a magnetic stripe into a visible historical ticket slot. |
| `app/public/art/edition-scan{,-phone}.webp` | A fictional woman train inspector in navy holds an optical hand scanner facing a paper rail ticket in the hands of the girl with a green backpack. Everyone stays seated or standing safely in the carriage. Keep ticket blank so a diagram can explain the code separately. |
| `app/public/art/edition-posting{,-phone}.webp` | The fictional grandmother with short silver hair and dark teal shirt is seated at home with her granddaughter comparing a phone and a plain paper receipt. The phone and paper are blank. Patient, everyday mood, legible hand gestures. |
| `app/public/art/edition-recovery{,-phone}.webp` | The girl in pale lilac with green backpack pauses at a shut exit gate, holding an amber transit card in one hand and a phone in the other, visibly deciding which she used before. The gate reader and the two items are visible. No signal icons. |
| `app/public/art/edition-help{,-phone}.webp` | A friendly Thai station attendant in navy cap behind an accessible station counter helps the grandmother in dark teal choose an accepted transit card. Show one blank amber card handed across the counter, and a small topped-up balance display with no text. |

All scenes use restrained flat cel shading, thick navy ink, selective comic halftone and no written labels. The Bangkok cast images on international pages illustrate the action and are labelled as examples.

## Reproduce

- `node tools/build-edition.mjs` rebuilds the maintained language markup.
- `node --test --test-concurrency=1 app/*.test.js` checks the model, server, documents, output fingerprints, content ledger and redirects.
- `python3 tools/cost_model.py --check` recomputes figures against the signed-source inputs.
- Run `PORT=4921 PUBLIC_HOST=otp.nonarkara.org node app/server.js` on a spare loopback port.
- Run `node app/tools/check-edition.cjs http://127.0.0.1:4921 evidence.json` with Playwright available. Use `OTP_PLAYWRIGHT` for a separate development installation and `OTP_CHROME` if Chromium is system-installed. It checks 7 viewport sizes, all three language modes, the educational views, slide selection, history/focus semantics, keyboard controls and one deliberately oversized heading.
- `node .non-slop/bin/non-slop.mjs scan .` and `node .non-slop/bin/non-slop.mjs render http://127.0.0.1:4921/` remain the static and screenshot checks.
- Run `bash tools/build-pdf.sh` and `bash tools/build-deck-pdf.sh` whenever print inputs change. The report exports the full Thai evidence and the deck exports the original five Thai slides.

The professional shipment gate requires independent review of the rendered revision. Record the tested version, missing human or browser evidence, issue fixes and current Studio revision before promotion.
