# 00 — Open Questions for the Director-General of OTP (คำถามสำคัญเพื่อยืนยันขอบเขตและราคาก่อนจัดจ้าง)

> **Document status:** Draft prepared by Builder Agent — **Flagged for independent Reviewer Agent sign-off before final release** (per workflow rule: builder != reviewer).  
> **Prepared on:** 3 December 2026 (3 ธันวาคม 2569)  
> **Purpose:** Questions Dr. Non must confirm with the Director-General of OTP before any vendor quotes a fixed price, ordered strictly from **highest impact on architecture, schedule, and cost** to lowest.
> **Facts owned here:** Q1–Q9 and the verified public sources behind them. Costs are owned by `06`; the draft reply is owned by `07`.

---

## Baseline: What Official Public Sources Already Confirm vs. What Remains Unconfirmed

Before asking OTP, the following facts are publicly verifiable as of 3 December 2026 (3 ธันวาคม 2569):

| Brief §2 Item | Publicly Confirmed (with Official / Public Source) | Still Unconfirmed (Must Ask OTP) |
|---|---|---|
| **1. "17–45" scheme** | Common-ticket electric-rail fare measure (**17 THB max entry, 45 THB max per trip**, no duplicate entry fee across transfers) covering **8 Bangkok/vicinity lines** (Green, Blue, Purple, Red, Yellow, Pink, Gold, Airport Rail Link) under the framework of the **Common Ticket System Management Act B.E. 2568** (*พ.ร.บ.การบริหารจัดการระบบตั๋วร่วม พ.ศ. 2568*, Royal Gazette Vol. 142 Part 89 Kor, 27 Dec 2568). Public registration opens **15 December 2569** via **Paotang (`เป๋าตัง`)** (1 person = 1 right = 1 EMV Contactless card), for travel **1 Jan – 31 Dec 2570**, with fare differences refunded to G-Wallet within **3 business days**. Thai seniors (60+) and off-duty veterans (*ทหารผ่านศึกนอกประจำการ*) retain a **50% fare reduction**. Sources: OTP (`https://www.otp.go.th/post/view/13799`, `https://www.otp.go.th/category/view/141?M=94`), NHRC summary of Act (`https://www.nhrc.or.th/th/km/Ticket-Act-2025`), Thai PBS (`https://www.thaipbs.or.th/news/content/573299`). | Exact formula for applying the 50% discount on top of the 17–45 THB cap (e.g., 8.50–22.50 THB vs. 50% off operator base fare capped at 45 THB); whether other concession groups (persons with disabilities, students/children) are handled in this module or separately; exact cut-off date for age 60. |
| **2. Registration channel & interface** | Public announcements name the **Paotang (`เป๋าตัง`)** app operated by **Krungthai Bank (KTB)** as the registration and G-Wallet refund channel (`https://www.thaipbs.or.th/news/content/573299`). | Why KTB declined the check; whether OTP will expose a backend API called by Paotang, exchange batch files with KTB, or stand up a separate OTP web portal for 60+ / veterans before passing approved IDs to KTB. |
| **3. Veterans data owner & format** | Owned by the **War Veterans Organization of Thailand (WVO / องค์การสงเคราะห์ทหารผ่านศึก — อผศ.)** under the War Veterans Organization Act B.E. 2491 / B.E. 2510 (`https://thaiveterans.mod.go.th/`). WVO issues off-duty veteran ID cards (*บัตรประจำตัวทหารผ่านศึกนอกประจำการ* Classes 1–4) and Class 1 family cards (*บัตรประจำตัวครอบครัวทหารผ่านศึก ชั้นที่ 1*) (`https://thaiveterans.mod.go.th/%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%97%E0%B8%AB%E0%B8%B2%E0%B8%A3%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A8%E0%B8%B6/`). OTP announced coordination with WVO (`https://www.otp.go.th/post/view/13799`). | Whether WVO provides an online API or an offline file extract (~200,000 records), exact schema/fields, data quality (presence of 13-digit CID on older cards), update frequency, and whether family cardholders are eligible. |
| **4. Legal/technical access to DOPA** | Governed by **Civil Registration Act B.E. 2534 (amended No. 3 B.E. 2562) Sections 15 and 17** and BORA/DOPA **Linkage Center** procedures (`https://www.bora.dopa.go.th/menu-bt/`, `https://www.bora.dopa.go.th/wp-content/uploads/2026/03/%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%80%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B9%82%E0%B8%A2%E0%B8%87%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-Linkage-Center.pdf`) and DGA's **GDX** (`https://standard.dga.or.th/tc3-linkage-ph/`). Note: Linkage Center's "citizen right" mode requires a physical Smart Card reader; headless online verification requires formal DOPA approval, private network circuit, and Super User registration. | Whether OTP **already holds** active server-to-server DOPA Linkage / GDX authorization and private network connectivity today, or must submit a new request (which cannot finish before 15 Dec 2569 without emergency executive clearance). Also to be confirmed: **which access mode DOPA actually permits** for OTP's server-to-server pull (the Linkage Center's four-step process admits more than one mode, and headless verification is not the same as the Smart-Card mode), and that **OTP — as the data controller — holds the HMAC key in its own KMS/HSM**, not the vendor. |
| **5–8. Volume, mode, hosting, procurement** | General statutory procurement threshold for specific selection (*วิธีเฉพาะเจาะจง*) is **<= 500,000 THB** for general hire-of-work/consulting under the Public Procurement Act B.E. 2560 Ministerial Regulation; Government Cloud standard is **GDCC** (`https://www.gdcc.go.th/`). | OTP's expected registration load, real-time vs. batch requirement, hosting environment, budget ceiling, and target go-live date for this module. |

