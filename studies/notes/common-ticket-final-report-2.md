# Common Ticket (ระบบตั๋วร่วม) Final Report — Part 2 of 2 (PDF pp. 61–120)

## 1. Header

| Item | Value |
|---|---|
| Document | โครงการศึกษาจัดทำแผนการกำกับการบริหารจัดการระบบตั๋วร่วม — รายงานฉบับสมบูรณ (Final Report), แผนพัฒนาระบบฐานข้อมูลการเดินทางและค่าโดยสาร |
| Commissioning body | สำนักงานนโยบายและแผนการขนส่งและจราจร (สนข.) กระทรวงคมนาคม — Office of Transport and Traffic Policy and Planning, Ministry of Transport |
| Author | AMP Consultants Ltd. |
| Date | กรกฎาคม 2566 (July 2023) |
| PDF | `studies/common-ticket-final-report.pdf` (120 pages); text extract `studies/text/common-ticket-final-report.txt` (`pdftotext -layout`) |
| **This note covers** | **PDF pp. 61–120** (end of บทที่ 2, all of บทที่ 3, บทที่ 4, บทที่ 5, and the appendices). Pages 1–60 are covered by another agent's note. |

### How the report's own page labels map to PDF pages

The report prints a chapter-page label in the footer of every body page. Because the PDF is a
120-page export with no cover/TOC pages of its own, the mapping is a fixed offset per chapter:

| Report label | PDF page | Offset |
|---|---|---|
| `2-20`, `2-21` | 61, 62 | +41 |
| `บทที่ 3` (chapter divider, unnumbered) | 63 | — |
| `3-1` … `3-21` | 64 … 84 | **+63** (so `3-14` → PDF **77**) |
| `บทที่ 4` (chapter divider, unnumbered) | 85 | — |
| `4-1` … `4-3` | 86 … 88 | **+85** |
| `บทที่ 5` (chapter divider, unnumbered) | 89 | — |
| `5-1` … `5-3` | 90 … 92 | **+89** |
| `ภาคผนวก` (divider, unnumbered) | 93 | — |
| `ผ 1.1-1` | 95 | appendix numbering restarts at 1 |
| `ผ 1.2-1` … `ผ 1.2-7` | 97 … 103 | restarts at 1 |
| `ผ 2.6-1`, `ผ 2.6-2` | 105, 106 | restarts at 1 |
| `ผ 3.1-1` … `ผ 3.1-5` | 108 … 112 | restarts at 1 |
| `ผ 4.1-1` | 114 | restarts at 1 |
| `ผ 4.2-1` … `ผ 4.2-3` | 116 … 118 | restarts at 1 |
| Back cover (mojibake) | 119, 120 | — |

Appendix divider pages (`ภาคผนวก ผ 1.1` etc., PDF pp. 94, 96, 104, 107, 113, 115) carry no footer number.

**Note on the appendix numbering:** within PDF pp. 61–120 the appendix sequence runs
`ผ 1.1 → ผ 1.2 → ผ 2.6 → ผ 3.1 → ผ 4.1 → ผ 4.2`. There is **no `ผ 2.1`–`ผ 2.5` in this PDF**
(verified by search: no occurrence of `ผ 2.1`…`ผ 2.5` anywhere in pp. 61–120). Those appendices are
absent from this file — the export jumps straight from `ผ 1.2` to `ผ 2.6`. Do not assume their
content; it is not here.

### Extraction caveats (read this before quoting Thai)

- The PDF cover text is mojibake (broken font encoding). Body text extracts cleanly, **but Thai
  vowel and tone marks are intermittently corrupted** — e.g. `ค่าโดยสาร` is usually right but
  appears as `คาโดยสาร` 7 times in pp. 61–120 (vs 114 correct); `ส่วนลด` appears as `สวนลด`
  3 times (vs 15 correct); `ประกอบด้วย` is mangled to `ประกอบด1 ว ยฟE ง` 7 times. Thai terms in this
  note are given in correct orthography; where the corruption changes meaning, that is flagged.
- `pdftotext -layout` **mangles the wide Thai table cells** on pp. 97–103 (the `ผ 1.2-1` study-review
  table): columns interleave and the row order is unreliable. Contents of that table are
  therefore summarised at the level of *what was reviewed*, not quoted cell-by-cell.
- The large diagrams (pp. 61, 65, 67, 70, 71, 73, 74, 76, 87, 105–106) extract as scattered
  labels with no reliable geometry. Their **node names and data-flow labels are legible**; their
  **arrows, groupings and relative positions are not**. Where a diagram is the only source, that
  is stated.
- PDF pp. 109–112 are largely **image reproductions of example reports** (Scottish Transport
  Statistics, a Jakarta pulse-lab station table, a Ministry of Health social-distancing chart,
  BTS annual-report charts). Only the axis labels and figure captions extract.

---

## 2. CCH and FCCH functions

### 2.1 The two centres

- **ศูนย์บริหารจัดการรายได้กลาง (Central Clearing House : CCH)** is described as "หัวใจสำคัญของระบบตั๋วร่วม" —
  the heart of the common-ticket system. It stores and manages revenue and settlement, and links
  each operator's central computer, each financial institution ("สถาบันการเงิน (Bank หรือ Non-Bank)"),
  and the regulator (p. 64).
- **ศูนย์บริหารจัดการรายได้กลางด้านการเงิน (Financial Central Clearing House : FCCH)** exists
  as a *separate* centre at Level 6 (p. 61).

**The decisive split (p. 62, restated p. 66 and p. 91):**

FCCH "ระดับที่ 6 ประมวลผลเฉพาะข้อมูล ABT Ticket Media (รวมทั้งบัตร cEMV) เท่านั้น ส่วนฐานข้อมูล
(Central Database) นั้นจัดเก็บอยู่ที่ศูนย์บริหารจัดการรายได้กลาง (CCH)"

i.e. **FCCH processes only ABT Ticket Media data (including cEMV cards); the Central Database
stays in CCH.** The stated reason for the split (p. 66) is that "กรรมวิธีการประมวลผลและการพัฒนา
ระบบโปรแกรมต่างกัน รวมทั้งปริมาณข้อมูลที่เข้ามาในแต่ละวันมีจำนวนมาก" — different processing
methods and program development, plus large daily data volumes — so separating them creates
efficiency, faster error-finding and easier maintenance, and lets new operators be added (p. 66).
p. 91 adds the governance reason: ABT and cEMV "ต้องการความปลอดภัยในระดับสูง และต้องมีการรับรองจาก
EMVCo จึงควรแยก FCCH ออกต่างหากจาก CCH เพื่อความสะดวกในการบริหารจัดการ".

### 2.2 CCH — Level 5, seven systems (list at p. 66)

| # | System (Thai / English) | What it does | Page |
|---|---|---|---|
| 1 | ระบบประมวลผลหลัก (Core Business Processing System) | Two subsystems: (a) ระบบรับและตรวจสอบข้อมูลตามมาตรฐานกลาง and (b) ระบบจัดการฐานข้อมูลกลาง (CCH Database). Detail in §3 below. | p. 66; detail pp. 68–69 |
| 2 | ระบบจัดการโครงสร้างพื้นฐาน (Infrastructure Management System) | Device configuration, receipt and approval of configuration data, hardware maintenance, system-software maintenance, internal/external network management. Sub-functions 1.11.1–1.11.5 (data: ข้อมูลอุปกรณ์, ข้อมูลสถานี, maintenance records for Hardware / System Software / Network). | p. 70 (Fig 3.1-6) |
| 3 | ระบบการเงิน (Financial System) | Checks transactions received from operators are correct, then prepares the transaction summary, **การหักบัญชี (Clearing)** and **การชำระดุล (Settlement)** between operators after each day-end. Five sub-functions (p. 70): (1) ตรวจสอบความถูกต้องของรายการ; (2) จัดสรรค่าโดยสารให้ผู้ประกอบการที่เกี่ยวข้องตามข้อตกลงการจัดสรรค่าโดยสาร/ค่าแรกเข้าระหว่างผู้ประกอบการ; (3) สรุปยอดรายการธุรกรรมรายวันเพื่อใช้ในการชำระดุล; (4) คำนวณยอดชำระดุลสำหรับผู้ให้บริการแต่ละรายตามข้อตกลงการชำระดุล; (5) คำนวณค่าบริการเพื่อเรียกเก็บจากผู้ประกอบการ. Two separate DFDs: for current cards (Fig 3.1-7) and for ABT/cEMV (Fig 3.1-8). | pp. 70–71 |
| 4 | ระบบจัดการกระเป๋าเงินในบัตรโดยสาร (Purse Management System) | Sub-functions: กำหนดวงเงินใช้งาน, กระทบยอดทางการเงินไปยังธนาคาร, จัดการรายการที่ผิดพลาด (1.6.1–1.6.3). cEMV users must **register** so data is held at CCH — registration is via a **Website**, and the passenger data is sent to the **Operator** to verify the cEMV holder at each **Gate**. Top-up into an ABT Account (or via an e-Money provider) has **three channels**: (1) Loading Agent (e.g. Kiosk, Operator, 7-Eleven), (2) Online Top Up (Debit Card e-Wallet or Mobile Banking), (3) Auto Top Up (Debit Card / Credit Card). Pay-off: the CCH database keeps per-trip travel history and fare, and the passenger can log in to check it on the Website. | p. 72 (Fig 3.1-9) |
| 5 | **ระบบค่าโดยสารและส่วนลด (Fare and Rebates System)** | Sub-functions (Fig 3.1-10): 1.7.1 **จัดการค่าธรรมเนียม (Fare Policy)**; 1.7.2 **ประมวลผลค่าโดยสารและส่วนลด**; 1.7.3 **คำนวณค่าแรกเข้าเมื่อเดินทางข้ามระบบหรือเปลี่ยนเส้นทาง** (first-leg fare when travelling across systems or changing route). Inputs: Setting, fare-and-rebate data, Passenger, travel data. Also stated at p. 61. | pp. 61, 66, 73 |
| 6 | ระบบการออกรายงาน (Report System) | Builds and sends reports automatically on a set schedule; a system administrator configures report creation, delivery (e.g. by e-mail) and frequency (daily / monthly / yearly). Sub-functions 1.8.1 ตั้งค่าออกรายงาน, 1.8.2 ออกรายงาน. Also stated at p. 61. | pp. 61, 66, 73–74 (Fig 3.1-11) |
| 7 | **ระบบรักษาความปลอดภัย (Security System)** | Essential for data exchange between external agencies and CCH/FCCH over the Internet, which is exposed to hackers. Two mandated controls: (1) **การรับส่งข้อมูลที่เข้าและถอดรหัส (Encryption/Decryption)**; (2) **การกำหนดสิทธิ์การเข้าถึงระบบในแต่ละกลุ่มผู้ใช้งาน (User/User Group)**, with **Firewall** and a **Demilitarized Zone (DMZ)** so unauthorised parties cannot enter. Applications must be built to the **OWASP** standard. Sub-functions visible in the DFD: ตั้งค่าระบบรักษาความปลอดภัย, จัดการผู้ใช้งาน (User). Also stated at p. 61. | pp. 61, 66, 74 (Fig 3.1-12) |

