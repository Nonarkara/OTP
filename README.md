# OTP Common-Ticket "17–45" Eligibility Verification (60+ & Veterans) — Advisory & Outsourcing Package

> **Prepared for:** Dr. Non Arkaraprasertkul  
> **Prepared on:** 3 December 2026 (3 ธันวาคม 2569)  
> **Build:** documents 00–07 by a builder agent (`Gemini 4 Carbon`); P0 fixes, `tools/cost_model.py` and `app/` by Claude Opus 5.5; the comic-broadsheet redesign, per-visitor sessions, the release tooling and the art-slot brief by a further builder agent on 4 December 2026.  
> **Review:** two independent reviewer agents, neither the builder. The first, four rounds on the P0 fixes and `app/` (commits 392df3d, bc83a06, ce365b5, 026f8ca), signed off 00, 06 and 07 and approved `app/` **as a local demo**. The second, on **4 December 2026**, re-read `01`–`05` and the whole package against its primary sources — re-extracting the four source PDFs and rendering the Thai factor tables as images, recomputing all 24 daily rates by hand, and falsifying the ledger gate in both directions — and returned **FAIL on release-readiness** with four S1s and eight S2s. All twelve are now closed (ledger rows R2-1…R2-12 in [`08-audit-record.md`](./08-audit-record.md)), the sign-off below is written, and the report's phone length now has a budget (the owner's decision of 4 December 2026: its two reference blocks move behind one click on screen, the print still carries them).  
> **Public posture:** the site at `otp.nonarkara.org` is **world-readable** — the owner's decision is *keep it public and harden it* — and the first reviewer never saw it deployed; it approved a local demo. Every byte on it is synthetic: no real citizen, veteran or agency record is in it, and nothing has been sent to สนข., กรุงไทย, DOPA, อผศ. or any vendor. It is hardened (CSP `self`-only, HSTS, nosniff, Permissions-Policy, host allowlist, loopback bind, per-visitor sessions), it contacts no third-party origin, and the demo's own page lists what it does **not** implement.  
> **Sign-off:** **Dr. Non Arkaraprasertkul (ดร.นน อัครประเสริฐกุล) — signed 4 December 2026** for the release tagged `v1.0.0-2026-12-04` (build: the builder agents named above; measured visual pass and release by the auditor; independent review by the second reviewer agent). **Scope of the sign-off:** the package as a **draft advisory for the Director-General** — the documents, the bands under กค 0902/ว 73, the demo and the published site. **Not** signed off: the twelve open questions in `08-audit-record.md` §7, the two open findings (F25, F28), and the pending procurement answers. Nothing has been sent to OTP, กรุงไทย, DOPA, อผศ. or any vendor. **After the sign-off** the auditor corrected the visual gate and this record: the gate could settle on a page that had not finished loading, and its scroll rule could not see a page that traps the reader while failing a page that scrolls perfectly. The live site therefore serves the release tagged `v1.0.3-2026-12-04`: the signed content, plus the corrected visual gate, this record, and the owner's decision of 4 December 2026 to give the report a phone budget (its two reference blocks now open on one click; the A4 print still carries them). **No signed document, band, figure or screen changed** — only the instrument and the auditor's own record.  
> **Correction after sign-off, 9 December 2026:** the assistant factors used for ว 73 (2.475 / 1.490) were misread; ว 73 gives 2.255 / 1.496, the same as ว 44. Every band was recomputed (Lot A market rate 231,000–461,000; Option 2 (B) now 4,835 inside the ceiling). **The signed bands changed, so the sign-off needs renewing.** See `08-audit-record.md`.

---

## Deliverable Map

| File | Audience & Language | Purpose |
|---|---|---|
| [`00-open-questions.md`](./00-open-questions.md) | Dr. Non -> OTP DG (EN/TH) | Every unconfirmed item from Brief §2 mapped against verified public facts and ranked by how much it shifts architecture, timeline, and budget. |
| [`01-requirements.md`](./01-requirements.md) | OTP IT & Vendors (TH & EN) | Functional requirements (`FR-01`–`FR-07`), 15 standardized reason codes, NFRs, 7 Thai registry edge cases (`00` DOBs, name changes, ranks, `0/6/7/8` prefixes), and manual-review workflow. |
| [`02-legal-and-data-pathway.md`](./02-legal-and-data-pathway.md) | OTP Legal / DPO & Dr. Non (EN w/ TH statutory citations) | PDPA B.E. 2562 analysis (Sections 6, 19, 21–28, 33, 37, 39–42, 79–80, 83–84), PDPC Security Notification B.E. 2565, DOPA Linkage Center statutory/technical process, WVO sharing rules, and Zero-Copy `HMAC-SHA256` recommendation. |
| [`03-solution-options.md`](./03-solution-options.md) | Technical Lead & OTP IT (EN) | Comparison of Option 1 (Real-Time API), Option 2 (Nightly Batch), and Option 3 (Hybrid — Recommended), with Mermaid diagrams, security models, failure modes, person-day estimates, and launch staging. |
| [`04-rfp-scope-th.md`](./04-rfp-scope-th.md) | OTP Procurement -> Vendors (TH) | Self-contained Thai TOR/RFP scope split into Lot A (Fast-Track MVP), Lot B (Hybrid Real-Time + Admin Console), and Lot C (12m SLA), ready for vendors to price without a follow-up meeting. |
| [`05-vendor-scorecard.md`](./05-vendor-scorecard.md) | OTP Evaluation Committee (TH) | Pass/Fail gates, 100-point technical rubric, technical red flags, 6-role team shape, and non-endorsed vendor categories to vet. |
| [`06-cost-estimate.md`](./06-cost-estimate.md) | Dr. Non & OTP Budget Owner (EN/TH) | Transparent cost ranges derived from PDMO FY2569 Circular `กค 0910/ว 44` (`medium_price_new.pdf`) vs. labeled commercial `จ้างทำของ` assumptions, mapped against the `500,000 THB` specific-selection threshold. |
| [`07-draft-reply-to-dg-th.md`](./07-draft-reply-to-dg-th.md) | Dr. Non -> OTP DG (TH text draft) | Polite, natural Thai message ready to paste and send with light edits (draft only — never sent externally). |

