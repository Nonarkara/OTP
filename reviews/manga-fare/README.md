# Manga fare lesson review

App release `3e173f9` · 12 December 2026 · prior app release `1b5ee77`

## Independent walkthrough

The reviewer was `manga_walkthrough`, a separate Sol agent who joined after implementation and did no planning or editing. These were agent walkthroughs in a real browser. Thai wording observations come from the same reviewer.

| Neutral task | First attempt at 390, 768 and 1280 px | Repeated after the fixes at 320 and 390 px |
| --- | --- | --- |
| Work out how much the passenger owes when changing lines and at the exit | Read 0 baht in additional entry fare at the transfer, calculated 15 + 8 + 7 = 30 baht at the exit, and found 70 baht left on the stored-value card. | Found the transfer and exit amounts directly. |
| Find when the bank charge posts | Selected the bank card, saw 30 baht pending at exit, and used the settlement action to see the record post. The fixture gives an event and leaves calendar timing unspecified. | Followed the pending receipt to the posted record. |
| Recover from a refused card | Opened the help disclosure and tried the unsupported card. Read that the gate stayed shut with no charge. Returned to the entry state with the cash-loadable card. | Found the attendant guidance and switched to the stored-value card. |

The reviewer observed no wrong turns on either attempt. During the first attempt, the three card labels were dark grey on navy and the 768 px heading split the fare phrase. The A4 footer fell onto a second sheet. Sol set the radio labels to white, grouped the phrase in the headline and reduced the print title and excess spacing. The reviewer repeated the three tasks, inspected the heading at 768 px and checked that the final A4 preserved its footer, URL, sources and fare figures. The reviewer found no remaining material defect.

## Captures and fold measurements

[320 px transfer](transfer-320.webp) · [390 px transfer](transfer-390.webp) · [1440 px transfer](transfer-1440.webp) · [Bank pending](pending-390.webp) · [Refused card](refused-390.webp) · [A4](a4.webp) · [Slide 2](slide-2.webp)

All five widths had zero horizontal overflow. Bottom edges are measured from the top of the viewport, in CSS pixels.

| Viewport | First tap | Zero-entry label at transfer | Transfer action | Pending amount | Pending action |
| --- | ---: | ---: | ---: | ---: | ---: |
| 320 × 568 | 496 | 431 | 552 | 393 | 491 |
| 390 × 844 | 538 | 529 | 657 | 410 | 508 |
| 768 × 1024 | 477 | 454 | 589 | 446 | 544 |
| 1024 × 768 | 479 | 388 | 522 | 474 | 572 |
| 1440 × 900 | 419 | 367 | 502 | 414 | 512 |

At 390 px, the text-only stress run doubled the heading from 20 to 40 px, the action from 16 to 32 px and the fare label from 13 to 26 px with no horizontal overflow. Using Space at the action still reached the 30 baht receipt. The runner also checks reduced motion, the live status and the static link with JavaScript disabled. The displayed capture is cropped vertically to the lesson. [200% text capture](transfer-390-double-text.webp)

Reproduce the complete captures and measurements with Python Playwright and an installed Chromium browser.

```sh
PORT=4889 node app/server.js
# In a second terminal
python3 tools/review-manga-fare.py http://127.0.0.1:4889 /tmp/otp-manga-review \
  --chrome "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node app/tools/check-visual.mjs --url http://127.0.0.1:4889
```

The browser run temporarily hides the transfer label and verifies that the visibility assertion fails. In a separate scratch model, adding a second entry charge during the transfer caused the trip assertion to fail with `[0, 1, 2]` where it expected `[0, 1, 1]`.

## Publication

See [public-results.json](public-results.json) for per-URL HTTP status and SHA-256 equality against the prepared release.

```sh
tools/prepare-release.sh 3e173f9 /absolute/releases-directory
python3 tools/verify-public-release.py /absolute/releases-directory/FULL_SHA \
  https://otp.nonarkara.org / /tap.html /tap.css /tap.js /tap-model.js /tap-guide.pdf \
  /art/manga-transfer.webp /art/manga-gate-reader.webp /art/manga-officer.webp \
  /art/study-cover.webp /art/study-control.webp /publication.css /eligibility.html \
  /ride-lab.html /architecture.html /studies.html /deck.html /deck.css /otp-dg-deck.pdf
```

## Transfer illustration

[manga-transfer.webp](../../app/public/art/manga-transfer.webp) was created with built-in ImageGen. The reference was the existing manga gate panel. The generated image was resized to a 1080 × 720 WebP for publication. The two study-illustration assets kept the same bytes and retain plain receipt strokes.

> Use case illustration-story. Create one new wide horizontal Japanese manga panel for a Thai transit education comic, 3:2 landscape canvas. Reference is the existing chapter's fictional short black-haired Thai schoolgirl with green backpack, lilac-white school shirt, warm yellow transit card; preserve character design and the energetic bold navy ink, deep blue rail architecture, amber highlights, flat cel shading, fine printed comic halftones. New moment: the girl has just changed platforms, pauses at foreground LEFT in profile with her yellow card, cautious curious face; at CENTER a stocky friendly adult SD Thai station attendant in navy peaked cap points his outstretched clearly visible hand to RIGHT; open train door at RIGHT with horizontal gold stripe and clean door silhouette, boarding platform and threshold clearly evident. The pointing hand and door are near the center of the image vertically and all three subjects fit into the middle horizontal band so a very wide shallow crop preserves them. Include a small overhead wayfinding panel with a simple right arrow only, no writing. Slightly dramatic diagonal perspective with deliberate white speed-line accents and painted cobalt steel, earnest expressions. No crowds in foreground, no text, characters, fare amounts, receipts, logos, QR or barcodes, no UI mockup. Real Thai urban rail station atmosphere, fictional people.
