# 02 — Legal and Data Pathway (กรอบกฎหมาย PDPA และแนวทางการเชื่อมโยงข้อมูล DOPA และ อผศ.)

> **Document status:** Draft prepared by Builder Agent — **Flagged for independent Reviewer Agent & OTP Legal/DPO review before final reliance** (engineering/policy structuring, not formal legal representation; builder != reviewer).  
> **Date:** 3 December 2026 (3 ธันวาคม 2569)
> **Facts owned here:** the PDPA section citations, the DOPA pathway, and the zero-copy / key-custody recommendation. The TOR's key-custody clause is `04` §5.3; the retention assumption sits in `01` NFR-05.

---

## 1. Primary Legal Sources Cited

1. **Personal Data Protection Act B.E. 2562 (PDPA / พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562):** Royal Gazette Vol. 136 Part 69 Kor, 27 May 2562, pp. 52–95 — `https://ratchakitcha.soc.go.th/documents/17082307.pdf`
2. **PDPC Notification on Security Measures of the Data Controller B.E. 2565 (ประกาศคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล เรื่อง มาตรการรักษาความมั่นคงปลอดภัยของผู้ควบคุมข้อมูลส่วนบุคคล พ.ศ. 2565):** Royal Gazette Vol. 139 Special Part 140 Ngor, 20 June 2565 — `https://www.ratchakitcha.soc.go.th/DATA/PDF/2565/E/140/T_0028.PDF`
3. **Common Ticket System Management Act B.E. 2568 (พ.ร.บ.การบริหารจัดการระบบตั๋วร่วม พ.ศ. 2568):** Royal Gazette Vol. 142 Part 89 Kor, 27 December 2568 (effective 28 Dec 2568) — official Senate legal summary: `https://www.senate.go.th/assets/portals/93/fileups/257/files/korpor/mix%20277_69.pdf`; NHRC legal note: `https://www.nhrc.or.th/th/km/Ticket-Act-2025`; OTP legal index: `https://www.otp.go.th/category/view/141?M=94`
4. **Civil Registration Act B.E. 2534 as amended (No. 3) B.E. 2562 & BORA/DOPA Linkage Center Guidelines:** Bureau of Registration Administration (BORA), Department of Provincial Administration — `https://www.bora.dopa.go.th/menu-bt/` and March 2026 official guide: `https://www.bora.dopa.go.th/wp-content/uploads/2026/03/%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%80%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B9%82%E0%B8%A2%E0%B8%87%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-Linkage-Center.pdf`
5. **DGA Government Data Exchange (GDX) & Government Cloud Usage Guideline:** Digital Government Development Agency (`https://standard.dga.or.th/tc3-linkage-ph/`, `https://standard.dga.or.th/wp-content/uploads/2025/09/FinalDraft_DGS_Government_Cloud_Usage_Guideline_v1.0.pdf`, `https://www.gdcc.go.th/`)
6. **War Veterans Organization of Thailand (WVO / องค์การสงเคราะห์ทหารผ่านศึก):** Veteran ID Card regulations under the War Veterans Organization Act B.E. 2491 / B.E. 2510 — `https://thaiveterans.mod.go.th/%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%97%E0%B8%AB%E0%B8%B2%E0%B8%A3%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A8%E0%B8%B6/`

---

## 2. PDPA Compliance Analysis (พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562)

### 2.1 Roles Under PDPA Section 6 (`มาตรา 6`)
- **OTP (สนข.) = Data Controller (`ผู้ควบคุมข้อมูลส่วนบุคคล`):** Determines the purpose and rules of eligibility verification for the 17–45 THB fare scheme.
- **Outsourced Software Vendor = Data Processor (`ผู้ประมวลผลข้อมูลส่วนบุคคล`):** Develops, operates, or maintains the verification software strictly on OTP's instructions (`ตามคำสั่งหรือในนามของผู้ควบคุมข้อมูลส่วนบุคคล`). Under **Section 40 para 2**, if the vendor uses or discloses any record outside OTP's instructions, the vendor legally becomes a Data Controller and bears full civil, criminal, and administrative liability.
- **DOPA (กรมการปกครอง) & WVO (อผศ.) = Source Data Controllers:** Remain independent Data Controllers of the national civil registry and the veterans registry respectively, disclosing limited verification results/records to OTP under statutory authority.
- **Krungthai Bank (ธนาคารกรุงไทย) = Interfacing Data Controller / Clearing Operator:** Acts as Data Controller for Paotang / G-Wallet KYC accounts and exchanges registration verification requests/outcomes with OTP under OTP–KTB governance agreements.
- **Note on Deceased Persons (`มาตรา 6`):** Section 6 defines "Personal Data" as excluding information of deceased persons specifically (`แต่ไม่รวมถึงข้อมูลของผู้ถึงแก่กรรมโดยเฉพาะ`). Checking whether an applicant is deceased is lawful; however, because every query runs against living registrants' 13-digit IDs, the verification pipeline as a whole is governed by the PDPA.