> **Source retrieval status (as of 3 December 2569):** `https://www.otp.go.th/post/view/13799` and `https://www.otp.go.th/category/view/141?M=94` were **not directly readable** — the site sits behind an automated bot challenge. Every fact in the table above attributed to the OTP announcement was therefore verified from sources that are readable: Thai PBS news `573299` and the NHRC summary of the Act. The OTP URLs are kept so a reader can check them later, but they must not be cited as though they had been read.

---

## Prioritized Questions for the Director-General (Ordered by Cost & Architecture Impact)

### Priority 1 — Interface with Krungthai / Paotang & Exact Scope of What KTB Refuses *(Changes cost by 2x–4x)*
1. **หน้าจอลงทะเบียนและจุดเชื่อมต่อกับกรุงไทย (Channel & Integration Boundary):**  
   ผู้ขอรับสิทธิ์กลุ่มอายุ 60+ และทหารผ่านศึก **กดลงทะเบียนบนแอป “เป๋าตัง” ของกรุงไทยเหมือนประชาชนทั่วไป** แล้วให้กรุงไทยส่งรายการมาเช็คกับระบบของ สนข. (ผ่าน API หรือ Batch file) **หรือ** สนข. ต้องสร้างหน้าเว็บลงทะเบียนแยกต่างหากเองทั้งหมดครับ?  
   *Why it matters:* Building a backend verification API/batch engine takes 24–30 person-days at build stage for Lot A and 30–42 for Option 2 (`06` §3 build subtotals). A public-facing registration web portal with e-KYC/ThaiID login, PDPA consent/notice UI, and accessibility for seniors adds **25–45 person-days** on top (`06` §5 item 1) — about 1.1×–1.7× on Option 3's build, not a doubling.
