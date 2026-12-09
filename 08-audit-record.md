# OTP "17–45" — Audit Record & Next-Scope Plan (for approval)

> **Status:** WAVES 1–3 EXECUTED, WAVE 4 REVIEWED (4 December 2026). The eleven document items, the seven implementation items and the measured visual pass are applied in the package and on the live surface. An **independent reviewer** (a different agent, not the builder) re-read `01`–`05` and the whole package against its primary sources and returned **FAIL** on release-readiness with four S1s; all four are closed below, together with eight S2s. This file is the audit source cited by `app/data/briefing.json` and is **published with the package** at `/docs/08-audit-record.md`.
> **Audit date:** 3 December 2026 (3 ธันวาคม 2569) · **Auditor:** MCode (mavis) — not the builder, not the reviewer of record.
> **What is now audited:** 10 Markdown documents (this record included) + `app/` (engine, server, synthetic world, 29 tests, the visual gate) + the public surface at `otp.nonarkara.org` + `report.pdf`.
> **Intention baseline:** `AGENT_PROMPT.md` + `/Users/nonarkara/Projects/AGENTS.md` + `/Users/nonarkara/Projects/MSH.md`.
> **Deadline context:** registration opens 15 Dec 2569 — **12 days** from the document date.
> **Note on this file:** it was the source of the first audit. Its §F8 recommendation was **wrong** and is withdrawn below; the F-numbering is preserved so the live site's ledger and this record stay reconcilable.
> **Reviewer of record:** an independent agent, 4 December 2026. Its findings carry the series **R2** (§2, rows R2-1…R2-12) so that a second review can never reuse a first review's IDs.

---

## 1. What was checked this round, and what changed

**Method.** Re-read all 9 documents as they are *now* (not as they were — another agent revised them mid-review, and the first read was stale; that was caught by re-fingerprinting the files). Re-ran the package's own gate. Ran the app's test suite. Read `app/server.js` in full and scanned `engine.js` / `synthetic.js`. Fetched the live site and read it. Re-verified the two source claims this round disputed against the primary sources (PDMO letterheads, `pdmo.go.th`).

**What changed since the last plan.** The first audit's P0 list was applied by a builder agent (Claude Opus 5.5) and walked by a separate reviewer over four rounds. Scope then grew well past the original brief: a working eligibility engine, a synthetic 200,000-row veteran world, a local API server, a three-page briefing/report/demo site, a printed PDF, and a **public deployment** at `otp.nonarkara.org` behind a Cloudflare tunnel. The package is now under git (19 commits, clean tree) with an honest governance block in `README.md`.

**Verdict.** The P0 work is sound and I could not falsify it: `tools/cost_model.py --check` exits 0 and reproduces every rate, band, margin, verdict and figure in `00`, `06` §6, `07` and the site from the model; the app's 20 tests pass; `server.js` is genuinely hardened (host allowlist, loopback bind, origin check, body cap, path-traversal guard, no error echo); the stylesheets contain zero gradients and zero box-shadows.

**What was not yet sound at the time of the first audit.** Eleven audit items were still open, all in the documents that had never been re-reviewed; the live surface had seven issues the audit never covered because the surface did not exist; and the visual surfaces had never been *measured* — only source-scanned. **All three are now closed** (§3, §4, §5), and an independent reviewer has since re-read the package and returned a verdict of its own (§6).

---

## 2. Ledger — the same F-numbers the live site publishes

**Fixed (39)**, **still open (2)**, **withdrawn (1)** — one ID means one finding, and the table below is the ledger's source of truth. `app/ledger.test.js` parses this table and fails if the site's `app/data/briefing.json` disagrees with it on any ID, title or status, so a finding cannot be renamed, re-scoped or quietly closed on one side only. The **R2** series is the independent review of 4 December 2026 (§6).