### 2.2 Lawful Basis for a Government Agency (`มาตรา 24`, `มาตรา 25`, `มาตรา 27`) — Why Public Task Beats Consent
- **Collection Basis (`มาตรา 24 (4)` and `มาตรา 24 (6)`):** OTP should rely primarily on **Section 24(4)** (*necessary for the performance of a task carried out in the public interest by the Data Controller, or the exercise of official authority vested in the Data Controller* — `การปฏิบัติหน้าที่ในการดำเนินภารกิจเพื่อประโยชน์สาธารณะ... หรือใช้อำนาจรัฐ`) and **Section 24(6)** (*compliance with law* — implementing common-fare subsidies under the Common Ticket System Management Act B.E. 2568 and Cabinet resolutions).
  - *Why NOT rely on Consent (`มาตรา 19`) for core verification:* Under **Section 19 para 4–5**, consent must be freely given and revocable at any time. If a recipient claims fare subsidies and later "withdraws consent," OTP cannot erase audit records required by the State Audit Office (*สตง.*). Using Section 24(4) preserves auditability under **Section 33 para 2** (which exempts Section 24(4) public-task records from mandatory erasure).
- **Mandatory Privacy Notice Still Applies (`มาตรา 23`):** Relying on Section 24(4) waives *consent*, **not** *transparency*. Under **Section 23(1)–(6)**, registrants on Paotang/OTP must be informed at or before submission that OTP will verify their 13-digit CID, name, DOB, nationality, vital status, and (where applicable) veteran status with DOPA and WVO, along with retention periods, DPO contact details, and data subject rights (`มาตรา 30–36`, `มาตรา 73`).
- **Collecting From Another Agency (`มาตรา 25 (2)`) & Inter-Agency Disclosure (`มาตรา 27`):**
  - OTP's retrieval of verification attributes from DOPA and WVO (sources other than the data subject directly) is exempt from the Section 25 ban under **Section 25(2)** because the underlying collection falls under Section 24(4).
  - DOPA and WVO may disclose those attributes to OTP without consent under **Section 27 para 1**, provided:
    1. **Purpose Lock (`มาตรา 27 วรรคสอง`):** OTP must **never** use or disclose the received data for any purpose beyond the 17–45 fare eligibility check stated in the formal request to DOPA/WVO.
    2. **RoPA Recording (`มาตรา 27 วรรคสาม` + `มาตรา 39 (6)`):** Both disclosing and receiving controllers must log non-consent disclosures/uses in their Record of Processing Activities (RoPA).

### 2.3 Data Minimisation (`มาตรา 22`) & Staying Out of Section 26 Sensitive Data (`มาตรา 26`)
- **Statutory Rule (`มาตรา 22`):** *"การเก็บรวบรวมข้อมูลส่วนบุคคล ให้เก็บรวบรวมได้เท่าที่จำเป็นภายใต้วัตถุประสงค์อันชอบด้วยกฎหมายของผู้ควบคุมข้อมูลส่วนบุคคล"* (Collect only to the extent necessary). Violation carries an administrative fine up to **3,000,000 THB** (`มาตรา 83`).
- **Critical Section 26 Trap (`มาตรา 26` Sensitive Data):**
  - WVO's Class 1 veteran cards (*บัตรประจำตัวทหารผ่านศึกนอกประจำการ ชั้นที่ 1*) include veterans certified as disabled or infirm from combat/duty (`ความพิการ` / `ข้อมูลสุขภาพ`, see `https://thaiveterans.mod.go.th/wp-content/uploads/2023/03/%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%94%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%8A%E0%B8%B1%E0%B9%89%E0%B8%99%E0%B8%97%E0%B8%B5%E0%B9%88_1.pdf`). DOPA records also include blood type, religion (on physical card surfaces), and facial images (`ข้อมูลชีวภาพ`).
  - Under **Section 26**, disability, health, religion, and biometric data are **Sensitive Personal Data**, carrying administrative fines up to **5,000,000 THB** (`มาตรา 84`) and criminal penalties up to **1 year imprisonment / 1,000,000 THB fine** (`มาตรา 79`) if mishandled.
  - **Mandatory Design Control:** OTP must **never** request or ingest disability status, medical diagnosis, card-issuance medical reason, religion, home address, or facial images from DOPA or WVO. WVO only needs to supply/confirm `(cid_hmac, is_eligible_veteran, holder_category, valid_until)`. DOPA only needs to confirm identity match, DOB, Thai nationality, and living status.

