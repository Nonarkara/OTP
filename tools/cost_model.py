"""Reproduce every THB band in 06-cost-estimate.md from its published inputs.

Run: python3 tools/cost_model.py          -> prints bands
     python3 tools/cost_model.py --check  -> compares 06 §2 and §4.1 cell by cell, plus figures quoted in 00 and 07
     python3 tools/cost_model.py --json   -> bands as JSON (used by app/engine.test.js)

Inputs are copied from 06 §2 (PDMO Table 4/6 basic salaries) and 06 §3 (person-days).

Mark-up factors per PDMO กค 0902/ว 73 (7 พ.ย. 2568), the set in force since
1 Oct 2568: key staff keep the ว 44 factors (company 2.475 .. 2.640, public 1.760);
assistant staff: company, foundation and association 2.255, state educational institution
1.496; independent consultant 1.430 (ว 73 p.1 table, read from the page image 9 Dec 2569).
These equal the ว 44 factors, so ว 73 moves no band. An earlier version had 2.475 / 1.490
for assistants, which neither circular states. FACTORS_W44 is kept for the side-by-side table.
"""
import re, sys, pathlib

DAYS_PER_MONTH = 22
VAT = 1.07
CEILING = 500_000

# role: (salary_lo, salary_hi, tier)   tier: key | asst
ROLES = {
    "tech_lead": (70_050, 75_310, "key"),
    "backend":   (41_310, 55_080, "asst"),
    "security":  (61_690, 69_670, "key"),
    "qa":        (37_820, 45_820, "asst"),
    "pm":        (55_080, 63_110, "asst"),   # F4: one tier (assistant) at both ends
    "legal":     (46_870, 58_110, "key"),
}
# (factor_lo, factor_hi) per provider and tier — กค 0902/ว 73, in force since 1 Oct 2568
FACTORS = {
    "univ": {"key": (1.760, 1.760), "asst": (1.496, 1.496)},
    "firm": {"key": (2.475, 2.640), "asst": (2.255, 2.255)},
}
# กค 0910/ว 44 §4 (22 ส.ค. 2567) — the earlier set, published alongside for comparison only
FACTORS_W44 = {
    "univ": {"key": (1.760, 1.760), "asst": (1.496, 1.496)},
    "firm": {"key": (2.475, 2.640), "asst": (2.255, 2.255)},
}
# build-only person-days per role, from 06 §3 (first figure in each cell)
BUILD_DAYS = {
    "lot_a":   {"tech_lead": (4, 5),   "backend": (10, 12), "security": (3, 4),  "qa": (3, 4),   "pm": (2, 3),  "legal": (2, 2)},
    "option2": {"tech_lead": (5, 7),   "backend": (11, 16), "security": (3, 4),  "qa": (4, 6),   "pm": (4, 5),  "legal": (3, 4)},
    "option3": {"tech_lead": (8, 11),  "backend": (18, 26), "security": (5, 7),  "qa": (7, 10),  "pm": (5, 8),  "legal": (3, 4)},
    "option1": {"tech_lead": (12, 16), "backend": (26, 38), "security": (7, 10), "qa": (10, 14), "pm": (8, 12), "legal": (3, 4)},
}
COMMERCIAL_SPREAD = (1.35, 1.65)  # [ASSUMPTION] 06 §2, applied to the firm+VAT band, rounded to 1,000

# total person-days (build + warranty/SLA) per role, from 06 §3
DAYS = {
    "lot_a":   {"tech_lead": (5, 6),   "backend": (14, 18), "security": (4, 5),   "qa": (3, 5),   "pm": (2, 4),   "legal": (2, 2)},
    "option2": {"tech_lead": (7, 10),  "backend": (23, 34), "security": (5, 7),   "qa": (6, 9),   "pm": (6, 8),   "legal": (3, 4)},
    "option3": {"tech_lead": (11, 15), "backend": (36, 50), "security": (8, 11),  "qa": (10, 14), "pm": (8, 12),  "legal": (3, 4)},
    "option1": {"tech_lead": (16, 22), "backend": (52, 74), "security": (11, 16), "qa": (14, 20), "pm": (12, 18), "legal": (3, 4)},
}