Supporting statements:

- CCH/FCCH computers must be designed for stability across **Hardware, System Software, Application
  Software, Database, Network and Communication, and Security System**, and must have **at least one
  Disaster Recovery Site (DR Site)** to guard against system failure or attack, because they must
  carry very large volumes of Transaction Data (p. 66).
- To support ABT Ticket Media, the operator AFC systems must be upgraded (Level 2: card readers and
  operator station computers; Level 3: operator central computer), and CCH (Level 5) and FCCH
  (Level 6) developed, **with a central database in CCH** as a precondition (p. 62).

### 2.3 FCCH — Level 6, three systems (pp. 61–62)

| # | System (Thai / English) | What it does | Page |
|---|---|---|---|
| 1 | ระบบประมวลผลหลัก (Core Business Processing System) | Manages cEMV card data: การตรวจสอบและการจัดการข้อมูลรายการ, การรับรายการข้อมูล, การตรวจสอบความถูกต้องของรายการข้อมูล, การสรุปรายการข้อมูล, การประมวลผลรายการข้อมูล, การจัดการข้อมูลเมื่อสิ้นสุดวัน, การนำกลับรายการข้อมูลที่ผิดพลาด. | p. 61 |
| 2 | ระบบการเงิน (Financial System) | การสร้างรายการชำระดุลผู้ให้บริการแก่ผู้รับบัตร (Acquirer), การสร้างรายการชำระดุลให้ผู้ออกบัตร, การกระจายข้อมูลชำระดุล, การคำนวณค่าธรรมเนียม, การประมวลผลตอนสิ้นวัน, การบริหารเงินสด, การกระทบยอดบัญชี, การล้างยอดธุรกรรม, การกระทบยอดธุรกรรมเงินสด, การตรวจสอบรายการทางการเงิน. | p. 62 |
| 3 | ระบบรักษาความปลอดภัย (Security System) | Same function set as the CCH Security System (p. 61): การจัดการข้อมูลรหัสผู้ใช้งาน, การจัดการข้อมูลบัญชีผู้ใช้, การจัดการเรื่องสิทธิเข้าใช้งาน, การรับรหัสผู้ใช้งาน, การตรวจสอบสิทธิการเข้าใช้งานระบบ, การดำเนินการตามกฎความปลอดภัยระบบ. | p. 62 |

**FCCH sits between CCH and the financial institutions**: Fig 2.6-1 (p. 62) shows a dashed two-way CCH link into FCCH core processing and a separate Payment Gateway input. The financial and security systems within FCCH lead to the Financial Organisation through the local/internet network.

---

## 3. The data dictionary, table by table

**Framing (p. 77).** พจนานุกรมข้อมูล (Data Dictionary) sets out, per Entity/Data Table:
(1) Data Table name, (2) description of how the table's data is used, (3) Attribute Name,
(4) Data Type, (5) Description. **PK** marks a Key Attribute / Primary Key linking Entities.
The names are set as a *central standard*; after vendor selection they must be converted to the
chosen DBMS (Oracle vs MS SQL Server) at Detailed Design. **Multivalued** attributes are named but
deliberately left unresolved ("ต้องลงรายละเอียดในขั้นตอนของการทำ Detailed Design").

**The 17 tables** are introduced by ตารางที่ 3.2-1 / Fig 3.2-1 (ERD, p. 75) and repeated as the
16 data domains of the Central Database (p. 69). §3.3.1–§3.3.17 run PDF pp. 77–84.

### 3.3.1 Station — ตารางข้อมูลสถานี (p. 77, ตารางที่ 3.3-1)
**Purpose:** stations of transit operators where passengers enter and exit to use transport —
MRT stations, rail stations, bus terminals, bus stops, piers, toll booths. ขสมก. may also fit
card readers on buses, naming the bus stop, so that distance-based fares can be computed.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอบการขนส่ง |
| 2 | Station ID | PK | Character | รหัสสถานี |
| 3 | Station Name | | Character | ชื่อสถานี |
| 4 | Station Type | | Character | ประเภทสถานี เช่น สถานีรถไฟฟ้า สถานีรถไฟ สถานีขนส่งผู้โดยสาร ป้ายรถโดยสารประจำทาง ท่าเรือ ด่านเก็บเงินทางพิเศษ |

### 3.3.2 Gate — ตารางข้อมูลประตู (p. 78, ตารางที่ 3.3-2)
**Purpose:** gates used to scan cards in/out at operator stations. Some station types have no
Gate, and then nothing is recorded in this table.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอบการขนส่ง |
| 2 | Station ID | PK | Character | รหัสสถานี |
| 3 | Gate ID | PK | Character | รหัสประตู |
| 4 | Gate Name | | Character | ชื่อประตู |
| 5 | Gate Type | | Character | ประเภทประตู |
| 6 | SAM | | Multivalued | รหัสความปลอดภัย (Secure Access Module – SAM Slot) ที่ติดตั้งภายในประตู — more than one may be installed per gate |

### 3.3.3 O-D Transaction — ตารางข้อมูลการเดินทาง (p. 78, ตารางที่ 3.3-3)
**Purpose:** each operator sends passenger journey data to the CCH per the agreed frequency
(e.g. once or several times a day) as a **batch**, encrypted per a shared format. One record =
one passenger trip (origin→destination), e.g. MRT in at one station's gate and out at another's;
bus boarding at one stop and alighting at another; ferry; entering and leaving a toll booth.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอบการขนส่ง |
| 2 | Card ID | PK | Character | หมายเลข Card |
| 3 | Token ID | PK | Character | หมายเลขโทเค็น (Token) |
| 4 | Station ID Entrance | PK | Character | รหัสสถานีที่ผู้โดยสารเข้า |
| 5 | Gate ID Entrance | | Character | รหัสประตูทางเข้า (กรณีไม่มี Gate ไม่ต้องระบุ) |
| 6 | Entrance Date Time | PK | DateTime | วันที่และเวลาที่เข้า Station/Gate (กรณีไม่มี Gate ให้ใช้เวลาที่บันทึกเมื่อสแกนบัตรโดยสารเข้าสถานี) |
| 7 | Station ID Exit | | Character | รหัสสถานีที่ผู้โดยสารออก |
| 8 | Gate ID Exit | | Character | รหัสประตูทางออก (กรณีไม่มี Gate ไม่ต้องระบุ) |
| 9 | Exit Date Time | | DateTime | วันที่และเวลาที่ออกจาก Station/Gate (กรณีไม่มี Gate ให้ใช้เวลาที่บันทึกเมื่อสแกนบัตรโดยสารออกสถานี) |

### 3.3.4 Card — ตารางข้อมูลบัตรโดยสาร (p. 79, ตารางที่ 3.3-4)
**Purpose:** the fare cards registered by each passenger. (Note: this is the *current,
card-centric* card register, not the ABT account.)

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Card ID | PK | Numeric | หมายเลขบัตรโดยสาร |
| 2 | Issuer ID | PK | Character | รหัสผู้ออกบัตร |
| 3 | Card Type | | Character | ประเภทบัตร เช่น Reserved, Standard, Staff, Senior, Veteran, Disable, Child, Student, Low Income |
| 4 | Issued Date | | Date | วันที่ออกบัตร |
| 5 | Expiry Date | | Date | วันที่หมดอายุ |
| 6 | Card Structure | | Multivalued | โครงสร้างบัตรที่มีหลากหลาย (ต้องลงรายละเอียดในขั้นตอนของการทำ Detailed Design) |
| 7 | Card Status | | Character | สถานะบัตร เช่น Un-initialized, Initialized, Issued, Refunded, Replaced, Non-recycled, Lost/Stolen/Blacklist, Expired, Idle, Invalid |

