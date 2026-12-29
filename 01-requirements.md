# 01 — Requirements and Scope Document / เอกสารข้อกำหนดความต้องการและขอบเขตงาน
## ระบบตรวจสอบคุณสมบัติผู้มีสิทธิ์ลดหย่อนค่าโดยสาร (ผู้สูงอายุ 60 ปีขึ้นไป และทหารผ่านศึก) โครงการตั๋วร่วม 17–45 บาท
### Eligibility Verification Service for OTP Common-Ticket "17–45" Registration (60+ Seniors & Veterans)

> **Document status:** Draft prepared by Builder Agent — **Flagged for independent Reviewer Agent sign-off before final release** (builder != reviewer).  
> **Date:** 3 December 2026 (3 ธันวาคม 2569)
> **Facts owned here:** the 15 reason codes, the FR/NFR requirements, edge cases E1–E7 and assumptions A1–A4. The executable truth for the codes is `app/engine.js`; the acceptance cases that exercise them are `04` Annex ก.

---

## 1. Context, Verified Facts, and Explicit Assumptions / บริบท ข้อเท็จจริงที่ตรวจสอบแล้ว และสมมติฐาน

### 1.1 Publicly Verified Facts (ข้อเท็จจริงที่ยืนยันได้จากแหล่งทางการ)
1. **Scheme & Timeline (มาตรการและกำหนดการ):** Cabinet approved the measure on **3 November 2569**: entry charge capped at **17 THB**, trip capped at **45 THB**, eight lines, travel **1 January – 31 December 2570**. Registration opens **15 December 2569** on **Paotang**, 06:00–21:00. The operating rule stated by the government briefing and MRTA is **one person, one right, one EMV Contactless card**. Passengers may instead choose a **40 THB all-day fare on the Purple and Red lines**. The ordinary fare is charged first; the difference is refunded to G-Wallet. MRTA FAQ-155 defines the published 3-day refund window as **3 business days**. Sources and the points where pages disagree: `09-measure-background.md`.
2. **Concession Groups (กลุ่มผู้ได้รับสิทธิ์ลดหย่อน):** Thai citizens aged **60 years or older** use the senior fare, and **off-duty veterans** use the same fare rule. The common fare after that rule is still capped at **45 THB**. Sources: measure FAQ 17–18 (`https://www.xn--17-45-ibr5ca7a6l1hkc.th/faq`) and the PRD briefing of 14 December 2569. Children aged 7 or under and disabled passengers defined by the measure are exempt at the station and are outside this verification module.
3. **Authoritative Registries (แหล่งข้อมูลต้นทาง):**
   - **Citizen identity, nationality, date of birth, and vital status (deceased check):** Bureau of Registration Administration (BORA), Department of Provincial Administration (**DOPA / กรมการปกครอง**), accessed by government agencies via the **Linkage Center** under Section 15 of the Civil Registration Act B.E. 2534 as amended (No. 3) B.E. 2562 (`https://www.bora.dopa.go.th/menu-bt/`, `https://www.bora.dopa.go.th/wp-content/uploads/2026/03/%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B9%83%E0%B8%8A%E0%B9%89%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B9%80%E0%B8%8A%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%A1%E0%B9%82%E0%B8%A2%E0%B8%87%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A-Linkage-Center.pdf`).
   - **Veteran status (~200,000 records per OTP brief):** **War Veterans Organization of Thailand (WVO / องค์การสงเคราะห์ทหารผ่านศึก — อผศ.)**, established under the War Veterans Organization Act B.E. 2491 / B.E. 2510, which issues off-duty veteran ID cards Classes 1–4 and Class 1 family ID cards (`https://thaiveterans.mod.go.th/%E0%B8%9A%E0%B8%B1%E0%B8%95%E0%B8%A3%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%97%E0%B8%AB%E0%B8%B2%E0%B8%A3%E0%B8%9C%E0%B9%88%E0%B8%B2%E0%B8%99%E0%B8%A8%E0%B8%B6/`).