### 2.4 Data Protection Impact Assessment (DPIA) & DPO Involvement (`มาตรา 37 (1)`, `มาตรา 41`, `มาตรา 42`)
- **Exact Statutory Position (No Invented Section Numbers):** Unlike GDPR Article 35, the Thai PDPA B.E. 2562 text does **not** use the literal term "DPIA" as a standalone numbered section. However, **Section 37(1)** requires the Data Controller to maintain appropriate security measures in accordance with minimum PDPC standards, and the **PDPC Notification on Security Measures B.E. 2565** (`https://www.ratchakitcha.soc.go.th/DATA/PDF/2565/E/140/T_0028.PDF`) mandates **risk-based** organizational, technical, and physical safeguards proportionate to the risk to rights and freedoms.
- **Why OTP Should Complete a Pre-Launch DPIA:** Because this system processes 13-digit national IDs across **~200,000 veterans** and potentially **hundreds of thousands to millions of 60+ citizens** to grant/deny state fare subsidies, a concise written **DPIA + Risk Register** signed off by OTP's **Data Protection Officer (DPO)** is the cleanest way to prove Section 37(1) compliance prior to launch. The three sections do three different jobs and must not be blurred: **Section 37(1)** is the substantive duty to maintain security measures; **Section 41(1)–(2)** is the duty to **appoint** a DPO (mandatory for prescribed public agencies and for large-scale processing); **Section 42** prescribes the DPO's **duties** once appointed. The DPIA therefore evidences the Section 37(1) duty, and is signed by the officer whose Section 42 duties it records. It does **not** discharge the Section 41(1)–(2) duty: that duty is discharged by the appointment of a DPO itself, and the DPIA is the evidence that the appointment was made for the right reasons.

### 2.5 Mandatory Data Processing Agreement (DPA) With Vendor (`มาตรา 40 วรรคสาม`)
Under **Section 40 para 3**, OTP **must** execute a written Data Processing Agreement (`ข้อตกลงการประมวลผลข้อมูลส่วนบุคคล`) with any outsourced vendor before granting access to test/production environments. Mandatory clauses:
1. **Instruction Lock (`มาตรา 40 (1)`):** Vendor processes data solely per OTP's documented instructions for 17–45 verification; zero secondary use, analytics, profiling, or AI training.
2. **No Dataset Retention by Vendor (`มาตรา 22` as the contractual no-copy term; `มาตรา 37 (2)` as the duty to stop a non-controller misusing the data):** Vendor personnel may not copy DOPA or WVO data onto vendor laptops, external git repos, or vendor SaaS tools; development and QA use **100% synthetic test records** only. Section 37(2) is the duty to take steps so that a party who is not the controller cannot misuse the data; the prohibition above is how that duty is met. It is not itself a retention period — the retention rules are in NFR-05 and Section 5 below.
3. **Sub-processor Ban:** No subcontracting or third-party cloud sub-processors without prior written approval from OTP.
4. **Domestic Data Residency (`มาตรา 28`):** All compute, backups, logs, and KMS keys remain physically inside Thailand (avoiding cross-border transfer triggers under Section 28).
5. **Security & Audit (`มาตรา 40 (2)–(3)`):** MFA, RBAC, encryption in transit/at rest, processor RoPA (`มาตรา 40 (3)`), and right for OTP/DPO to audit.
6. **Verified Deletion at Handover (`มาตรา 37 (3)` as the erasure-system duty; the handover certificate is a contractual term under `มาตรา 22`):** Mandatory cryptographic erasure / return of any temporary credentials or artifacts upon contract completion, with signed destruction certificate. Section 37(3) is the duty to provide a system that erases data when the retention period ends — the purge job in NFR-05 — not the handover certificate itself, which is this contract's evidence of the same duty.

