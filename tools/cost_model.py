"""Reproduce every THB band in 06-cost-estimate.md from its published inputs.

Run: python3 tools/cost_model.py          -> prints bands
     python3 tools/cost_model.py --check  -> asserts bands still match 06 (exit 1 on drift)

Inputs are copied from 06 §2 (PDMO Table 4/6 basic salaries) and 06 §3 (person-days).
Factors per PDMO กค 0410/ว 44 §4: company key 2.475 (0 credentials) .. 2.640 (all 3),
company assistant 2.255, public key 1.760, public assistant 1.496.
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
# (factor_lo, factor_hi) per provider and tier
FACTORS = {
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


def rate(role, provider, end):
    lo, hi, tier = ROLES[role]
    f = FACTORS[provider][tier][end]
    # PDMO practice: daily billing rate rounded to whole baht before multiplying by days.
    # (Rounding here reproduces every figure 06 published before the F4 fix, to the baht.)
    return round((lo, hi)[end] * f / DAYS_PER_MONTH)


def band(option, provider, days=None):
    days = days or DAYS
    out = []
    for end in (0, 1):
        total = sum(days[option][r][end] * rate(r, provider, end) for r in ROLES)
        out.append(total * (VAT if provider == "firm" else 1))
    return tuple(round(x) for x in out)


def all_bands():
    return {o: {p: band(o, p) for p in FACTORS} for o in DAYS}


def commercial(option):
    lo, hi = band(option, "firm")
    return (int(round(lo * COMMERCIAL_SPREAD[0], -3)), int(round(hi * COMMERCIAL_SPREAD[1], -3)))


def build_only(option, provider):
    lo, hi = band(option, provider, BUILD_DAYS)
    return (int(round(lo, -3)), int(round(hi, -3)))


def check(doc):
    text = doc.read_text(encoding="utf-8")
    bad = []
    for o, ps in all_bands().items():
        for p, (lo, hi) in ps.items():
            for v in (lo, hi):
                if f"{v:,}" not in text:
                    bad.append(f"{o}/{p}: {v:,} not found in {doc.name}")
    return bad


if __name__ == "__main__":
    for o, ps in all_bands().items():
        for p, (lo, hi) in ps.items():
            margin = CEILING - hi
            b = build_only(o, p)
            print(f"{o:8} {p:5} {lo:>10,} – {hi:>10,}   margin vs 500k: {margin:+,}   build-only {b[0]:,}–{b[1]:,}")
        c = commercial(o)
        print(f"{o:8} comm  {c[0]:>10,} – {c[1]:>10,}   margin vs 500k: {CEILING - c[1]:+,}")
    lo, hi, _ = ROLES["security"]
    print(f"security reviewer under ว 44 §4.2.1 (1.430): {round(lo*1.43/22):,} – {round(hi*1.43/22):,} THB/day")
    if "--check" in sys.argv:
        bad = check(pathlib.Path(__file__).resolve().parent.parent / "06-cost-estimate.md")
        print("\n".join(bad) or "OK: every band appears in 06-cost-estimate.md")
        sys.exit(1 if bad else 0)