### 1.2 Explicit Planning Assumptions (สมมติฐานที่ต้องรอ สนข. ยืนยัน — ห้ามถือเป็นข้อเท็จจริงจนกว่าจะได้รับคำตอบตาม `00-open-questions.md`)
- **[ASSUMPTION A1 — System Boundary]:** Krungthai Bank's Paotang app remains the citizen-facing registration UI and EMV/G-Wallet clearing system; OTP's outsourced software acts as an **Eligibility Verification Service** (exposing an authenticated REST API and/or encrypted SFTP batch interface to Krungthai, plus an internal OTP Manual-Review Admin Console).
- **[ASSUMPTION A2 — Eligible Population & Load]:** Veterans dataset contains **~200,000 records** (per DG brief). Total potential 60+ Thai rail riders in Bangkok/vicinity is assumed at **300,000 – 1,500,000 cumulative registrations**, with launch-week peaks of **50,000 – 150,000 checks/day** (peak **30 – 100 requests/second** if synchronous).
- **[ASSUMPTION A3 — Entitlement Non-Stacking]:** Only Thai nationals (`สัญชาติไทย`) are eligible; 60+ and off-duty veterans (Classes 1–4) receive one non-stacking 50% privilege (`1 คน 1 สิทธิ`). Coverage of Class 1 veteran family cards is implemented as a **configurable rule flag** (`ALLOW_VETERAN_FAMILY_CLASS1 = true/false`, default `false` until OTP confirms).
- **[ASSUMPTION A4 — Age Cut-off Date & Partial-DOB Default]:** Until the DG answers, the age-60 basis is the **registration day** (`registered_at`, `Asia/Bangkok`) — the day the citizen registers, not the travel day and not the Buddhist-Era birth year. A registry DOB of `00/00/<BE year>` counts as age 60 in the registration year, and any residual boundary case is routed to `REVIEW_PARTIAL_DOB_BOUNDARY`. Source question: `00-open-questions.md` Priority 5, question 8, bullet **ข** (เกณฑ์อายุ 60 ปีบริบูรณ์). If the DG instead chooses the travel day or the BE birth year, FR-03 and the engine's date logic change with it and acceptance cases TC-23 – TC-30 must be re-run. The dual-entitlement rule — one 50% right, no stacking — is A3, not part of this assumption.

---

## 2. Functional Requirements / ข้อกำหนดด้านฟังก์ชันการทำงาน (ไทย – อังกฤษ)

### FR-01: Input Validation & Normalization / การตรวจสอบความถูกต้องและจัดรูปแบบข้อมูลขาเข้า
- **TH:** ระบบต้องรับข้อมูลคำขอตรวจสอบสิทธิ์อย่างน้อยประกอบด้วย (1) เลขประจำตัวประชาชน 13 หลัก (`cid`), (2) ชื่อตัว (`first_name`), (3) นามสกุล (`last_name`), (4) วันเดือนปีเกิด (`dob`), (5) ประเภทสิทธิ์ที่ขอ (`SENIOR_60`, `VETERAN`, หรือ `AUTO`), (6) วันเวลาที่ลงทะเบียน (`registered_at`, โซนเวลา `Asia/Bangkok`), และ (7) รหัสอ้างอิงธุรกรรมไม่ซ้ำ (`request_id` / `idempotency_key`) โดยต้องตรวจสูตรคำนวณหลักที่ 13 (Modulo-11 Check Digit) ทันทีและปฏิเสธข้อมูลที่ผิดรูปแบบก่อนเรียกฐานข้อมูลภายนอก
- **EN:** Accept `(cid, first_name, last_name, dob, requested_privilege_type, registered_at, request_id)`. Validate 13-digit numeric length and Thai CID Modulo-11 checksum upfront; normalize Unicode Thai strings (NFC/SARA AM normalization, trim whitespace, strip honorific prefixes/military ranks into a separate parsed attribute) before matching.