### 2.6 Breach Notification Duties (`มาตรา 37 (4)` & `มาตรา 40 (2)`)
- **Processor -> Controller (`มาตรา 40 (2)`):** Vendor must notify OTP of any suspected or confirmed personal data breach **immediately** — contractual SLA in RFP should lock this at **<= 12 hours** (and never > 24 hours) from detection, including root cause, affected scope (`cid_hmac` count), and containment actions.
- **Controller -> PDPC (`มาตรา 37 (4)`):** OTP must notify the Office of the PDPC (`สำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล — สคส.`) without delay and **within 72 hours of becoming aware** (`ภายในเจ็ดสิบสองชั่วโมงนับแต่ทราบเหตุ`), unless the breach poses no risk to rights and freedoms.
- **Controller -> Data Subjects (`มาตรา 37 (4)`):** Where the breach poses a **high risk** (`มีความเสี่ยงสูง`) to individuals' rights and freedoms (e.g., leakage of plaintext 13-digit CIDs + names), OTP must also notify affected individuals **without delay** together with remedial measures. *(Note: Salted HMAC-only storage drastically reduces high-risk exposure if a table is ever compromised.)*
- **Criminal Confidentiality Duty (`มาตรา 80`):** Any official or vendor staff who discloses personal data learned in the course of duty faces criminal penalties of **up to 6 months imprisonment and/or 500,000 THB fine** (`มาตรา 80`), in addition to Computer Crime Act and Civil Registration Act penalties.

---

## 3. Lawful & Technical Pathway to DOPA Citizen Data (กรมการปกครอง)

### 3.1 Statutory Basis (`พ.ร.บ.การทะเบียนราษฎร พ.ศ. 2534` แก้ไขเพิ่มเติม (ฉบับที่ 3) พ.ศ. 2562)
- **Section 17 (`มาตรา 17`):** Civil registration data is confidential by law; unauthorized disclosure is prohibited except for official statutory duties.
- **Section 15 (`มาตรา 15`):** Authorizes government agencies (`ส่วนราชการหรือหน่วยงานของรัฐ`) to request computer-system linkage to civil registration records strictly to the extent necessary for their statutory mission, subject to approval by the **Director of Central Registration (Director-General of DOPA / อธิบดีกรมการปกครอง)**. *(Under Section 15 para 3, restricted items such as facial images or marriage records require approval from the Minister of Interior — another strong reason for OTP NOT to request facial images!)*

### 3.2 Verified Formal & Technical Route via BORA Linkage Center / DGA GDX
Per BORA/DOPA's official March 2026 *Linkage Center* procedure (`https://www.bora.dopa.go.th/wp-content/uploads/2026/03/%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%80%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B9%82%E0%B8%A2%E0%B8%87%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-Linkage-Center.pdf`) and DGA's GDX standard (`https://standard.dga.or.th/tc3-linkage-ph/`):

1. **Mode Distinction (Page 3 of DOPA Guide):**
   - **Citizen-Right Mode (`ใช้สิทธิของประชาชน`):** Designed for walk-in counters where the citizen **physically inserts their Smart Card** into a reader to waive paper photocopies. **Cannot** be used for headless mobile-app registration on Paotang.
   - **Agency Server-to-Server Linkage / GDX Mode:** Required for online backend verification without a physical Smart Card reader.
