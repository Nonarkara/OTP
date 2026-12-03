# 06 — Rough Cost Estimate & Benchmarks (ประมาณการกรอบค่าใช้จ่ายและสมมติฐานการคำนวณ)

> **IMPORTANT DISCLAIMER:** **This document is an indicative engineering cost ESTIMATE, NOT a commercial quote or official government appraisal (*ไม่ใช่ใบเสนอราคา และไม่ใช่ราคากลางตามกฎหมายที่ผ่านคณะกรรมการกำหนดราคากลางของ สนข.*).** Final pricing depends on the Director-General's answers to `00-open-questions.md`.  
> **Document status:** Draft prepared by Builder Agent — **Flagged for independent Reviewer Agent sign-off before final release** (builder != reviewer).  
> **Date:** 3 December 2026 (3 ธันวาคม 2569)
> **Facts owned here:** every THB figure and every person-day, all derived from `tools/cost_model.py`. The canonical calendar is `04` §3.1; the scope priced is `04`.

---

## 1. Official Government Benchmark Used (แหล่งอ้างอิงอัตราค่าตอบแทนที่ใช้เป็นฐานคำนวณ — ไม่เมคตัวเลขตลาด)

To avoid invented day rates, all baseline labor calculations below are anchored to the **official Thai Ministry of Finance / Public Debt Management Office (PDMO — สำนักงานบริหารหนี้สาธารณะ) Standard Pricing Guidelines for Consulting Services**, effective **from Fiscal Year B.E. 2569 (1 Oct 2025) onwards**:
- **Primary Source 1:** PDMO Circular `ที่ กค 0410/ว 44` dated 22 August 2567, *หลักเกณฑ์ราคากลางการจ้างที่ปรึกษา (สิงหาคม 2567)* — `https://www.consultant.pdmo.go.th/docs/medium_price_new.pdf`
  - **Section 2.6 (p. 2):** `1 man-month = 22 working days = 176 hours` (`1 man-day = 8 hours`).
  - **Section 4.1 & 4.3 (pp. 3–5) Mark-up Factors (`ตัวคูณอัตราค่าตอบแทน`):**
    - **Public University / State Agency (`องค์กรของรัฐและสถาบันการศึกษาของรัฐ`):** Key Professional Staff = **`1.760`**, Main Assistant = **`1.496`** (VAT-exempt under Section 8.1).
    - **Private Consulting Firm (`บริษัทนิติบุคคล`):** Key Professional Staff = **`2.475`** (0 company credentials) to **`2.640`** (all 3 credentials: ISO, 100% licensed software, >=30M THB PI insurance); Main Assistant = **`2.255`** (plus **7% VAT** under Section 8.1).
  - **Table 4 (p. 12 / PDF p. 17):** Basic Monthly Salaries for **ICT Profession (`กลุ่มวิชาชีพเทคโนโลยีสารสนเทศและการสื่อสาร`)**.
  - **Table 6 (p. 14 / PDF p. 19):** Basic Monthly Salaries for **Legal Profession (`กลุ่มวิชาชีพกฎหมาย`)**.
- **Primary Source 2:** PDMO Clarification Circular `ที่ กค 0410/ว 73` dated 7 November 2568 — `https://www.consultant.pdmo.go.th/docs/new_guidelines.pdf`
- **Primary Source 3 (Procurement Threshold):** Ministerial Regulation under the Public Procurement and Supplies Administration Act B.E. 2560 (*กฎกระทรวงกำหนดวงเงินการจัดซื้อจัดจ้างพัสดุโดยวิธีเฉพาะเจาะจงฯ พ.ศ. 2560*), setting the **Specific Selection (`วิธีเฉพาะเจาะจง`)** ceiling at **`<= 500,000 THB`** for general hire-of-work/services and general consulting.

---

## 2. Role-by-Role Daily Rate Derivation (การคำนวณอัตราต่อวันทำงานตามเกณฑ์ สบน. ปีงบประมาณ 2569)

Formula: $\text{Daily Billing Rate} = \frac{\text{PDMO Basic Salary} \times \text{Mark-up Factor}}{22\text{ days}}$ (excluding 7% VAT).

