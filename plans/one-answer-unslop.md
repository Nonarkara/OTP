# One answer: cut the OTP site back to what was asked

13 December 2026 · Proposed for owner approval · Baseline `cce2530`, live `3077425`
Evidence: all 12 live pages captured in full at 1440×900 and 390×844, plus the 8-slide PDF.

## Diagnosis

The Director-General asked for **a team and a cost**. The site has 12 pages and none of them gives both on its first screen. The homepage explains how a common ticket works and offers a simulated student trip.

Recent releases improved how the pages behave: overflow, focus, zoom and print. That work is sound and stays. The slop is in what the pages say and how many of them say it, which no current gate measures.

| What was measured | Now |
|---|---|
| Pages / visible Thai text in the HTML | 12 / about 74,000 characters |
| Pages that compare the same checking methods | 6 |
| Pages that explain who verifies (DOPA, อผศ.) | 7 |
| Pages that walk through "registry is down" | 6 |
| Simulators | 3 (`ride-lab`, `tap`, `demo`), plus 2 small ones in `eligibility` and `systems` |
| "Must confirm / must agree" hedges | 43, spread over 8 pages |
| Stylesheets | 13 files, about 3,500 lines |
| Art files no page uses | 36 of 59, 4.4 MB |

## What is wrong today

1. **The timing argument has expired.** The report still says "today, 3 Dec". Counted from 13 Dec, Lot A's 2–3 weeks ends between 27 Dec and 3 Jan, before procurement or registry access. Travel starts 1 Jan and refunds follow within 3 working days. The proposal needs a manual fallback for the first refund round, and says so nowhere prominent.
2. **Two headline prices.** `eligibility` leads with ฿231,000–461,000 (market rate). `studies` and deck slide 8 lead with ฿110,000–173,000 (state university). Both are correct for Lot A; neither page leads with the pair.
3. **The scope drifted.** The owner cut the deck to two groups on 9 Dec. Slide 4 lists five again while slide 2 says two. The homepage button and `ride-lab` open on a student.
4. **The สนข. logo is on the deck cover**, beside depa's and the Smart City Office's, on a draft สนข. has not received. It is also cropped and sits on a white box (L12).
5. **`eligibility` is two pages stapled together.** Seven unnumbered sections, then sections 1–7. The method choice appears twice, with four methods and then three.
6. **Visible defects.** Two sections numbered 4 on `systems`. A route marker covers the first letter of คิดค่าโดยสารรวม on the phone homepage. The `tap` hero is an enlarged, blurry crop. The footer rule starts at three different left edges (96, 120 and 498 px). `ride-lab` has its own masthead. The phone menu wraps to two rows. The deck on a phone opens with six controls.
7. **Jargon and tics.** Lot A, Option 3, Verify-Once Hub, STOP 1–4, badges reading GL / CO / GO. `kb-compare` mixes Thai and Arabic numerals.
8. **`STYLE.md` is a pile of revisions.** It still says the Director-General's portrait was restored.

## The rule

One question per page. One page per question. Each fact is stated once and linked from everywhere else.

| Keep | Question it answers | Takes in |
|---|---|---|
| `/` | What should สนข. do, what does it cost, who does it, what must be decided? | `eligibility` |
| `/ride.html` | What happens to a passenger? | `ride-lab`, `tap`, the homepage route diagram |
| `/report.html` + PDF | What is the evidence? | `kb`, `kb-compare`, `studies`, `systems`, `architecture` as appendices ก–จ |
| `/demo.html` | Does the checking logic work? | unchanged engine, all 16 cases |
| Deck, 5 slides + PDF | The same answer, spoken | generated from the same facts |

Nothing earned is destroyed. Retired pages move to `studies/archive/`, unique facts move to a report appendix first, and every old URL and anchor redirects. The menu becomes four items on one row.

## First screen of `/` (draft copy for the owner to edit)

> **รับลงทะเบียนก่อน แล้วตรวจสิทธิ์ให้เสร็จก่อนคืนเงิน**
> ผู้มีอายุ 60 ปีขึ้นไปตรวจกับกรมการปกครอง ทหารผ่านศึกตรวจกับ อผศ.
>
> **งบระยะแรก** 109,792–173,472 บาท (มหาวิทยาลัยรัฐ) · 231,000–461,000 บาท (ราคาตลาด)
> **ทีม** หกบทบาท ส่วนใหญ่ไม่เต็มเวลา
> **เวลา** 2–3 สัปดาห์หลังลงนาม รอบคืนเงินแรกจึงต้องมีเจ้าหน้าที่ตรวจสำรอง
>
> **ขอให้ สนข. ตัดสินใจสามเรื่อง** (1) จ่ายส่วนลดเป็นเงินคืนหรือลดที่ประตู (2) กรุงไทยส่งรายชื่อให้ตรวจอย่างไร (3) ใครยื่นขอใช้ทะเบียนกับกรมการปกครองและ อผศ.

The manga interchange scene stays as the one rich moment, beside this text instead of replacing it. Below it: one cost chart, one three-step diagram, one table of open questions with an owner for each. All 43 hedges collapse into that table.

## Stages

**A. Correct what is wrong (release on its own).** Items 1–4 and 6. Rework the timeline from a signing date instead of "today". Show the university and market prices together everywhere. Return the deck to two groups. Remove the three agency logos until those agencies agree. No layout redesign.

**B. One answer.** Build the new `/` and the five-slide deck from it. Owner edits the Thai before anything is styled.

**C. Merge.** Build a fact ledger first: every claim, number and source on the retiring pages, with its destination. Then move, redirect and archive. A fact with no destination blocks the merge.

**D. One journey.** Merge the two fare simulators into one, opening on a senior, with the veteran second and the student marked as an example outside the request. Redraw the blurry tap crop.

**E. One system.** One base stylesheet plus one per page. Rewrite `STYLE.md` as a single page of current rules, with history moved to `reviews/`. Archive the 36 unused art files.

## Done means

- **Answer test.** Three Thai readers who have not seen the site get 30 seconds on a phone, then say what to do, what it costs and who decides. At least two must get all three right. Agents cannot stand in for this test.
- `/` is at most 1,500 visible characters and 3 phone screens. Recommendation and both prices sit above the fold at 390×844.
- Each of these appears in full on one page only: method comparison, cost table, verification flow, outage case.
- At most 5 pages, 30,000 visible characters outside the appendices, 4 menu items, 1,200 lines of CSS.
- The fact ledger has no unplaced rows. All old URLs and published anchors resolve.
- Existing gates stay green: tests, cost model, visual gate, print fingerprints, public hash check.
- A reviewer who did not build it runs the 23-row design audit.

**Standing rule after this:** a new page ships only if it replaces one.

## Not changing

The eligibility engine, the cost model, the 00–07 documents, the palette, Anuphan and Jost, the manga cast, the accessibility and print work. Nothing is sent to สนข. or any agency.
