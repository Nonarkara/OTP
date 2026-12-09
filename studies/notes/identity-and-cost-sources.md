# Identity and cost: two government sources read closely

This note reads three Thai government documents for two questions the knowledge base must answer:
how a government agency actually obtains authoritative citizen data, and what it costs to build a
system on the government's own price basis.

**Sources and how they were read.**

| Document | File | Pages | How read |
|---|---|---|---|
| DOPA Linkage Center guide | `../dopa-linkage-center.pdf` / `.txt` | 4 | Text extraction + rendered pages (flow diagrams are flattened by extraction) |
| PDMO Circular กค 0910/ว 44 | `../pdmo-medium-price-new.pdf` / `.txt` | 27 | Text extraction clean; tables read as text |
| PDMO Circular กค 0902/ว 73 | `../pdmo-new-guidelines.pdf` / `.txt` | 2 | **Text extraction is garbage — rendered pages read instead** |

**Page numbering.** All three files put one form-feed per page, so the text file section number equals
the PDF page number (verified by section-by-section comparison against the PDF for all three
documents). Citations below are PDF pages. For ว 44 the document also prints its own page number in
the footer; where it matters I give both, as `PDF p.14 / printed p.9`.

**A warning about the ว 73 text file.** `pdmo-new-guidelines.txt` contains no readable Thai. Its
fonts are subsetted CID TrueType with `CIDToGIDMap /Identity` and **no ToUnicode CMap**, so pdftotext
wrote raw character IDs as characters: `ǰ` where a space belongs, `ÌĊę` where `หมายเลขที่` belongs.
Its only legible content is the few characters the two `FZZVFN+THSarabunNew` fonts happen to map
correctly — `ว` and `๗๓` — which appear in the file as real Thai. Every Thai quotation from ว 73 in
this note was read off a 200–650 dpi render of the PDF and checked against the layout of the
extracted text. Nothing from that file is quoted from the text layer.

---

## 1. DOPA Linkage Center — the official channel to citizen data

Source: `กรมการปกครอง` (BORA/DOPA), *แนวทางการขอเชื่อมโยงข้อมูลผ่านระบบ Linkage Center*,
กลุ่มงานวิชาการและระบบฐานข้อมูล ส่วนบูรณาการฐานข้อมูลกลางภาครัฐ, กรมการปกครอง กระทรวงมหาดไทย.
All four pages carry that attribution (dopa-linkage-center, pp. 1–4).

### 1.1 The four access modes

Page 1 is a flow chart. The four numbered modes, with the Thai names verbatim (dopa-linkage-center,
p. 1):