### 3.3.5 Issuer — ตารางข้อมูลผู้ออกบัตร (p. 79, ตารางที่ 3.3-5)
**Purpose:** *"ผู้ออกบัตรในรูปแบบ ABT (เช่น บัตร cEMV หรือ e-Wallet) รวมถึงบัญชีใน Smartphone
ที่ประยุกต์ใช้ NFC หรือ QR Code"* — the issuer **in the ABT form** (cEMV card, e-Wallet, or an
account inside a smartphone using NFC or QR Code). **This is the pivotal row for the
operating-without-the-issuing-bank question: the Issuer is defined by the medium it issues,
not by being a bank.**

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Issuer ID | PK | Character | รหัสผู้ออกบัตร |
| 2 | Issuer Name | | Character | ชื่อผู้ออกบัตร |
| 3 | Issuer Type | | Character | ประเภทผู้ออกบัตร |

### 3.3.6 Log — ตารางข้อมูล Log (p. 80, ตารางที่ 3.3-6)
**Purpose:** usage logs for internal CCH users *and* for passengers who log in to the Website to
check their travel history and fares. Required under **มาตรา 26 พระราชบัญญัติว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ พ.ศ. 2560** (traffic data kept ≥ 90 days; up to two years if ordered; penalty up to ฿500,000 — footnote 1, p. 80).

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Log ID | PK | Number | LOG ID |
| 2 | User | | Character | รหัสผู้ใช้งานภายใน หรือรหัสผู้โดยสาร |
| 3 | Date Time Login | | DateTime | วันที่เวลาที่เข้าใช้งานระบบ |
| 4 | Date Time Logout | | DateTime | วันที่เวลาที่ออกจากระบบ |
| 5 | User Activity | | Multivalued | กิจกรรมที่ผู้ใช้งานภายในเข้าใช้งาน เช่น Insert, Update, Delete Record (ต้องลงรายละเอียดใน Detailed Design) |
| 6 | URL | | Character | Website ที่อนุญาตให้ผู้โดยสารเข้าใช้งาน |
| 7 | URL Activity | | Multivalued | กิจกรรมที่ผู้โดยสารเข้าใช้งานใน Website (Detailed Design) |
| 8 | Error Data | | Multivalued | Error Data ที่เกิดขึ้นภายในระบบ (Detailed Design) |

### 3.3.7 Operator — ตารางข้อมูลผู้ประกอบการขนส่ง (p. 80, ตารางที่ 3.3-7)
**Purpose:** the transit operators in the common-ticket system.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอบการขนส่ง |
| 2 | Operator Name | | Character | ชื่อผู้ประกอบการขนส่ง |
| 3 | Operator Address | | Character | ที่อยู่ผู้ประกอบการขนส่ง |
| 4 | Operator Type | | Multivalued | ประเภทผู้ให้บริการ เช่น รถไฟฟ้า รถโดยสารประจำทาง เรือโดยสาร (รายละเอียดจะมี Table เชื่อมโยงเพิ่มเติมใน Detailed Design) |

### 3.3.8 Fare Rebate — ตารางข้อมูลค่าโดยสารและส่วนลด (p. 81, ตารางที่ 3.3-8)
**Purpose:** fare-structure and rebate structure per operator, differing by transport mode and
subject to change as the common-ticket system develops. Used to compute revenue allocation to
each operator. Study says further study is needed at Detailed Design.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอบการขนส่ง |
| 2 | Fare Structure | | Multivalued | โครงสร้างอัตราค่าโดยสาร — needs additional structure and linked tables (Detailed Design) |
| 3 | Rebate Structure | | Multivalued | โครงสร้างส่วนลด — needs additional structure and linked tables (Detailed Design) |

### 3.3.9 Setting — ตารางข้อมูล Setting (p. 81, ตารางที่ 3.3-9)
**Purpose:** system configuration used as defaults by the various subsystems; to be detailed at
Detailed Design once Hardware and Software are chosen.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Setting ID | PK | Number | รหัสการตั้งค่า |
| 2 | Schedule Task | | Time | ตั้งค่าเวลาในการรับข้อมูลจากผู้ประกอบการ O-D Transaction |
| 3 | Schedule Task | | Time | ตั้งค่ารอบของการตัดเงินบัตร cEMV Transaction |
| 4 | Schedule Report | | Time | ตั้งค่าเวลาสำหรับออกรายงาน |
| 5 | Encryption Setting Key | | Multivalued | Encryption Setting Key สำหรับการเข้าและถอดรหัสข้อมูล ตามข้อตกลงที่ต้องกำหนดเป็นมาตรฐาน (Detailed Design) |
| 6 | Security Setting | | Multivalued | ตั้งค่าระบบรักษาความปลอดภัย (Detailed Design) |
| 7 | Device Setting | | Multivalued | ตั้งค่าอุปกรณ์ (Detailed Design) |
| 8 | Subsidy Structure | | Multivalued | โครงสร้างเงินชดเชยและค่าแรกเข้า ที่นำมาใช้คำนวณรายการรับการชำระดุล (Settlement) ของแต่ละผู้ประกอบการขนส่ง (Detailed Design) |

### 3.3.10 Passenger — ตารางข้อมูลผู้เดินทาง (p. 82, ตารางที่ 3.3-10)
**Purpose:** passengers registered in the system. (Note: this is *not* the ABT account; the
ABT account is §3.3.17.)

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Account ID | PK | Character | หมายเลขบัญชีผู้โดยสาร |
| 2 | Card ID | PK | Numeric | หมายเลขบัตรโดยสาร — ผู้โดยสาร 1 คน อาจมีบัตรได้หลายประเภท |
| 3 | Passenger Type | | Character | ประเภทผู้โดยสาร เช่น บุคคลทั่วไป, นักเรียน นักศึกษา, ผู้สูงอายุ, เด็ก |

### 3.3.11 User — ตารางข้อมูลผู้ใช้งาน (p. 82, ตารางที่ 3.3-11)
**Purpose:** internal system users.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | User ID | PK | Character | รหัสผู้ใช้งาน (User) |
| 2 | Password | | Character | รหัสผ่านสำหรับเข้าใช้งานระบบ (Encryption) |
| 3 | User Name | | Character | ชื่อผู้ใช้งาน |
| 4 | Group | | Multivalued | กลุ่มผู้ใช้งาน ตามนโยบายการรักษาความปลอดภัยในการเข้าใช้งานระบบ ที่หน่วยงานกำหนดขึ้น (Detailed Design) |
| 5 | Role | | Multivalued | บทบาทหน้าที่ ตามนโยบายการรักษาความปลอดภัย (Detailed Design) |
| 6 | Permission | | Multivalued | การกำหนดให้เข้าใช้งาน ตามนโยบายการรักษาความปลอดภัย (Detailed Design) |

### 3.3.12 Acquirer — ตารางข้อมูลผู้ให้บริการแก่ผู้รับบัตร (p. 82, ตารางที่ 3.3-12)
**Purpose:** the acquirer serving each transit operator's cards, connected to the CCH in order
to receive settlement instructions.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Acquirer ID | PK | Character | รหัสผู้ให้บริการแก่ผู้รับบัตร (Acquirer) |
| 2 | Operator ID | | Multivalued | รหัสผู้ประกอบการขนส่ง — 1 Operator อาจมีได้มากกว่า 1 Acquirer และ 1 Acquirer อาจมีได้มากกว่า 1 Operator (ต้องไปทำตารางข้อมูลเชื่อมโยงเพิ่มเติมใน Detailed Design) |
| 3 | Acquirer Name | | Character | ชื่อผู้ให้บริการแก่ผู้รับบัตร |
| 4 | Acquirer Type | | Character | ประเภทผู้ให้บริการแก่ผู้รับบัตร |

### 3.3.13 Financial — ตารางข้อมูลการเงิน (p. 83, ตารางที่ 3.3-13)
**Purpose:** produced by calculating from O-D Transaction data, to produce reports for
**การหักบัญชี (Clearing)** and **การชำระดุล (Settlement)** after each day-end, and to
allocate revenue to operators. More detail required at Detailed Design.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Operator ID | PK | Character | รหัสผู้ประกอยการขนส่ง |
| 2 | Transit Link ID | PK | Character | รหัสการให้บริการในระบบ ABT |
| 3 | Fare Structure | | Multivalued | โครงสร้างอัตราค่าโดยสาร ตามโครงสร้างของแต่ละผู้ประกอบการขนส่ง (Detailed Design) |
| 4 | Rebate Structure | | Multivalued | โครงสร้างส่วนลด ตามโครงสร้างของแต่ละผู้ประกอบการขนส่ง (Detailed Design) |
| 5 | Transit Link | | Multivalued | โครงสร้างข้อมูล (Transit Link Structure) ที่เตรียมไว้เพื่อเชื่อมกับข้อมูลผู้ให้บริการ e-Money |
| 6 | Income Allocation | | Multivalued | สัดส่วนการจัดแบ่งรายได้ตามข้อตกลง (Detailed Design) |
| 7 | Transit Link | | Multivalued | โครงสร้างข้อมูล (Transit Link Structure) ที่เตรียมไว้เพื่อเชื่อมกับข้อมูล ABT Account |
| 8 | Clearing | | Multivalued | การกำหนดรายการหักบัญชี (Detailed Design) |
| 9 | Settlement | | Multivalued | รายการรับการชำระดุล (Detailed Design) |
| 10 | Fine Rate | | Multivalued | ยอดเงินค่าปรับที่เกิดขึ้น (Detailed Design) |