2. **ขอบเขตส่วนผู้สูงอายุ 60+ ที่กรุงไทยไม่ทำให้ (Why 60+ Needs DOPA Check):**  
   เนื่องจากผู้ใช้แอปเป๋าตังยืนยันตัวตน (KYC) และมีข้อมูลวันเดือนปีเกิดกับกรุงไทยอยู่แล้ว กรุงไทยติดข้อจำกัดเรื่องสัญญา/ค่าใช้จ่ายในการคำนวณอายุ 60+ และส่งผลให้ สนข. หรือกรุงไทยต้องการให้ สนข. เป็นผู้ตรวจสอบสถานะสัญชาติไทย/การมีชีวิตกับ DOPA เองทุกเคสครับ?  
   *Why it matters:* If Paotang already asserts KYC identity + Thai nationality + DOB, 60+ verification may require zero new DOPA calls (leaving only ~200,000 veterans). If OTP must independently verify every 60+ registrant against DOPA, system load jumps from ~200k records to potentially 1M+ seniors.

### Priority 2 — Real-Time vs. Overnight Batch Verification *(Changes architecture, DOPA dependency, and launch feasibility)*
3. **ต้องรู้ผลทันทีตอนกดลงทะเบียน (Real-time) หรือแจ้งผลภายใน 24 ชม. (Nightly Batch) ได้ครับ?**  
   เนื่องจากระบบตั๋วร่วม 17–45 คืนเงินส่วนต่างเข้า G-Wallet ภายใน 3 วันทำการ และกำหนดเปิดลงทะเบียน 15 ธ.ค. 2569 (เริ่มเดินทาง 1 ม.ค. 2570) สนข. ยอมรับรูปแบบ **ลงทะเบียนรับคำขอก่อน แล้วประมวลผลตรวจสอบสิทธิ์แบบ Batch คืนผลภายใน 24 ชม.** ในระยะแรกได้หรือไม่ครับ?  
   *Why it matters:* With registration opening **15 December 2569** (12 days away) and travel starting **1 January 2570**, a **Nightly Batch** or **Hybrid** design can ship an MVP in 2–3 weeks, whereas full **Real-Time API** integration across KTB + OTP + DOPA + WVO carries high schedule risk.

### Priority 3 — Existing Legal & Network Access to DOPA and WVO *(Determines whether code can run at launch)*
4. **สิทธิ์เชื่อมโยง DOPA Linkage Center / GDX ของ สนข. ปัจจุบัน:**  
   ปัจจุบัน สนข. มีหนังสืออนุมัติเชื่อมโยงข้อมูลทะเบียนราษฎรแบบ Server-to-Server (ตาม พ.ร.บ.การทะเบียนราษฎรฯ มาตรา 15) และวงจรเครือข่ายเชื่อมกับกรมการปกครอง (DOPA Linkage Center) หรือ DGA (GDX) อยู่แล้วหรือไม่ครับ?  
   *Why it matters:* DOPA's "citizen right" Linkage mode requires dipping a physical Smart Card; online/backend verification requires formal DOPA Director-General (and for certain fields, Minister of Interior) approval plus private network setup. A vendor cannot obtain this on OTP's behalf.
5. **รูปแบบข้อมูลทหารผ่านศึก ~200,000 รายจาก อผศ. (WVO Data Readiness):**  
   ทางองค์การสงเคราะห์ทหารผ่านศึก (อผศ.) พร้อมส่งข้อมูลในรูปแบบใดครับ — **(ก) มี Web API ให้เรียกเช็คทีละราย** หรือ **(ข) ส่งเป็นไฟล์ข้อมูล (Batch/Encrypted CSV) ให้ สนข.** และในฐานข้อมูล 200,000 ราย มี **เลขประจำตัวประชาชน 13 หลักครบทุกราย** หรือยังมีบัตรรุ่นเก่าที่ใช้เฉพาะเลขบัตรทหารผ่านศึกครับ?  
   *Why it matters:* If older veteran records lack 13-digit CIDs or have spelling discrepancies, OTP needs a manual-review portal (`เจ้าหน้าที่ตรวจสอบเอกสาร`) from Day 1.