def rate(role, provider, end, factors=None):
    lo, hi, tier = ROLES[role]
    f = (factors or FACTORS)[provider][tier][end]
    # PDMO practice: daily billing rate rounded to whole baht before multiplying by days.
    # (Rounding here reproduces every figure 06 published before the F4 fix, to the baht.)
    return round((lo, hi)[end] * f / DAYS_PER_MONTH)


def band(option, provider, days=None, factors=None):
    days = days or DAYS
    out = []
    for end in (0, 1):
        total = sum(days[option][r][end] * rate(r, provider, end, factors) for r in ROLES)
        out.append(total * (VAT if provider == "firm" else 1))
    return tuple(round(x) for x in out)


def all_bands(factors=None):
    return {o: {p: band(o, p, factors=factors) for p in FACTORS} for o in DAYS}


def commercial(option, factors=None):
    lo, hi = band(option, "firm", factors=factors)
    return (int(round(lo * COMMERCIAL_SPREAD[0], -3)), int(round(hi * COMMERCIAL_SPREAD[1], -3)))


def build_only(option, provider, factors=None):
    lo, hi = band(option, provider, BUILD_DAYS, factors=factors)
    return (int(round(lo, -3)), int(round(hi, -3)))


ROW_LABEL = {"lot_a": "| **Lot A", "option2": "| **Option 2", "option3": "| **Option 3", "option1": "| **Option 1"}
ROLE_ROW = {"tech_lead": "| **1.", "backend": "| **2.", "security": "| **3.", "qa": "| **4.", "pm": "| **5.", "legal": "| **6."}
RANGE = re.compile(r"([\d,]+) ?– ?([\d,]+)")
NUM = re.compile(r"\b\d{1,3}(?:,\d{3})+\b")
NOT_COSTS = {200_000, 500_000}  # veteran count and the ceiling, quoted as context


def _n(x):
    return int(x.replace(",", ""))


def _row(text, prefix):
    rows = [l for l in text.splitlines() if l.startswith(prefix)]
    if len(rows) != 1:
        raise ValueError(f"expected one row starting {prefix!r}, found {len(rows)}")
    return [c.strip() for c in rows[0].split("|")[1:-1]]


def every_figure():
    """Every cost figure the model can produce, under either factor set."""
    figs = set()
    for o in DAYS:
        for factors in (FACTORS, FACTORS_W44):
            for p in FACTORS:
                figs.update(band(o, p, factors=factors)); figs.update(build_only(o, p, factors=factors))
            figs.update(commercial(o, factors=factors))
    return figs


def check_bands(doc, factors, label, bad):
    """One §4 band table: the three columns, the build-only figures, the margins and the verdict."""
    for o, prefix in ROW_LABEL.items():
        cells = _row(doc, prefix)
        want = {"A": band(o, "univ", factors=factors), "B": band(o, "firm", factors=factors), "C": commercial(o, factors=factors)}
        for i, k in ((1, "A"), (2, "B"), (3, "C")):
            got = tuple(_n(x) for x in RANGE.search(cells[i]).groups())
            if got != want[k]:
                bad.append(f"{label} {o}/{k}: {got} != model {want[k]}")
        for i, p in ((1, "univ"), (2, "firm")):
            m = re.search(r"Build only: (\d+)k–(\d+)k", cells[i])
            if m and (int(m[1]) * 1000, int(m[2]) * 1000) != build_only(o, p, factors=factors):
                bad.append(f"{label} {o}/{p} build-only: {m[1]}k–{m[2]}k != model {build_only(o, p, factors=factors)}")
        margins = [int(x.replace("−", "-").replace(",", "")) for x in re.findall(r"[+−-][\d,]+", cells[4])]
        want_m = [CEILING - want[k][1] for k in "ABC"]
        if margins != want_m:
            bad.append(f"{label} {o} margins: {margins} != model {want_m}")
        fits = [m >= 0 for m in want_m]
        verdict = cells[5]
        for k, m in zip("ABC", want_m):  # a fit by under 2% of the ceiling must be called out with its margin
            if 0 <= m < CEILING * 0.02 and f"{m:,}" not in verdict:
                bad.append(f"{label} {o}/{k}: thin margin {m:,} not stated in the verdict")
            yes = re.search(r"Yes under ([^.;]*)", verdict)
            if m < 0 and yes and f"({k})" in yes[1]:
                bad.append(f"{label} {o}/{k}: verdict says it fits but margin is {m:,}")
        if not any(fits) and not verdict.startswith("**No**"):
            bad.append(f"{label} {o} verdict should start **No**: {verdict[:40]}")
        if any(fits) and not verdict.startswith("**Yes"):
            bad.append(f"{label} {o} verdict should start **Yes: {verdict[:40]}")


