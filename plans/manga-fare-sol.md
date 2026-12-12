# One trip, one entry fare

Astra proposal for Sol · 12 December 2026 · reviewed against `1b5ee77` · awaiting owner approval

## Editorial decision

Give the passenger one question to carry across the interchange: **“เปลี่ยนสาย ต้องจ่ายค่าแรกเข้าอีกไหม?”** Show the answer where the passenger changes trains. Let the eye follow their hand to the reader, the rail to the second train, and the rail terminus to the receipt. Use the same ticket, journey, Thai verbs and figures on the interactive page, A4 sheet and slide 2. This release finishes the payment lesson. The operator-funding simulator and technical message inspector have their own scopes in the earlier plan.

## What the current files establish

- The model stores two leg amounts of ฿18 and one ฿6 transfer discount. It has no entry-fare field. “ส่วนลดต่อสาย” can imply one discount per line. The receipt cannot tell a reader how many entry charges the operators applied. The report identifies a real teaching problem. The code alone cannot establish a breach of a live fare rule.
- The tap page has a custom masthead plus a source footer and credit. The nine publication surfaces have shared navigation and complementary footer links. MiniMax's two local edits are present: a JavaScript-off explanation in `tap.html` and the removed obsolete select comment. Sol should carry both into the candidate.
- The root style guide attributes an interchange scene to Dr Non and separately describes the fictional cast. The art brief already distinguishes the approved SD narrator from the fictional people. Name each image and its role in the current guidance. Preserve the dated historical record.
- Astra inspected `study-cover.webp` and `study-control.webp`. The receipts have plain strokes. Both public files matched the checkout byte for byte (SHA-256 prefixes bbdbe057567b and deef40f6b824). Retain these compositions. If someone identifies another suspect region, capture the exact crop and compare it with the art brief before retouching it.
- The earlier walkthrough was by the planner. The temporary screenshots, scripts and conversation show work took place. A fresh reviewer needs a versioned account of the task, wrong turn, fix and retest. The historic 43-response claim belongs to its original release. Verify the candidate against its own manifest.

## Sol's first change — make the ticket explain the arithmetic

Use **one ฿15 entry charge plus ฿8 for travel on line ก plus ฿7 for travel on line ข = ฿30**. The transfer adds **฿0 in entry charges**. These are invented amounts for this lesson. The student branch applies its separate verified ฿10 entitlement after pricing the trip, leaving ฿20. The adult stored balance remains ฿100 → ฿70. Use “ค่าแรกเข้าครั้งเดียว”, “ค่าเดินทางสาย ก”, “ค่าเดินทางสาย ข” and “เปลี่ยนสาย ค่าแรกเข้าเพิ่ม 0 บาท”. Print “ตัวอย่างสมมติ” alongside the amount. Where policy is discussed, attribute the reported ฿17 entry limit and ฿45 journey ceiling to the dated source and identify any refund timing separately. Never describe the sample’s ฿8 and ฿7 as actual operator tariffs or allocations.

Start in `app/public/tap-model.js`, `tap.js`, `tap.html` and `app/tap.test.js`. Use integer satang. Check the numeric components and count entry charges explicitly. Drive the static comparison, interactive receipt and printed examples from the same fixture or prove parity by test where static fallback is needed. Perform a failing check with a second entry charge. Keep all three payment paths, denied-card recovery, pending versus posted, direct student/senior/veteran links, and the receipt’s operator handoff.

## Art direction — one page from a Thai station manga

Use a column grid and left-to-right Thai reading order. Draw the transfer as the big middle beat. Give it more room than the establishing shot. Put dense halftone and motion marks on the train and hand. Keep the paper immediately around the fare quiet. Use the existing Anuphan/Jost type and navy, amber and Wada line colours. Labels remain live Thai text. A still export should tell the story with all colour removed.