### FR-02: Identity, Nationality, and Vital-Status Verification (DOPA) / การตรวจสอบตัวตน สัญชาติ และสถานะการมีชีวิตกับกรมการปกครอง
- **TH:** ระบบต้องตรวจสอบกับฐานข้อมูลทะเบียนราษฎรของกรมการปกครอง (DOPA) ว่า (1) เลข 13 หลักมีอยู่จริง, (2) ชื่อตัวและนามสกุลตรงกับทะเบียนราษฎรปัจจุบัน, (3) มีสถานะบุคคลเป็น **ผู้มีชีวิต** (ไม่เป็นผู้ถึงแก่กรรม หรือจำหน่ายชื่อเพราะตาย), และ (4) มี **สัญชาติไทย** ตามรหัสสัญชาติในทะเบียนราษฎร (ห้ามตัดสินสัญชาติจากตัวเลขหลักแรกของเลข 13 หลักเพียงอย่างเดียว)
- **EN:** Verify against DOPA that the 13-digit CID exists, matches current legal first/last name, has active living status (not deceased/`ถึงแก่กรรม`), and holds Thai nationality (`สัญชาติไทย`) per DOPA's explicit nationality code rather than first-digit heuristics alone.

### FR-03: Age >= 60 Computation / การคำนวณอายุครบ 60 ปีบริบูรณ์
- **TH:** ระบบต้องคำนวณอายุจากวันเดือนปีเกิดตามฐานข้อมูล DOPA เทียบกับ **วันที่ลงทะเบียน** (`registered_at` ตามเวลาประเทศไทย UTC+7) โดยต้องแปลงปี พ.ศ. เป็น ค.ศ. (`ค.ศ. = พ.ศ. - 543`) อย่างแม่นยำ และรองรับกรณีวันเกิดวันที่ 29 กุมภาพันธ์ รวมถึงกรณีทะเบียนราษฎรผู้สูงอายุระบุวันหรือเดือนเกิดเป็น `00` ตามนโยบายที่ สนข. กำหนด (ค่าเริ่มต้นที่แนะนำ: หากระบุ `00/00/พ.ศ.` ให้นับตามปีเกิดที่ครบ 60 ปีในปีที่ลงทะเบียน หรือส่งเข้าคิวตรวจสอบหากอยู่บนรอยต่อปี) *(สมมติฐาน A4 — ยังรอคำตอบจาก ผอ. ตาม `00` ข้อ 8 ข)*
- **EN:** Compute exact age `>= 60` on `registered_at` (`Asia/Bangkok`) using authoritative DOPA DOB (never unverified user-typed DOB if DOPA differs). Deterministically convert Buddhist Era (`BE - 543 = CE`), handle Feb 29 birthdays (eligible on Feb 28 in non-leap years or Mar 1 per configured legal rule), and apply configurable rules for legacy partial DOPA DOBs (`00` day or `00` month).

### FR-04: Veteran Eligibility Verification (~200,000 Records) / การตรวจสอบสถานะทหารผ่านศึก
- **TH:** ระบบต้องตรวจสอบความเป็นทหารผ่านศึกกับข้อมูลขององค์การสงเคราะห์ทหารผ่านศึก (อผศ.) โดยยึดการจับคู่ด้วย **เลขประจำตัวประชาชน 13 หลัก (หรือค่า Salted HMAC-SHA256 ของเลข 13 หลัก)** เป็นหลัก พร้อมตรวจสอบว่า (1) สถานะบัตรยังใช้งานได้ (ไม่ถูกเพิกถอน/ไม่หมดอายุ ณ วันลงทะเบียน), และ (2) ชั้นบัตรอยู่ในกลุ่มที่ได้รับสิทธิ์ตามที่ สนข. กำหนด (บัตรชั้นที่ 1–4 และตัวเลือกเปิด/ปิดสำหรับบัตรครอบครัวชั้นที่ 1)
- **EN:** Match registrant's 13-digit CID (or keyed `HMAC-SHA256(pepper, cid)`) against the WVO service/dataset (~200,000 records). Verify active card status, non-expiration as of `registered_at`, and eligible card class (`CLASS_1`..`CLASS_4`, plus configurable `FAMILY_CLASS_1`). Never ingest or store medical/disability diagnoses.