### 3.3.14 Infrastructure — ตารางข้อมูลจัดการโครงสร้างพื้นฐาน (p. 83, ตารางที่ 3.3-14)
**Purpose:** device configuration, receipt and approval of configuration data, hardware
maintenance, system-software maintenance, internal/external network management.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Owner ID | PK | Character | รหัสเจ้าของอุปกรณ์ |
| 2 | Device ID | PK | Character | รหัสอุปกรณ์ |
| 3 | Device Name | | Character | ชื่ออุปกรณ์ |
| 4 | Device Type | | Character | ประเภทอุปกรณ์ |
| 5 | Device Model | | Character | ชื่อรุ่นอุปกรณ์ |
| 6 | Start Date | | DateTime | วันที่ติดตั้งอุปกรณ์ |
| 7 | End Date | | DateTime | วันที่เลิกใช้งานอุปกรณ์ |
| 8 | Serial No | | Character | หมายเลขอุปกรณ์ |
| 9 | Device Status | | Character | สถานะของอุปกรณ์ |

### 3.3.15 Register — ตารางข้อมูลผู้ลงทะเบียน (p. 84, ตารางที่ 3.3-15)
**Purpose:** registration records for passengers who want to use a card in the ABT system, e-Wallet,
or cEMV card. Because the CCH database holds their per-trip travel history and fare, the
passenger can log in and check it via the **Website**.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Account ID | PK | Character | หมายเลขบัญชีผู้โดยสาร |
| 2 | Register Name | | Character | ชื่อผู้โดยสาร |
| 3 | Birth Date | | Date | วันเดือนปีเกิด (กรณีได้รับส่วนลด) |
| 4 | Register Date | | DateTime | วันที่เวลาที่ลงทะเบียน |
| 5 | Mobile No | | Character | หมายเลขโทรศัพท์เคลื่อนที่ของผู้โดยสาร |
| 6 | EMail Address | | Character | อีเมล์ของผู้โดยสาร |

### 3.3.16 e-Money — ตารางข้อมูลผู้ให้บริการ e-Money (p. 84, ตารางที่ 3.3-16)
**Purpose:** e-money records of customers of participating e-Wallet providers — **TrueMoney
Wallet, Rabbit LINE Pay, GrabPay Wallet, AirPay, เปาตัง** etc. Provides financial services
for transit members using e-Wallet devices such as Mobile NFC and QR Code. The table links to
the e-Wallet provider when the customer registers, and to deduct the amount when they use
transport.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Account ID | PK | Character | หมายเลขบัญชีผู้โดยสาร |
| 2 | Transit Link ID | | Character | รหัสการให้บริการในระบบ ABT |
| 3 | e-Money Name | | Character | ชื่อผู้ให้บริการ e-Wallet |
| 4 | Service Type | | Character | ประเภทการให้บริการ |
| 5 | Transit Link | | Multivalued | โครงสร้างข้อมูล (Transit Link Structure) ที่เตรียมไว้เพื่อเชื่อมกับข้อมูลการเงิน (Financial) |

### 3.3.17 ABT Account — ตารางข้อมูล ABT Account (p. 84, ตารางที่ 3.3-17)
**Purpose:** *"ตารางข้อมูลผู้โดยสารที่ลงทะเบียนในระบบ ABT (Account-Based Ticketing) ซึ่งเชื่อมกับ
Software ที่อาจจัดหาหรือพัฒนาขึ้นเองในอนาคต"* — the ABT-registered passenger's account,
tied to software that may be procured or developed in future.

| # | Attribute | Key | Type | Description |
|---|---|---|---|---|
| 1 | Account ID | PK | Character | หมายเลขบัญชีผู้โดยสาร |
| 2 | Transit Link ID | | Character | รหัสการให้บริการในระบบ ABT |
| 3 | Amount | | Numeric | จำนวนเงินที่คงเหลือในบัญชีของผู้โดยสาร |
| 4 | Service Type | | Multivalued | ประเภทการให้บริการ (Detailed Design) |
| 5 | Transit Link | | Multivalued | โครงสร้างข้อมูล (Transit Link Structure) ที่เตรียมไว้เพื่อเชื่อมกับข้อมูลการเงิน (Financial) |

### 3.4 ERD and its notation (pp. 75–76)

- Fig 3.2-1 (p. 75) is the **abridged** Entity Relationship of the travel-and-fare database,
  showing the 17 entities in a central box: Gate, Card, Issuer, Station, O-D Transaction, Operator,
  Passenger, Fare Rebate, Setting, Log, Financial, Acquirer, Infrastructure, User, ABT Account,
  e-Money, Register.
- ตารางที่ 3.2-1 (p. 75) is the notation legend: **Entity** = a data table with attributes;
  **Associative Entity** = a relationship between more than one Entity and a link to external
  systems; **Relationship** = between two or more Entities via key attributes; **Key Attribute**
  drawn in red; **Attribute** in black = ordinary data; **Multivalued Attributes** = attributes that
  may hold several values (detail deferred to §3.3).
- Fig 3.2-2 (p. 76) is the **conceptual** ERD. Attribute labels are extractable; the geometry is
  not. Reading the labels: `Operator` (Operator ID, Operator Name, Operator Address, Operator Type);
  `Station` (Station ID, Station Name, Station Type); `Gate` (Gate ID, Gate Name, Gate Type, SAM);
  `Card` (Card ID, Card Type, Issued Date, Expiry Date, Card Status, Card Structure); `Issuer`
  (Issuer ID, Issuer Name, Issuer Type); `O-D Transaction` (Account ID, Token ID, Card ID,
  Exit Date Time, Entrance Date Time, Station ID Exit / Entrance, Gate ID Exit / Entrance);
  `Log` (Log ID, Date Time Login, Date Time Logout, Error Data, URL, URL Activity, User Activity);
  `User` (User ID, Password, User Name, Group, Role, Permission); `Setting` (Setting ID,
  Schedule Task, Schedule Report, Encryption Setting Key, Security Setting, Device Setting);
  `Fare Rebate` (Fare Structure, Rebate Structure, Subsidy Structure, Fine Rate);
  `Acquirer` (Acquirer ID, Acquirer Name, Acquirer Type); `Financial` (Fare Structure, Rebate
  Structure, Transit Link, Income Allocation, Clearing, Settlement, Fine Rate);
  `Infrastructure` (Owner ID, Device ID, Device Name, Device Type, Device Model, Start Date,
  End Date, Serial No, Device Status); `Register` (Account ID, Register Name, Birth Date,
  Register Date, Mobile No, EMail Address); `e-Money` (Account ID, Transit Link ID, e-Money Name,
  Service Type, Transit Link); `ABT Account` (Account ID, Transit Link ID, Amount, Service Type,
  Transit Link); plus a `Passenger` box (Card ID, Passenger Type, Group, Role) and a
  `Transit Link` associative structure. **The diagram's card number is drawn in a large box
  (Card, Gate, Station, Issuer, User, Log, Schedule Task, Schedule Report, cEMV Transaction,
  O-D Transaction, Setting, Fare Rebate, Acquirer, Financial, Infrastructure, Register, e-Money,
  ABT Account) but the relationship lines are not recoverable from the text layer.**

### 3.5 The Central Database's 16 data domains (p. 69)

The CCH Database (Fig 3.1-5) is described as holding both **structured** (tables, relational) and
**unstructured** (text, images) data, continuously added to, edited and deleted; it must be highly
stable and secure, with **Backup and Restore** capability; it is to be Big-Data capable. The
domains listed are: ข้อมูลการเดินทาง (travel), ข้อมูล Operator, ข้อมูลสถานี, ข้อมูลผู้เดินทาง,
ข้อมูลบัตรโดยสาร, ข้อมูลผู้ลงทะเบียน, ข้อมูลการเงิน, ข้อมูลค่าโดยสารและส่วนลด, ข้อมูลผู้ออกบัตร (Issuer),
ข้อมูลผู้ให้บริการแก่ผู้รับบัตร (Acquirer), ข้อมูลผู้ให้บริการ e-Money, ข้อมูล ABT Account,
ข้อมูลผู้ใช้งาน (User), ข้อมูลอุปกรณ์, ข้อมูล Settings, ข้อมูล Log. Split into
**Master Data** (travel data with current cards; Passenger; Operator; Acquirer; Issuer;
e-Money provider; User; Settings; Register) and **Transaction Data** (travel data with ABT Ticket
Media and cEMV cards; Financial; Log; Infrastructure) (p. 69).

---

## 4. The development plan (บทที่ 4, PDF pp. 85–88)

### 4.1 Preconditions (p. 86)

- The plan depends on external factors: **budget approval** for the ABT common-ticket system
  (public budget, administered by บริษัทบริหารจัดการระบบตั๋วร่วม — Common Ticket Company, CTC),
  and **upgrading operators' Automatic Fare Collection (AFC)** systems to support ABT Ticket Media
  (supported by กองทุนส่งเสริมระบบตั๋วร่วม — the common-ticket subsidy fund). **If the
  พระราชบัญญัติการบริหารจัดการระบบตั๋วร่วม and the establishment of the fund are not
  successful, state agencies must find budget by themselves** (p. 86).
- The approach comprises: developing the **e-Wallet communication standard**; negotiating business
  agreements between **CTC** and the operators; developing **ABT Ticket Media**; developing the
  travel-and-fare database of **CCH and FCCH**; obtaining **EMV / PCI DSS** certification; and
  launching services (p. 86).