| Beat | Composition and human action | What the reader learns |
| --- | --- | --- |
| Enter line ก | Tight insert of the existing hand touching the reader. A single entry mark appears on the journey strip. Use the existing reader close-up once. | The first tap opens the journey and records the single entry charge. |
| Change to line ข | New wide manga panel. The same fictional passenger pauses at the interchange. A station worker points across the platform to the connecting train. The two lines meet at a labelled interchange circle. The zero sits at that circle. | The next line adds travel distance in the fictional fare calculation. The transfer adds zero entry fare. |
| Exit and read | The line ends at a typeset receipt. Show the three amounts in reading order and give ฿30 the strongest weight. The nearby line of text identifies the balance or bank posting for the selected medium. | The passenger can reconstruct the total and find which account pays. |
| Ask for help | On a denied tap, replace the successful exit beat with the attendant offering a cash-loadable card. For the student detour, reuse the counter scene and give the school evidence card and accepted travel card distinct labels. | The rider has an immediate next action, including without a bank account. |

Commission the transfer panel first. Design for desktop and a deliberate phone crop with the pointing hand, train door and transfer sign all legible. Reuse the existing worker where the gesture fits. Add an original recovery pose only if the existing plate fails that test. Use the approved Dr Non narrator for a specific explanation only where his asset genuinely depicts him. Fictional cast members retain their visible identification. Signs, speech, money and arrows are typeset outside the raster. Avoid decorative Japanese lettering, stock faces and miniature screenshots of the application.

## Deliverable by surface

1. **Homepage and tap lesson.** The overview keeps the complete interchange cast and its two first-screen tasks. The tap page joins the six-destination publication masthead and shared footer. Keep the print and student actions beside the lesson and place source citations at the example. Resolve the 320px fold by simplifying the opening composition and showing the detailed transfer art at the moment of transfer. Protect the existing target sizes, task access and author credit.
2. **Learning diagram.** Use a continuous route with a distinct mark for entry, transfer and exit. Selecting a card changes the payment explanation on this same trip. The student link leads to the existing eligibility walkthrough. Pending, posted and denied states need explicit words and a keyboard-operable next action. Provide an ordered text equivalent, meaningful HTML with scripts off and user-triggered motion with a reduced-motion still.
3. **A4 and executive deck.** On A4 give the transfer panel and receipt the top half. Use the lower half for the three payment methods and student example. In slide 2 add the fare example to the passenger route and keep the operator-share and refund branches legible. The four partner marks, deck navigation, citations and eight-slide structure stay in the composition. Rebuild both affected PDFs, extract their Thai text and inspect the rendered pages at actual reading size. Give the A4 a working link back to the interactive case.
4. **Style and artwork record.** Record filename, subject, narrative role, approved crop, alt text and measured file size for the new art. Reconcile current style summaries with the art brief. Inspect the source-size study illustrations, responsive crops and final exports before attributing a visual defect to an asset.

## Evidence Sol must hand back

- Assign the acceptance walkthrough to a fresh reviewer who neither planned nor built this pass. Give them the URL and three neutral tasks: work out what the passenger owes at the transfer and exit, find when the bank posts the charge, recover from a refused card. Record first answers, first wrong turn or “none observed”, what changed, and the result of repeating the task. Ask a Thai-speaking reader to paraphrase the entry-fare wording when available. Label agent, language review and actual rider evidence accurately.
- Keep a small versioned review record and representative labelled captures retrievable from it. Record commit, viewport, state, reviewer and reproduction command. Capture 320×568, 390×844, 768, 1024 and 1440, plus a real 200% text-size case with computed text sizes before and after. Include a phone transfer, bank pending, declined recovery, A4 and slide 2. Check clipping, Thai marks, reading order, keyboard focus, live status, reduced motion and no-JS. At enlarged text, allow scrolling and preserve amount, controls and reading sequence.
- Preserve the full-cast occlusion guard and radio-label checks. Add the tap page to shared chrome coverage. Verify gate result/next action and fare stay together at the relevant phone state. In an isolated case, hide the transfer’s zero-entry label or move the receipt away and demonstrate that the new check catches it. Run the existing unit, cost, non-slop and multi-surface gates.
- Ship the receipt model, illustrations and exports together. Record requested URL, status and matching digest for each verified public response, with release SHA, date and command. A network failure gets its own result. A public reproduction should work without access to the builder’s /tmp folder.

Approval covers this illustrated payment chapter, print and slide adaptation, associated navigation and evidence. Sol can begin with the fare and transfer storyboard immediately after approval.