| Role in Suggested Team | PDMO Table & Qualification Assumed | PDMO Basic Salary (THB/mo) | Public Univ. Rate (`1.490` / `1.760`, THB/day) | Private Firm PDMO Rate (`2.475` assistant / `2.475–2.640` key, THB/day excl. VAT) |
|---|---|---:|---:|---:|
| **1. Tech Lead / Solution Architect** | Table 4 (ICT), Key Staff: M.Sc. 10 yrs – B.Sc. 12 yrs | `70,050 – 75,310` | `5,604 – 6,025` | `7,881 – 9,037` |
| **2. Backend Engineer (1–2 staff)** | Table 4 (ICT), Main Assistant: B.Sc. 5 – 8 yrs | `41,310 – 55,080` | `2,798 – 3,730` | `4,647 – 6,196` |
| **3. Independent Security Reviewer** | Table 4 (ICT), Key Staff: M.Sc. 8 yrs – B.Sc. 11 yrs | `61,690 – 69,670` | `4,935 – 5,574` | `6,940 – 8,360` |
| **4. QA & Load-Test Engineer** | Table 4 (ICT), Main Assistant: B.Sc. 4 – 6 yrs | `37,820 – 45,820` | `2,561 – 3,103` | `4,255 – 5,155` |
| **5. Project Manager / BA** | Table 4 (ICT), Main Assistant: B.Sc. 8 – 10 yrs *(F4: one tier at both ends)* | `55,080 – 63,110` | `3,730 – 4,274` | `6,196 – 7,100` |
| **6. PDPA / Data Protection Adviser** | Table 6 (Law), Key Staff: LL.M. 8 – 12 yrs | `46,870 – 58,110` | `3,750 – 4,649` | `5,273 – 6,973` |

**Factor applied per role (F4, and กค 0410/ว 73).** Key staff (Tech Lead, Security Reviewer, PDPA Adviser): university `1.760`; firm `2.475` at the low end (0 of 3 credentials) to `2.640` at the high end (all 3) — ว 73 keeps key staff on the ว 44 factors. Main assistants (Backend, QA, PM/BA): university `1.490`; firm `2.475` at both ends — ว 73 restates the assistant factors. Daily rates are rounded to whole baht before multiplying by days (`tools/cost_model.py`).

**Why the PM is priced as a main assistant (F4).** The university column prices the PM at the assistant factor (`1.490` under ว 73, `1.496` under ว 44) at both ends; only the firm column under ว 44 switched from assistant (`2.255`) at the low end to key staff (`2.475`) at the high end, which no single PDMO formula produces. Putting the firm column on the same tier as the university column is the consistent choice. Under ว 73 the firm column is unaffected by the choice — its assistant factor is `2.475` — but the PM tier still sets the university column, and it was not chosen to fit the ceiling.

**Mark-up factors in both circulars (F3).** `กค 0410/ว 73` (7 พ.ย. 2568) states that its rates apply from **1 Oct 2568**, so it is the set in force in FY2569. Its new table leaves **key staff** on the ว 44 factors and restates the **assistant** factors — company, foundation and association `2.475`; a state educational institution `1.490`; independent consultant `1.430`, as in the earlier circular. §4.1 publishes the bands under ว 73; §4.2 publishes the same bands under ว 44 for comparison. `00` Q9 asks OTP procurement to confirm which set it applies to this procurement.

| Provider type / staff tier | กค 0410/ว 44 §4 (22 ส.ค. 2567) | กค 0410/ว 73 new-version table (7 พ.ย. 2568) |
|---|---:|---:|
| Company, key staff — 3 / 2 / 1 / 0 credentials (ISO, 100% licensed software, PI ≥ 30M) | `2.640` / `2.585` / `2.530` / `2.475` | unchanged from ว 44 — key staff keep the earlier factors |
| Company, main assistant | `2.255` | **`2.475`** (บริษัท มูลนิธิและสมาคม) |
| Public body / public university, key staff | `1.760` | `1.760` — unchanged |
| Public body / public university, main assistant | `1.496` | **`1.490`** (กรณีมีสถาบันการศึกษาของรัฐ) |
| Independent consultant (§4.2.1) | `1.430` | `1.430` — เช่นเดียวกับฉบับเดิม |
| Individual engaged directly by a state agency (§4.2.2) | basic salary only | — |

**Security reviewer alternative (F4).** `05` requires the reviewer to be independent of the build team, which is the §4.2 case. Engaged as an independent consultant at `1.430` (§4.2.1), the reviewer costs `4,010 – 4,529` THB/day instead of `6,940 – 8,360`; engaged directly by OTP at basic salary only (§4.2.2), `2,804 – 3,167` THB/day. The bands in §4 keep the firm tier (the conservative case).

