# The figures, read as rendered pages

Text extraction mangles every diagram in this study, so the four pages that decide the argument were
rendered at 130 dpi and read as images. This file records what they say. Everything here is read off
the rendered page, not inferred from the surrounding prose.

Source: `common-ticket-final-report.pdf` — สนข., *โครงการศึกษาจัดทำแผนการกำกับการบริหารจัดการระบบตั๋วร่วม*,
Final Report, แผนพัฒนาระบบฐานข้อมูลการเดินทางและค่าโดยสาร, กรกฎาคม 2566, AMP Consultants Ltd.
Rendered pages are in `../pages/`.

**Page numbering.** The report numbers its own pages by chapter (`1-10`, `2-4`, `3-10`, `4-2`); the
front matter uses roman numerals. Citations below give both: `PDF p.N / report page`.

---

## 1. ตารางที่ 2-2 — Functional Requirement ระบบตั๋วร่วม (PDF p.45 / report 2-4)

The ten functions, and which of the six levels must carry each. Transcribed cell by cell.

| # | Function | L1 Fare Media | L2 Front-end Card Processor | L2 Operator Station Computer | L3 Operator Central Computer | L4 Acquirer | L4 Issuer | L5 CCH | L6 FCCH |
|---|---|---|---|---|---|---|---|---|---|
| 1 | ระบบประมวลผลหลัก (Core Business Processing) | | | | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | ระบบจัดการบัตร (Card Management) | | ✓ | ✓ | | | ✓ | | |
| 3 | ระบบสินค้าและบริการ (Goods and Services) | | | | ✓ | ✓ | | | |
| 4 | ระบบจัดการอุปกรณ์ (Device Management) | | ✓ | ✓ | ✓ | | | | |
| 5 | ระบบจัดการโครงสร้างพื้นฐาน (Infrastructure Management) | | | | ✓ | ✓ | ✓ | ✓ | |
| 6 | ระบบการเงิน (Financial) | | | | | ✓ | | ✓ | ✓ |
| 7 | ระบบจัดการกระเป๋าเงินในบัตรโดยสาร (Purse Management) | | | ✓ | | | | ✓ | |
| 8 | **ระบบค่าโดยสารและส่วนลด (Fare and Rebates)** | | ✓ | | ✓ | | | ✓ | |
| 9 | ระบบการออกรายงาน (Report) | | | ✓ | ✓ | ✓ | ✓ | ✓ | |
| 10 | ระบบรักษาความปลอดภัย (Security) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

**Row 8 is the one that matters.** Fare and Rebates — the function that holds discount rules — is
required at the front-end card processor, at the operator's central computer, and at the **Central
Clearing House**. It is **absent from both halves of Level 4**. The issuer and the acquirer are not
required to carry it.

Row 3, Goods and Services — which the study describes as defining benefits (`การกำหนดสิทธิประโยชน์`),
managing loyalty, and handling benefit claims and complaints — sits at the operator's central
computer and at the **acquirer**, and nowhere else.

The figure's own note: current card-centric tickets will increasingly become ABT ticket media once
the common ticket and the common fare are complete (`บัตรโดยสารปัจจุบัน (บัตรแบบ Card-Centric) จะเปลี่ยนเป็นบัตรแบบ ABT มากขึ้น`).

---

## 2. รูปที่ 3.1-10 — Data Flow Diagram ระบบค่าโดยสารและส่วนลด (PDF p.73 / report 3-10)

Section 3.1.5 states the system consists of sub-functions such as fee management (Fare Policy), fare
and discount processing, and **การคำนวณค่าแทนการใช้สิทธิ์** — calculating compensation for the use of a
right. The diagram has four nodes:

- **1.1 จัดการค่าธรรมเนียม** — fee management
- **1.2 ประมวลผลค่าโดยสารและส่วนลด** — fare and discount processing
- **1.3 ระบบจัดการฐานข้อมูลกลาง** — central database management
- **1.7 คำนวณค่าแทนสิทธิ์** — **calculating compensation for rights**

Flows between them: fare and discount data and rights data (`ข้อมูลสิทธิ์`) into the central database;
refund data (`ข้อมูลการคืนเงิน`) and billing data (`ข้อมูลการเรียกเก็บ`) into fare and discount
processing; setting data (`ข้อมูล Setting`) into the central database and the rights-compensation
node.

**Node 1.7 is the mechanism.** A passenger's entitlement is not a discount the bank applies at the
gate. It is a compensation figure the clearing house calculates, so the operator that carried the
discount is made whole. That is a different object from a "discount flag", and it is the object the
17–45 scheme's 50% senior and veteran reduction actually needs.

---

## 3. รูปที่ 4-1 — แผนบูรณาการเพื่อการพัฒนาระบบตั๋วร่วม ABT (PDF p.87 / report 4-2)

The study's own roadmap, พ.ศ. 2565 → 2570. Read left to right:

| Year | Milestone |
|---|---|
| 2565 | ตั๋วร่วม บัตร cEMV — the common ticket on cEMV cards |
| 2566 | พระราชบัญญัติการบริหารจัดการระบบตั๋วร่วม; โครงสร้างอัตราค่าโดยสารร่วม และค่าธรรมเนียมการเงิน — the Act, and the common fare structure with financial fees |
| 2567 | มาตรฐานโครงสร้างข้อมูลฐานข้อมูลกลาง และโครงสร้างพื้นฐานการเชื่อมโยง; มาตรฐานโครงสร้างข้อมูลกลาง กับ e-Wallet; **ส่วนลดค่าโดยสารร่วมระบบ** — the central database and linkage standards, the e-Wallet standard, and cross-system fare discounts |
| 2568 | บริษัทบริหารจัดการระบบตั๋วร่วม — the common-ticket management company |
| 2569 | กองทุนส่งเสริมระบบตั๋วร่วม; ระบบตั๋วร่วม ABT สำหรับระบบรถไฟฟ้า; **ศูนย์บริหารจัดการรายได้กลาง (CCH/FCCH)** |
| 2570 | ระบบตั๋วร่วม ABT สำหรับทุกระบบขนส่งมวลชน — ABT common ticket for all mass transit |

Three footnotes qualify it: the cross-system discount depends on business agreement negotiations
(`ขึ้นอยู่กับการเจรจาข้อตกลงทางธุรกิจ`); the e-Wallet milestone assumes a communication standard between
e-Wallet and PromptPay; and the whole schedule may shift with the promulgation of the Act.

**The present year is 2569.** The study places the promotion fund, the ABT common ticket for rail, and
the CCH/FCCH itself in this year, and full ABT across all mass transit in 2570.

---

## 4. ตารางที่ 1.2-6 and รูปที่ 1.2-1 — personal data, and the Anonymous ID (PDF p.33 / report 1-10)

**What each operator stores about a person** (ตารางที่ 1.2-6):
เลขบัตรประชาชน 13 หลัก · ชื่อ · วันเดือนปีเกิด · เพศ · รหัสไปรษณีย์ · ภาษา (ไทย/อังกฤษ) · ที่อยู่ ·
เบอร์โทรศัพท์ · เบอร์โทรศัพท์มือถือ

**What the study requires instead.** The central database must be designed under พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล
พ.ศ. 2562 and พ.ร.บ.การรักษาความมั่นคงปลอดภัยไซเบอร์ พ.ศ. 2560, with an access log. And then the
sentence that decides the architecture:

> แนวคิดในการจัดทำข้อมูลการเดินทาง **ต้องไม่จัดเก็บข้อมูลเหล่านี้ในระบบ** แต่ต้องบันทึกเป็น **Anonymous ID**
> ซึ่งสร้างขึ้นขณะเกิดรายการในเวลานั้นๆ

The travel-data concept **must not store these personal data in the system**; it must record an
**Anonymous ID created at the moment the transaction occurs** — enough to know a journey happened and
to analyse travel rates, and nothing more.

Figure 1.2-1 shows the three layers this produces:

1. **Personal data held by each operator** — the nine fields above.
2. **Travel data held by each operator** — อายุ (age), เพศ (gender), entry date/time, entry location
   code (origin), exit location code (destination), and **Anonymous ID**.
3. **Transaction data sent to the CCH** — transaction date/time, transaction ID, service provider ID,
   CTC equipment ID, transaction amount, purse remaining value, RFU, remaining trip number,
   transaction location code, entry/exit date-time, entry/exit location codes, entry/exit equipment
   numbers, spare bit.

The CCH receives the journey, not the citizen. Age and gender stay behind at the operator.

---

## The four understandings these figures produce

**1. The discount is not the bank's job in the study's own architecture.** Fare and Rebates is
required at Levels 2, 3 and 5, and not at Level 4. A question about verifying entitlement "without
the bank that issues the card" is answered by the study's own functional matrix: the issuer is not
the layer that owns discount conditions.

**2. An entitlement is a compensation calculation, not a flag.** Node 1.7 (`คำนวณค่าแทนสิทธิ์`) means the
right is settled as money owed to the operator who carried the discount. A 50% senior or veteran
reduction is therefore a clearing-house calculation with an audit trail, not a property of a card.

**3. Identity and journey are deliberately separated.** Registration needs identity; the journey
does not. The study keeps the identity at the operator and gives the clearing house an Anonymous ID
created per transaction. Any design that pushes citizen identity into the transaction path is
departing from this study, and pays for it in PDPA exposure.

**4. The schedule has already arrived.** The study's roadmap puts the CCH/FCCH in 2569 — this year —
and ABT across all mass transit in 2570. The question of what สนข. can do without the issuing bank
is not a distant architecture question; it is a question about a layer the study scheduled for now.

## What these figures do not settle

- They do not say who runs the registration channel, or whether a non-bank may run it. The roadmap's
  2567 milestone shows an e-Wallet and PromptPay standard, and the CCH text says it links to
  `สถาบันการเงิน (Bank หรือ Non-Bank)` — a bank or a non-bank — but the figures do not resolve it.
- They do not describe the rights-registration data model. That is the `Register` and `Passenger`
  tables in the data dictionary, which are text, not figures.
- The 2567 "ส่วนลดค่าโดยสารร่วมระบบ" milestone is the closest the roadmap comes to cross-system
  discounts, and its footnote says it depends on business negotiation, not on law.