- **Ownership (p. 86):** the body responsible for developing and maintaining the CCH and the
  travel-and-fare database is **CTC (บริษัทบริหารจัดการระบบตั๋วร่วม)**, newly established and
  supervised by สนข. (สำนักงานนโยบายและแผนการขนส่งและจราจร), Ministry of Transport. Operators
  are responsible for upgrading their own AFC systems and arranging travel-and-fare data as
  สนข. specifies. **CCH/FCCH investment budget comes from the annual budget allocation** (แผนผินดิน),
  detailed in ภาคผนวก ผ 4.1.
- Two procurement projects: **(1)** a consultant to run the selection of contractors and supervise
  installation of the CCH, and **(2)** purchase-and-install of the CCH system — detailed in
  ภาคผนวก ผ 4.2 (p. 86).

### 4.2 Two phases and the timeline (p. 86)

| Phase | Scope | Duration |
|---|---|---|
| ระยะที่ 1 | ระบบตั๋วร่วม ABT สำหรับระบบรถไฟฟ้า (ABT common ticket for the MRT) | ≈ **21 months** |
| ระยะที่ 2 | ระบบตั๋วร่วม ABT สำหรับทุกระบบขนส่งมวลชน (for all modes) | ≈ **27 months** |

The two phases **can proceed in parallel**; total development ≈ **27 months** (p. 86).
Per ตารางที่ 4-1 (p. 88) the plan spans **พ.ศ. 2565 – พ.ศ. 2570** (Q-by-Q columns).

### 4.3 Who must agree, and who must approve (ตารางที่ 4-1, p. 88)

The plan's seven rows carry a responsible-body column and footnotes naming who must sign off:

| # | Activity | Responsible |
|---|---|---|
| 1 | การพัฒนามาตรฐานในการสื่อสารกับ e-Wallet | ธนาคารพาณิชย์ / ผู้ประกอบการที่เกี่ยวข้อง (commercial banks / relevant operators) |
| 2 | การเจรจาข้อตกลงทางธุรกิจ — Transaction Fee, การลงทุน Hardware and Software, การจัดตั้ง Clearing House, การสนับสนุนจากรัฐบาล | คนต. / สตร. (common-ticket policy committee / common-ticket project office) |
| 3 | การประกาศมาตรฐานในการสื่อสารของอุปกรณ์ที่เกี่ยวข้องในการชำระค่าโดยสาร | สตร. |
| 4 | การได้รับงบประมาณพัฒนาระบบ ABT (CCH/FCCH) | คค. / สตร. (Ministry of Transport / project office) |
| 5 | การพัฒนาระบบตั๋วร่วม ABT รวมทั้งการลงทุนเพื่อปรับปรุงระบบ AFC และการพัฒนาสื่อกลางการชำระค่าโดยสารระบบ ABT | สตร. (with sub-rows for e-Wallet for ABT ticketing, ABT and database design, ABT/Tokenisation development for CCH & FCCH) |
| 5.2 | AFC upgrade and ABT fare-media development: การพัฒนาสื่อกลางการชำระค่าโดยสารแบบ ABT; การปรับปรุง Hardware/Software ระบบ AFC; การติดตั้งระบบ (Procurement and Setup Hardware/Software Upgrade) | ผู้ประกอบการที่เกี่ยวข้อง (relevant operators — MRT, air-conditioned buses, boats) |
| 5.3 | การขอรับรองมาตรฐาน PCI DSS / EMV (Certification Process): PCI DSS Compliance; EMV Compliance | CTC / ผู้ประกอบการที่เกี่ยวข้อง |
| 6 | การดำเนินการและบำรุงรักษาระบบ | CTC |
| 7 | การฝึกอบรม | CTC |

**Approval footnotes (p. 88):**

1. MOU between commercial banks and relevant operators (transport / payment systems) —
   **depends on the readiness of the relevant operators**.
2. MOU between the state and relevant operators — **requires the cooperation of the relevant
   operators and commercial banks**.
3. Cooperation with **สพธอ. (ETDA)** and **ธปท. (Bank of Thailand)**; **if CTC has not yet been
   established, สตร. is the responsible body**.
4. Footnote 4 scopes the ABT and travel-and-fare database development into
   **Phase 1: รถไฟฟ้า / Phase 2: รถโดยสารประจำทาง (ปรับอากาศ) / เรือโดยสาร**.

Abbreviations on p. 88: คนต. = คณะกรรมการนโยบายระบบตั๋วร่วม; สตร. = สำนักงานโครงการบริหารจัดการระบบตั๋วร่วม;
คค. = กระทรวงคมนาคม; ผู้ประกอบการที่เกี่ยวข้อง = transport-system / payment-system operators;
CTC = บริษัทบริหารจัดการระบบตั๋วร่วม.

### 4.4 The integrated plan figure (รูปที่ 4-1, p. 87)

This is a **two-part landscape figure**: (a) the **IFM Level architecture** from Media
(Tier 0: NFC, Tokens, Smart Cards, cEMV Cards, QR Codes, Mobile Phones, Wearables, Biometrics) up
through Transit Gates / Media Readers (Tier 1, ISO/IEC 7816, 14443, 18092 & JIS X 0510),
Operator Station Computer / Bus Depot System (Tier 2), Operator Central Computer (Tier 3) and
CCH/FCCH (Tier 4, ISO 8583, TCP/IP) to Government/Authority and Financial Database — with
Acquirer Bank, Issuer Bank, Transit Acquirer and CCH/FCCH named; and (b) two Gantt timelines
(**ระบบตั๋วร่วม ABT สำหรับระบบรถไฟฟ้า** and **ระบบตั๋วร่วม ABT สำหรับทุกระบบขนส่งมวลชน**) over
พ.ศ. 2565–2570, with axes for ระยะทาง (kilometres), ค่าโดยสาร (fare, ฿) and
**มีส่วนลด / ส่วนลดค่าโดยสารข้ามระบบ / ค่าแรกเข้า 14 บาท** (a first-leg fare of 14 baht is
named on the chart). Figure notes (p. 87): (1) depends on business negotiations; (2) covers
communication standards between e-Wallet and the **PromptPay** system used in the common-ticket
system; (3) timings may change once the พระราชบัญญัติ is promulgated. The chart also carries a
draft-Act structure (หมวด 1–7) and an IFM framework diagram; the draft-Act chapter titles are
legible (e.g. หมวด 1 คณะกรรมการนโยบายระบบตั๋วร่วม; หมวด 2 การบริหารจัดการระบบตั๋วร่วม;
หมวด 3 การดำเนินงานในการบริหารจัดการระบบตั๋วร่วม; หมวด 4 อัตราค่าโดยสารร่วม; หมวด 5 กองทุนส่งเสริม;
หมวด 6 การพักใช้และกองทุนส่งเสริมระบบตั๋วร่วม; หมวด 7 ประชาชนผู้ใช้บริการ) and the three
licences (ใบอนุญาตการให้บริการศูนย์บริหารจัดการรายได้กลาง, ใบอนุญาตการให้บริการออกตั๋วร่วม,
ใบอนุญาตการให้บริการระบบตั๋วร่วม).

---

## 5. Summary and recommendations (บทที่ 5, PDF pp. 89–92)

### 5.1 Summary (5.1, pp. 90–92)

- **5.1.1 Common-ticket and AFC (p. 90).** The system must be understood in AFC/architecture
  terms to design Functional Requirements for the common-ticket system and the travel-and-fare
  database. Main components: **สื่อกลาง (Media)** for fare payment — smart card, smartphone,
  wearable (e.g. smart watch) — with Contactless (ISO/IEC 14443) or NFC (ISO/IEC 18092);
  readers meeting **PCI DSS** and **EMV Level 1 (hardware) / EMV Level 2 (software)**; and the
  **CCH** and **FCCH** to collect all transaction data network-wide and allocate revenue by fare
  rules, delivering the money owed to each operator. ABT, EMV standards and cyber security are
  folded into the Functional Requirements; **the Security System is the most important system**
  and should be brought up to PCI DSS. **Assessment of current state:** comparing the AFC status of
  each operator with the future common-ticket Functional Requirements, **no Thai MRT line yet has
  functions complete at every level**, and the Security System — *"ซึ่งมีอยู่ในทุกระดับของระบบ
  ตั๋วร่วม"*, i.e. the one system present at every level of the common-ticket architecture — is
  the system singled out as most important (p. 90). The text does **not** say in this passage that
  the Security System is the gap; that inference is not made here either.
- ตารางที่ 5.1-1 (p. 90) maps the six levels to IFM levels: 1 สื่อกลางการชำระค่าโดยสาร (Fare
  Media) = IFM 1; 2 ระบบประมวลผลเครื่องอ่านบัตร / Operator Station Computer = IFM 2; 3 Operator
  Central Computer = IFM 3; 4 Issuer / Acquirer = IFM 4; 5 CCH = IFM 4; 6 FCCH (unnumbered row).
- **5.1.2 The travel-and-fare database (p. 91).** Big Data with national significance; can drive
  policy, infrastructure and service planning, feeder-route planning and fare setting. The
  collected journey data — card number, entry, entry time, exit, exit time — must be protected so
  that **whose** data it is cannot be known (per พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562), hence
  **Tokenisation**: random-key encoding, keys not retained in the system, so data cannot be decoded
  even if the system is breached (p. 91).