2. **Four-Step Formal Process (Pages 1–2 of DOPA Guide):**
   - **Step 1 — Formal Permission Letter:** OTP Director-General sends an official letter to the **Director-General of DOPA** requesting data linkage & usage permission, citing the Common Ticket System Management Act B.E. 2568 + Cabinet resolution for the 17–45 scheme, and listing exact minimum fields (`cid`, `first_name`, `last_name`, `dob`, `nationality`, `person_status`).
   - **Step 2 — Network & Server Provisioning:** Provision OTP server/gateway, request dedicated/private network installation to DOPA Linkage Center (or route via DGA's **Government Data Exchange — GDX** if OTP is already on GIN/GDX), and complete DOPA's linkage developer training (`เข้ารับการฝึกอบรมในการเขียนโปรแกรมเชื่อมโยง`).
   - **Step 3 — Super User Appointment:** OTP sends an official letter appointing an internal civil-servant **Super User** (`ผู้ประสานงานและดูแลระบบ`) to manage credentials on `https://linkagemgmt.bora.dopa.go.th`. *(Note: An outsourced vendor cannot be OTP's statutory Super User.)*
   - **Step 4 — RESTful Web-Service / Batch Verification Activation:** Connect application to DOPA's Linkage Center RESTful Web-Service (or batch verification channel if DOPA authorizes bulk reconciliation for a state welfare/subsidy scheme).
3. **Lead Time (Honest Verification Status):**
   - **Unverified official SLA:** BORA/DOPA does **not** publish a guaranteed approval turnaround time on `bora.dopa.go.th` (and whether DOPA offers a bulk-file check vs. per-record REST API for this exact use case cannot be confirmed from public pages alone).
   - **Operational reality check:** If OTP **already** has an active Linkage Center / GDX node, adding a new service permission typically takes days to a few weeks of inter-agency correspondence. If OTP must apply from zero (including private network circuit installation and training), it **will not finish before 15 December 2569** unless fast-tracked at Ministry of Transport – Ministry of Interior executive level, **or** unless OTP leverages Paotang's existing DOPA-verified KYC status for 60+ age/nationality in Phase 1!

---

## 4. Lawful & Technical Pathway for Veterans Data (~200,000 Records from WVO / อผศ.)

1. **Data Owner:** The **War Veterans Organization of Thailand (WVO / องค์การสงเคราะห์ทหารผ่านศึก — อผศ.)**, a state charitable juristic agency under the Ministry of Defence (`พ.ร.บ.องค์การสงเคราะห์ทหารผ่านศึก พ.ศ. 2491 / พ.ศ. 2510`, `https://thaiveterans.mod.go.th/`), specifically its Identification Card Center / Welfare Division (*ศูนย์บัตรประจำตัว ฝ่ายสวัสดิการสงเคราะห์*).
2. **Required Approvals & Instruments:**
   - **Inter-agency MOU / Data Sharing Agreement (DSA)** between **OTP** and **WVO**, signed by the Director-General of OTP and the Director of WVO (*ผู้อำนวยการองค์การสงเคราะห์ทหารผ่านศึก* — *note: whether WVO's Veterans Council / Board must also ratify external electronic linkage is internal to WVO regulations and marked **unverified**; confirm directly with WVO*).
   - The DSA must explicitly authorize:
     1. Purpose limited strictly to verifying the 50% fare discount under the 17–45 Common Ticket scheme (`PDPA มาตรา 27 วรรคสอง`).
     2. Eligible card classes (*บัตรประจำตัวทหารผ่านศึกนอกประจำการ ชั้นที่ 1–4*, and explicit yes/no on *บัตรครอบครัวทหารผ่านศึก ชั้นที่ 1*).
     3. **Permission for OTP's contracted Data Processor (`PDPA มาตรา 40`)** to build/operate the verification code **inside OTP's controlled environment**, under a strict DPA, without copying WVO's dataset outside OTP.
     4. Delta/update schedule (newly issued cards, expired cards, revocations/deaths) and end-of-scheme purge schedule.

---

## 5. Core Architectural Recommendation: Keyed-Hash / Zero-Copy Verification

> **Recommendation:** Design the system so **the outsourced vendor never holds a copy of either the DOPA citizen registry or the 200,000-record WVO dataset**, and **OTP itself never stores raw 13-digit CIDs or sensitive disability fields at rest**.

How this works in practice:
1. **OTP-Owned Enclave & KMS Secret (`pepper`):** OTP provisions an isolated environment on **GDCC (`https://www.gdcc.go.th/`)** or OTP's infrastructure and generates a 256-bit secret key (`K_hmac`) inside OTP's KMS/HSM that vendor engineers cannot export.
2. **If WVO Exposes an API:** OTP's service queries WVO in real time over mTLS (`POST /verify-veteran`), receives `{ eligible: true/false, valid_until: "2027-12-31" }`, and stores only `HMAC-SHA256(K_hmac, cid)` + status.
3. **If WVO Cannot Expose an API in Time (Most Likely for ~200,000 Records by Dec 2569):**
   - Provide WVO with a tiny, auditable 50-line offline hashing utility. **The utility is executed inside OTP's enclave or on OTP's on-premise appliance with `K_hmac` sealed in the KMS/HSM**, and OTP's Super User ingests the WVO extract through that sealed path. The utility is never run on WVO's own machine against an exported or shared secret, WVO staff never hold the key, and the vendor runs no key-bearing copy of it — the vendor delivers the auditable source, not the key.
   - **The one condition under which a raw 13-digit CID may exist transiently:** inside OTP's enclave, in volatile memory, between the moment an encrypted upstream payload is received and the moment its HMAC is computed. Nowhere else — never written to disk, never copied into the vendor's system, never present in the lookup table, never visible in a log.
   - The table inside OTP's database contains **only**:
     - `cid_hmac` (`CHAR(64)` — keyed `HMAC-SHA256`, **never** unsalted `SHA-256`, because Thailand's 13-digit CID space has < $10^{12}$ valid checksum numbers and an unsalted `SHA-256` of all Thai CIDs can be brute-forced on a single GPU in minutes!)
     - `holder_category` (`VETERAN_OFF_DUTY` / `FAMILY_CLASS_1`)
     - `card_active` (`BOOLEAN`)
     - `valid_until` (`DATE`)
   - **Zero names, zero addresses, zero disability classes, zero plaintext CIDs** sit at rest in the lookup table, and the vendor develops/tests exclusively against synthetic fixtures.