> **[ASSUMPTION — Commercial Fixed-Price Hire-of-Work (`จ้างทำของ`) Spread]:**  
> Notice on printed page 20 (PDF page 25) of `medium_price_new.pdf` that PDMO's ICT basic salary table is extrapolated from a **B.E. 2556 (2013)** salary baseline adjusted only by headline CPI inflation (`-0.9%` to `6.1%`). When OTP procures commercial software houses under a **fixed-price turnkey contract (`จ้างทำของพัฒนาระบบ`)** carrying liquidated-damages risk (`ค่าปรับรายวัน`), external VA/pentest tool licensing, and 24x7 launch-month standby, private software vendors frequently quote **above** bare CPI-indexed PDMO consulting rates. We therefore show **three transparent columns** below:
> 1. **PDMO Public University Center (VAT-exempt)** — verified statutory formula.
> 2. **PDMO Private Consulting Ceiling (incl. 7% VAT)** — verified statutory formula.
> 3. **Assumed Commercial Turnkey Software Spread (`[ASSUMPTION: 1.35x – 1.65x of PDMO private rate, incl. 7% VAT]`)** — clearly labeled planning assumption, not a verified market quote.

---

## 3. Effort Breakdown (Person-Days) by Option

| Role | Lot A Fast-Track MVP *(Batch+HMAC, 3m Warranty)* | Option 2: Nightly Batch *(+ 12m Daytime SLA)* | **Option 3: Hybrid Recommended *(+ 12m SLA)*** | Option 1: Full Real-Time *(+ 12m 24x7 SLA)* |
|---|---:|---:|---:|---:|
| **Tech Lead / Architect** | `4 – 5 d` + `1 d` SLA | `5 – 7 d` + `2 – 3 d` SLA | **`8 – 11 d` + `3 – 4 d` SLA** | `12 – 16 d` + `4 – 6 d` SLA |
| **Backend Engineers** | `10 – 12 d` + `4 – 6 d` SLA | `11 – 16 d` + `12 – 18 d` SLA | **`18 – 26 d` + `18 – 24 d` SLA** | `26 – 38 d` + `26 – 36 d` SLA |
| **Security Reviewer** | `3 – 4 d` + `1 d` SLA | `3 – 4 d` + `2 – 3 d` SLA | **`5 – 7 d` + `3 – 4 d` SLA** | `7 – 10 d` + `4 – 6 d` SLA |
| **QA & Load-Test** | `3 – 4 d` + `0 – 1 d` SLA | `4 – 6 d` + `2 – 3 d` SLA | **`7 – 10 d` + `3 – 4 d` SLA** | `10 – 14 d` + `4 – 6 d` SLA |
| **Project Manager / BA** | `2 – 3 d` + `0 – 1 d` SLA | `4 – 5 d` + `2 – 3 d` SLA | **`5 – 8 d` + `3 – 4 d` SLA** | `8 – 12 d` + `4 – 6 d` SLA |
| **PDPA Legal Adviser** | `2 d` (build) | `3 – 4 d` (build) | **`3 – 4 d` (build)** | `3 – 4 d` (build) |
| **Build Subtotal** | **`24 – 30 days`** | **`30 – 42 days`** | **`46 – 66 days`** | **`66 – 94 days`** |
| **Warranty / SLA Subtotal** | **`6 – 10 days`** *(3 mos)* | **`20 – 30 days`** *(12 mos)* | **`30 – 40 days`** *(12 mos)* | **`42 – 60 days`** *(12 mos)* |
| **Total Effort** | **`30 – 40 days`** | **`50 – 72 days`** | **`76 – 106 days`** | **`108 – 154 days`** |
| **Calendar Build Duration** *(canonical calendar: `04` §3.1)* | **2 – 3 weeks** | **3 – 4 weeks** | **5 – 6 weeks** *(Lot A/MVP ready end of Wk 3)* | **7 – 10 weeks** |

---

## 4. Cost Estimate Ranges by Option (THB — Estimate Only, Not a Quote)

### 4.1 Build-Only vs. Full Package (Build + Warranty/SLA)