- **5.1.3 The plan (p. 92).** From the start of **พ.ศ. 2570**, cross-MRT travel should be possible;
  connecting air-conditioned buses and boats to the MRT should be possible **within the middle of
  พ.ศ. 2570**. Responsible bodies: **(1) CTC, (2) สตร., (3) the transit operators** (subject to
  operator readiness), per ตารางที่ 4-1.

### 5.2 Recommendations (5.2, p. 92) — all five, verbatim in substance

1. **Push for a communication standard with e-Wallet**, negotiated with commercial banks and transit
   operators, who should be the responsible bodies; together with pushing for a communication
   standard for the devices involved in fare payment.
2. **Operators must upgrade/add card readers and software** so they support ABT Ticket Media
   (including cEMV cards) and can send travel-and-fare data to the CCH.
3. **In the first phase, separate the processing** for current fare cards from ABT Ticket Media
   (including cEMV cards), so that the systems (CCH and FCCH) can operate without directly
   affecting the existing card system.
4. **There should be a single travel-and-fare database**, to gain Economy of Scale, and **part of
   the travel data should be Open Data**, for the benefit of both public- and private-sector
   development.
5. **Comply with PCI DSS** to protect cardholder data; a **Tokenisation** system is essential, to
   convert card numbers into tokens with high security.

*(All five are on p. 92, report page 5-3.)*

---

## 6. Appendices (PDF pp. 93–118)

| Appendix | PDF pages | Contents |
|---|---|---|
| ภาคผนวก divider | 93 | Title page only. |
| **ผ 1.1** การใช้ระบบตั๋วร่วมแบบ ABT ในต่างประเทศ | 94 (divider), 95 | International ABT usage. The opening note (p. 95) states that ABT use in the common-ticket system is already **significant in four jurisdictions: สหราชอาณาจักร (United Kingdom), เขตบริหารพิเศษฮ่องกงแห่งสาธารณรัฐประชาชนจีน (Hong Kong SAR), สาธารณรัฐเกาหลี (Republic of Korea) and สาธารณรัฐสิงคโปร์ (Republic of Singapore)**. ตารางที่ ผ.1.1-1 (p. 95) — columns: ระบบ / เมือง–ประเทศ / บริการ / จำนวนผู้ใช้ (ล้านใบ) / เริ่มใช้งาน (พ.ศ.) / ABT Online Account (ล้าน) / จำนวนรายการต่อวัน (ล้าน). Rows: **Oyster Card** — London, United Kingdom; Underground Network, London Bus, several Boats, Tram, Light Rail Service and National Rail; **86** million cards; started **2546**; **6** million ABT Online accounts; **2.23** million transactions/day. **OCTOPUS Card** — Hong Kong SAR; Bus, Tram, Ferries, Taxis, Railways, Parking (Octopus App); **36** million; **2540**; **7** million accounts; **15** million/day. **T-Money (T-Money Pay)** — Seoul, Republic of Korea; Bus, Rail, Ferry, Taxi; **97** million; **2547**; **11.4** million accounts; **50** million/day. **EZ-Link (EZ-Link Cards)** — Republic of Singapore; Heavy Rail, Light Rail, Bus, Taxi, Electronic Road Pricing (ERP), Parking, Car Sharing; **40** million; **2545**; **10** million accounts; **5** million/day. **SimplyGo (SimplyGo via Bank cards)** — Singapore; started **2562**; the two right-hand cells read **"350K - ABT"** and **"490K - ABT"** — *the row's column alignment is ambiguous in the text layer (the services/city cells wrap into the numeric columns), so which figure belongs to which column cannot be stated with certainty*; the row is sourced to "EZ-Link data, ABT data – Internal information" (footnote 11). Sources: in-depth operator interviews plus eleven cited URLs (p. 95). |
| **ผ 1.2** การทบทวนรายงานการศึกษาและข้อมูลทุติยภูมิที่เกี่ยวข้อง | 96 (divider), 97–103 | ตารางที่ ผ 1.2-1 — review of prior studies and material, mapped to two application areas: **(1) แนวคิดการพัฒนาระบบตั๋วร่วม** and **(2) การกำหนด Functional Requirement** split into ระบบตั๋วร่วม / ระบบ AFC / CCH / Cyber Security. 24 numbered entries (1–24) including: the CTMC common-ticket management consultancy (รฟม., 2563); the *Spider Card* consumer-intention study (Behavioral Sciences, 2019); Gartner *2019 CIO Agenda: Transportation Industry*; PwC *Smart Ticketing* (UK, 2018); PMS (สนข., 2560); Establishment of CCH (สนข., 2560); the common-ticket standard report and CCH completion/design reports; Agile development of the CCH software; database upgrade/maintenance; *Integrated urban e-ticketing* (STOA, 2014); Green Line BRT ticketing supervision; master-plan study; the 2552 study of the common-ticket system and สนข.; MRT common-ticket study; bus-system management study; transfer-ticket study; **พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562**; **พ.ร.บ.การรักษาความมั่นคงปลอดภัยไซเบอร์**; **พ.ร.บ.ว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์**; **ISO 24014-1 Interoperable Fare Management**; **ISO/IEC 7816** Smartcard (contact); **ISO 8583** financial transaction card-originated interchange messaging; **ISO/IEC 14443** contactless IC cards (proximity); **ISO/IEC 18092** NFC Interface and Protocol-1; **JIS X 0510** QR Code standard (pp. 97–103). *Caveat: `pdftotext -layout` interleaves the columns of this table badly; entries are listed here by title and subject, not quoted cell-by-cell.* |
| **ผ 2.6** ตัวอย่าง Dataflow ของการเดินทางด้วย ABT Ticket Media | 104 (divider), 105–106 | Worked ABT journey: Bang Sue (MRT สายสีม่วง) → interchange at ศูนย์ราชการนนทบุรี → MRT สายสีชมพู → เมืองนบุรี. Fig ผ 2.6-1 (p. 105) map with interchange symbols (≤ 200 m change, > 200 m change) and distance scale. ตารางที่ ผ 2.6-1 (p. 105) gives the 5-stage data flow; Fig ผ 2.6-2 (p. 106) is the swim-lane data-flow/monetary-flow diagram (Operator, Transit Acquirer, Operator Clearing House, CCH, FCCH, Financial Acquirer, Card Issuer, บัญชีผู้ถือบัตร) with the ≤ 30-minute transfer condition. |
| **ผ 3.1** ตัวอย่างการประยุกต์ใช้ข้อมูลการเดินทางและค่าโดยสาร | 107 (divider), 108–112 | Four use cases (p. 108): (1) summarising past performance (Fig ผ 3.1-1 service-status report, p. 109; Fig ผ 3.1-2 inter-station travel volume, p. 110); (2) using historical statistics to find system weak points (Fig ผ 3.1-3 user-volume statistics with COVID-19 annotations, p. 110); (3) forecasting from historical data (Fig ผ 3.1-4, p. 111); (4) decision support (Fig ผ 3.1-6 passenger-volume statistics, p. 112). Notes: forecast travel in Bangkok will exceed **2 million passenger-trips per day** (MRT, buses, boats); data yields origin, destination, time band, distance and travel time. Figures are adapted from external sources: Scottish Transport Statistics No. 38 (2019), pulseslabjakarta.org (2018), mhesi.go.th social-distancing page, and BTS Annual Report 2020 (p. 112: average **260,471 trips/day** in 2563 vs **336,849 trips/day** in 2562 on the Sukhumvit line). |
| **ผ 4.1** การประมาณการเงินลงทุนศูนย์บริหารจัดการรายได้กลาง | 113 (divider), 114 | Investment estimate for the CCH — see §6.1 below. |
| **ผ 4.2** ร่างขอบเขตโดยละเอียดของงาน (TOR) | 115 (divider), 116–118 | Draft Terms of Reference — see §6.2 below. |

### 6.1 CCH investment estimate (ผ 4.1, p. 114) — figures

Headline: **total ≈ 1,300 million baht**, covering the CCH database development plus first-year
operation and maintenance (p. 114). Composed of two tables:

**ตารางที่ ผ 4.1-1 เงินลงทุนส่วนของศูนย์บริหารจัดการรายได้กลาง (capital), ล้านบาท:**

| # | Item | ล้านบาท |
|---|---|---|
| 1 | Hardware, servers and equipment for the **main Data Centre** | 125 |
| 2 | Equipment for the **DR Site** | 120 |
| 3 | **Network security** upgrade | 55 |
| 4 | **Software Licence** (database software; other application software) | 40 |
| 5 | **ABT system development and installation** (incl. ABT software installation and customisation) | **580** |
| 6 | **PCI DSS certification** | 25 |
| 7 | **EMV certification** | 15 |
| 8 | Other (office refurbishment) | 10 |
| 9 | **Contingency** | 110 |
| | **Total** | **1,080** |

**ตารางที่ ผ 4.1-2 ค่าดำเนินการและบำรุงรักษา (operating), ล้านบาท/ปี:**

| # | Item | ล้านบาท/ปี | Basis |
|---|---|---|---|
| 1 | Personnel | 25 | |
| 2 | Audit (EMV certification fee; PCI DSS certification fee) | 5 | |
| 3 | Hosting service | 2 | |
| 4 | Management/overhead | 10 | ≈ 40% of personnel |
| 5 | Utilities | 3 | ≈ 10% of personnel |
| 6 | Office costs (building rent, communications, other) | 8 | ≈ 25–30% of personnel |
| 7 | **System maintenance** | **148** | Hardware ≈ 10–15% of hardware value; software ≈ 15–20% of software value |
| 8 | Contingency | 19 | ≈ 10% |
| | **Total** | **220** | |