### FR-05: Duplicate Registration & One-Person-One-Right Enforcement / การป้องกันการลงทะเบียนซ้ำ (1 คน 1 สิทธิ์)
- **TH:** ระบบต้องตรวจสอบว่าเลขประจำตัวประชาชนดังกล่าว (เก็บในรูป Salted Hash) ยังไม่มีสิทธิ์ที่สถานะ `ACTIVE` อยู่ก่อนแล้ว
  - หากส่ง `request_id` เดิมซ้ำ (Retry) ต้องคืนผลลัพธ์เดิมทันที (Idempotent response)
  - หากเป็นคำขอใหม่ของบุคคลที่มีสิทธิ์ `ACTIVE` อยู่แล้ว ต้องคืนผล `FAIL` พร้อมรหัส `FAIL_DUPLICATE_ACTIVE` เว้นแต่เป็นการทำรายการ **ยกเลิกบัตรเดิมเพื่อผูกบัตรใหม่ (Re-bind / Revoke)** ตามคำสั่งจากระบบกรุงไทย/สนข.
- **EN:** Enforce at most one `ACTIVE` privilege grant per `cid_hmac`. Guarantee idempotency on repeated `request_id`s, reject duplicate active registrations with `FAIL_DUPLICATE_ACTIVE`, and provide an authenticated revocation/re-bind endpoint when a user switches EMV cards in Paotang.

### FR-06: Deterministic Outcomes & Standardized Reason Codes / ผลลัพธ์และรหัสเหตุผลมาตรฐาน
- **TH:** ทุกคำขอต้องได้ผลลัพธ์หนึ่งใน 3 สถานะเท่านั้น คือ `PASS` (ผ่านสิทธิ์), `FAIL` (ไม่ผ่านสิทธิ์), หรือ `MANUAL_REVIEW` (รอเจ้าหน้าที่ตรวจสอบ) พร้อมรหัสเหตุผลมาตรฐาน (`reason_code`) ที่ไม่เปิดเผยข้อมูลส่วนบุคคลเกินจำเป็นกลับไปยังช่องทางหน้าบ้าน
- **EN:** Return strictly one of `PASS`, `FAIL`, or `MANUAL_REVIEW` plus a standardized `reason_code` and `entitlement_tier`:

| Status | `reason_code` | Meaning (TH / EN) | `entitlement_tier` |
|---|---|---|---|
| `PASS` | `PASS_SENIOR_60` | ผ่านเกณฑ์ผู้สูงอายุ 60 ปีขึ้นไป / Verified Thai citizen aged >= 60 | `DISCOUNT_50_SENIOR` |
| `PASS` | `PASS_VETERAN` | ผ่านเกณฑ์ทหารผ่านศึกนอกประจำการ / Verified active eligible veteran | `DISCOUNT_50_VETERAN` |
| `PASS` | `PASS_DUAL_ELIGIBLE` | ผ่านทั้งเกณฑ์ 60+ และทหารผ่านศึก (รับ 1 สิทธิ์ ไม่ซ้อนทับ) / Both 60+ & veteran (single 50% right) | `DISCOUNT_50_SENIOR` *(configurable)* |
| `FAIL` | `FAIL_INVALID_CID_FORMAT` | เลข 13 หลักผิดรูปแบบหรือไม่ผ่าน Checksum / Invalid 13-digit CID or Modulo-11 | `NONE` |
| `FAIL` | `FAIL_DOPA_NOT_FOUND` | ไม่พบเลขประจำตัวประชาชนในฐานข้อมูล DOPA / CID not found in DOPA | `NONE` |
| `FAIL` | `FAIL_DECEASED` | สถานะบุคคลในทะเบียนราษฎรแจ้งถึงแก่กรรม / Registrant recorded as deceased | `NONE` |
| `FAIL` | `FAIL_NON_THAI_NATIONAL` | ไม่ได้มีสัญชาติไทยตามเงื่อนไขโครงการ / Non-Thai nationality in DOPA | `NONE` |
| `FAIL` | `FAIL_UNDER_60_NOT_VETERAN` | อายุยังไม่ครบ 60 ปีบริบูรณ์ และไม่พบสิทธิ์ทหารผ่านศึก / Age < 60 and not in WVO | `NONE` |
| `FAIL` | `FAIL_VETERAN_INACTIVE_OR_EXPIRED` | พบประวัติทหารผ่านศึกแต่บัตรหมดอายุหรือถูกระงับ / WVO card expired/revoked | `NONE` |
| `FAIL` | `FAIL_VETERAN_CLASS_EXCLUDED` | ประเภทบัตรไม่อยู่ในเกณฑ์ได้รับสิทธิ์ (เช่น บัตรครอบครัว หากไม่รวม) / Excluded card type | `NONE` |
| `FAIL` | `FAIL_DUPLICATE_ACTIVE` | ลงทะเบียนรับสิทธิ์ไว้แล้ว (1 คน 1 สิทธิ์) / Active entitlement already exists | `NONE` |
| `MANUAL_REVIEW` | `REVIEW_IDENTITY_NAME_MISMATCH` | เลข 13 หลักถูกต้องแต่ชื่อ-สกุลหรือวันเดือนปีเกิดไม่ตรงทะเบียน (เช่น เปลี่ยนชื่อ/ตัวสะกดต่าง) / CID valid; name or DOB differs from DOPA | `PENDING` |
| `MANUAL_REVIEW` | `REVIEW_PARTIAL_DOB_BOUNDARY` | วัน/เดือนเกิดในทะเบียนเป็น `00` และอยู่ในปีรอยต่อครบ 60 ปี / Partial DOB on age-60 boundary | `PENDING` |
| `MANUAL_REVIEW` | `REVIEW_LEGACY_VETERAN_NO_CID` | อ้างอิงเลขบัตรทหารผ่านศึกรุ่นเก่าที่ยังไม่มีเลข 13 หลักในฐาน อผศ. / Legacy WVO card without CID | `PENDING` |
| `MANUAL_REVIEW` | `REVIEW_UPSTREAM_UNAVAILABLE` | ระบบต้นทาง (DOPA / อผศ.) ขัดข้องชั่วคราว รอประมวลผลซ้ำอัตโนมัติหรือตรวจมือ / Upstream timeout queued | `PENDING` |

