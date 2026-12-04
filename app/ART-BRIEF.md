# ART-BRIEF.md: illustration slots for image agents

Each slot on the site is a labelled placeholder, `<span class="art-slot" data-art="NAME" …>`. To fill one:

1. Draw `app/public/art/NAME.webp` at the ratio given, with the long side 800–1200 px, under 120 KB.
2. Replace the whole placeholder `<span class="art-slot" …>…</span>` with
   `<img class="art-slot" src="/art/NAME.webp" width="W" height="H" alt="ALT" style="aspect-ratio:RATIO">`, using the Thai alt text below.
3. Don't change any text, number or layout around the slot.

## Style (match the owner's reference)

- Semi-realistic manga line art: clean black ink lines, flat colour with at most one shadow tone, white or transparent background, no gradients and no photo textures.
- Palette: navy #1b2440, Yellow Orange #f99d1b, Helvetia Blue #005b8d, Artemesia Green #709390, Burnt Sienna #ae5224, skin tones and greys. No other bright colours.
- Thai setting: Thai faces and clothing; the Pao Tang (เป๋าตัง) app shown only as a generic phone screen, with no real logos, no bank branding and no OTP seal.
- People in the eligibility walkthrough are fictional. The opening uses the owner-selected SD manga portrait of the Director-General from the supplied reference photos, beside a factual caption. The report and cost narrators depict Dr Non.
- The narrator is **Dr Non** (the owner's own likeness). Take the narrator's appearance only from a reference photo the owner supplies, and ask for one if you have none. The owner's reference image (a man in a grey patterned Thai shirt holding a blue book) sets the **drawing style only**: do not copy that person's face. Use the same narrator design in every narrator slot.
- No text inside the image. The speech bubbles are HTML beside the art.

## Slots

| NAME | Page | Ratio | Subject and pose | Thai alt |
|---|---|---|---|---|
| `dg-manga` | `/` hero | 440 / 403 | Original SD manga portrait of the Director-General, holding an open blue book | ภาพประกอบมังงะของผู้อำนวยการ สนข. |
| `senior-register` | `/` panel 1 | 4 / 3 | A Thai woman about 65 at home, registering on her phone, at ease | ผู้สูงอายุลงทะเบียนในเป๋าตัง |
| `officer-check` | `/` panel 2 | 4 / 3 | An OTP staff member (generic) at a desk, checking a list on screen, ID card on lanyard with no readable text | เจ้าหน้าที่ สนข. ตรวจรายการ |
| `veteran-refund` | `/` panel 3 | 4 / 3 | A Thai man about 55 in civilian clothes with a small veteran pin, smiling at a refund notice on his phone | ทหารผ่านศึกได้รับเงินคืน |
| `narrator-cost` | `/` §3 | 1 / 1 | Dr Non, head and shoulders, pointing right toward the 500,000 ceiling | ดร.นน ชี้ที่เพดานวงเงิน |
| `officer-questions` | `/` §5 | 1 / 1 | A generic officer, head and shoulders, pointing left at a table | เจ้าหน้าที่ชี้ตารางคำถาม |
| `narrator-report` | `/report.html` masthead | 1 / 1 | Dr Non, head and shoulders, holding a blue bound report | ดร.นน ถือรายงาน |
| `officer-demo` | `/demo.html` empty result | 1 / 1 | A generic officer, head and shoulders, waiting with a clipboard | เจ้าหน้าที่รอผลตรวจ |

Small slots (`1 / 1`) show at 72–112 px, so keep the face large and the outline bold. Slots in the hero sit on the navy field, so a transparent background works there.