Sources: hardware priced against เกณฑ์ราคากลางและคุณลักษณะพื้นฐานการจัดหาอุปกรณ์และระบบคอมพิวเตอร์
(ธันวาคม พ.ศ. 2564), กระทรวงดิจิทัลฯ; PCI DSS fees from *Security Metrics Guide to PCI DSS
Compliance* (2021); personnel and operating figures from in-depth operator interviews. Both tables
carry the note that line items may change at Detailed Design (p. 114).

**Observation:** 1,080 + 220 = 1,300 — the headline "ประมาณ 1,300 ล้านบาท" is the sum of the
capital table and the first-year operating table (p. 114). The ABT system development line (580)
is the largest single item.

### 6.2 Draft TOR (ผ 4.2, pp. 116–118)

Two TOR documents, both for the CCH (p. 116):

**TOR 1 — โครงการจัดจ้างที่ปรึกษาเพื่อดำเนินการคัดเลือกผู้รับจ้างและควบคุมการติดตั้งระบบ CCH**
(consultant to select contractors and supervise installation). ตารางที่ ผ 4.2-1 (p. 116) lists
nine headings: 1) บทนำ (background, mission, link to other missions); 2) วัตถุประสงค์ (objectives and
per-activity targets); 3) ขอบเขตของงานที่ปรึกษา (scope the contractor must cover; openness,
transparency and fair competition; compliance with laws, regulations, orders and cabinet
resolutions); 4) คุณสมบัติของที่ปรึกษา (expertise and experience); 5) ความรับผิดชอบของที่ปรึกษา
(conditions of performance: compliance, no sub-contracting, systematic operation); 6) บุคลากรและเครื่องมือ
(qualifications and experience of key personnel); 7) หน้าที่ความรับผิดชอบของผู้ว่าจ้าง;
8) ระยะเวลาการทำงาน (staged: contractor selection; installation supervision); 9) การจัดส่งรายงานและเอกสาร.
**Total project period 36 months**, scope in 3 stages (Fig ผ 4.2-1, p. 117):
งานช่วงที่ 1 จัดหาผู้รับจ้างออกแบบติดตั้ง CCH — **9 months**; งานช่วงที่ 2 ให้คำปรึกษาการออกแบบระบบ CCH
— **6 months**; งานช่วงที่ 3 ควบคุมงานติดตั้งระบบ CCH — **21 months**. Condition: the contractor
starts each stage only when the employer instructs it to (p. 117).

**TOR 2 — โครงการซื้อพร้อมติดตั้งระบบ CCH** (procurement of the CCH system). ตารางที่ ผ 4.2-2
(pp. 117–118) lists eight headings: 1) บทนำ (purpose, pricing method, contract duration and start
date, tender documents, contact details, office hours, submission deadline, timetable and extension);
2) คำจำกัดความ; 3) ข้อกำหนดในการยื่นข้อเสนอ (overview, scope, requirements per project phase);
4) เงื่อนไขการประกวดราคา (queries, language, submission, binding force, announcement,
clarification meeting, site visit, bidder responsibility, errors/corrections/changes, right to
select and negotiate, opening, notification to unsuccessful bidders, joint venture / consortium,
security and stability, no responsive bids); 5) หลักประกันการเสนอราคา (bank-signed cheque or draft;
e-letter bank guarantee per the procurement committee's format; government promissory note;
guarantee from a licensed securities company); 6) เอกสารประกวดราคา (bid detail, equipment,
documentation, additional information); 7) การประเมินข้อเสนอการประกวดราคา (introduction, evaluation
process); 8) การทำสัญญาจ้าง (contract security, advance-payment security); plus **เอกสารแนบ 1 รายละเอียดของงาน**.
**Total project period 36 months**, 3 stages (Fig ผ 4.2-2, p. 118): งานช่วงที่ 1 การออกแบบระบบ CCH —
**9 months**; งานช่วงที่ 2 การติดตั้งระบบ CCH — **12 months**; งานช่วงที่ 3 การดำเนินงานและบำรุงรักษาระบบ CCH —
**15 months** (including the technology-transfer period). Same "start on employer instruction" condition (p. 118).

---

## 7. ABT (Account-Based Ticketing) — the parts that matter

**Flag: this section is central to the question of operating the system without the card-issuing bank.**

### 7.1 How ABT moves the passenger relationship

- The report is explicit that the **current card-centric model is transitional**. Fig 2.5-1 and
  Fig 3.1-1 both carry the note: *"บัตรโดยสารปัจจุบัน (บัตรแบบ Card-Centric) จะเปลี่ยนเป็นบัตรแบบ ABT
  (ABT Ticket Media) มากขึ้น เมื่อดำเนินการระบบตั๋วร่วมและอัตราค่าโดยสารร่วมเสร็จสมบูรณ์"* (p. 61, p. 65).
- **The account, not the card, becomes the identifier.** `Passenger` is keyed on **Account ID**
  and `Card ID` — one passenger may hold several card types (p. 82). `Register` is keyed on
  **Account ID** (p. 84). `ABT Account` is keyed on **Account ID** and carries **Amount** — the
  money remaining in the passenger's account (p. 84).
- **CCH becomes the holder of the passenger relationship.** Registration for cEMV is done **on a
  Website developed for the purpose**; the registered passenger data is then sent to the
  **Operator**, which verifies the cEMV holder at each Gate (p. 72). The CCH database then holds
  the passenger's **per-trip travel history and fare**, which the passenger can check by logging in
  to the Website (p. 72, and the same statement at p. 84 for `Register`). So the state holds the
  passenger's data and the relationship; the operator holds the verification step; the issuer holds
  the money.
- **The ABT Account is explicitly not tied to a bank.** Table 3.3-17 says the ABT Account is the
  registered passenger's account *"ซึ่งเชื่อมกับ Software ที่อาจจัดหาหรือพัฒนาขึ้นเองในอนาคต"* —
  linked to software that **may be procured or developed in future** (p. 84).
- The **Issuer table (3.3.5)** defines the issuer as *"ผู้ออกบัตรในรูปแบบ ABT (เช่น บัตร cEMV หรือ
  e-Wallet) รวมถึงบัญชีใน Smartphone ที่ประยุกต์ใช้ NFC หรือ QR Code"* — **the issuer is defined by
  the medium it issues, not by being a bank** (p. 79). Level 4 is *"ผู้ออกบัตร (Issuer) [ในที่นี้คือ
  ผู้ออกบัตรในระบบตั๋วผูกบัญชี (ABT) สำหรับภาคขนส่ง (Transit) และนอกภาคขนส่ง (Non-Transit)] และ
  ผู้ให้บริการแก่ผู้รับบัตร (Acquirer)"* (p. 91) — the issuer may sit in either the transit or
  non-transit sector.
- CCH connects to *"สถาบันการเงิน (Bank หรือ Non-Bank)"* (p. 64) — the financial-institution
  interface is explicitly open to non-banks.

### 7.2 What the Issuer actually does (and where it sits in the money flow)

- **The Issuer / Acquirer / Operator chain (p. 62, Fig 2.6-1):** CCH → Payment Gateway → FCCH →
  Local/Internet Network → Financial Organisation; the Issuer sits alongside the financial
  organisation as the entity that issues the medium.
- **In the ABT money flow the Issuer is the last mover (ผ 2.6, p. 105, step 5):** Transit Acquirers
  send Token ID / Gate In / Gate Out / Distance to the **CCH**; the CCH computes the common fare
  for the purple and pink lines under the common-fare conditions and sends the fare data to the
  **Financial Acquirer**; the Financial Acquirer sends the amount to be deducted to the
  **Card Issuer**; the **Card Issuer sends the amount to be deducted to the cardholder's account
  and debits it, transferring the money to the Operator**; and the balance in the cardholder's
  account is then updated (step 5.6). In short: **the Issuer holds the money and pays the
  operator; CCH computes the fare.**
- **Tokenisation is the identity-swap mechanism.** For cEMV, the card number is converted to a
  token (process Tokenisation) before onward transmission via the Payment Gateway (through an
  EMV-compliant reader), **and card data is not retained in the system** (p. 91). Fig 3.1-1
  notes distinguish Tokenisation for ABT (identity confirmation for the ABT system) from
  Tokenisation for EMV (identity confirmation for the EMV system) (p. 65). `O-D Transaction`
  carries **Token ID** alongside Card ID (p. 78). The Security System mandates encryption/decryption
  in transit (p. 74) and Tokenisation is recommended under PCI DSS (p. 92).
- **Defer Authorizations:** for cEMV the passenger may have to enter and travel first, with the
  account checked against the card owner **afterwards** — to avoid queues from over-thorough
  checking (p. 91).

### 7.3 The state of play on the issuing bank (p. 86)

- Ministry of Transport policy is to **hasten the use of cEMV cards** in developing the common-ticket
  system. Currently the **รฟม. (State Railway of Thailand) together with ธนาคารกรุงไทย (Krungthai
  Bank)** have developed a contactless-EMV common-ticket system usable on air-conditioned buses
  (ขสมก., บริษัทไทยสมายล์บัส), boats (บริษัทอีสมาร์ททรานสปอร์ต), MRT (สายสีม่วง and สายสีน้ำเงิน)
  and the ARL (สายสีแดง). **ธนาคารกรุงไทย is the developer.**