### Priority 4 — Procurement Route, Budget Ceiling, and Hosting *(Determines contract structure and vendor type)*
6. **กรอบงบประมาณ วิธีจัดซื้อจัดจ้าง และกำหนดส่งมอบ (Procurement & Timeline):**  
   สนข. ตั้งใจจัดจ้างแบบเร่งด่วนวงเงิน **ไม่เกิน 500,000 บาท (วิธีเฉพาะเจาะจง)** เพื่อให้ทันเฟสแรกก่อน แล้วค่อยขยายสัญญาดูแลระบบ หรือตั้งงบทำระบบเต็มรูปแบบผ่าน **e-bidding / จ้างที่ปรึกษาสถาบันการศึกษาของรัฐ** ครับ?  
   *Why it matters:* Under the Public Procurement Act B.E. 2560 Ministerial Regulation, **500,000 THB** is the hard ceiling for standard specific-selection procurement (*วิธีเฉพาะเจาะจง*). Exceeding 500,000 THB (unless Hiring a Specialized Consultant under narrow rules) triggers formal bidding timelines that will miss 15 Dec 2569 / 1 Jan 2570.
7. **สถานที่ติดตั้งระบบ (Hosting & Infrastructure):**  
   สนข. มีเครื่องแม่ข่ายของ สนข. เอง / โควตาคลาวด์ภาครัฐ (**GDCC**) พร้อมให้ผู้รับจ้างติดตั้งระบบ หรือต้องการให้ผู้รับจ้างจัดหา Cloud ในประเทศไทยรวมมาในราคางานครับ?  
   *Why it matters:* Shifts infrastructure cost, network routing to DOPA/KTB, and PDPA Data Processor boundaries.

### Priority 5 — Policy & Entitlement Edge Cases *(Determines business rules & acceptance tests)*
8. **ขอบเขตผู้มีสิทธิ์และเกณฑ์คำนวณ (Exact Eligibility Rules):**  
   ขอความชัดเจนเกณฑ์นโยบาย 4 ข้อเพื่อเขียน Logic ให้ไม่ผิดพลาดครับ:
   - **ทหารผ่านศึก:** ครอบคลุมเฉพาะผู้ถือ *บัตรประจำตัวทหารผ่านศึกนอกประจำการ ชั้นที่ 1–4* หรือรวม *บัตรครอบครัวทหารผ่านศึก ชั้นที่ 1* ด้วยครับ?
   - **เกณฑ์อายุ 60 ปีบริบูรณ์:** นับอายุครบ 60 ปีบริบูรณ์ **ณ วันที่กดลงทะเบียน**, **ณ วันที่เดินทาง**, หรือนับตาม **ปี พ.ศ. เกิด** (และกรณีทะเบียนราษฎรผู้สูงอายุไม่มีวัน/เดือนเกิด `00/00/25xx` ให้นับวันที่ 1 ม.ค. หรือ 31 ธ.ค. ครับ)?
   - **ผู้ที่มีทั้ง 2 สิทธิ์ (อายุ 60+ และเป็นทหารผ่านศึก):** รับสิทธิ์ลดหย่อน 50% เพียงสิทธิ์เดียว (ไม่ซ้อนทับ) ใช่หรือไม่ครับ?
   - **สูตรคำนวณส่วนลด 50% บนเพดาน 17–45 บาท:** คิดลด 50% จากอัตราปกติของแต่ละสายก่อนเทียบเพดาน หรือคิดลดกึ่งหนึ่งจากเรต 17–45 บาทครับ? (แม้กรุงไทยเป็นผู้คำนวณเงินคืน แต่รหัสสิทธิ์ `Entitlement Tier Code` ที่ส่งกลับให้กรุงไทยต้องแยกประเภทหรือไม่ครับ?)
   - **หลักฐานเมื่อชื่อไม่ตรงกับทะเบียนราษฎร:** เมื่อเลข 13 หลักตรงกับทะเบียน แต่ชื่อ-นามสกุลต่างจากปัจจุบัน ให้ยึดหลักฐานอะไรเป็นเกณฑ์ยืนยันตัวตน (ใบสำคัญการเปลี่ยนชื่อ ช.3 / หนังสือรับรองจาก อผศ. / เอกสารอื่น) และให้ **ใคร** เป็นผู้ตัดสินใจคิว `REVIEW_IDENTITY_NAME_MISMATCH` ครับ — เจ้าหน้าที่ สนข. หรือ DPO?