def check(root):
    """Cell-by-cell comparison of 06 §2 and §4.1 with the model, plus every cost figure quoted in 00 and 07."""
    bad = []
    full = (root / "06-cost-estimate.md").read_text(encoding="utf-8")
    sec2 = full.split("\n## 2.")[1].split("\n## 3.")[0]
    sec4 = full.split("\n## 4.")[1].split("\n## 5.")[0]
    doc = sec2
    # §2 day rates
    for role, prefix in ROLE_ROW.items():
        cells = _row(doc, prefix)
        for col, provider in ((3, "univ"), (4, "firm")):
            got = tuple(_n(x) for x in RANGE.search(cells[col]).groups())
            want = (rate(role, provider, 0), rate(role, provider, 1))
            if got != want:
                bad.append(f"06 §2 {role}/{provider}: {got} != model {want}")
    # §4.1 bands under the factor set in force, and §4.2 the same bands under the earlier set
    if "\n### 4.2" in sec4:
        sec41, sec42 = sec4.split("\n### 4.2", 1)
        check_bands(sec41, FACTORS, "06 §4.1", bad)
        check_bands(sec42, FACTORS_W44, "06 §4.2", bad)
    else:
        check_bands(sec4, FACTORS, "06 §4.1", bad)
    # 00 summary matrix and 07: every cost figure quoted must be one the model produces
    figs = every_figure()
    q00 = (root / "00-open-questions.md").read_text(encoding="utf-8").split("## Summary Decision Matrix")[1]
    for name, text in (("00 summary matrix", q00), ("07", (root / "07-draft-reply-to-dg-th.md").read_text(encoding="utf-8")),
                       ("report.html", _report(root))):
        for x in NUM.findall(text):
            v = _n(x)
            if v >= 100_000 and v not in NOT_COSTS and v not in figs:
                bad.append(f"{name}: {x} is not a figure the model produces")
    bad += check_ranges(root, full)
    return bad


def _report(root):
    """The report's prose with markup removed (its chart is drawn from briefing.json, which the tests guard)."""
    return re.sub(r"<[^>]+>", " ", (root / "app/public/report.html").read_text(encoding="utf-8"))


LABEL = re.compile(r"Lot A|Option ([123])|ระบบสมบูรณ์")


def _option(m):
    return "lot_a" if m[0] == "Lot A" else "option3" if m[0] == "ระบบสมบูรณ์" else f"option{m[1]}"