| # | Mode name (verbatim) | What it is |
|---|---|---|
| 1 | `การเชื่อมโยงเครือข่ายคอมพิวเตอร์กับกรมการปกครองและเตรียมความพร้อม` | Link the agency's computer network to DOPA and prepare readiness |
| 2 | `การพัฒนา RESTful Web-Service เพื่อบริการข้อมูลให้ระบบ Linkage Center` | Develop a RESTful Web Service to serve data to Linkage Center |
| 3 | `การบริหารจัดการระบบ Linkage Management` (https://linkagemgmt.bora.dopa.go.th) | Manage the Linkage Management system |
| 4 | `การพัฒนาแอพพลิเคชั่นในการเรียกใช้ข้อมูลจากระบบ Linkage Center` | Develop an application to call data from Linkage Center |

### 1.2 The step-by-step process, and who signs

The chart pairs each mode with the letter that must be filed. Page 1's top row gives the four
documents, in the same left-to-right order as the modes above (dopa-linkage-center, p. 1):

1. `ทำหนังสือขออนุญาตถึงอธิบดีกรมการปกครอง` — a letter seeking permission, addressed to the
   Director-General of DOPA.
2. `จัดหาอุปกรณ์แม่ข่ายและเครือข่ายในการเชื่อมโยงข้อมูล` — procure network master equipment and
   the network for data linkage.
3. `เข้ารับการฝึกอบรมในการเขียนโปรแกรมเชื่อมโยง` — attend training in writing linkage programs.
4. `ทำหนังสือขอติดตั้งเครือข่ายในการเชื่อมโยงผ่านระบบ Linkage Center` — a letter to install the
   network for linkage via Linkage Center.

Page 2 continues the same chart with the procedural steps (dopa-linkage-center, p. 2):

1. `ทำหนังสือแต่งตั้งผู้ประสานงานและดูแลระบบ (Super User) ไปยังกรมการปกครอง` — file a letter
   appointing the Super User with DOPA.
2. `พัฒนาโปรแกรมเพื่อรองรับมาตรฐานที่ระบบ Linkage Management กำหนดไว้` — develop the program to
   meet the standards Linkage Management specifies.
3. `ผู้ประสานงานและดูแลระบบ (Super User) ลงทะเบียนผู้ใช้งาน (User) ของหน่วยงานตนเอง เพื่อให้สามารถ
   เข้าใช้งานในระบบได้` — the Super User registers the agency's own users so they can use the system.
4. `ทำหนังสือขออนุญาตเชื่อมโยงและใช้ข้อมูลไปถึงหน่วยงานเจ้าของข้อมูล เมื่อได้รับอนุญาตแล้ว ส่งสำเนา
   หนังสืออนุญาตดังกล่าวให้กรมการปกครองดำเนินการเชื่อมโยงข้อมูลต่อไป` — request permission to
   link to and use data from the data-owning agency; once granted, send a copy of the approval letter
   to DOPA to proceed with the linkage.

**Signatures.** The document names two roles and one approving authority. The `ผู้ประสานงานและดูแลระบบ
(Super User)` is appointed by the requesting agency's own letter (p. 2, step 1) and is the person who
registers users (p. 2, step 3). Permission to link and use data from the data-owning agency comes as a
written approval; the copy of that approval goes to DOPA (p. 2, step 4). Where the data sought is
official-records data, approval must come from the Minister of Interior or the relevant data-owning agency, as applicable — `อนุมัติจากรัฐมนตรีว่าการกระทรวงมหาดไทย
หรือหน่วยงานเจ้าของข้อมูลตามที่กฎหมายกำหนดแล้วแต่กรณี` (dopa-linkage-center, p. 3).

### 1.3 What a "Super User" is

The guide does not define the term. It uses it as the agency's named coordinator: the person who is
appointed by letter to DOPA (p. 2, step 1), who develops the program to Linkage Management's
standards, and who registers the agency's users (p. 2, step 3). Read strictly, the document says only
this much. `Super User` is a named agency appointment, not a grade, post, or certification described
anywhere in these four pages.

### 1.4 Hardware and network requirements

Two of the four mode-specific documents on page 1 are about infrastructure, and both are named as
things to be done, not as specifications (dopa-linkage-center, p. 1):

- `จัดหาอุปกรณ์แม่ข่ายและเครือข่ายในการเชื่อมโยงข้อมูล` — procure network master equipment
  (`อุปกรณ์แม่ข่าย`) and the network for data linkage.
- `ทำหนังสือขอติดตั้งเครือข่ายในการเชื่อมโยงผ่านระบบ Linkage Center` — a letter to install the
  network for linkage via Linkage Center.

No model, throughput, bandwidth, certification, or security specification appears anywhere in the
four pages. Mode 1 is the network-connection mode; mode 3 is the Linkage Management system itself,
at `https://linkagemgmt.bora.dopa.go.th` (p. 1). Page 4 closes the loop from the other side: an
authorised agency develops a Web Service to DOPA's standards and places it on Linkage Management so
other agencies can link and use the data (dopa-linkage-center, p. 4).

### 1.5 Turnaround times

**None are stated.** A search of all four pages for any time commitment — `ระยะเวลา`, `ภายใน`,
`วัน`, `เดือน`, hours — returns nothing. The guide says what must be filed and who must approve; it
never says how long DOPA takes to answer. Any schedule in a project plan built on this guide is the
planner's assumption, not the document's.

### 1.6 Two access rights — and the headless question

Page 3 states the rights for using Linkage Center, in two columns (dopa-linkage-center, p. 3):

- `ใช้สิทธิของประชาชน` — exercising the citizen's right. The service system must support
  `การเสียบบัตรประจำตัวประชาชนแบบ Smart Card ของผู้รับบริการ` — plugging in the citizen's Smart
  Card ID, in order to `ยกเลิกการใช้สำเนาเอกสาร` (abolish the use of document copies). Data is then
  called from Linkage Center `โดยไม่ต้องขออนุญาตใช้ข้อมูลของหน่วยงานเจ้าของข้อมูล` — without needing
  permission from the data-owning agency.
- `ใช้สิทธิของเจ้าหน้าที่` — exercising the staff member's right, for security, public order, and
  justice. Here the state agency `จะต้องได้รับอนุมัติจากรัฐมนตรีว่าการกระทรวงมหาดไทย หรือหน่วยงาน
  เจ้าของข้อมูลตามที่กฎหมายกำหนดแล้วแต่กรณี` — approval by the Minister of Interior or the relevant data-owning agency is needed, as applicable. The example given:
  checking facial images or the marriage register from DOPA requires
  `อนุมัติรัฐมนตรีว่าการกระทรวงมหาดไทย ตาม พ.ร.บ.การทะเบียนราษฎร พ.ศ. 2534 และแก้ไขเพิ่มเติม
  (ฉบับที่ 3) พ.ศ. 2562 มาตรา 15 วรรคสาม`.

**Headless server-to-server access IS offered.** This is the finding that decides whether automated
eligibility checking is possible at all, and the answer is yes:

- Mode 2, `การพัฒนา RESTful Web-Service เพื่อบริการข้อมูลให้ระบบ Linkage Center` (p. 1), is
  explicitly server-to-server: the agency writes a RESTful Web Service and hands it to Linkage
  Center to serve data from.
- Mode 4, `การพัฒนาแอพพลิเคชั่นในการเรียกใช้ข้อมูลจากระบบ Linkage Center` (p. 1), is the
  pull direction: the agency writes an application that calls data from Linkage Center.
- Page 4 confirms the same shape from the data-owner side: develop a Web Service to DOPA's
  standards, place it on Linkage Management, and other agencies link and use it (p. 4).

**The Smart Card is not required for headless access.** The card-reader requirement belongs to the
`ใช้สิทธิของประชาชน` column on page 3, and it exists for a specific counter-service purpose:
replacing document copies (`ยกเลิกการใช้สำเนาเอกสาร`). It is a condition of that one access
right, not a condition of Linkage Center connectivity generally. A system verifying identity,
age, or veteran status automatically — a fare-discount check at a backend, with no citizen present at
a reader — sits in modes 2, 3 and 4, none of which mentions a card reader.

**But note the asymmetry, because it is the part that bites.** The citizen-right path is the *easier*
one: it needs no permission from the data-owning agency (`โดยไม่ต้องขออนุญาตใช้ข้อมูลของหน่วยงาน
เจ้าของข้อมูล`). The headless machine path is the *harder* one: modes 2–4 are reached through the
letters of pages 1–2, which end in a permission to link and use data issued by the data-owning
agency, and where the data is official-records data, approval by the Minister of Interior or the relevant data-owning agency is required, as applicable (pp. 2–3).

---

## 2. PDMO กค 0910/ว 44 — the government's price basis

Source: `หลักเกณฑ์ราคากลางการจ้างที่ปรึกษา`, ศูนย์ข้อมูลที่ปรึกษา สำนักงานบริหารหนี้สาธารณะ,
สิงหาคม 2567 (pdmo-medium-price-new, p. 2). The cover carries that title and date; the
preface states the purpose and the effective period.

### 2.1 Structure of the price basis

Two components, matching international practice (pdmo-medium-price-new, p. 6 / printed p. 1):

- `ค่าตอบแทนบุคลากร (Remuneration)` — the fee for the personnel doing the work (p. 6, §2.1).
- `ค่าใช้จ่ายตรง (Direct Cost)` — costs arising directly in the project that a law or regulation
  of the agency sets an explicit rate for (p. 6, §2.2).

The standard is time-based, and the time unit is fixed (p. 7 / printed p. 2, §2.6): one man-month is
`22 วัน` or `176 ชั่วโมง`; one man-day is `8 ชั่วโมง`. The salary base is separated by education
level (ปริญญาตรี / ปริญญาโท / ปริญญาเอก) and years of experience (p. 7, §2.4). Personnel are
classified as `บุคลากรหลัก (Key Professional Staff)`, `บุคลากรผู้ช่วย (Main Assistant)` and
`บุคลากรสนับสนุน (Supporting Staff)` (p. 7, §2.11).

### 2.2 The mark-up rules and the formula

The mark-up factor is defined at p. 7 / printed p. 2, §2.5 as the multiplier applied to the basic
salary to produce the billing rate per hour, day or month, and it is derived from basic salary, social
charges, overhead and professional fee.

The formula, verbatim (p. 7 / printed p. 2, §2.10):

```
(อัตราเงินเดือนพื้นฐาน + ค่าสวัสดิการ + ค่าโสหุ้ย) * (1+ค่าวิชาชีพ)/อัตราเงินเดือนพื้นฐาน
```

Section 2.7 defines social charges (`ค่าสวัสดิการสังคม`), 2.8 overhead (`ค่าโสหุ้ย`) and 2.9
professional fee (`ค่าวิชาชีพ`, a percentage of basic salary + social charges + overhead) (p. 7).

The resulting factors, by case (p. 8–10 / printed p. 3–5):

**Company (`บริษัท`), key professional staff.** Social charges 45%, overhead 95%, professional fee 10%
→ `2.640`. The factor is reduced if the company cannot show all three development evidences —
ISO quality certification, legally licensed software equal to `100 ของจำนวนเครื่องคอมพิวเตอร์ที่ใช้งาน
ทั้งบริษัท`, and professional indemnity insurance of at least `30 ล้านบาท` (p. 8 / printed p. 3):

| Evidence held | Factor | Note (verbatim) |
|---|---|---|
| all 3 (`มีหลักฐานครบทั้ง 3 ข้อ`) | `2.640` | — |
| 2 (`มีหลักฐานครบทั้ง 2 ข้อ`) | `2.585` | `ค่าโสหุ้ยถูกตัดออกร้อยละ 5` |
| 1 (`มีหลักฐานครบทั้ง 1 ข้อ`) | `2.530` | `ค่าโสหุ้ยถูกตัดออกร้อยละ 10` |
| none (`ไม่มีหลักฐาน`) | `2.475` | `ค่าโสหุ้ยถูกตัดออกร้อยละ 15` |

**Company, assistant staff.** Social charges 45%, overhead 60%, professional fee 10% → `2.255`. This
factor is **not** reduced for missing evidence (p. 9 / printed p. 4, §4.1.2).

**State agency / educational institution (`องค์กรของรัฐและสถาบันการศึกษาของรัฐ`).** Key staff:
overhead 60% (because the government supplies premises and equipment) and professional fee 10% →
`1.760`. Assistant staff: overhead at 60% of the key-staff overhead, i.e. `36`, professional fee 10% →
`1.496` (p. 10 / printed p. 5, §4.3.1–4.3.2). Private educational institutions are treated as
companies (`ถือเป็นนิติบุคคลเช่นเดียวกับบริษัทที่ปรึกษา`, p. 10).

**Independent consultant (`ที่ปรึกษาอิสระ`).** Where a state agency, company, association, state
agency or educational institution engages an independent consultant as an expert team: factor `1.430`
(no social charges; overhead `30` as management and responsibility; professional fee 10) (p. 9 /
printed p. 4, §4.2.1). Where a state agency engages an independent consultant directly for a single
project, there is no factor at all — only the basic salary (p. 9–10 / printed p. 4–5, §4.2.2).

**Foundation / association (`มูลนิธิและสมาคม`).** Same categories and factors as the company case
(p. 10 / printed p. 5, §4.4).

**Supporting staff billing rates** (p. 9 / printed p. 4, §4.1.3), in baht per month:

| Position | Rate |
|---|---|
| `ช่างเทคนิค` | `31,120` |
| `เลขานุการ` | `22,010` |
| `พนักงานพิมพ์ดีด` | `18,180` |
| `พนักงานธุรการ` | `14,360` |

For a state agency or educational institution, supporting staff take a billing rate, not a factor
(p. 10 / printed p. 5, §4.3.3): `9,000` baht for personnel not permanently assigned to the agency
(e.g. student trainees), `16,500` baht for personnel permanently assigned.

### 2.3 The salary tables

The tables are **ตารางอัตราเงินเดือนพื้นฐาน 10 กลุ่มวิชาชีพ** — basic salary rates for the ten
professional groups, at PDF p. 14 / printed p. 9 onward (pdmo-medium-price-new). The ten groups are
listed at p. 6 / printed p. 1, §2.3: engineering, architecture, environmental science, information
technology and communications, finance, law, accountancy, management and organisational development,
research, and public relations.

| Table | Subject | PDF page | Printed page |
|---|---|---|---|
| 1 | `กลุ่มวิชาชีพวิศวกรรม` | 14 | 9 |
| 2 | `กลุ่มวิชาชีพสถาปัตยกรรม` | 15 | 10 |
| 3 | `กลุ่มวิชาชีพวิทยาศาสตร์สิ่งแวดล้อม` | 16 | 11 |
| 4 | `กลุ่มวิชาชีพเทคโนโลยีสารสนเทศและการสื่อสาร` | 17 | 12 |
| 5 | `กลุ่มวิชาชีพการเงิน` | 18 | 13 |
| 6 | `กลุ่มวิชาชีพกฎหมาย` | 19 | 14 |
| 7 | `กลุ่มวิชาชีพบัญชี` | 20 | 15 |
| 8 | `กลุ่มวิชาชีพการบริหารและการพัฒนาองค์กร` | 21 | 16 |
| 9 | `กลุ่มวิชาชีพวิจัย` | 22 | 17 |
| 10 | `กลุ่มวิชาชีพประชาสัมพันธ์` | 23 | 18 |
| 11 | `กลุ่มวิชาชีพอื่นที่ใกล้เคียงกับ 10 กลุ่มวิชาชีพ` (mapping only, no rates) | 24 | 19 |
| 12 | `อัตราค่าตอบแทนบุคลากรที่ปรึกษาต่างประเทศ (Billing Rate)` | 25 | 20 |

Each of tables 1–10 has three columns — `ปริญญาตรี`, `โท`, `เอก` — by years of experience
(`ประสบการณ์`), running 1 upward, with a final `มากกว่า 30` row. Table 12, the international
consultant billing rate: `11 ปี ถึง 20 ปี` → `343,210-514,820` baht, `2๐ ปี ถึง ตั้งแต่ 30 ปีขึ้นไป` →
`514,820-686,420` baht (the second row's `2๐` is typeset with a Thai zero), with the note that it
applies to every professional group at master's degree or above, `ปีประสบการณ์ตั้งแต่ 11 ปี จนถึง
มากกว่า 30 ปี` (p. 25 / printed p. 20).

**The table numbers extract cleanly.** This is worth stating plainly because the project's prior audit
found mangled tables elsewhere: in this file the Thai factor tables are **not** mangled. Rows, columns
and values come through intact, e.g. table 1's opening rows `1 21,170 28,490 45,650` /
`2 22,420 30,090 47,820` (p. 14), and table 4's closing `มากกว่า 30 206,050 207,080 208,110` (p. 17).
Two cosmetic artefacts are present and harmless: page 16 opens with a stray `\` character (p. 16), and
column spacing shifts mid-table on a few pages (e.g. table 5, p. 18) without displacing any value.
No value was reconstructed, inferred, or filled in — every figure quoted above is present in the
extracted text.

### 2.4 VAT treatment

One sentence, at p. 13 / printed p. 8, §8.1 (pdmo-medium-price-new):

> `8.1 เมื่อคิดราคากลางแล้วจะต้องคูณภาษีมูลค่าเพิ่ม ยกเว้นกรณีมหาวิทยาลัยและหน่วยงานที่ได้รับการยกเว้นภาษีมูลค่าเพิ่ม ไม่ต้องคำนวณภาษีมูลค่าเพิ่ม`

That is: VAT is multiplied on after the central price is computed, except for universities and units
exempt from VAT, which do not compute it. The document states no VAT rate and no rounding rule.

### 2.5 The B.E. 2556 salary baseline

The baseline is stated at PDF p. 26 / printed p. 21, in `หลักการคำนวณอัตราเงินเดือนพื้นฐาน 10
กลุ่มวิชาชีพ` (pdmo-medium-price-new). The governing formula, verbatim:

> `อัตราเงินเดือนพื้นฐานปี N = อัตราเงินเดือนพื้นฐานปี N-1 * เงินเฟ้อปี N`

Point 1 on that page: for engineering, architecture (bachelor's), information technology and
communications, and finance, the base is `อัตราเงินเดือนปี พ.ศ. 2556` adjusted by each year's
inflation from `พ.ศ. 2557` onward, to compute the B.E. 2567 basic salary rate.

Point 2 is the exception worth knowing: architecture (master's and doctorate), environmental science,
law, accountancy, management and organisational development, public relations, and research use the
`ผลสำรวจของมหาวิทยาลัยธรรมศาสตร์ปี 2560` — the Thammasat University survey result for 2560 —
`เนื่องจากไม่มีฐานข้อมูลในปี 2556`, adjusted by inflation from `พ.ศ. 2561` onward.

The inflation table on that page runs `255๗ - 2567` (note: the first year is typeset as `255๗`),
sourced `ที่มา: สำนักงานสภาพัฒนาการเศรษฐกิจและสังคมแห่งชาติ ณ วันที่ 20 พฤษภาคม 2567`:
`2567 0.1-1.1% (0.6%)`, `2566 1.23%`, `2565 6.1%`, `2564 1.23%`, `2563 -0.85%`, `2562 0.7%`,
`2561 1.07%`, `2560 0.67%`, `2559 0.18%`, `2558 -0.9%`, `2557 1.9%`.

The international-consultant equivalent at PDF p. 27 / printed p. 22 uses a B.E. 2556 base too, from
`หนังสือกระทรวงการคลัง ที่ กค 0903/ว.99 ลงวันที่ 20 พฤศจิกายน 2546`, adjusted by inflation from
`พ.ศ. 2557` onward.

### 2.6 When it applies

The preface states the criteria are for government agencies to apply as a standard from
`ปีงบประมาณ พ.ศ. 2569 เป็นต้นไป` — from fiscal year 2569 (pdmo-medium-price-new, p. 3). The document
is dated `สิงหาคม 2567` (p. 2).

---

## 3. PDMO กค 0902/ว 73 — the updating circular

Source: `หนังสือสำนักงานบริหารหนี้สาธารณะ ที่ กค ๐๔๑๐/ว ๗๓`, dated `๗ พฤศจิกายน ๒๕๖๘`, from
`สำนักงานบริหารหนี้สาธารณะ กระทรวงการคลัง`, ถนนพระรามที่ ๖ ก.พ. ๑๐๔๐๐ (pdmo-new-guidelines,
p. 1). Signed by `(นางจินตราตัน วิริยะทวีกุล)`, `ผู้อำนวยการสำนักงานบริหารหนี้สาธารณะ`,
`ศูนย์ข้อมูลและเทคโนโลยีสารสนเทศ ศูนย์ข้อมูลที่ปรึกษา` (p. 2). Contact: `โทร. ๐ ๒๖๗๓๘
๗๓๑๘๒ ต่อ ๔๑๐๓๐`, `consultant@pdmo.go.th`, `www.consultant.pdmo.go.th` (p. 2).

### 3.1 What it changes relative to ว 44

**This is the central point, and it is not what the document says it does.** ว 73 is a *comparison*
circular. It does not replace ว 44's numbers; it sets ว 44's numbers beside the previous
(older-circular) figures and labels the differences.

Its own words (p. 1): it is written to `ให้หน่วยงานของรัฐมีความเข้าใจตรงกันในการจัดทำราคากลางการจ้าง
ที่ปรึกษาตามหลักเกณฑ์ราคากลางการจ้างที่ปรึกษาฉบับใหม่ ซึ่งบางประเด็นมีความแตกต่างจากหลักเกณฑ์ฯ
ฉบับเดิม` — to ensure agencies understand the new medium-price criteria, whose points differ from
the previous version. It references ว 44 explicitly (`อ้างถึง หนังสือสำนักงานบริหารหนี้สาธารณะ
ที่ กค ๐๔๑๐/ว ๔๔ ลงวันที่ ๒๒ สิงหาคม ๒๕๖๗`) and notes that ว 44 had already told agencies to apply
the new criteria `ตั้งแต่ปีงบประมาณ พ.ศ. ๒๕๖๙ เป็นต้นไป` (p. 1).

The table it presents has three columns: `หลักเกณฑ์`, `ราคากลาง (ฉบับเดิม)`, `ราคากลาง (ฉบับใหม่)` —
old central price against new central price — across five numbered criteria (p. 1–2):

1. `อัตราเงินเดือนพื้นฐาน (Basic Salary)`. Old: `๔ กลุ่มวิชาชีพ`, `ใช้สำหรับบุคลากรหลัก`. New:
   `๑๐ กลุ่มวิชาชีพ`, `ใช้สำหรับบุคลากรหลัก และบุคลากรผู้ช่วย`.
2. `ตัวคูณอัตราค่าตอบแทน (Mark up Factor)`.
3. `อัตราค่าตอบแทน (Billing Rate) ของบุคลากรที่ปรึกษาต่างประเทศ`.
4. `อัตราค่าตอบแทน (Billing Rate) ของบุคลากรสนับสนุน`.
5. `ค่าใช้จ่ายตรง (Direct Cost)`.

### 3.2 The multiplier values, old and new

**Old column, Mark up Factor** (p. 1) — three bullets, verbatim:

- `บริษัทที่ปรึกษา ๒.๕๙๕ – ๒.๖๔๐`
- `สถาบันการศึกษาของรัฐ ๑.๗๖๐`
- `ที่ปรึกษาอิสระ ๑.๔๓๐`

**New column, Mark up Factor** (p. 1) — verbatim:

- `บุคลากรหลักใช้ตัวคูณเดียวกันบันเดิม` — key professional staff keep the same factor as before.
- `บุคลากรผู้ช่วย` (assistant staff), then:
  - `กรณีบริษัท มูลนิธิและสมาคมใช้ตัวคูณ ๒.๒๕๕`
  - `กรณีสถาบันการศึกษาใช้ตัวคูณ ๑.๔๙๖`
- `ที่ปรึกษาอิสระ ใช้ตัวคูณ ๑.๔๓๐ เช่นเดียวกับฉบับเดิม`

So the **new multiplier values stated by ว 73 are `๒.๒๕๕` (company/association assistant) and
`๑.๔๙๖` (state educational institution assistant)**, with `๑.๔๓๐` for the independent consultant
explicitly unchanged, and key professional staff explicitly unchanged.

**These are the same numbers ว 44 already states** (pdmo-medium-price-new, p. 9–10 / printed p. 4–5:
`2.255`, `1.496`, `1.430`, `2.640`). ว 73 is not introducing new factors; it is telling agencies how
the new criteria differ from the old, and the assistant-staff factors `๒.๒๕๕` / `๑.๔๙๖` are the
figures the new column records for assistant staff. Note the old column's company range
`๒.๕๙๕ – ๒.๖๔๐` is narrower than ว 44's own ladder of `2.640 / 2.585 / 2.530 / 2.475` — ว 73's
"old" column is a summary of the older criteria, not a transcription of ว 44.

### 3.3 The other four criteria, old against new

Read from the rendered table (p. 1–2):

**3. Billing Rate for international consultants.** Old: `วุฒิบริญญาโทขึ้นไป กลุ่มบริหารจัดการ
(ผู้จัดการโครงการ)`; `วุฒิบริญญาโทขึ้นไป ด้านวิศวกรรม สิ่งแวดล้อม เศรษฐศาสตร์ การเงิน และสถาปัตยกรรม`.
New: `สำหรับบุคลากรผู้วิชาชีพ วุฒิปริญญาโทขึ้นไป ประสบการณ์ตั้งแต่ ๑๐ ปี ขึ้นไปมากกว่า ๓๐ ปี`.

**4. Billing Rate for supporting staff.** Old: `บุคลากรไทยสามัญ (Supporting Staff) ด้านวิศวกรรม
การเงิน สิ่งแวดล้อม เศรษฐศาสตร์ และสถาปัตยกรรม ๓๐,๐๐๐ - ๔๘,๐๐๐ บาท`; `เลขานุการ ๑๕,๐๐๐ - ๒๒,๐๐๐ บาท`;
`พนักงานพิมพ์ดีด ผู้สั่งเอกสาร หรือ อื่นๆ ๑๒,๐๐๐ - ๑๘,๐๐๐ บาท`; `คำช่วยรวมคนบริการ ๓๐,๐๐๐ - ๓๕,๐๐๐ บาท`.
New: `กรณีบริษัท มูลนิธิและสมาคม` — use the billing rate of each position: `ช่างเทคนิค ๓๑,๑๒๐ บาท`;
`เลขานุการ ๒๒,๐๑๐ บาท`; `พนักงานพิมพ์ดีด ๑๘,๑๘๐ บาท`; `พนักงานธุรการ ๑๔,๓๖๐ บาท`; and
`กรณีมีองค์กรของรัฐและสถาบันการศึกษาของรัฐ` — `บุคลากรที่ไม่ได้สังกัดทำงานประจำ ๙,๐๐๐ บาท`,
`บุคลากรที่สังกัดทำงานประจำ ๑๖,๕๐๐ บาท`.

**5. Direct Cost.** Old: `ค่าใช้จ่ายที่นอกเหนือจากค่าใช้จ่ายบุคลากร ที่เกิดขึ้นในการดำเนินโครงการ
เช่น ค่าจัดทำรายงาน ค่าติดต่อสื่อสารในสำนักงาน ค่าจัดประชุมสัมมนา เป็นต้น`. New: costs that arise
directly and prominently in the project and must have a rate set clearly by law or regulation of the
contracting agency — `เช่น ค่าจัดประชุมสัมมนา` — count as project direct cost; items without a
legal or regulatory rate, such as report preparation and communication, are absorbed into the
mark-up factor and `ไม่สามารถตั้งเป็นค่าใช้จ่ายตรงได้`.

**6. Company development evidence.** Old: `ซอฟแวร์ที่ถูกกฎหมายมายสำหรับ พนักงานไม่ใช้งานอย่างน้อยร้อยละ
๓๐ ของพนักงานทั้งบริษัท`. New: `ซอฟแวร์ที่ถูกกฎหมายร้อยละ ๑๐๐ ของจำนวนเครื่องคอมพิวเตอร์ที่ใช้งานทั้งบริษัท`
— matching ว 44's `100 ของจำนวนเครื่องคอมพิวเตอร์ที่ใช้งานทั้งบริษัท` (p. 8 / printed p. 3).

### 3.4 Effective date

`ตั้งแต่ปีงบประมาณ พ.ศ. ๒๕๖๙ เป็นต้นไป` — from fiscal year 2569. This is stated twice on page 1:
once in the recital (`ได้แจ้งเรียนให้หน่วยงานของรัฐ สืบปฏิบัติตามหลักเกณฑ์ราคากลางการจ้างที่ปรึกษา
ฉบับใหม่ตั้งแต่ปีงบประมาณ พ.ศ. ๒๕๖๙ เป็นต้นไป`) and once in the purpose paragraph (`เพื่อให้หน่วยงานของรัฐมี
ความเข้าใจตรงกันในการจัดทำราคากลางการจ้างที่ปรึกษาสำหรับปีงบประมาณ พ.ศ. ๒๕๖๙ เป็นต้นไป`).
This is the same FY2569 start that ว 44 itself states (pdmo-medium-price-new, p. 3). The circular
itself is dated `๗ พฤศจิกายน ๒๕๖๘`.

---

## 4. What these documents do not say

Gaps a reader would expect to find and will not.

**On identity.**

- **No turnaround times anywhere.** The DOPA guide names the letters, the approvals and the
  signatories, and never says how long DOPA takes to answer, how long an approval takes, or how long
  cabinet approval takes (dopa-linkage-center, pp. 1–4). Every date in a plan built on it is
  invented.
- **No `Super User` definition.** No criteria, no qualification, no authority — only the four
  actions the appointee performs (dopa-linkage-center, p. 2).
- **No data specification.** Which fields Linkage Center holds, how a veteran record is flagged, how
  age is derived, what identifiers are returned, response formats, SLAs, error handling, availability
  — none of it is in the guide (pp. 1–4).
- **No volume, rate or cost for linkage.** No fees, no quotas, no throughput limits.
- **No security specification.** No authentication method for server-to-server calls, no certificate
  or key management, no audit-log requirement, no data-residency rule. The only security-adjacent
  statement is the applicable Minister of Interior or data-owning agency approval requirement for official-records data (p. 3).
- **The headless path's approval chain is unresolved.** The guide says the headless routes are
  modes 2–4 and that they run through the letters on pp. 1–2, but it never states whether the
  `ใช้สิทธิของประชาชน` exemption (`โดยไม่ต้องขออนุญาตใช้ข้อมูลของหน่วยงานเจ้าของข้อมูล`) is available to a
  machine call. Read literally, that exemption sits in the column whose purpose is counter service
  with a Smart Card; whether a backend can claim it is not stated (p. 3).
- **No mention of the common-ticket system** anywhere in the DOPA guide.
- **No PDPA treatment.** The guide predates nothing and references no data-protection obligation,
  despite taking citizen identity.

**On cost.**

- **No actual project cost anywhere.** The documents give a *basis* for calculating price — salary
  rates, mark-up factors, time units — and never a figure for any project, no man-month plan, no
  total. Any number in a budget derived from these is the estimator's arithmetic, not the
  document's.
- **No VAT rate.** §8.1 says VAT is applied and when it is exempt; the rate itself is not in ว 44
  (p. 13 / printed p. 8).
- **No rounding rule** for the billable rate, and no rule for rates that do not divide evenly.
- **No indirect-cost ceiling**, no cap on the share of a project that may be overhead, no
  profitability constraint.
- **No travel, no per-diem, no out-of-pocket schedule.** The ว 73 Direct Cost row makes direct costs
  narrower (p. 2), but no rates are given for anything.
- **No rates for fiscal year 2569.** ว 44's tables are B.E. 2567 rates (p. 14 / printed p. 9); the
  inflation table runs to 2567 and stops (p. 26 / printed p. 21). ว 73 publishes no revised salary
  tables and no new inflation figures. The 2569 rates a project must use are not in this corpus.
- **No unit prices for non-consultancy work** — software development, hardware, and the fare
  collection system itself. ว 44 prices *consultants*; a system build is not consultancy under this
  document, and the corpus contains no other price basis.
- **No tie between the two documents.** ว 73 and ว 44 say nothing about Linkage Center, and the DOPA
  guide says nothing about prices. A reader wanting to know what it costs to *obtain* identity data
  has nothing in these three documents.
- **No definition of what a "project" is** for the purposes of the Direct Cost distinction, and no
  worked example of how the mark-up factor and direct cost combine in a single invoice.

---

## Appendix — verification notes

- **Page alignment.** For each of the three files, the extracted text was split on form feeds and
  compared, whitespace-normalised, against the PDF's own per-page text. Section *N* = PDF page *N* in
  all three. The ว 44 file begins with a form feed (its first page is blank) and ends with one, giving
  28 sections for 27 PDF pages.
- **The ว 73 text file is unusable.** Its fonts have no ToUnicode CMap; the extracted characters are
  raw CIDs. This was confirmed by inspecting the font objects (`CIDToGIDMap /Identity`, no
  `/ToUnicode` on 15 of 17 fonts, only 4 map entries on the other two) and by rendering the pages.
  Independent decoding of the CID stream was attempted against anchor-validated CID→Unicode maps
  borrowed from the sibling corpus PDFs; it confirmed the structure but not every glyph, so **every
  Thai string quoted from ว 73 in this note was read from a rendered page**, not from the text file.
- **Every figure quoted from ว 44 was taken from the extracted text**, since that extraction is
  clean; no ว 44 figure was reconstructed.
- **No value in any table was inferred.** Where a table cell was ambiguous in the text layer, it was
  checked against a render; nothing was filled in from expectation.
