#!/usr/bin/env python3
"""Fill the art slots: replace each placeholder <span class="art-slot" …>…</span>
with <img class="art-slot" src="/art/NAME.webp" …> exactly as ART-BRIEF.md step 2
says. Nothing else in the file changes."""
import re
import sys

SLOTS = {
    # name: (page file, width, height, alt)
    "narrator-hero": ("eligibility.html", 912, 1152, "ดร.นน อธิบายข้อเสนอ"),
    "senior-register": ("eligibility.html", 1184, 880, "ผู้สูงอายุลงทะเบียนในเป๋าตัง"),
    "officer-check": ("eligibility.html", 1184, 880, "เจ้าหน้าที่ สนข. ตรวจรายการ"),
    "veteran-refund": ("eligibility.html", 1184, 880, "ทหารผ่านศึกได้รับเงินคืน"),
    "narrator-cost": ("eligibility.html", 1024, 1024, "ดร.นน ชี้ที่เพดาน 500,000"),
    "officer-questions": ("eligibility.html", 1024, 1024, "เจ้าหน้าที่ชี้ตารางคำถาม"),
    "narrator-report": ("report.html", 1024, 1024, "ดร.นน ถือรายงาน"),
    "officer-demo": ("demo.html", 1024, 1024, "เจ้าหน้าที่รอผลตรวจ"),
}

PUBLIC = "/Users/nonarkara/Projects/OTP/app/public"

for name, (page, w, h, alt) in SLOTS.items():
    path = f"{PUBLIC}/{page}"
    with open(path, encoding="utf-8") as f:
        src = f.read()
    pat = re.compile(
        r'<span class="art-slot"[^>]*?data-art="' + re.escape(name) + r'"[^>]*>'
        r'(?:<span>.*?</span>)?</span>',
        re.S,
    )
    hits = pat.findall(src)
    if len(hits) != 1:
        print(f"FAIL {name}: {len(hits)} placeholders in {page}")
        sys.exit(1)
    m = pat.search(src)
    ratio = re.search(r'aspect-ratio:([\d /]+)', m.group(0))
    ratio = ratio.group(1) if ratio else "1 / 1"
    img = (
        f'<img class="art-slot" src="/art/{name}.webp" width="{w}" height="{h}" '
        f'alt="{alt}" style="aspect-ratio:{ratio}">'
    )
    src = src[: m.start()] + img + src[m.end() :]
    with open(path, "w", encoding="utf-8") as f:
        f.write(src)
    print(f"filled {name} -> {page} ({w}x{h}, ratio {ratio})")

print("all slots filled")