def check_ranges(root, full06):
    """Every cost range X – Y quoted in 00's matrix, 06 §6 and 07 must be a low and a high of the option named
    nearest before it; 07's within/over-ceiling wording must match Y; 07's pentest range must equal 06 §5."""
    bad = []
    pairs = {}
    for o in DAYS:  # low and high from one column, under either factor set
        pairs[o] = set()
        for factors in (FACTORS, FACTORS_W44):
            pairs[o] |= {band(o, "univ", factors=factors), band(o, "firm", factors=factors), commercial(o, factors=factors)}
    q00 = (root / "00-open-questions.md").read_text(encoding="utf-8").split("## Summary Decision Matrix")[1]
    s6 = full06.split("\n## 6.")[1].split("\n## 7.")[0]
    # Only the copyable message counts; the notes for Dr Non below it must not satisfy a check.
    t07 = (root / "07-draft-reply-to-dg-th.md").read_text(encoding="utf-8").split("\n## ")[1]
    for name, text in (("00 summary matrix", q00), ("06 §6", s6), ("07", t07), ("report.html", _report(root))):
        for r in RANGE.finditer(text):
            x, y = _n(r[1]), _n(r[2])
            if y < 100_000 or y in NOT_COSTS:
                continue
            labels = [m for m in LABEL.finditer(text, 0, r.start())]
            if not labels:
                bad.append(f"{name}: {r[0]} has no option label before it")
                continue
            o = _option(labels[-1])
            if (x, y) not in pairs[o]:
                bad.append(f"{name}: {r[0]} is not one column's band for {o} (nearest label '{labels[-1][0]}')")
    for line in t07.splitlines():
        ys = [_n(r[2]) for r in RANGE.finditer(line) if _n(r[2]) >= 100_000 and _n(r[2]) not in NOT_COSTS]
        over = re.search(r"(?<!ไม่)เกิน", line)
        if ys and max(ys) > CEILING and not over:
            bad.append(f"07: quotes {max(ys):,} without saying it exceeds 500,000: {line[:60]}")
    pen06 = RANGE.search(full06.split("Third-Party Accredited Pentest")[1].splitlines()[0])
    pen07 = [(_n(r[1]), _n(r[2])) for r in RANGE.finditer(t07) if _n(r[2]) == 200_000]
    if not pen06 or not pen07 or any(p != (_n(pen06[1]), _n(pen06[2])) for p in pen07):
        bad.append(f"07 pentest range {pen07} != 06 §5 item 4 {pen06 and pen06[0]}")
    return bad


if __name__ == "__main__":
    import json
    root = pathlib.Path(__file__).resolve().parent.parent
    if "--json" in sys.argv:
        print(json.dumps({o: {"A": band(o, "univ"), "B": band(o, "firm"), "C": commercial(o)} for o in DAYS}))
        sys.exit(0)
    for factors, name, prefix in ((FACTORS, "ว 73 (in force 1 Oct 2568)", "0902"), (FACTORS_W44, "ว 44 (earlier set)", "0910")):
        print(f"\n=== กค {prefix}/{name} ===")
        for o, ps in all_bands(factors).items():
            for p, (lo, hi) in ps.items():
                b = build_only(o, p, factors=factors)
                print(f"{o:8} {p:5} {lo:>10,} – {hi:>10,}   margin vs 500k: {CEILING - hi:+,}   build-only {b[0]:,}–{b[1]:,}")
            c = commercial(o, factors=factors)
            print(f"{o:8} comm  {c[0]:>10,} – {c[1]:>10,}   margin vs 500k: {CEILING - c[1]:+,}")
    print("\n=== กค 0902/ว 73 §2 day rates ===")
    for role in ROLES:
        print(f"  {role:10} univ {rate(role,'univ',0):>6,} – {rate(role,'univ',1):>6,}   firm {rate(role,'firm',0):>6,} – {rate(role,'firm',1):>6,}")
    lo, hi, _ = ROLES["security"]
    print(f"security reviewer under ว 73 §4.2.1 (1.430): {round(lo*1.43/22):,} – {round(hi*1.43/22):,} THB/day")
    print(f"security reviewer under ว 73 §4.2.2 (salary only): {round(lo/22):,} – {round(hi/22):,} THB/day")
    if "--check" in sys.argv:
        bad = check(root)
        print("\n".join(bad) or "OK: 06 §2 rates, §4.1/§4.2 cells, margins, verdicts, and every figure in 00/07/report match the model")
        sys.exit(1 if bad else 0)
