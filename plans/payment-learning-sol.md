# Follow one fare through two operators

Astra strategy for Sol execution · 12 December 2026 · proposed for approval · baseline `040555e`

## Start with the moment the gate opens

The overview already follows a passenger across two fictional operators. Its three buttons highlight the rider, operator shares or refund. The ride lab shows a school checking a fictional student's eligibility and a ฿30 fare becoming ฿20. Its receipt explicitly records no charge. The architecture chapter explains stored value, account-based ticketing and settlement. Today a reader has to connect those three explanations themselves.

Build the connection around one question: **“แตะผ่านแล้ว เงินไปถึงใคร?”** The same trip should be recognizable on the gate display, passenger receipt and operator record. A reader can finish at any of those three points with an answer. Keep the existing direct links to the Director-General's briefing, individual personas, studies and slides.

## Release 1 · Tap a card and read the receipt

Extend the existing homepage journey entry and ride lab. Start with a gate, a card in someone's hand and the action **ลองแตะบัตร**. A passenger can try a standard fare immediately. Offer a physical transit card usable without a bank account and a supported contactless bank card. For the student path, use the familiar school card as evidence at the counter. Then hand the student the travel credential accepted by this fictional operator. Carry the existing once-at-issue and check-at-gate options forward.

Use a column grid. The SD passenger's gesture leads to the reader, its response and the next action in that order. Reuse the gate-reader and counter scenes. Reveal a short receipt when a fare is calculated. Let the reader replay with the other card or follow **ดูว่าเงินไปไหน**. Replace the same part of the screen on replay so the difference is easy to spot. At phone width, put the gate result and its explanation together. For a rider needing help, show what a station worker would say and which next action recovers the trip.

| Example configuration | What the reader can observe | Trade-off to explain |
| --- | --- | --- |
| Transit-issued stored-value card | Top up, tap, see the example balance change | Works for the cash purchaser in this scenario. Balance recovery depends on the product. |
| Transit-issued account-based card | Use a physical card as a reference to a transit account. Inspect the fare posted to that account. | Supports a centrally applied transfer rule and needs a way to match taps and resolve incomplete trips. |
| Open-loop account-based example | Tap a supported bank card. Follow entry accepted, fare calculated, payment pending, then the simulated posting. | A visitor can use a card they already carry. The operator needs a payment acceptance agreement and a route for disputed charges. |

Use the same adult fare and transfer in the side-by-side replay. Then change just the discount in a second comparison. Keep acceptance network, storage of value, authority to grant a discount, and timing of payment as independent facts. The bank card earns a concession only in an explicitly configured, verified example. An unsupported card or pending payment gets its own readable result. Collect no real details.

**First review artifact:** one complete trip on a phone and one printable A4 explanation of the same trip. Ship this slice before expanding the number of scenarios.

## Release 2 · Account for the fare

Follow the receipt into the existing overview money diagram. Use a subway junction for the split, with a verb and an amount on each branch. Start with a worked example in whole baht. Allow one change at a time, such as who funds the discount or when a refund is issued. Show the payer's receipt directly beside the operators' statement on desktop, and in that reading order on a phone.

| Synthetic example with zero fees | Passenger | Sponsor | Operator A | Operator B |
| --- | ---: | ---: | ---: | ---: |
| Standard fare | pays ฿30 | ฿0 | receives ฿18 | receives ฿12 |
| Student, sponsor covers discount | pays ฿20 | pays ฿10 | receives ฿18 | receives ฿12 |

The 18/12 split and sponsor are teaching assumptions. Label them in the graphic and in print. A deferred-refund replay shows gross payment, refund and net cost on separate lines. For a fee example, name its payer and recipient and state the gross and net shares. Use integer satang in new financial calculations. While a transfer is pending, show an unsettled balance. Test that every completed example balances and that replaying a notification cannot create a second charge, subsidy or refund.