---

## Fact Ownership — one source of truth per fact class

Each fact class used to be restated across several documents with no owner, so the package gate could only catch cost drift. The table below names the document that owns each fact and the documents that may restate it. Where two disagree, the owner wins and the restatement is corrected. Every document also carries a one-line "facts owned here" note in its header.

| Fact class | Owner (authoritative) | Restated in |
|---|---|---|
| Open questions Q1–Q9 and their verified public sources | `00-open-questions.md` | `07`, site, `app/data/briefing.json` |
| The 15 reason codes, FR/NFR requirements, edge cases E1–E7, assumptions A1–A4 | `01-requirements.md` | `04` Annex ก, `05`, `app/engine.js` |
| PDPA citations, the DOPA pathway, the zero-copy / key-custody recommendation | `02-legal-and-data-pathway.md` | `04` §5, `07`, site |
| Option comparison, architecture, failure modes | `03-solution-options.md` | `00` matrix, site |
| Milestones, the canonical calendar, SLA / RPO / RTO, the 40-case acceptance annex | `04-rfp-scope-th.md` | `03`, `05`, `06`, site |
| Evaluation gates, the 100-point rubric, the team shape | `05-vendor-scorecard.md` | `04` (gates), site |
| Every THB figure and every person-day | `06-cost-estimate.md` | `00` matrix, `07`, site, `app/data/briefing.json` |
| The draft reply to the DG | `07-draft-reply-to-dg-th.md` | site |
| Operating rules, timeline, budget and stated reasons for register-first | `09-measure-background.md` | `00`, `01`, site, `app/data/briefing.json` |
| Station coordinates, line shapes and last-mile stops | `app/data/network.json`, built by `tools/build-network.py` from the OTP GTFS feed | homepage map |
| Executable truth for the 15 reason codes | `app/engine.js` | `01`, `04` Annex ก, `app/engine.test.js` |
| Every cost figure quoted anywhere in the package | `tools/cost_model.py` | `06`, `00`, `07`, site |

---

## The site (`app/`)

Five pages, each answering one question:

| Page | Question |
|---|---|
| `/` | What should สนข. do, what does it cost, and what must it decide? |
| `/ride.html` | What happens to a passenger? |
| `/report.html` | What is the evidence? Five appendices hold the source detail. Also `report.pdf`. |
| `/demo.html` | Does the check work? The engine runs on 16 made-up requests. |
| `/deck.html` | The same answer in five slides. Also `otp-dg-deck.pdf`. |

Until 13 December 2026 there were twelve. The old pages are in `studies/archive/site-2026-12-13/`, their addresses redirect, and `reviews/one-answer/fact-ledger.md` says where each fact went. Design rules: `STYLE.md`.

Node 26, no dependencies. Live at **https://otp.nonarkara.org** (a Cloudflare tunnel to this Mac; draft package, not sent to สนข.).

Public deployment: launchd agent `org.nonarkara.otp` runs `server.js` with `PORT=4518 PUBLIC_HOST=otp.nonarkara.org`, and `com.cloudflare.tunnel.otp` runs the locally managed tunnel `otp` (`~/.cloudflared/otp.yml`). Public visitors choose synthetic scenarios. Each tab has its own temporary case queue, audit trail and reset. Editable fixtures run on loopback. See [the release procedure](tools/RELEASE.md).

```bash
cd app && npm start        # http://localhost:4517  
cd app && npm test         # engine, audit chain, ledger, redirects, prices, PDFs
python3 tools/cost_model.py --check   # 06 §2/§4.1 cell by cell, verdicts vs margins, every range in 00/06 §6/07/report tied to its option; fails on drift
```

- `app/public/report.html`: the two-column report (Thai) with four figures; prints to A4. `report.pdf` at the repo root is its headless-Chrome export, rebuilt with `tools/build-pdf.sh`.
- `app/engine.js`: Option 3 hybrid decision engine producing all 15 reason codes. Stores `cid_hmac` only; hash-chained audit log.
  - Implemented: FR-01 (required fields, checksum, Gregorian Bangkok registration date), FR-02 (identity matched before any status is revealed), FR-03 (age, BE dates, Feb 29, partial `00` DOBs), FR-04 (HMAC index, card class, expiry), FR-05 duplicate check and payload-bound idempotency, FR-06 outcomes and codes, 01 §4 review queue with masked CID.
  - Not implemented: FR-07 periodic re-verification, the FR-05 revoke/re-bind endpoint, 01 §4 auto-retry before human review (outages go straight to the queue), reviewer maker–checker, document upload and purge.
  - Demo limits: the hash chain proves internal consistency only (nothing anchors its head, and `/api/reset` replaces it); `simulate_dopa_down` is accepted only because the demo world enables `allowSimulation`; the two families (Anuphan, Jost) are self-hosted under `/fonts` on this origin, so no visitor request reaches Google.
- `app/synthetic.js`: synthetic DOPA/WVO world (checksum-valid generated IDs, 200,000 HMAC veteran rows). No real data. HMAC key from `OTP_HMAC_KEY` or random per run.
- `app/data/briefing.json`: every figure carries its source doc; the drift test fails if a cost band disagrees with 06.