### FR-07: Periodic Re-Verification & Lifecycle Management / การทบทวนสิทธิ์ตามรอบและการระงับสิทธิ์
- **TH:** รองรับงานตรวจสอบซ้ำตามรอบที่ สนข. กำหนด (เช่น รายเดือนหรือรายไตรมาส หากได้รับอนุญาตตามข้อตกลง DOPA/อผศ.) เพื่อระงับสิทธิ์กรณีผู้รับสิทธิ์เสียชีวิตหรือบัตรทหารผ่านศึกหมดอายุระหว่างปีโครงการ (1 ม.ค. – 31 ธ.ค. 2570) รวมถึงรองรับกรณีผู้ที่มีอายุครบ 60 ปีบริบูรณ์ในวันถัดๆ ไปที่สมัครใหม่
- **EN:** Support scheduled lifecycle re-checks (subject to DOPA/WVO agreement terms) to revoke entitlements upon death or WVO card expiry during the 1 Jan – 31 Dec 2570 scheme window, and allow previously rejected under-60 applicants to re-apply once they turn 60.

---

## 3. Edge Cases & Mandatory Handling Rules / กรณีขอบเขตพิเศษและกติกาการจัดการ

| # | Edge Case (กรณีศึกษา) | Mandatory System Rule (กติกาการประมวลผลของระบบ) |
|---|---|---|
| **E1** | **Name spelling variants, titles & ranks** (*คำนำหน้า ยศ ทหาร ตำรวจ ช่องว่าง สระอำ*) | Strip honorifics/ranks (`นาย`, `นาง`, `น.ส.`, `พลฯ`, `ส.อ.`, `จ.ส.อ.`, `ร.ต.`, `พ.อ.`, royal/monastic titles) before comparison; normalize Unicode (`ำ` vs `ํ`+`า`, duplicate spaces). Match primarily on 13-digit CID + DOPA legal first/last name. |
| **E2** | **Buddhist Era (พ.ศ.) vs. Gregorian (ค.ศ.) & `00` partial dates** | Explicitly tag input calendar era or reject ambiguous years (`1900–2100` = CE; `2440–2600` = BE, convert via `CE = BE - 543`). Handle legacy DOPA records for older citizens with `month = 00` or `day = 00` via deterministic policy table; route boundary-year ambiguous cases to `REVIEW_PARTIAL_DOB_BOUNDARY`. |
| **E3** | **People with legal name/surname changes** (*ผู้เปลี่ยนชื่อ-นามสกุลหลังทำบัตร อผศ. หรือผูกบัญชีธนาคาร*) | The 13-digit CID is immutable across legal name changes. If CID + DOB match DOPA active status, treat DOPA's current name as authoritative over an older name in WVO's file; if the registrant's submitted name differs from DOPA's current name beyond normalization, flag `REVIEW_IDENTITY_NAME_MISMATCH` rather than hard-failing permanently. |
| **E4** | **Expired physical national ID card vs. active civil registry status** (*บัตรประชาชนหมดอายุ แต่สถานะทะเบียนราษฎรปกติ / ผู้มีอายุ 70 ปีขึ้นไปบัตรตลอดชีพ*) | Eligibility depends on **Thai nationality, age/veteran status, and living civil-registry status**, NOT physical card expiry—especially as Thai citizens aged 70+ hold lifetime ID cards. Only if Paotang/DOPA requires Laser ID (`หลังบัตร`) check for anti-spoofing does card validity matter; otherwise active DOPA registry status governs. |
| **E5** | **Veterans who are also aged 60+** (*ทหารผ่านศึกที่มีอายุ 60 ปีขึ้นไป*) | Evaluate fastest/lowest-cost rule first (if DOPA check already confirms Thai national >= 60, applicant immediately qualifies for the 50% fare discount without waiting on a slow WVO batch/manual check!). Log `PASS_DUAL_ELIGIBLE` if both checks run, and issue **one** non-stacking 50% privilege. |
| **E6** | **Family members of veterans** (*ผู้ถือบัตรประจำตัวครอบครัวทหารผ่านศึก ชั้นที่ 1*) | Public OTP releases explicitly mention *ทหารผ่านศึกนอกประจำการ* (`https://www.otp.go.th/post/view/13799`), while WVO also issues Class 1 family cards (`https://thaiveterans.mod.go.th/`). System must separate `card_holder_type = VETERAN` vs `FAMILY_MEMBER` and enforce a configurable policy flag (`ALLOW_VETERAN_FAMILY_CLASS1`) without code changes. |
| **E7** | **13-digit numbers of foreigners, stateless persons, and naturalized Thais** (*เลข 13 หลักขึ้นต้นด้วย 0, 6, 7, 8*) | Persons without Thai nationality (`0`, `6`, `7`, or non-Thai `8`) must receive `FAIL_NON_THAI_NATIONAL`. **Critical rule:** the first digit is a **hint, not a decision** — persons granted Thai nationality after birth or with delayed registration can also hold `8xxxxxxxxxxxx` or `5xxxxxxxxxxxx` CIDs, so never block by prefix alone: the decision is DOPA's authoritative `nationality` field (`099` / `ไทย`), never the prefix. |