Give a policy reader one decision below the ledger: which party must agree to fund the difference before this variant could run? Link to the study's compensation structure and the pilot cost estimate. Keep passenger fare, operator compensation and procurement cost in separately labelled units. Cite OTP Figure 3.1-10 for cross-system entry fares and Table 3.3-9 for compensation. [OTP final study, PDF p. 73](https://www.otp.go.th/uploads/tiny_uploads/ProjectOTP/2563/CommonTicket/POTP-27012024-002%20Final%20Rep%20comp.pdf#page=73) · [Table 3.3-9, PDF p. 81](https://www.otp.go.th/uploads/tiny_uploads/ProjectOTP/2563/CommonTicket/POTP-27012024-002%20Final%20Rep%20comp.pdf#page=81)

## Release 3 · Inspect one handoff

Link the receipt to the matching step in the architecture chapter. Give the engineer a switch between the passenger's timeline and the system messages for that same trip. Use three labelled routes for a tap record, an entitlement result and money. A selected interchange reveals sender, recipient, payload, reason, time and failure outcome. Start in plain Thai and expand abbreviations on demand. Use the existing synthetic trip and request references to explain why a retry returns the same result.

In the OTP study view, preserve the CCH–FCCH exchange in both directions and the separate payment gateway input. In a separately labelled payment example show the merchant/acquirer, network and issuer only where the chosen source establishes their roles. Show when the school or registry is contacted in each verification mode. An optional MCP adapter can carry the simulated request. Its absence should still let the reader identify the authority making the decision. [OTP study architecture, PDF p. 62](https://www.otp.go.th/uploads/tiny_uploads/ProjectOTP/2563/CommonTicket/POTP-27012024-002%20Final%20Rep%20comp.pdf#page=62)

Expand the relevant entries in the existing studies library. Give each comparison an operator, product, passenger category, source date and a lesson applicable to the Thai pilot. A local starting point is BEM's rule for incomplete journeys. Sydney provides two contrasting cases in one system: some riders can link an entitlement to a payment card, while Child/Youth fares use Opal. Attribute each rule to its operator. Use visible labels for published operator rules, historical OTP study designs, and simulated assumptions wherever their diagrams meet. [BEM contactless terms](https://metro.bemplc.co.th/EMV-Contactless-Terms?lang=en) · [Transport for NSW fare media by category](https://transportnsw.info/tickets-fares/fares/how-opal-fares-work) · [NSW contactless concessions](https://transportnsw.info/tickets-fares/contactless-payments/contactless-concessions)

## Sol handoff and review

- Begin with `app/public/ride-model.js`, `ride-lab.js`, `overview.js`, `architecture.html` and `studies.html`. Preserve the existing eligibility-only receipt contract and deep links. Introduce a separate simulated payment record tied to the trip. The screen, print view and technical trace should read the same example values. Use existing native HTML, motion preferences and print tooling. Propagate the best validated diagram and its cited takeaway into the shareable deck.
- Keep the artwork where it shows a consequential action. Use existing sanctioned SD art and the current Thai typography. Render the amount, state, source and alternative route as selectable text. Use line patterns and words along with colour. Put the same sequence in an ordered text view that works without animation. Support keyboard, screen reader, enlarged text, touch, reduced motion, grayscale print and a useful static first example when JavaScript is unavailable.
- Demonstrate three reader tasks: a first-time rider can find the amount owed and how to get help; a budget reader can identify who covers the ten-baht gap; a technical reader can locate the single eligibility lookup, a later payment posting, and the retry that leaves the totals intact. Give each person the starting link and neutral question. Record the first wrong turn, revise the corresponding screen, and repeat. Distinguish independent expert walkthroughs from sessions with actual riders.
- Capture key states at 320, 390, 768, 1024 and 1440 pixels, plus 200% text and the A4 page. Verify keyboard focus, screen-reader announcement of the changed fare, legibility of Thai mark clusters and alignment of labels at the branch. An independent reviewer should be able to trace the route in grayscale. Add targeted model tests for denied, pending and duplicate events, and a visual check that would fail if the amount disappeared below an unrelated panel. Run existing tests, cost consistency and visual gates; verify the published web and PDF artifacts for each approved release.