| Scope / Architecture Option | (A) PDMO Public University Center *(VAT-Exempt)* | (B) PDMO Private Consulting Benchmark *(Incl. 7% VAT)* | (C) Assumed Commercial Turnkey Software Spread *(`[ASSUMPTION: 1.35x–1.65x B]`, Incl. 7% VAT, rounded to 1,000)* | Margin vs `500,000` at the high end (A / B / C) | Fits `<= 500,000 THB` Specific Selection (*วิธีเฉพาะเจาะจง*)? |
|---|---:|---:|---:|---|---|
| **Lot A Only: Fast-Track MVP** *(Batch + Keyed-HMAC + 3m Warranty, 30–40d)* | **`109,575 – 173,069`** *(Build only: 88k–132k)* | **`179,681 – 294,968`** *(Build only: 144k–223k)* | **`243,000 – 487,000`** | +326,931 / +205,032 / +13,000 | **Yes under all 3 models** |
| **Option 2: Nightly Batch + Admin Review** *(Build 30–42d + 12m Daytime SLA 20–30d)* | **`177,253 – 306,803`** *(Build only: 110k–183k)* | **`294,542 – 524,986`** *(Build only: 181k–310k)* | **`398,000 – 866,000`** | +193,197 / −24,986 / −366,000 | **Yes under (A) only.** (B) exceeds the ceiling by 24,986 THB under `กค 0410/ว 73` — the set in force since 1 Oct 2568; under the earlier ว 44 set it fitted by 4,835 THB. Route Option 2 via (A) or plan for e-bidding. No under (C). |
| **Option 3: Hybrid — Recommended** *(Build 46–66d + 12m SLA 30–40d)* | **`268,552 – 451,515`** *(Build only: 168k–286k)* | **`446,661 – 773,157`** *(Build only: 276k–487k)* | **`603,000 – 1,276,000`** | +48,485 / −273,157 / −776,000 | **Yes under (A) only**; (B) and (C) exceed `500k` at the high end |
| **Option 1: Full Real-Time API** *(Build 66–94d + 12m 24x7 SLA 42–60d)* | **`381,309 – 655,342`** *(Build only: 241k–407k)* | **`635,388 – 1,123,361`** *(Build only: 398k–694k)* | **`858,000 – 1,854,000`** | −155,342 / −623,361 / −1,354,000 | **No** (requires e-bidding or specialized consulting route) |

### 4.2 The same bands under `กค 0410/ว 44` — if OTP procurement confirms the earlier set still applies

*Published for comparison only. ว 73 has been in force since 1 Oct 2568; these are the figures the package carried before the factor set was corrected, and they are the ones a reader who finds an older copy of this document will recognise.*

| Scope / Architecture Option | (A) PDMO Public University Center *(VAT-Exempt)* | (B) PDMO Private Consulting Benchmark *(Incl. 7% VAT)* | (C) Assumed Commercial Turnkey Software Spread *(`[ASSUMPTION: 1.35x–1.65x B]`, Incl. 7% VAT, rounded to 1,000)* | Margin vs `500,000` at the high end (A / B / C) | Fits `<= 500,000 THB` Specific Selection (*วิธีเฉพาะเจาะจง*)? |
|---|---:|---:|---:|---|---|
| **Lot A Only: Fast-Track MVP** *(Batch + Keyed-HMAC + 3m Warranty, 30–40d)* | **`109,792 – 173,472`** *(Build only: 88k–132k)* | **`171,104 – 279,224`** *(Build only: 137k–212k)* | **`231,000 – 461,000`** | +326,528 / +220,776 / +39,000 | **Yes under all 3 models** |
| **Option 2: Nightly Batch + Admin Review** *(Build 30–42d + 12m Daytime SLA 20–30d)* | **`177,662 – 307,566`** *(Build only: 110k–183k)* | **`278,420 – 495,165`** *(Build only: 172k–295k)* | **`376,000 – 817,000`** | +192,434 / +4,835 / −317,000 | **Yes under (A).** (B) fits by only 4,835 THB (< 1%): any change in tier, days or factor set tips it over, so route Option 2 via (A) or plan for e-bidding. No under (C). |
| **Option 3: Hybrid — Recommended** *(Build 46–66d + 12m SLA 30–40d)* | **`269,178 – 452,651`** *(Build only: 168k–287k)* | **`421,999 – 728,770`** *(Build only: 262k–462k)* | **`570,000 – 1,202,000`** | +47,349 / −228,770 / −702,000 | **Yes under (A) only**; (B) and (C) exceed `500k` at the high end |
| **Option 1: Full Real-Time API** *(Build 66–94d + 12m 24x7 SLA 42–60d)* | **`382,215 – 657,018`** *(Build only: 242k–408k)* | **`599,685 – 1,057,858`** *(Build only: 378k–657k)* | **`810,000 – 1,745,000`** | −157,018 / −557,858 / −1,245,000 | **No** (requires e-bidding or specialized consulting route) |