---

## 4. Manual-Review Workflow / กระบวนการตรวจสอบโดยเจ้าหน้าที่สำหรับกรณี ก้ำกึ่ง (Borderline Cases)

1. **Auto-Retry Before Human Queue (กรองเหตุขัดข้องทางเทคนิคก่อนส่งคน):**  
   Cases tagged `REVIEW_UPSTREAM_UNAVAILABLE` (DOPA/WVO timeout) enter an exponential-backoff retry queue (up to 6 hours / overnight window) before bothering human staff.
2. **Evidence Collection Only When Needed (ขอหลักฐานเฉพาะรายที่ติดปัญหา):**  
   Only applicants hitting `REVIEW_IDENTITY_NAME_MISMATCH`, `REVIEW_PARTIAL_DOB_BOUNDARY`, or `REVIEW_LEGACY_VETERAN_NO_CID` are prompted (via Paotang notification or OTP status page) to submit supporting proof (e.g., WVO ID card number/photo or name-change certificate *ใบสำคัญการเปลี่ยนชื่อ ช.3*).
3. **Role-Based Admin Queue for OTP / WVO Focal Points (ระบบหลังบ้านสำหรับเจ้าหน้าที่):**  
   - Authorised reviewers log in with MFA (ThaiID / SSO + TOTP).
   - Screen masks full CID (`1-xxxx-xxxxx-xx-4`) by default; unmasking requires clicking "View for verification" which writes an immutable audit entry (`viewer_id`, `case_id`, `timestamp`, `ip`, `reason`).
   - Reviewer selects `APPROVE` or `REJECT` from a fixed dropdown of reason codes + short note; high-risk overrides (e.g., overriding `REVIEW_LEGACY_VETERAN_NO_CID`) can require **Maker–Checker (2-person approval)** if OTP desires.