- **But:** *"ระบบที่ธนาคารกรุงไทยพัฒนาขึ้นรองรับเฉพาะบัตร cEMV เท่านั้น"* — the system Krungthai
  developed **supports only cEMV cards**. And: *"หากจะพัฒนาระบบ ABT แบบสมบูรณ์ (รวมทั้งบัตร ABT
  แบบใหม่) ควรต้องปรับปรุง Reader ของผู้ประกอบการที่เกี่ยวข้องให้รองรับบัตร ABT ด้วย"* — to
  develop a full ABT system (including the new ABT card), the relevant operators' **Readers must be
  upgraded to support ABT cards** (p. 86).
- **Implication for the later question (my reading, not the report's words):** the report treats the
  issuer as a **separable Level 4 role** that can be a bank, a non-bank, or an e-Wallet / smartphone
  provider (pp. 79, 91), and treats **CCH + CTC as the state-side holder of the passenger account
  and travel history** (pp. 72, 84). The report does **not** set out a scenario in which the
  common-ticket system runs with no issuing bank at all, nor does it describe how the CCH would
  fund the operator directly in that case. Treat that as an open question, not as a finding.
- **Also relevant:** e-Wallet providers named for the e-Money table are **TrueMoney Wallet, Rabbit
  LINE Pay, GrabPay Wallet, AirPay, เปาตัง** (p. 84); the e-Wallet communication standard is the
  subject of the first action in the development plan, to be negotiated with **commercial banks and
  operators** (pp. 86, 88, 92). So the plan's first dependency is on banks — but the data model
  does not require a bank.

### 7.4 Other ABT facts worth keeping

- Top-up into an ABT Account (or via an e-Money provider) has three channels: **Loading Agent**
  (Kiosk, Operator, 7-Eleven), **Online Top Up** (Debit Card e-Wallet / Mobile Banking), **Auto
  Top Up** (Debit Card / Credit Card) (p. 72).
- The Purse Management System handles กำหนดวงเงินใช้งาน (spending limit), กระทบยอดทางการเงินไปยังธนาคาร
  (posting to the bank) and จัดการรายการที่ผิดพลาด (error handling) (p. 72).
- `Transit Link ID` — "รหัสการให้บริการในระบบ ABT" — appears in `Financial`, `e-Money` and
  `ABT Account` (pp. 83–84), with `Transit Link` structures prepared to link the e-Money data and
  the ABT Account data to the financial data. This is the mechanical join between the passenger
  account and the money records.
- Phase structure: **Phase 1 = MRT; Phase 2 = air-conditioned buses / boats** (footnote 4, p. 88).
- The ABT media list in Fig 2.5-1 / Fig 3.1-1 (pp. 61, 65): บัตรแบบ ABT (new), บัตร ABT อื่นๆ,
  บัตร cEMV — alongside the current card-centric card.

---

## 8. What this document does **not** say

Stated plainly, from a search across PDF pp. 61–120 for สิทธิ / ส่วนลด / ยืนยันตัวตน /
คุ้มครองข้อมูลส่วนบุคคล / ยกเว้น / ผู้พิการ / ผู้มีรายได้น้อย and related terms:

1. **No passenger-rights framework.** There is no passage on passenger rights, entitlements,
   redress, complaints, or service standards. The words ความเห็น / ทักท้วง / ร้องเรียน
   (complaint) do not occur anywhere in pp. 61–120. "สิทธิ" appears only in the sense of
   **system access rights** (การจัดการเรื่องสิทธิเข้าใช้งาน, การกำหนดสิทธิ์การเข้าถึงระบบ —
   pp. 61, 62, 74) and in the TOR's procurement right (สิทธิในการเลือกและเจรจาต่อรอง — p. 117).
   **Nothing about passengers' rights.**
2. **Discounts are structure, not entitlement.** ส่วนลด (rebate) appears as: a Fare-and-Rebates
   System function (pp. 61, 66, 73); `Rebate Structure` as a Multivalued attribute in `Fare Rebate`
   (p. 81) and `Financial` (p. 83); `Subsidy Structure` in `Setting` (p. 81); `Birth Date` in
   `Register` noted as "(กรณีได้รับส่วนลด)" — *only in case of receiving a discount* (p. 84); and
   `Passenger Type` listing บุคคลทั่วไป, นักเรียน นักศึกษา, ผู้สูงอายุ, เด็ก (p. 82). **The report
   never defines who is entitled to which discount, how eligibility is proved, how the discount
   is funded, or how it is revoked.** The underlying fare and rebate tables are explicitly
   deferred to Detailed Design (pp. 81, 83).
3. **Eligibility and identity verification are not specified.** The Register table holds only
   Account ID, name, birth date, registration date, mobile number and e-mail (p. 84). There is no
   ID-document field, no address, no entitlement-status field, no verification-outcome field.
   The only verification described is that **the Operator verifies the cEMV holder at each Gate**
   (p. 72). **No age/identity check at registration is described**, and nothing says how the
   system proves a ผู้สูงอายุ / นักเรียน / เด็ก claim — even though `Card Type` (p. 79) and
   `Passenger Type` (p. 82) both encode concession categories.
4. **No mention of ผู้พิการ / disabled passengers as a category.** `Card Type` includes
   "Disable" (p. 79) but `Passenger Type` (p. 82) lists only บุคคลทั่วไป, นักเรียน นักศึกษา,
   ผู้สูงอายุ, เด็ก. There is no accessible-fare, free-travel or mobility-aid provision anywhere.
5. **No fare-cap or refund mechanics for the passenger.** ค่าแรกเข้า (first-leg fare) is a *function*
   of the Fare and Rebates System (p. 73) and a *structure* in `Setting.Subsidy Structure` (p. 81);
   the Fig 4-1 chart names "ค่าแรกเข้า 14 บาท" (p. 87). But the report does not specify the
   first-leg rules, the transfer window rules, or how the first-leg cost is apportioned between
   operators — beyond saying the ส่วนลดค่าโดยสารข้ามระบบ structure exists in the Fare Rebate
   table and depends on business negotiation (pp. 81, 87).
6. **Data-protection compliance is asserted, not evidenced.** PDPA พ.ศ. 2562 is cited as a driver
   for Tokenisation (pp. 64, 91) and appears in the ผ 1.2 review table (p. 102), and the
   Computer-Crime Act is cited as the reason for the Log table (p. 80, footnote). But pp. 61–120
   contain **no data-retention schedule, no consent or notice mechanism, no data-subject-rights
   process (แจ้งการเปลี่ยนแปลง/เจ้าของข้อมูล), no DPIA, and no statement about who is the data
   controller** for the Register / Passenger / ABT Account / Log tables. Only the Log retention
   floor (≥ 90 days, up to 2 years on order, penalty ≤ ฿500,000) is quoted (p. 80 footnote).
7. **No statement on public acceptance, passenger consultation, or affordability.** The ผ 3.1
   examples are all about *government* analysis of the data, not about passenger-facing benefit
   (pp. 108–112). The one consumer-behaviour study reviewed is the *Spider Card* intention study
   in the ผ 1.2 table (p. 97), and its column is mangled.
8. **No quantified ABT benefits, cost per journey, or operator-revenue figures.** No fare cap,
   subsidy requirement, transaction-fee rate, or revenue-allocation percentage appears. Transaction
   Fee and hardware/software investment are listed as *items to be negotiated* (p. 88), and
   `Income Allocation` is left as a Multivalued attribute to be detailed later (p. 83).
9. **No statement of the ราคาโดยสารร่วม (common fare) itself** in pp. 61–120. The common-fare
   *mechanism* is described (CCH computes it, Fig ผ 2.6; `Fare Structure`, `Rebate Structure`,
   `Subsidy Structure`) but the tariff table itself is not in this range.
10. **Missing appendices.** `ผ 2.1`–`ผ 2.5` are absent from this PDF entirely (see §1) — anything
    they contained (likely the detailed ABT/AFC and standard material referenced from pp. 62, 64
    and 90) is not available here.

---

## 9. Quick index of the most load-bearing pages

| Need | PDF page |
|---|---|
| Why FCCH is separate from CCH | 62, 66, 91 |
| CCH's seven systems | 66 |
| FCCH's three systems | 61–62 |
| Fare and Rebates System detail | 61, 73 |
| Security System detail (encryption, User/User Group, Firewall, DMZ, OWASP) | 61–62, 74 |
| Purse Management, registration, top-up channels | 72 |
| The 17 tables (data dictionary) | 77–84 (Register 84, ABT Account 84, Passenger 82, Card 79, Issuer 79, Acquirer 82) |
| ERD | 75–76 |
| Central Database domains | 69 |
| Two-phase plan, 21 / 27 months, CTC as owner | 86 |
| Gantt + IFM architecture + draft-Act chart | 87 |
| Plan table: who must agree / approve | 88 |
| Summary: PCI DSS, Tokenisation, no MRT line complete, Security System gap | 90–91 |
| The five recommendations | 92 |
| ABT abroad benchmark table | 95 |
| ABT dataflow — Card Issuer debits and pays the Operator | 105–106 |
| CCH investment: 1,080 capex + 220 opex = ~1,300 ฿m | 114 |
| Draft TOR — 9 + 6 + 21 months; 9 + 12 + 15 months | 116–118 |