*(Figures are recomputed, not hand-typed: `python3 tools/cost_model.py --check` compares every cell above and the §2 day rates with the model; checks the margins, that each verdict starts Yes/No to match them and names any margin under 2%; requires every cost range in the `00` matrix, §6 and `07` to be one column's band (low and high from the same column) of the option named just before it; checks that the `07` message (not the notes below it) says "เกิน", never only "ไม่เกิน", wherever it quotes a figure over 500,000, and that its pentest range equals §5 item 4. It fails on any mismatch. It does not check prose claims that carry no figure.)*

**Bands moved by the F4 PM change** (all at the high end; low ends and the university column are unchanged):

| Band | Previous version | Now |
|---|---:|---:|
| Lot A (B) | `281,925` | `279,224` |
| Option 2 (B) | `500,566` — over the ceiling by 566 | `495,165` — inside by 4,835 |
| Option 3 (B) | `736,872` | `728,770` |
| Option 1 (B) | `1,070,011` | `1,057,858` |
| Lot A / Option 2 / Option 3 / Option 1 (C) | `465,000` / `826,000` / `1,216,000` / `1,766,000` | `461,000` / `817,000` / `1,202,000` / `1,745,000` |
| Build-only (B), Option 2 / 3 / 1 | `298k` / `467k` / `665k` | `295k` / `462k` / `657k` |

The previous version also marked Option 2 (B) as fitting the ceiling while its own figure (500,566) exceeded it (F1).

---

## 5. Excluded / Conditional Cost Items (รายการที่ยังไม่รวมในตารางข้างต้น เพราะขึ้นกับคำตอบของ สนข.)

| Conditional Item | Status / Cost Driver | Rough Impact (`[ASSUMPTION / UNVERIFIED]`) |
|---|---|---|
| **1. Citizen-Facing Web Registration Portal (`Option O1`)** | Excluded under `[ASSUMPTION A1]` that citizens register on **Paotang (`เป๋าตัง`)**. Required only if OTP must host its own public registration form + ThaiID/e-KYC login. | `[ASSUMPTION: +25 to +45 person-days -> adds ~180,000 – 480,000 THB]` |
| **2. Cloud Hosting & KMS Infrastructure (`Option O2`)** | **$0 direct vendor pass-through** if hosted on OTP's existing servers or **GDCC (`https://www.gdcc.go.th/`)**. Required only if vendor must procure commercial Thailand-region ISO 27001 cloud + managed DB + KMS. | `[ASSUMPTION: ~10,000 – 25,000 THB/month (~120,000 – 300,000 THB/year) depending on HA & HSM tier; requires actual cloud rate card]` |
| **3. Private Network Circuit to DOPA Linkage / WVO** | Dedicated MPLS / GIN link between OTP and DOPA Linkage Center (if OTP does not already have one). | `[UNVERIFIED: Billed directly between telecom operator (e.g., NT) and OTP; must check OTP's existing IT room]` |
| **4. Third-Party Accredited Pentest Certificate** | Included above is an independent Security Reviewer inside the project team running SAST/DAST/VA. If OTP's IT security policy mandates a separate CREST/ISO-accredited external pentest firm sign-off, budget separately. | `[ASSUMPTION: ~80,000 – 200,000 THB per external engagement]` |

---

## 6. Practical Procurement Takeaway for Dr. Non & OTP

1. **If speed is paramount (launch window 15 Dec 2569 / 1 Jan 2570):**  
   Procure **Lot A Fast-Track MVP (`243,000 – 487,000 THB` commercial, or PDMO `109,575 – 173,069 THB` university / `179,681 – 294,968 THB` firm)** or **Option 3 Hybrid via a Public University Center (`268,552 – 451,515 THB` VAT-exempt)** — both stay **within the `<= 500,000 THB` Specific-Selection (`วิธีเฉพาะเจาะจง`) ceiling** and avoid multi-month e-bidding delays. **Caveat:** if OTP requires the external pentest in §5 item 4 inside the same contract, the high ends of Lot A commercial and Option 3 via university exceed the ceiling; keep the pentest as a separate engagement or check the total first.
2. **If procuring a full commercial turnkey system + 12-month SLA (`Option 3 Hybrid` via Private Software House):**  
   Budget **`446,661 – 773,157 THB`** (PDMO firm, incl. VAT) or **`603,000 – 1,276,000 THB`** (assumed commercial). If the full synchronous real-time API and 24x7 SLA of **Option 1** are wanted instead, budget **`635,388 – 1,123,361 THB`** (PDMO firm) or **`858,000 – 1,854,000 THB`** (commercial); a citizen UI (§5 item 1) is extra in both cases. The upper end exceeds `500,000 THB`, so plan for e-bidding or a specialized consulting route unless the final quote lands under the ceiling.
