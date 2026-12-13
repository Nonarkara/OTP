# ART-BRIEF.md: illustration slots for image agents

Each slot on the site is a labelled placeholder, `<span class="art-slot" data-art="NAME" …>`. To fill one:

1. Draw `app/public/art/NAME.webp` at the ratio given, with the long side 800–1200 px, under 120 KB.
2. Replace the whole placeholder `<span class="art-slot" …>…</span>` with
   `<img class="art-slot" src="/art/NAME.webp" width="W" height="H" alt="ALT" style="aspect-ratio:RATIO">`, using the Thai alt text below.
3. Don't change any text, number or layout around the slot.

## Style (the SD plate)

**Read [ART-STYLE.md](ART-STYLE.md) before drawing anything.** It holds the measured rules — head 52% of the figure height, head 78% of shoulder width, outline #0b1121 at 1.3% of the frame width, two tones per colour, the palette read off the owner's own drawing. A new slot that misses those numbers does not belong to the set.

In short: super-deformed chibi anime illustration, one thick uniform near-black navy outline, flat colour with a single hard-edged shadow, hair hatched, transparent ground. No gradients, no glow, no texture, no frame.

- Thai setting: Thai faces and clothing; the Pao Tang (เป๋าตัง) app shown only as a generic phone screen, with no real logos, no bank branding and no OTP seal.
- People in the eligibility walkthrough are fictional. The report and cost narrators depict Dr Non.
- **No real official is depicted.** `dg-manga` (a portrait of the Director-General) was removed on 9 December 2026 at the owner's instruction; the briefing and deck carry the brief as text only. Only Dr Non may appear, from a photo the owner supplies. Any other person is generic and labelled ภาพประกอบเป็นบุคคลสมมติ.
- No text inside the image. The speech bubbles are HTML beside the art.

## The narrator's likeness

The narrator is **Dr Non Arkaraprasertkul**, drawn from the owner's own SD drawing — the same reference that sets the style. The owner confirmed on 7 December 2026 that the drawing is him and that the alt text may name him. Earlier revisions of this brief said the reference set the style only and that the narrator's face had to come from a supplied photo; that instruction is superseded. Use the same narrator design in every narrator slot.

## Interchange scene

The overview and deck use `manga-cast.webp`, with fictional passengers and station staff. Keep the full cast, card and reader in the desktop frame. The overview uses a smaller responsive asset on phones. Study panels show fictional people with an illustrated receipt. Receipts must use plain strokes, with no QR or barcode patterns. Render labels, fare rules and routes in live text.

The 120 KB limit above applies to flat-colour character slots and phone cover variants. For full-width halftone scenes, the current release uses up to 240 KB for the cast and up to 140 KB for each study cover at its desktop size. Keep a higher-size file only when the actual display crop benefits from it. Inspect both scales before changing compression.

## Payment lesson transfer panel

`manga-transfer.webp` is the fictional student's second scene. She holds the yellow travel card while a station attendant points toward the next train. The crop keeps her face, the pointing hand, the arrow sign and the train door visible on phone, desktop and A4. Display the transfer fare and any station labels in HTML. The asset is 1080 × 720 and 210,468 bytes at the halftone resolution, within the 240 KB budget for a full manga scene. The alt text is “เจ้าหน้าที่ชี้ทางให้นักเรียนไปยังประตูรถไฟสายถัดไป · ภาพประกอบเป็นบุคคลสมมติ”. The existing gate-reader insert opens the journey. The existing counter attendant illustrates help when a card is refused.

## Slots

| NAME | Page | Ratio | Subject and pose | Thai alt |
|---|---|---|---|---|
| `senior-register` | `/` panel 1 | 4 / 3 | A Thai woman about 65 at home, registering on her phone, at ease | ผู้สูงอายุลงทะเบียนในเป๋าตัง |
| `officer-check` | `/` panel 2 | 4 / 3 | An OTP staff member (generic) at a desk, checking a list on screen, ID card on lanyard with no readable text | เจ้าหน้าที่ สนข. ตรวจรายการ |
| `veteran-refund` | `/` panel 3 | 4 / 3 | A Thai man about 55 in civilian clothes with a small veteran pin, smiling at a refund notice on his phone | ทหารผ่านศึกได้รับเงินคืน |
| `narrator-cost` | `/` §3 | 1 / 1 | Dr Non, head and shoulders, pointing right toward the 500,000 ceiling | ดร.นน ชี้ที่เพดานวงเงิน |
| `officer-questions` | `/` §5 | 1 / 1 | A generic officer, head and shoulders, pointing left at a table | เจ้าหน้าที่ชี้ตารางคำถาม |
| `narrator-report` | `/report.html` masthead | 1 / 1 | Dr Non, head and shoulders, holding a blue bound report | ดร.นน ถือรายงาน |
| `officer-demo` | `/demo.html` empty result | 1 / 1 | A generic officer, head and shoulders, waiting with a clipboard | เจ้าหน้าที่รอผลตรวจ |

Small slots (`1 / 1`) show at 72–112 px, so keep the face large and the outline bold. Slots in the hero sit on the navy field, so a transparent background works there.

## Status, 7 December 2026

Eight slots were redrawn in the SD plate. They sit **uncommitted** in the working tree, held for the owner to look at: `narrator-cost`, `narrator-report`, `narrator-hero`, `officer-questions`, `officer-check`, `officer-demo`, `senior-register`, `veteran-refund`. `git checkout -- app/public/art` restores the previous set.

- `dg-manga` was redrawn on 7 December 2026 from the Director-General's photographs, then removed on 9 December 2026 (see above). Do not redraw it.
- `narrator-hero` is referenced by no page. It is a spare.
- `officer-questions` sits inside a collapsed `<details>` (`index.html:159`), so no reader sees it unless the questions are opened. The owner chose to leave that as it is on 7 December 2026.

The previous set failed at the size the phone actually uses: at 72 px the old narrator face was not readable as a person, and on the navy field the old dark floral shirt lost its edge against #1b2440. The measurements are in [ART-STYLE.md](ART-STYLE.md).

## The hero portrait named the wrong person — replaced 7 December 2026

**Superseded 9 December 2026:** the owner decided that no real official appears. The file and every `<img>` that used it are gone; the notes below are kept as the record of why a face reference must never travel with a subject's photographs.

`app/public/art/dg-manga.webp` was the owner's own drawing, and `index.html` served it with the alt text ภาพประกอบมังงะของผู้อำนวยการ สนข. — "manga illustration of the Director-General of OTP" — beside the caption โจทย์จาก ผอ. สนข. The owner confirmed that the man in the drawing is Dr Non Arkaraprasertkul, and asked for the portrait to be replaced by one drawn from the Director-General's own photographs.

**Why the style reference must not be in the same request.** The first two attempts passed the SD style reference alongside the Director-General's photographs and asked for both. Both came back with the style reference's face — side-parted hair, the same moles — wearing the Director-General's medals. A reference image that contains a face will supply that face. The working request passes only the photographs, and takes the style from the measured rules in this file plus a face-free swatch of the reference (shirt, cuffs, ground bar, line weight).

**How to redraw it:** pass the subject's photographs as the only reference images that contain a face. Describe the plate in words from [ART-STYLE.md](ART-STYLE.md). If a style swatch is used, crop it so it contains no head.