4. **Target SLA & Automatic Purge (ระยะเวลาดำเนินการและการลบไฟล์หลักฐาน):**  
   - Target resolution SLA: **<= 2 business days** (aligned with the 3-business-day G-Wallet clearing cycle).
   - Uploaded supporting document images are encrypted at rest and **automatically purged within 30 days** after final decision (retaining only the decision hash, reason code, and officer audit record).

---

## 5. Non-Functional Requirements / ข้อกำหนดด้านประสิทธิภาพและความมั่นคงปลอดภัย

| ID | Category | Requirement Specification (TH / EN) |
|---|---|---|
| **NFR-01** | **Response Time (เวลาตอบสนอง)** | **Real-time API:** internal processing latency `p95 <= 300 ms`, end-to-end including upstream DOPA/WVO call `p95 <= 1.5 s`, `p99 <= 3.0 s` (hard circuit-breaker timeout at `3.5 s` falling back to async queue). **Batch mode:** process `200,000` records within `<= 45 minutes` (`<= 2 hours` for `1,000,000` records). |
| **NFR-02** | **Availability (ความพร้อมใช้งาน)** | `>= 99.5%` monthly uptime (`>= 99.9%` during launch registration window 15 Dec 2569 – 15 Jan 2570); zero-downtime rolling deployments; graceful degradation to async queue if DOPA or WVO is down. |
| **NFR-03** | **Capacity & Surge Protection (การรองรับปริมาณงาน)** | Sustain `100 RPS` steady / `300 RPS` burst on API gateway (assuming launch surge on 15 Dec 2569) with rate limiting, mTLS authentication, and upstream request throttling so OTP never trips DOPA Linkage Center quotas. |
| **NFR-04** | **Audit Log & Non-Repudiation (บันทึกการตรวจสอบ)** | Append-only, tamper-evident audit log (hash-chained or WORM storage) recording `event_id`, `timestamp`, `actor/system_id`, `cid_hmac` (never plaintext CID/name in application or debug logs), `upstream_queried`, `decision`, `reason_code`. |
| **NFR-05** | **Data Minimisation & Retention (การเก็บข้อมูลเท่าที่จำเป็นและการลบทำลาย)** | Store only `cid_hmac`, `entitlement_status`, `entitlement_tier`, `verified_at`, and `expires_at` in OTP's operational table. Raw upstream DOPA/WVO payloads are processed **in-memory only** and discarded immediately. Entitlement records retained for scheme duration (`1 Jan – 31 Dec 2570`) + statutory financial/audit period (`[ASSUMPTION: 1–3 years per OTP/State Audit Office rules]`), enforced by an automated purge job with deletion receipts. |
| **NFR-06** | **Disaster Recovery (การกู้คืนระบบ)** | Daily encrypted backups in a domestic secondary zone in Thailand; **RPO <= 1 hour**, **RTO <= 4 hours**; at least one documented restore drill before production cutover. |
| **NFR-07** | **Security Baseline (มาตรฐานความปลอดภัย)** | TLS 1.3 + mutual TLS (mTLS) between KTB, OTP, DOPA, and WVO; AES-256-GCM encryption at rest; keys managed in KMS/HSM owned by OTP (never hardcoded); OWASP ASVS L2 verification and vulnerability scan with zero Critical/High findings prior to launch. |
