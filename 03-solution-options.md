# 03 — Solution Options & Architecture Comparison (ทางเลือกสถาปัตยกรรมระบบตรวจสอบสิทธิ์)

> **Document status:** Draft prepared by Builder Agent — **Flagged for independent Reviewer Agent sign-off before final release** (builder != reviewer).  
> **Date:** 3 December 2026 (3 ธันวาคม 2569)
> **Facts owned here:** the option comparison, the architecture and the failure modes. The canonical calendar is `04` §3.1; person-days and THB are `06` §3–§4.

---

## Architectural Design Guardrail Across All Options

> **Critical cryptographic note:** Never use unsalted `SHA-256(cid)` for a 13-digit Thai national ID. Because the 13th digit is a deterministic Modulo-11 checksum and prefixes follow structured patterns, the entire valid Thai CID keyspace ($< 10^{12}$ candidates) can be rainbow-tabled or brute-forced on modern GPUs in minutes. Every hashed design below uses **Keyed `HMAC-SHA256(K_otp_kms, cid)`** (with `K_otp_kms` held inside OTP's HSM/KMS and never readable by vendor engineers), plus `AES-256-GCM` envelope encryption only if temporary manual-review records require reversible display to an OTP officer.

---

## Option 1: Real-Time Synchronous API Check (ตรวจสอบแบบ Real-Time ทุกแหล่งข้อมูลขณะลงทะเบียน)

At the moment a user registers on **Paotang (`เป๋าตัง`)**, Krungthai calls OTP's Eligibility Gateway synchronously; OTP calls **DOPA Linkage Center / GDX** (for identity, Thai nationality, vital status, and age >= 60) and, if under 60 or claiming veteran status, calls a **WVO Verification API**, returning `PASS` / `FAIL` / `MANUAL_REVIEW` in `< 2–3 seconds`.

### Architecture Sketch — How a synchronous registration check resolves in real time without storing raw PII
```mermaid
flowchart LR
    KTB["Paotang / KTB Clearing"] -->|"1. mTLS POST /v1/verify"| GW["OTP Eligibility API (GDCC / OTP)"]
    GW -->|"2. Check active cid_hmac"| DB[("OTP Entitlement DB (HMAC only)")]
    GW -->|"3. REST Web-Service"| DOPA["DOPA Linkage Center / GDX"]
    GW -->|"4. mTLS API (if <60 or Veteran)"| WVO["WVO (อผศ.) API"]
    GW -->|"5. Append hash-chained event"| LOG[("Immutable Audit Log")]
    GW -->|"6. PASS / FAIL / REVIEW + code"| KTB
```

- **Security Model:** Mutual TLS (TLS 1.3 + client certs) on all hops (`KTB <-> OTP`, `OTP <-> DOPA`, `OTP <-> WVO`); `AES-256-GCM` at rest; `K_otp_kms` stored in HSM/KMS; strict RBAC + MFA on OTP admin console; tamper-evident hash-chained audit logs; zero plaintext CID/name/DOB written to disk or logs.
- **Failure Modes:** High coupling—if either DOPA Linkage Center or WVO's server slows down or drops offline during the **15 December 2569** launch surge, registration requests time out unless backed by an async circuit-breaker fallback (`REVIEW_UPSTREAM_UNAVAILABLE`). Also risks tripping DOPA rate/concurrency caps.
- **Privacy Risk:** **Low at rest, Moderate in transit.** OTP stores zero raw datasets, satisfying PDPA Section 22 minimisation; however, high-volume live PII transits OTP memory on every click.
- **Build Effort (Assumed Backend + Admin Review Console, Excl. Citizen UI & 12m SLA):** **66 – 94 person-days** (Tech Lead/Architect 12–16d, Backend Engineers 26–38d, Security Reviewer 7–10d, QA/Load Test 10–14d, PM/BA 8–12d, PDPA Legal Adviser 3–4d; plus **42 – 60 person-days** for 12-month 24x7 SLA) — *plus WVO's own effort if WVO does not already have a production-ready external API (`[UNVERIFIED]`).*
- **Running Cost Drivers:** High-availability multi-node compute + API gateway for launch burst (`100–300 RPS`), dedicated private network circuits (MPLS/GIN to both DOPA and WVO), 24x7 on-call SLA during registration spikes.
- **Pros & Cons for OTP:**
  - *Pros:* Instant UX on Paotang; always reflects latest DOPA vital status and WVO card status; zero bulk file transfers.
  - *Cons:* **Highest schedule risk** for the 15 Dec 2569 / 1 Jan 2570 launch; depends on WVO building/operating a resilient 24x7 API (`[UNVERIFIED]`) and active DOPA real-time quota.

---

## Option 2: Nightly Batch Reconciliation with Keyed-Hash WVO Table (ประมวลผลแบบ Batch รายคืน + ตาราง HMAC ทหารผ่านศึก)

Paotang accepts the user's registration into a **`PENDING_VERIFICATION` (`รอตรวจสอบสิทธิ์ภายใน 24 ชม.`)** state—compatible with the public **3-business-day G-Wallet refund rule** (`https://www.thaipbs.or.th/news/content/573299`). Each night, Krungthai drops an encrypted batch of new registrations to OTP; OTP reconciles veteran status against a **pre-loaded, keyed-HMAC WVO table (~200,000 rows)** and runs controlled batch/throttled DOPA checks, returning an encrypted decision file before morning.

### Architecture Sketch — How nightly batch reconciliation verifies eligibility within the T+3 clearing window
```mermaid
flowchart LR
    WVO["WVO (อผศ.)"] -->|"Weekly/Daily Encrypted Delta (HMAC)"| ING["OTP Ingestion Job"]
    ING --> VDB[("WVO Lookup (~200k HMAC rows)")]
    KTB["Paotang / KTB"] -->|"1. Nightly PGP+SFTP Batch"| WRK["OTP Batch Engine (GDCC / OTP)"]
    WRK -->|"2. O(1) HMAC Match"| VDB
    WRK -->|"3. Throttled DOPA Check"| DOPA["DOPA Linkage / Batch"]
    WRK -->|"4. Signed Result File (PASS/FAIL/REVIEW)"| KTB
    WRK -->|"5. Borderline Queue"| ADM["OTP Manual-Review Console"]
```

- **Security Model:** Files signed & encrypted with `PGP / AES-256` over SFTP/mTLS; WVO lookup table holds only `(cid_hmac, holder_category, valid_until)`—never names or disability codes; batch decryption keys reside in OTP KMS with ephemeral worker memory wiped after job completion; RBAC + MFA on Manual-Review Console; full batch manifest & row-hash audit log.
- **Failure Modes:** Delayed user feedback (up to 24 hours—users who mistype names or hold expired WVO cards find out the next day via Paotang push notification); stale WVO delta if WVO forgets to upload weekly updates; corrupt/late SFTP file requires automated schema check & alerting before 02:00 ICT.
- **Privacy Risk:** **Low if strictly HMAC-prehashed; Medium-High if raw CSVs are mishandled.** Must enforce automated ingestion that hashes on arrival (or at WVO) and immediately shreds transient staging files (`PDPA มาตรา 37 (3)`).
- **Build Effort:** **30 – 42 person-days** (Tech Lead 5–7d, Backend Engineers 11–16d, Security Reviewer 3–4d, QA 4–6d, PM/BA 4–5d, PDPA Legal Adviser 3–4d; plus **20 – 30 person-days** for 12-month daytime SLA).
- **Running Cost Drivers:** Minimal—small single-instance/serverless scheduled worker (`200,000` HMAC lookups in PostgreSQL/memory take `< 10 seconds`!), small KMS/DB footprint, daytime-only support SLA.
- **Pros & Cons for OTP:**
  - *Pros:* **Fastest and cheapest to build**; immune to launch-day traffic spikes; works even if WVO has zero API capability; can fit near/within fast-track procurement budgets.
  - *Cons:* No instant `PASS/FAIL` on screen during registration; requires Krungthai's Paotang flow to support an asynchronous "Pending -> Verified" status transition (`[UNVERIFIED — must ask KTB/OTP]`).

---

## Option 3: Hybrid Architecture — Recommended Target State (Real-Time Age/ID + Keyed-HMAC / Async Veterans)

Combines instant verification where data is already digital with zero-dependency resilience for the ~200,000 veterans dataset:
1. **60+ Age & Identity Path (Real-Time):** OTP exposes a fast mTLS REST endpoint (`POST /v1/verify`). It checks duplicate status, verifies identity/Thai nationality/living status/DOB via **DOPA Linkage Center (or accepts Paotang's DOPA-backed KYC assertion in Phase 1 if OTP's DOPA circuit is still being provisioned — `[ASSUMPTION]`)**, and computes `age >= 60` immediately. **Any Thai citizen >= 60 gets an instant `PASS_SENIOR_60` in `< 1 second` (including veterans who are >= 60!).**
2. **Under-60 Veterans Path (~200,000 Records via Keyed-HMAC Lookup + Async/Manual Fallback):** In the same `< 50 ms` API call, OTP checks `HMAC-SHA256(K_otp_kms, cid)` against the local KMS-protected WVO eligibility index (~200k rows synced daily/weekly via encrypted SFTP delta from WVO). Matching active records get an **instant `PASS_VETERAN`**; newly issued cards not yet in the delta or legacy records enter an **overnight WVO delta sync / OTP-WVO Manual-Review Queue (`MANUAL_REVIEW`)** without blocking registration!

### Architecture Sketch — How Hybrid gives >98% of applicants an instant answer without requiring a live WVO API
```mermaid
flowchart LR
    KTB["Paotang / KTB"] -->|"1. mTLS POST /v1/verify"| API["OTP Hybrid Service (GDCC / OTP)"]
    API -->|"2. Real-time ID, Vital, Age >= 60"| DOPA["DOPA Linkage / GDX"]
    API -->|"3. If <60: Local HMAC Lookup (<10ms)"| VDB[("WVO HMAC Index (~200k rows)")]
    WVO["WVO (อผศ.)"] -.->|"Encrypted Daily/Weekly Delta"| VDB
    API -->|"4a. Instant PASS / FAIL"| KTB
    API -->|"4b. Unmatched Veteran Claim -> Queue"| REV["Manual Review & Next-Day Callback"]
    REV -->|"5. Webhook / Batch Callback"| KTB
```

- **Security Model:** mTLS 1.3 API with Krungthai; OTP-owned KMS key `K_otp_kms` for HMAC indexing (`cid_hmac` + `valid_until` only, zero Section 26 disability fields, zero vendor access to raw WVO file); AES-256-GCM at rest; RBAC + MFA + masked-by-default UI for manual reviewers; zero PII in logs; immutable hash-chained audit trail.
- **Failure Modes:**
  - *If WVO's office network is offline:* **Zero impact** on live registrations—the local HMAC index continues serving `< 10 ms` lookups.
  - *If DOPA Linkage flickers:* Circuit breaker switches temporarily to `REVIEW_UPSTREAM_UNAVAILABLE` async retry queue and calls KTB back once DOPA recovers.
  - *If a veteran got a new card yesterday (not yet in weekly delta):* Routed cleanly to `MANUAL_REVIEW` / next-day delta rather than falsely rejected.
- **Privacy Risk:** **Lowest practical risk.** Zero raw WVO PII stored at OTP; vendor never touches plaintext citizen or veteran datasets; seniors >= 60 who also happen to be veterans pass via age alone without even touching veteran records (data minimisation under PDPA Section 22).
- **Build Effort:** **46 – 66 person-days** (Tech Lead 8–11d, Backend Engineers 18–26d, Security Reviewer 5–7d, QA/Load Test 7–10d, PM/BA 5–8d, PDPA Legal Adviser 3–4d; plus **30 – 40 person-days** for 12-month SLA). *(Note: **Lot A Fast-Track MVP** without the full web admin UI can ship in **24 – 30 person-days** of build + 6–10d 3-month warranty for the Dec 2569 / Jan 2570 launch window.)*
- **Running Cost Drivers:** Moderate—2 small stateless API containers behind load balancer + managed PostgreSQL (`200k` rows is `< 50 MB`!) + DOPA Linkage/GDX circuit.
- **Pros & Cons for OTP:**
  - *Pros:* Instant UX for both 60+ seniors and >98% of veterans; **zero requirement for WVO to build/host a 24x7 API**; survives upstream outages gracefully; clean upgrade path if WVO adds an API later.
  - *Cons:* Requires Krungthai to support either OTP's synchronous `/v1/verify` API (plus a small callback/batch update for the <2% `MANUAL_REVIEW` cases) and requires WVO to export periodic encrypted/hashed files.

---

## Side-by-Side Comparison Matrix

| Criterion | Option 1: Full Real-Time API | Option 2: Nightly Batch Only | Option 3: Hybrid *(Recommended)* |
|---|---|---|---|
| **User Experience on Paotang** | Instant (`< 2–3 s`) | Delayed (`Pending -> up to 24 h`) | **Instant (`< 1.5 s`) for >98%**; async only on edge cases |
| **Requires Live 24x7 WVO API?** | **Yes** *(high risk / unverified)* | No (encrypted/hashed file) | **No** (keyed-HMAC index + periodic delta) |
| **Requires Real-Time DOPA Linkage?** | Yes | Batch / throttled DOPA *(or KTB KYC)* | Yes *(or KTB KYC assertion in Phase 1)* |
| **Resilience to Launch-Day Surge (15 Dec 2569)** | Vulnerable to upstream bottlenecks | **Highest** (decoupled queue) | **High** (local WVO lookup + DOPA circuit-breaker) |
| **PDPA Privacy & Breach Exposure** | Low at rest; high live transit | Low if HMAC-only; risky if raw CSV kept | **Lowest** (HMAC-only WVO index; >=60 short-circuit) |
| **Estimated Build Effort (Excl. 12m SLA)** | **66 – 94 days** *(+42–60d SLA)* | **30 – 42 days** *(+20–30d SLA)* | **46 – 66 days** *(+30–40d SLA; Lot A MVP: 24–30d)* |
| **Time-to-Launch Feasibility** *(canonical calendar: `04` §3.1)* | **7 – 10 weeks** *(misses Dec 2569)* | **3 – 4 weeks** *(fastest MVP)* | **2 – 3 weeks (Phase 1)** -> **5 – 6 weeks (Full)** |
| **Ongoing Running Cost** | High (2x live circuits + 24x7 SLA) | **Lowest** (scheduled worker) | **Low–Moderate** (lightweight API + `<50 MB` DB) |

---

## Recommended Staged Execution for OTP (Given the 15 Dec 2569 / 1 Jan 2570 Window)

1. **Phase 1 (Week 1–3): Deploy Option 2 / Phase 1 Core of Option 3** inside GDCC or OTP servers—ingest WVO's ~200,000 eligible records as **keyed `HMAC-SHA256` rows** (`< 50 MB`, zero disability data), reconcile before the first **T+3 G-Wallet refund cycle** in January 2570, and ask Krungthai whether Paotang can pass its existing KYC-verified `age >= 60` + `Thai nationality` flag while OTP's direct DOPA Linkage permission is finalized.
2. **Target State (Week 4–6): Complete Option 3 Hybrid**—turn on real-time `/v1/verify` mTLS API + OTP Manual-Review Console + automated WVO delta sync and PDPA retention purge jobs.