| ID | Status | Finding |
|---|---|---|
| F1 | fixed | Ceiling margin shown per band |
| F2 | fixed | Circular numbers corrected to กค 0910/ว 44 / ว 73 |
| F3 | fixed | Factor table for both circulars added |
| F4 | fixed | Factor labelled per role; PM on one tier; reviewer 1.430 alternative |
| F5 | fixed | Owner name written as ดร.นน |
| F6 | fixed | Four entitlement sub-questions added to the reply |
| F7 | fixed | Batch-24h framed as a question; 'ไม่ซับซ้อน' removed |
| F9 | fixed | Exact baht in the reply |
| F17a | fixed | Banned word removed |
| F20 | fixed | Package under git |
| F21 | fixed | Page reference corrected |
| F22 | fixed | 'Exact' claim replaced with a re-runnable script |
| R1 | fixed | Reviewer findings: date handling, identity-first, replay binding, cost gate, F4 disclosure, launch claim, 07 notes |
| F19 | fixed | README governance block now states build, review and sign-off as they happened |
| F10 | fixed | Lot A re-scoped and self-contained |
| F11 | fixed | Lot C-A 3-month warranty added with its payment variant |
| F12 | fixed | The 40 acceptance cases enumerated as 04 Annex ก with their acceptance stage |
| F13 | fixed | RPO ≤ 1 h and RTO ≤ 4 h added to the SLA and milestone 4 |
| F14 | fixed | One canonical calendar in 04 §3.1; 03 and 06 cite it |
| F15 | fixed | DPIA wording separates §37(1), §41(1)–(2) and §42 |
| F16 | fixed | Non-exportable key path chosen; transient raw-CID condition stated |
| F17b | fixed | otp.go.th retrieval status marked in 00 |
| F18 | fixed | Fact-ownership table in README; one source line per document |
| F23 | fixed | The age cut-off is now assumption A4 |
| F24 | fixed | E7 wording: the prefix is a hint, the decision is DOPA's code |
| F26 | fixed | Each of the 40 cases now states its acceptance stage |
| F27 | fixed | The restore drill must now evidence ≤ 1 h of data loss |
| F25 | open | Name-match evidence and the accountable owner are not yet specified |
| F28 | open | The permitted data channel and the key controller need confirming |
| R2-1 | fixed | 04 contradicted itself on whether the vendor ever holds DOPA-derived data |
| R2-2 | fixed | 06 misstated กค 0902/ว 73: the assistant factors are restated, so Option 2 breaches the ceiling — withdrawn 9 Dec 2026: the factors were misread (see the correction note) |
| R2-3 | fixed | report.html published a false claim about the documents still disagreeing |
| R2-4 | fixed | report.pdf was stale — the staleness gate fired while the review was running |
| R2-5 | fixed | engine.js raised REVIEW_IDENTITY_NAME_MISMATCH for a date-of-birth mismatch too |
| R2-6 | fixed | 00 quoted person-day ranges that no option produces |
| R2-7 | fixed | 04 Annex ก did not disclose that FR-05 revoke/re-bind is not in the prototype |
| R2-8 | fixed | 02 said the DPIA discharges the §41 appointment requirement |
| R2-9 | fixed | 02 cited §37(2) and §37(3) for propositions they do not carry |
| R2-10 | fixed | The name-match question (F25) was parked where the DG would never look |
| R2-11 | fixed | README still claimed the fonts load from Google Fonts |
| R2-12 | fixed | The record sat outside the package, unversioned and unreachable by a reader |
| F8 | withdrawn | Withdrawn: สบน. is PDMO's correct abbreviation; the audit's proposed fix was wrong |

**F2 was itself wrong, and is corrected here (7 December 2026).** As first written, F2 recorded the circular numbers as corrected to `กค 0410/ว 44` and `กค 0410/ว 73`. That value was wrong, and it then propagated into the signed package and the live site — 42 occurrences across ten files. The correct numbers are **`กค 0910/ว 44`** (22 ส.ค. ๒๕๖๗) and **`กค 0902/ว 73`** (๗ พ.ย. ๒๕๖๘), established four ways: ว 44's own letterhead; ว 73's own letterhead; ว 73's `อ้างถึง` line, which cites `กค ๐๙๑๐/ว ๔๔` from a different document; and PDMO's own catalogue at `consultant.pdmo.go.th`, where both local PDFs are MD5-identical to the hosted originals. Every occurrence was replaced on 7 December 2026, **after** the sign-off of 4 December 2026 — so the sign-off line in `README.md` now carries the corrected number, and the sign-off itself was made against the text as it then stood. No cost figure moved: the bands come from the circulars' factor tables, not from the document number, and `python3 tools/cost_model.py --check` still reconciles every published band in `06`, `00`, `07` and the report.

**The ว 73 assistant factors were wrong, corrected 9 December 2026.** `tools/cost_model.py` priced assistant staff under ว 73 at `2.475` (company) and `1.490` (public university). ว 73's own table (page 1, read from the page image) gives `2.255` and `1.496` in its "ฉบับใหม่" column — the same as ว 44 §4.1.2 and §4.3.2; `1.490` appears in neither circular, and `2.475` for every firm staff member is ว 73's "ฉบับเดิม" column, the rule before ว 44. The error entered with commit `bbd0979` (4 Dec 2026) and reached the live briefing ("243,000–487,000 บาท … เหลือ 13,000"). Every band, margin and verdict was recomputed from the model: Lot A market rate is `231,000 – 461,000` (39,000 under the ceiling); **Option 2 (B) moves from 24,986 over the ceiling to 4,835 inside it**; no other verdict changes. Found by an independent claim check of the uncommitted deck; `--check` passed throughout because every document copied the model, so the check proved consistency, not truth.


---

## 3. Wave 1 — the eleven open items in the TOR and legal core (next scope)

**Applied 3 December 2026.** All eleven items below are fixed in the package bytes and in the site's ledger; the table is kept as the record of what each one was and where the fix landed.

These live in the four documents the reviewer has **not** re-read (`01`–`05`), which is exactly why they survived.