### Priority 6 — Pricing basis *(Changes every published rate; for OTP procurement, not the DG)*
9. **ชุดตัวคูณราคากลางที่ใช้ในปีงบประมาณ 2569 (PDMO factor set):**
   `กค 0902/ว 73` (7 พ.ย. 2568) ระบุว่ามีผลใช้บังคับตั้งแต่ 1 ต.ค. 2568 ครับ — ตารางในหน้า 1 ของ ว 73 ยืนยันว่าบุคลากรหลักใช้ตัวคูณเดียวกับ ว 44 และ **บุคลากรผู้ช่วย** ใช้ `2.255` (บริษัท มูลนิธิและสมาคม) และ `1.496` (สถาบันการศึกษาของรัฐ) ซึ่งเท่ากับ ว 44 ทุกตัว ช่วงราคาใน `06` §4.1 และ §4.2 จึงเท่ากัน ฉบับก่อนวันที่ 9 ธ.ค. 2569 ใช้ `2.475` และ `1.490` กับผู้ช่วย ซึ่งไม่มีในหนังสือฉบับใด ขอให้ฝ่ายพัสดุ สนข. ยืนยันว่าใช้ชุดนี้
   *Why it matters:* every rate and band in `06` §2–§4 moves with this answer (audit F3). Both circulars give the same factors for these roles, so Option 2 (B) fits the ceiling by 4,835 THB under either. That margin is under 1%, so a different tier or a few more days tips it over.

---

## Summary Decision Matrix: How Answers Shift Price & Option Choice

*(All cost bands below match `06-cost-estimate.md`, anchored to PDMO FY2569 ICT/Legal circular `กค 0902/ว 73` — the set in force since 1 Oct 2568 — plus labeled commercial turnkey assumptions; excludes hosting/MPLS circuits.)*

| If OTP Answers... | Recommended Technical Option | Indicative Effort & Cost Band (Build + SLA, Incl. VAT where applicable) |
|---|---|---|
| **Batch OK (24h turnaround) + KTB handles UI + WVO gives encrypted file + GDCC/OTP server ready** | **Lot A MVP** (`30–40d`) or **Option 2 Nightly Batch** (`50–72d` w/ 12m SLA) | **Lot A MVP:** `109,792 – 173,472 THB` (PDMO public university) or `171,104 – 279,224 THB` (PDMO private + VAT) or `231,000 – 461,000 THB` (assumed commercial) — **fits `<= 500,000 THB` specific selection**.<br>**Option 2 (w/ 12m SLA):** `177,662 – 307,566 THB` (PDMO public university — fits) or `278,420 – 495,165 THB` (PDMO private + VAT — inside the ceiling by only 4,835 THB; route via a public university or plan for e-bidding), or `376,000 – 817,000 THB` (commercial — exceeds). |
| **Real-time age/ID check + Keyed-HMAC WVO index + KTB calls OTP API** | **Option 3 (Hybrid — Recommended Target State)** (`46–66d` build + `30–40d` 12m SLA) | **`269,178 – 452,651 THB`** (Public Univ., VAT-exempt — fits `<= 500k`), **`421,999 – 728,770 THB`** (PDMO private + VAT — exceeds at the high end), or **`570,000 – 1,202,000 THB`** (assumed commercial turnkey). |
| **Full Real-time API to both DOPA & WVO + Manual-Review Admin Portal + 24x7 SLA** | **Option 1 (Full Real-Time API)** (`66–94d` build + `42–60d` 24x7 SLA) | **`382,215 – 657,018 THB`** (Public Univ.), **`599,685 – 1,057,858 THB`** (PDMO private + VAT), or **`810,000 – 1,745,000 THB`** (assumed commercial turnkey; requires e-bidding / consulting route). |