| ID | Where | Defect | Fix |
|---|---|---|---|
| **F10** | `04` §2.2 Lot A (L25–L31) vs Lot B (L33–L37) | **Lot A is not self-contained.** Lot A must check DOPA-sourced living status and nationality (L30) and must emit `MANUAL_REVIEW` (L31), but the DOPA Linkage/GDX adapter is priced in **Lot B item 2 (L35)** and the Manual-Review Console in **Lot B item 3 (L36)**. A Lot-A-only purchase — the fast track `06` §6.1 and `00` recommend most strongly — can produce cases with no console to resolve them, against `01` FR-06 and `01` §4's ≤2-business-day SLA. | Either move a minimal DOPA adapter + minimal review queue into Lot A, or re-scope Lot A explicitly as "batch + WVO HMAC + reason-code emitter" and state that Lot A cases are resolved by OTP staff outside the system, with the SLA restated. |
| **F11** | `04` §2.2 Lot C (L39) | The fast-track scenario in `06` §3, `06` §6.1, `00` and `03` is **Lot A + 3-month warranty** — the combination that fits the ≤500,000 ceiling. The TOR offers only a **12-month** Lot C. A vendor reading `04` alone cannot price the recommended fast track. | Add a Lot C-A variant: 3-month warranty, with a matching payment-schedule variant (§3 milestone 4 pays 10% at the end of the 12-month term). |
| **F12** | `04` §4.1 (L61) | Acceptance floor **"≥40 กรณีทดสอบ"** is asserted in `04` and `05` §4.1 and derived in neither: `01` defines 7 edge cases (E1–E7) and 15 reason codes; `04` enumerates ~7 bullets. Acceptance cannot be objectively adjudicated. | Publish the 40-case list as an annex (15 reason codes + 7 edge cases + age boundaries + idempotency/re-bind + batch/perf + log scan), or restate the floor as a derived count. |
| **F13** | `04` §6 (L89–L93), §3 milestone 4 (L55) | The SLA omits the recovery targets `01` NFR-06 states (**RPO ≤ 1 h, RTO ≤ 4 h**, daily encrypted backups in a domestic secondary zone, one documented restore drill before cutover), while milestone 4 pays 10% for a "DR Restore Drill" with no target. Vendors price against `04`. | Add the NFR-06 figures verbatim to `04` §6 and to milestone 4. |
| **F14** | `03` (L91, L109, L116–L117), `06` (L75), `04` (L54) | **Three schedule numbers for one build.** Option 3 full = 5–6 weeks (`06`) / 5–7 weeks (`03` matrix) / "Week 3–6" (`03` staging). Option 1 = 7–10 (`06`) / 6–10+ (`03`). `04` builds the 20/35/35/10 payment schedule on week 5–6. The site even prints the conflict: "03 and 06 disagree on schedule: audit F14, open". | One canonical calendar table in `04` (the contract document); `03` and `06` cite it; the site stops carrying the conflict note. |
| **F15** | `02` §2.4 (L45–L47) | The DPIA sentence grounds the obligation in "§37(1), §41(1)–(2) and §42", but §41 is the **DPO-appointment** obligation and §42 is the DPO's **duties** — as phrased it points a legal reader at duties, not at the appointment threshold. | Re-word: §37(1) = security measures; §41(1)–(2) = DPO must be appointed; §42 = the DPO's duties. Precision, not a rewrite. |
| **F16** | `02` §5 vs §5.3 (L110) | The zero-copy recommendation is not resolved. §5 promises OTP never stores raw CIDs and the pepper never leaves OTP's HSM; §5.3 offers (a) a "shared KMS-wrapped secret" run on **WVO's machine** — the pepper leaves OTP's HSM and raw CIDs transit WVO hardware — or (b) ingestion "directly by OTP's Super User into OTP's database", which admits raw CIDs into OTP's DB. | Specify the non-exportable path (utility executes inside OTP's enclave / on-prem appliance with the key sealed, or OTP-side ingestion hashes on arrival) and state the one condition under which raw CIDs may transiently exist. |
| **F17b** | `00` (L15) and site source list | The OTP announcement URL could not be retrieved at audit time (bot challenge); the facts were verified via Thai PBS 573299 and the NHRC note. The site links it as if it had been read. | Keep the URL, mark the retrieval status honestly wherever it is cited — already done on the site, not yet in `00`. |
| **F18** | whole package | **No single source of truth.** The same fact class is restated across documents — reason codes (`01`, `04`), availability (`01`, `04`), person-days (`03`, `06`), THB bands (`00`, `06`, `07`, site), weeks (`03`, `04`, `06`), reason codes in the engine. The gate catches *cost* drift only. | Assign ownership in `README.md`: `00` = open questions · `01` = reason codes, NFRs, edge cases · `03` = architecture + effort · `04` = milestones, SLA, acceptance · `06` = all THB and person-days · `07` = derived view citing `00` IDs · `app/engine.js` = the executable truth for the 15 codes. |
| **F23** | `01` §1.2 (L20–L22) vs FR-03 (L37) | §1.2 lists only A1–A3. The age cut-off at `registered_at` is stated as a settled requirement while `00` Q8 asks the DG to decide it and FR-03 embeds a recommended `00/00` default that `00` is still asking about. | Add the cut-off as an explicit assumption (A4) cross-referencing `00` Q8(b)–(c). |
| **F24** | `01` E7 (L88) vs FR-02 (L33) | E7's parenthetical ("0, 6, 7, or non-Thai 8") sits beside FR-02's ban on judging nationality from the first digit alone. `05` and `04` are consistent, but the wording invites a vendor to ship a prefix blocklist. | One clause: "prefix is a hint, not a decision; the decision is DOPA's nationality code." |

**Blast radius.** F10–F13 change what vendors are asked to price → `04` → `05` gates → `06` (if the Lot A scope changes the bands) → `00` matrix → `07` → the site → `report.pdf`. F14–F18, F23, F24 are local to one document each. After any of F10/F11/F14 lands, `tools/cost_model.py --check` must be re-run, the site re-rendered, `report.pdf` regenerated and the tunnel re-deployed — in that order.

---

## 4. Wave 2 — the implementation and the live surface (new; the audit never saw these)

**Applied 4 December 2026.** G1–G7 are closed. G1 — the public posture is stated in the README governance block and in the site's own status line: world-readable, all bytes synthetic, the reviewer never saw it deployed, nothing sent to สนข. G2 — CSP, HSTS, Permissions-Policy and `X-Content-Type-Options` are set; the CSP allows `'self'` only now that the fonts moved local. G3 — Prompt and Jost are vendored into `app/public/fonts` (18 woff2 files, 300 KB), so no visitor IP goes to Google, the page does not depend on a CDN being reachable on a Thai government network, and `report.pdf` was re-rendered from the local files. G4 — every visitor now gets **its own session** (at most 128, 30-minute lifetime, 128 audit entries each); the mutating endpoints require that session, and a public origin serves fixtures only. G5 — `app/ledger.test.js` parses this record's table and fails when the site's `briefing.json` disagrees on any ID, title or status; it was seen red on a renamed ID before it was trusted. G6 — `tools/build-pdf.sh` derives `report.pdf` from the rendered report and `app/pdf.test.js` fails when the PDF goes stale. G7 — the page and the README list what the demo does **not** implement.

| ID | Where | Defect | Fix |
|---|---|---|---|
| **G1** | `README.md` L6 vs the live site | The reviewer "approved `app/` **as a local demo**" — and the artifact is **public** at `otp.nonarkara.org`, reachable by anyone. The approval does not cover what is now deployed. | Either bring the deployment under the reviewer's approval, or restrict it, or state the public posture explicitly in the governance block. Dr Non's call. |
| **G2** | `app/server.js` L23 | **No CSP, no X-Frame-Options, no HSTS** on a public site that renders an advisory package about a live government procurement. | Add a strict CSP (self only — and it must allow the Google Fonts origin or the fonts move local, see G3), `X-Frame-Options: DENY`, HSTS. |
| **G3** | `app/public/{index,report,demo}.html` L7–L8 | **Fonts load from `fonts.googleapis.com`** — visitor IPs to Google, and Thai government networks frequently block Google Fonts, so the DG or a สนข. reviewer may see the page in fallback fonts while `report.pdf` was rendered with Jost/Prompt. Also contradicts the "zero dependencies" claim. | Self-host the two families (or subset them) and serve locally; regenerate `report.pdf`. |
| **G4** | `app/server.js` L54–L61 | **Public mutating endpoints with no auth**: `/api/reset` (rebuilds the shared world for every visitor), `/api/review/:id` (anyone can approve/reject another visitor's case), `/api/upstream` (anyone can take DOPA "down"). Synthetic data only, so no breach — but on a public URL attached to a government project it is noise and it can erase a visitor's session. | Rate-limit and bound; put the tunnel behind a shared secret; or keep the demo local-only and publish a static briefing. |
| **G5** | `app/data/briefing.json` L271 | The live site's audit section cites `Projects/OTP-PLAN-2026-12-03.md` — this file. Until now that path held the first audit; it now holds this record. The ledger beside the citation must stay reconcilable with it, or the citation is wrong. | Keep the F-numbers and statuses identical between this record and `briefing.json` *(identical as of 3 Dec 2026: 25 fixed, 1 withdrawn, 0 open)*, and add a CI check that the two agree. |
| **G6** | `report.pdf` vs `app/public/report.html` | The PDF is a committed binary regenerated by headless Chrome; nothing fails when it goes stale. It is currently fresh (pdf 11:36 vs html/css 11:35) — but only by hand. | A gate that fails when `report.html`/`report.css` are newer than `report.pdf`, or regenerates it. |
| **G7** | `app/` FR coverage | README lists what the engine does **not** implement: FR-07 periodic re-verification, FR-05 revoke/re-bind, §4 auto-retry before the human queue, maker–checker, document upload + purge. The site presents the engine as "ระบบทดลอง" without saying which FRs are absent. | State the implemented subset on the site and in the README next to the list; implement only what the DG-facing story needs. |

---

## 5. Wave 3 — MSH: the measured visual pass (performed 4 December 2026)

**The instrument.** The field guide's reference checker, vendored into `app/tools/slop-page-fn.mjs` with three adaptations, each anchored to the guide's own text and each recorded in `simcity/docs/design/SLOP-BINDING.md`:

| Adaptation | What was wrong with the measurement | What it is now |
|---|---|---|
| **A8** | The hit test accepted any ancestor as a hit, and `body`/`html` are ancestors of everything at every point — so the occlusion detector (SP-13, **S0**) and the effective-tap detector (AX-02) **could not fail**. | A generic container is not a target; an ancestor counts only when it can act on the control (a `label` around a field, a `button` around a glyph). |
| **A9** | `elementsFromPoint` only answers for a point inside the viewport, so a control a few pixels below the fold was filed as a phantom interactive. | The control is scrolled into view first and measured where it is on screen; the coverage goes **up**. |
| **A10** | The census counted every element with a border or a fill, so a tag chip, a number badge, a tick mark and two buttons were counted as "boxes" — 21 on the briefing's first screen against a budget of 15. The guide's own **O17** defines a box as "a container that groups content" and says data cells, unchromed rows and markers are not boxes. | The census asks O17's question: a control is not a container, an inline run of text is not a container, an element with no children groups nothing. The cap (≤15) and every severity are unchanged. **A10b** closes the hole this exposed: the box-fit rule now scans the same elements the census counts, so a box can no longer be counted without also being audited. |
| **A11** | The scroll sweep moves the page **by script**, so it read two good pages as traps and stayed silent on three page shapes that really trap the reader. | The stall test is read against the sweep's **own step**; the sweep is forced instant so an animated page is not read as a trap; and the gate adds the measurement a sweep cannot make — a **real wheel event** over the DevTools protocol, asking the reader's question: does the page move? **SP-14 stays an S0**: a reader who cannot scroll is a blocked reader. |

**What the pass found in the instrument.** Two defects, both found by running the gate against the live site rather than by reading it. They are written down here because this gate is the evidence for this section, and an instrument that cannot measure what it claims is not evidence.

- **The gate could settle on a page that had not finished loading.** The demo's skeleton stands at **864 px** and holds there for ~460 ms while its data request is in flight; then the data lands and the page becomes **1323 px**. The settle waited for the document, for the images and for a *stable height* — and a skeleton is stable. In one run out of three the gate measured the skeleton and reported `SP-14 S0` ("the reader cannot scroll this page") about a page that had not been drawn yet. The settle now waits for **every request to finish** and for the height to be still for 600 ms, and a page that never settles **fails the run loudly** instead of being measured.
- **`SP-14` could not see a trap, and could fail a good page.** The guide's rule sweeps the scroll position with `scrollTo`, which is a *script* moving the page. A page that traps the reader — `overflow:hidden` on the root, a wheel handler that cancels the event, a script that keeps resetting the position — passes the sweep, because `scrollTo` moves the position even when the human cannot. Measured across seven page shapes: the sweep found **no trap** in any of the three real traps, and reported a trap for **two pages a reader scrolls perfectly** — a page with 20 px to scroll (each of the sweep's 19 steps is then 1.05 px, below the rule's own 2 px "stall" threshold) and a page with smooth scrolling (the sweep reads an animated scroll as a stall). The gate now asks the reader's question directly, with a real wheel event: `{"readerPath":true,"scrollablePx":3156,"wheelMovedPx":0}` on a trapped page, `wheelMovedPx:600` on a page that scrolls.

The same three changes — the real settle, the step-scaled stall test and the reader-path wheel — are vendored into the shared instrument in `simcity` as adaptations **A11–A13**, each with its own planted fixtures and its own proof (`scripts/slop-scroll-test.mjs`), so the two copies of the instrument keep one law rather than two.

**Red proofs (a gate that cannot fail is worse than no gate).**
- The guide's own Appendix B fixture still fails correctly: AX-02 S1, SP-12, LG-01, MSH-03, TH-02, FM-01, SP-03 and the SP-01 overflow all fire.
- Sixteen planted boxes on one screen → **MSH-02 S1 at every width** (`"boxes":16,"rule":"<=15"`), and `npm run check-visual` exits 1.
- A planted page-height breach and a planted Thai line-height breach both turn the gate red; restoring the file turns it green again.
- A page the **reader cannot scroll** → **SP-14 S0** on the reader path, at every width.
- The two pages that used to fail wrongly → **no finding**: a page with 20 px to scroll, and a page with smooth scrolling.
- A page whose request never returns → the gate **refuses to measure it** and exits 1, naming the request still in flight.

**Coverage.** Three surfaces — briefing `/`, report `/report.html`, demo `/demo.html` — at 390, 1024 and 1440 px, each loaded fresh with a real settle, plus the A4 print path (`report.pdf`, whose freshness is a gate of its own). The gate is `app/tools/check-visual.mjs`: it drives the system Chrome over the DevTools protocol with plain Node and **no package dependency**, so the package keeps its zero-dependency claim. The settle waits for the document, for the images, for **every request** to finish and for the height to be still; the scroll check dispatches a **real wheel event** so it measures the reader's path and not a script's.

**Results (4 December 2026, the bytes that ship):**

| Surface | S0 | Gated S1 | Page height @390 | Page height @1440 | Boxes @1440 (O17) | Fonts · radii · shadows · pills |
|---|---:|---:|---:|---:|---:|---|
| Briefing `/` | 0 | 0 | **9.6 screens** (budget ≤10) | 5.9 screens | 7 / 15 | Prompt + Jost · 1 · 0 · 0 |
| Report `/report.html` | 0 | 0 | **12.2 screens** (budget ≤13) | 6.1 screens | 3 / 15 | Prompt + Jost · 0 · 0 · 0 |
| Demo `/demo.html` | 0 | 0 | 3.0 screens | 1.6 screens | 2 / 15 | Prompt + Jost · 0 · 0 · 0 |

**What was fixed to get there.** The Thai line-height floor (TH-02) and the clipped sub-line (SP-12); the demo's 410 storm on first load (a session is created before the first read); the hero's repeated words; the eight **empty hatched illustration slots** — the site had been shipping eight dashed rectangles with a caption and nothing in them, because `app/public/art/` was empty; they are now eight drawn illustrations per `app/ART-BRIEF.md`, with real alpha so they sit on the navy field and on the paper without a white box (62–109 KB each); the method-switcher radio and the demo's outage switch, whose 44 px targets failed (AX-02); and the briefing's phone length, which came down from 10.5 to **9.6 screens** by moving the two reference lists (the package documents and the external sources) behind `<details>` — **no fact was deleted**, and the lists are one click away.

**What the gate enforces, and what it only reports.** `npm run check-visual` fails on any S0, and on an S1 of TH-02, SP-12, SP-03, MSH-02, SP-01, AX-02, AX-06, LG-01, FM-01 or CH-01. It **reports** SP-02 (page height) for every surface and width, with the number printed. It also **fails the run** when a surface never finishes loading, because a measurement of an unfinished page is not a measurement. Two scope decisions are written here rather than hidden in the tool:

- The **briefing** is a landing surface and has a budget: ≤10 screens at 390 px. It meets it.
- **What the gate cannot see.** The gate measures geometry, not legibility: a disclosure summary laid out as a flex row — the sentence broken into separate flex items, the number on its own line — passes every automated check in this section, because nothing about it is geometrically wrong. It was caught by looking at the rendered page. A screenshot of the surface is part of this pass, not a nicety after it.
- The **report** had a number in front of it and the owner decided (4 December 2026): the report gets a phone budget of **≤13 screens at 390 px**, and its two reference blocks — the questions table (§8) and the source list (§10) — move behind **one click on screen**. Measured: **12.2 screens** collapsed, 14.2 with both blocks opened. Nothing was deleted, and the **print still carries everything** — a closed `<details>` is opened for the A4 document, and the rebuilt 7-page PDF still holds all nine questions and every source. The gate now fails if the report grows past 13 screens on a phone.

---

## 6. Wave 4 — governance, review and release

1. **Review the four unreviewed documents.** Done — and by a different agent. An independent reviewer (the `verifier` role, not the builder) re-read `01`–`05`, the ledger, the cost model and the live surface, re-extracted all four primary PDFs and **rendered the Thai factor tables as images** because `pdftotext` mangles them, recomputed all 24 daily rates by hand, and falsified the ledger gate on a copy in `/tmp` in both directions. **Verdict: FAIL on release-readiness** — five of seven areas pass and the arithmetic is byte-perfect, but three S1s stand, one of them a false claim already published. The shortest path to PASS was stated as: close S1-1, S1-2, S1-3, regenerate `report.pdf`, re-run both gates. **All four are done** (ledger rows R2-1…R2-4).
2. **The reviewer's areas.** Documents 01–05 **REVISE** · legal citations **REVISE** · cost model **PASS** · code vs documents **REVISE** · ledger and its gate **PASS** · visual surfaces **PARTIAL, unverified** (no gate existed) · security and hygiene **PASS**. The eight S2 findings are closed as R2-5…R2-12, including the reviewer's own point that the record was unversioned and unreachable by a reader — which is why this file now lives inside the package and is served at `/docs/08-audit-record.md`.
3. **What the reviewer confirmed.** The 15 reason codes are the same 15 in `01`, `04` Annex ก and `app/engine.js`, and every one is reachable in the engine; the 40 acceptance cases are real and complete (15+7+8+4+3+2+1 = 40); the canonical calendar holds across `03`/`04`/`06`; all 24 daily rates reproduce to the baht; the engine delivers what the README claims; the server is hardened (host allowlist, loopback bind, origin check, body cap, traversal guard, no error echo); there are no secrets and no real personal data.
4. **Sign-off block.** `README.md` carries build / review / sign-off and dates, and the release is tagged, so the DG can be handed a specific text.
5. **Publication posture.** `/docs/*.md` publishes the whole draft package, including `07` and the notes for Dr Non, and now this record. Whether a draft advisory package about a live government procurement should be world-readable is a decision, not a default — the owner's answer so far is **keep it public and harden it** (G1, G4), which is what shipped.

**The one thing the DG could still get wrong** (the reviewer's own words, and it is now corrected in the package): that Option 2 with a private firm is a ≤500,000 THB specific-selection procurement. Under `กค 0902/ว 73` — in force since 1 Oct 2568 and cited by the package itself — the company main-assistant factor is **2.475**, not 2.255, so Option 2 (B) is **294,542 – 524,986 THB: about 25,000 THB over the ceiling**. *(Withdrawn 9 Dec 2026: ว 73's own table gives 2.255; Option 2 (B) is 278,420 – 495,165 THB, 4,835 inside. See the correction note above.)* `06` now publishes the band under both circulars (§4.1 under ว 73, §4.2 under ว 44), the site's own numbers moved with it, and `00` Q9 asks OTP procurement to confirm which set applies rather than asking a question the circular has already answered.

---

## 7. What still needs a human answer

| # | Owner | Question | What it changes |
|---|---|---|---|
| 1 | OTP procurement | Which factor set does OTP apply to **this** procurement? `กค 0902/ว 73` (7 พ.ย. 2568) states its rates apply from 1 Oct 2568 and restates the ว 44 assistant factors unchanged — company `2.255`, state educational institution `1.496` — so both sets give the same bands. (`00` Q9) | Confirms the basis of every published rate and band. |
| 2 | OTP procurement | Is a 495,165 THB engagement safely "specific selection"? | Option 2's route. It sits only 4,835 THB inside the ceiling, so any added day or higher tier needs e-bidding. Option 2 via a public university fits with room. |
| 3 | OTP IT / DG | Does OTP already hold DOPA Linkage/GDX server-to-server access and a private network? (`00` Q4) | Whether any of this can run on 15 Dec. |
| 4 | WVO | File or API; do all ~200,000 records carry a 13-digit CID; is Class 1 family card included? (`00` Q5, Q8) | Lot A's premise. |
| 5 | KTB | Can Paotang pass a KYC-verified `age ≥ 60 + Thai nationality` assertion? (`00` Q1–Q2) | The largest cost lever (2×–4×). |
| 6 | DG | The entitlement sub-rules — **five** now (the four in `00` Q8 plus the name-match evidence and who decides that case, now also asked in `07`). | The reason codes, FR-03, and the engine's tests. |
| 7 | OTP DPO | DPIA/RoPA/DPA owners; §41 DPO appointment status; retention period (NFR-05 assumes 1–3 years). | `02` §2.4–2.5, `04` §5. |
| 8 | OTP security policy | Is an external accredited pentest mandated? (80,000–200,000 THB, not in any band.) | Adds to whichever option is chosen. |
| 9 | OTP | Citizen-facing portal (Option O1) in scope? Hosting — GDCC or OTP? | `06` §5 items 1–2. |
| 11 | OTP / DPO | What evidence proves a name match when the registry name differs, and who decides that case? (`00` Q8, new bullet) | FR-02, E3 and the manual-review rule (audit **F25**). |
| 12 | OTP / DOPA | Which access mode DOPA permits for OTP's server-to-server pull, and confirmation that OTP holds the HMAC key as controller? (`00` Q4) | The zero-copy path's authorisation (audit **F28**). |
| 10 | **Dr Non** | Public posture of `otp.nonarkara.org`. **Answered: keep it public and harden it.** The posture is now stated on the page itself, the server is hardened, each visitor gets its own session, and no third-party origin is contacted. | Nothing further unless the posture changes. |
| 13 | **Dr Non** | The narrator's illustration is a **stand-in**: three slots are drawn as a generic man in the grey patterned Thai shirt the brief describes, because no reference photo of you was supplied. Send one and the three images are redrawn to match (`app/ART-BRIEF.md`). | The three narrator illustrations only. Everything else is drawn to the brief. |
| 14 | **Dr Non** | The report's phone length: 14 screens at 390 px was published and **not gated**, because it is the screen twin of the printed A4 document. **Answered 4 December 2026: give it a phone budget and move the two reference tables behind a disclosure on screen.** The report is now 12.2 screens collapsed with a budget of ≤13, both blocks open on one click, and the A4 print still carries everything. | The report's phone reading experience, and the gate's contract in `app/tools/check-visual.mjs` — both now fixed and written down (§5). |
| 15 | **Dr Non** | The eight illustrations were drawn by an image model, not commissioned. They follow `app/ART-BRIEF.md` (manga line art, Wada palette, no text in the image, no real official, no bank branding). Look at them and say which to redraw. | The eight images on the live site. |

---

## 8. Execution plan and what I need from you

**Waves, in order, each gated on the last:**

| Wave | Scope | Files | Verification |
|---|---|---|---|
| **W1** | F10–F18, F23, F24 — the eleven open audit items | `01`, `02`, `03`, `04`, `00`, `README`, `app/data/briefing.json` | **Done 3 Dec 2026** — `tools/cost_model.py --check` exits 0, `npm test` 29/29; the 40 cases are enumerated as `04` Annex ก and no stale week number remains |
| **W2** | G1–G7 — implementation and live surface | `app/server.js`, `app/public/*`, `app/data/briefing.json`, `README.md` | **Done 4 Dec 2026** — CSP `self`-only, HSTS, Permissions-Policy, nosniff; fonts self-hosted under `/fonts` (18 woff2, 300 KB, no third-party origin); per-visitor sessions; the ledger gate and the PDF-staleness gate, both seen red; the live bytes verified after the release |
| **W3** | MSH measured pass | `app/public/*`, `app/tools/*` | **Done 4 Dec 2026** — three surfaces × three widths measured; eight empty illustration slots filled; the briefing compacted to 9.6 screens; `npm run check-visual` added and seen red on a planted defect; the gate is green on the shipped bytes |
| **W4** | Independent review of `01`–`05` + P1–P3, then sign-off | `README.md`, `08-audit-record.md` | **Done 4 Dec 2026** — reviewer verdict **FAIL** with four S1s and eight S2s; all twelve closed (R2-1…R2-12); sign-off block filled; release tagged |
| **W5** | Human answers applied (section 7) | all | Each answer lands in `00` and the derived documents move with it — **not started**; twelve questions are open |

**Defaults I will apply if you do not specify:** no new top-level document; no file renamed; verified-correct content untouched; every edit traceable to an ID above; `tools/cost_model.py --check` and `npm test` green before any commit; Thai text stays Thai, English stays English, `ผม` is the only Thai first person; nothing published or sent to OTP, KTB, DOPA, WVO or any vendor.

**Explicitly not done.** No message left this machine: nothing was sent to OTP, KTB, DOPA, WVO or any vendor. The document is a **draft** — `07` is an unsent reply and the sign-off below is the owner's, not the auditor's. Twelve questions in §7 are still open, and the two open findings (**F25**, **F28**) are waiting on OTP, not on us. The report's phone length is now gated, at the owner's decision (§5, §7 row 14). The narrator's illustration is a stand-in pending a reference photo (§7 row 13). Two documents were **written but not sent**: the ten patches to the field guide's reference checker (`SLOP-GUIDE-PATCHES.md`, for the guide's author) and the publication handover for whoever owns this deployment (`OTP-PUBLICATION-HANDOVER.md`). Both are on this machine; neither has left it.

**The release the sign-off names, and the release the site serves.** The sign-off in `README.md` covers the release tagged `v1.0.0-2026-12-04` (commit `56ccb50`): the documents, the bands under กค 0902/ว 73, the demo and the published site. After that sign-off the auditor found two faults in the instrument (§5) and corrected them; the live site therefore serves the release tagged **`v1.0.3-2026-12-04`** (the tag names the live release; the signed content is `56ccb50`). **No signed document, band, figure or screen changed between the two** — only the gate that measures them and this record, which is the auditor's own document.

---

### Provenance of every source checked this round

| Source | Retrieved | SHA-256 | Used for |
|---|---|---|---|
| `consultant.pdmo.go.th/docs/medium_price_new.pdf` (27 pp.) | 3 Dec 2026 | `9c9c50f6…4eede22e9` | กค 0910/ว 44 letterhead, §4 mark-ups, ICT Table 4 (p.12), Law Table 6 (p.14), baseline note (p.20), §8.1 VAT |
| `consultant.pdmo.go.th/docs/new_guidelines.pdf` (2 pp.) | 3 Dec 2026 | `d8a51413…b06b7f86` | กค 0902/ว 73 letterhead + new-version factor table (key 2.475–2.640 / 1.760; assistant 2.255 / 1.496; independent 1.430) |
| `ratchakitcha.soc.go.th/documents/17082307.pdf` (44 pp.) | 3 Dec 2026 | `9fd1027c…59da2f70` | PDPA §6, 19, 23, 22, 24, 25, 26, 27, 28, 33, 37, 39, 40, 41, 42, 73, 79, 80, 83, 84 |
| `bora.dopa.go.th/…/Linkage-Center.pdf` (4 pp.) | 3 Dec 2026 | `294cc84d…76859` | Access modes (p.3), 4-step process (pp.1–2), Super User |
| กฎกระทรวงกำหนดวงเงินฯ พ.ศ. 2560 (ราชกิจจานุเบกษา เล่ม 134 ตอนที่ 86 หน้า 20) | 3 Dec 2026 | — | §1 ≤500k, §2(1) ≤500k, §2(2) ≤5M, §4 ≤100k |
| Thai PBS 573299 · NHRC ticket-act note | 3 Dec 2026 | — | 8 lines, 15 ธ.ค. 2569, 1 ม.ค. 2570, 1 person = 1 right, 3-business-day refund |
| `pdmo.go.th` (agency pages) | 3 Dec 2026 | — | "สำนักงานบริหารหนี้สาธารณะ (สบน.)" — F8 withdrawn |
| `pptvhd36.com/wealth/economic/287868` | 9 Dec 2026 | — | Refund "เข้ากระเป๋าเงินอิเล็กทรอนิกส์ G-Wallet ภายใน 3 วันทำการ"; Krungthai as clearing house; a minister says seniors keep the 50% discount. Sources the G-Wallet claim (news report) |
| `infoquest.co.th/2026/685506` | 9 Dec 2026 | — | MOU of 25 พ.ย. 2569 signed by six agencies (สนข., กรมการขนส่งทางราง, รฟม., รฟท., กทม., ธนาคารกรุงไทย); refund through เป๋าตัง within 3 days |
| `otp-commonticket.com` (ข้อมูลโครงการประจำเดือน พฤศจิกายน 2569) | 9 Dec 2026 | — | Refund "ผ่าน G-Wallet ในแอปพลิเคชัน เป๋าตัง"; a passenger who turns 60 after registering must re-register for the senior discount. Titled as the สนข. common-ticket study; the publisher is not stated, so it is not treated as an official OTP page |

Checked 9 Dec 2026 and still unsourced in public: a veteran (ทหารผ่านศึก) entitlement under the 17–45 measure — it rests on the Director-General's request alone. The ministerial ceiling above could not be re-fetched that day (ratchakitcha returned 403).

`https://www.otp.go.th/post/view/13799` — **not retrievable** (Cloudflare challenge). `https://www.otp.go.th/category/view/141?M=94` — not fetched. `https://www.consultant.pdmo.go.th/` — behind Incapsula; `pdmo.go.th` used instead for F8.
