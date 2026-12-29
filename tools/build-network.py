#!/usr/bin/env python3
"""Build the eight-line map from the OTP Namtang GTFS feed.

Coordinates come only from stops.txt and shapes.txt. Last-mile links are
other GTFS stops within WALK_M metres of a rail station. Nothing is guessed:
a station with no nearby stop is recorded with empty lists.

Usage:
  python3 tools/build-network.py /path/to/gtfs-dir app/data/network.json
"""
from __future__ import annotations

import csv
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

# Feed published by OTP. Version is read from feed_info.txt at build time.
RAIL = {
    "1": "green",
    "2": "green",
    "3": "blue",
    "4": "purple",
    "5": "arl",
    "2025": "gold",
    "2026": "red",
    "2027": "red",
    "2224": "yellow",
    "2436": "pink",
}
# Colours published on the official measure site's map script, read 29 Dec 2026.
# Green uses the site's single green token; GTFS keeps separate Sukhumvit/Silom colours.
LINES = [
    {"id": "green", "th": "สายสีเขียว", "en": "Green Line", "color": "#8cb63c"},
    {"id": "blue", "th": "สายสีน้ำเงิน", "en": "Blue Line", "color": "#0017E6"},
    {"id": "purple", "th": "สายสีม่วง", "en": "Purple Line", "color": "#7918F2"},
    {"id": "yellow", "th": "สายสีเหลือง", "en": "Yellow Line", "color": "#FFD900"},
    {"id": "pink", "th": "สายสีชมพู", "en": "Pink Line", "color": "#ED40C2"},
    {"id": "red", "th": "สายสีแดง", "en": "Red Line", "color": "#AB2524"},
    {"id": "gold", "th": "สายสีทอง", "en": "Gold Line", "color": "#a2892a"},
    {"id": "arl", "th": "แอร์พอร์ต เรล ลิงก์", "en": "Airport Rail Link", "color": "#5E2028"},
]
# The 17 interchange pairs named by MRTA FAQ-135, 15 Dec 2026.
# Each side is (line id, Thai name fragment that appears in the GTFS stop name).
INTERCHANGES = [
    ("เตาปูน", [("blue", "เตาปูน"), ("purple", "เตาปูน")]),
    ("บางซื่อ–กรุงเทพอภิวัฒน์", [("blue", "บางซื่อ"), ("red", "กรุงเทพอภิวัฒน์")]),
    ("สวนจตุจักร–หมอชิต", [("blue", "สวนจตุจักร"), ("green", "หมอชิต")]),
    ("พหลโยธิน–ห้าแยกลาดพร้าว", [("blue", "พหลโยธิน"), ("green", "ห้าแยกลาดพร้าว")]),
    ("ลาดพร้าว", [("blue", "ลาดพร้าว"), ("yellow", "ลาดพร้าว")]),
    ("เพชรบุรี–มักกะสัน", [("blue", "เพชรบุรี"), ("arl", "มักกะสัน")]),
    ("สุขุมวิท–อโศก", [("blue", "สุขุมวิท"), ("green", "อโศก")]),
    ("สีลม–ศาลาแดง", [("blue", "สีลม"), ("green", "ศาลาแดง")]),
    ("บางหว้า", [("blue", "บางหว้า"), ("green", "บางหว้า")]),
    ("ศูนย์ราชการนนทบุรี", [("purple", "ศูนย์ราชการนนทบุรี"), ("pink", "ศูนย์ราชการนนทบุรี")]),
    ("บางซ่อน", [("purple", "บางซ่อน"), ("red", "บางซ่อน")]),
    ("หลักสี่", [("pink", "หลักสี่"), ("red", "หลักสี่")]),
    ("วัดพระศรีมหาธาตุ", [("pink", "วัดพระศรีมหาธาตุ"), ("green", "วัดพระศรีมหาธาตุ")]),
    ("หัวหมาก", [("yellow", "หัวหมาก"), ("arl", "หัวหมาก")]),
    ("สำโรง", [("yellow", "สำโรง"), ("green", "สำโรง")]),
    ("กรุงธนบุรี", [("green", "กรุงธนบุรี"), ("gold", "กรุงธนบุรี")]),
    ("พญาไท", [("green", "พญาไท"), ("arl", "พญาไท")]),
]
WALK_M = 400
MAX_BUS = 8
MAX_BOAT = 4


def read_csv(path: Path):
    with path.open(encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def metres(a, b):
    lat1, lon1 = a
    lat2, lon2 = b
    r = 6371000
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def thai_name(raw: str) -> str:
    name = raw.split(";", 1)[0].strip()
    for prefix in ("MRT ", "BTS ", "SRT ", "ARL ", "BTS", "MRT"):
        if name.startswith(prefix):
            name = name[len(prefix) :].strip()
    # Drop operator notes in brackets, keep the station name.
    if "[" in name:
        name = name.split("[", 1)[0].strip()
    if "(" in name and name.endswith(")"):
        name = name[: name.rfind("(")].strip()
    return name


def simplify(points, tol=0.00015):
    if len(points) <= 2:
        return points
    # Ramer–Douglas–Peucker in degrees; 0.00015 deg is about 17 m.
    def dist(p, a, b):
        if a == b:
            return math.hypot(p[0] - a[0], p[1] - a[1])
        t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (
            (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
        )
        t = max(0, min(1, t))
        return math.hypot(p[0] - (a[0] + t * (b[0] - a[0])), p[1] - (a[1] + t * (b[1] - a[1])))

    stack = [(0, len(points) - 1)]
    keep = {0, len(points) - 1}
    while stack:
        i, j = stack.pop()
        best, idx = 0, None
        for k in range(i + 1, j):
            d = dist(points[k], points[i], points[j])
            if d > best:
                best, idx = d, k
        if idx is not None and best > tol:
            keep.add(idx)
            stack.append((i, idx))
            stack.append((idx, j))
    return [points[i] for i in sorted(keep)]


def main():
    gtfs = Path(sys.argv[1])
    out = Path(sys.argv[2])
    feed = read_csv(gtfs / "feed_info.txt")[0]
    stops = {r["stop_id"]: r for r in read_csv(gtfs / "stops.txt")}
    routes = {r["route_id"]: r for r in read_csv(gtfs / "routes.txt")}
    trips = read_csv(gtfs / "trips.txt")
    trips_by_route = defaultdict(list)
    for t in trips:
        trips_by_route[t["route_id"]].append(t)

    rail_trip_ids = {t["trip_id"] for rid in RAIL for t in trips_by_route[rid]}
    # stop sequences for rail trips, and every stop used by non-rail trips
    rail_stops_on_trip = defaultdict(list)
    other_stop_routes = defaultdict(set)
    with (gtfs / "stop_times.txt").open(encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh):
            tid = row["trip_id"]
            if tid in rail_trip_ids:
                rail_stops_on_trip[tid].append((int(row["stop_sequence"]), row["stop_id"]))
            else:
                other_stop_routes[row["stop_id"]].add(tid)

    trip_route = {t["trip_id"]: t["route_id"] for t in trips}

    stations = {}
    line_stations = defaultdict(list)
    for rid, line in RAIL.items():
        seen = set()
        # Prefer the longest trip so the drawn order follows a full run.
        ordered_trips = sorted(
            trips_by_route[rid],
            key=lambda t: len(rail_stops_on_trip[t["trip_id"]]),
            reverse=True,
        )
        for trip in ordered_trips:
            seq = sorted(rail_stops_on_trip[trip["trip_id"]])
            for _, sid in seq:
                if sid in seen:
                    continue
                seen.add(sid)
                st = stops[sid]
                rec = stations.get(sid)
                if rec is None:
                    rec = {
                        "id": sid,
                        "name": thai_name(st["stop_name"]),
                        "name_en": (st["stop_name"].split(";", 1)[1].strip() if ";" in st["stop_name"] else ""),
                        "lat": round(float(st["stop_lat"]), 6),
                        "lon": round(float(st["stop_lon"]), 6),
                        "lines": [],
                    }
                    stations[sid] = rec
                if line not in rec["lines"]:
                    rec["lines"].append(line)
                line_stations[line].append(sid)

    # Shapes: one simplified polyline per distinct shape on these routes.
    shape_ids = {t["shape_id"] for rid in RAIL for t in trips_by_route[rid] if t.get("shape_id")}
    shape_line = {}
    for rid, line in RAIL.items():
        for t in trips_by_route[rid]:
            if t.get("shape_id"):
                shape_line[t["shape_id"]] = line
    shapes = defaultdict(list)
    with (gtfs / "shapes.txt").open(encoding="utf-8-sig", newline="") as fh:
        for row in csv.DictReader(fh):
            if row["shape_id"] in shape_ids:
                shapes[row["shape_id"]].append(
                    (int(row["shape_pt_sequence"]), float(row["shape_pt_lat"]), float(row["shape_pt_lon"]))
                )
    paths = []
    for sid, pts in shapes.items():
        pts = [(lat, lon) for _, lat, lon in sorted(pts)]
        simp = simplify(pts)
        paths.append({
            "line": shape_line[sid],
            "shape": sid,
            "pts": [[round(lat, 5), round(lon, 5)] for lat, lon in simp],
        })

    # Last mile: bus (3) and ferry (4) stops within WALK_M.
    candidates = []
    for sid, route_ids_via_trips in other_stop_routes.items():
        st = stops.get(sid)
        if not st:
            continue
        kinds = set()
        labels = set()
        for tid in route_ids_via_trips:
            route = routes.get(trip_route.get(tid, ""), {})
            rt = route.get("route_type")
            if rt == "3":
                kinds.add("bus")
            elif rt == "4":
                kinds.add("boat")
            short = (route.get("route_short_name") or "").strip()
            if short:
                labels.add(short)
        if not kinds:
            continue
        candidates.append({
            "id": sid,
            "name": thai_name(st["stop_name"]) or st["stop_name"].split(";", 1)[0],
            "lat": float(st["stop_lat"]),
            "lon": float(st["stop_lon"]),
            "kinds": kinds,
            "routes": sorted(labels)[:6],
        })

    last_mile = {}
    missing = 0
    for sid, rec in stations.items():
        here = (rec["lat"], rec["lon"])
        near_bus, near_boat = [], []
        for c in candidates:
            d = metres(here, (c["lat"], c["lon"]))
            if d > WALK_M:
                continue
            item = {
                "id": c["id"],
                "name": c["name"],
                "m": int(round(d)),
                "lat": round(c["lat"], 6),
                "lon": round(c["lon"], 6),
                "routes": c["routes"],
            }
            if "bus" in c["kinds"]:
                near_bus.append(item)
            if "boat" in c["kinds"]:
                near_boat.append(item)
        near_bus.sort(key=lambda x: x["m"])
        near_boat.sort(key=lambda x: x["m"])
        last_mile[sid] = {
            "bus": near_bus[:MAX_BUS],
            "boat": near_boat[:MAX_BOAT],
            "bus_n": len(near_bus),
            "boat_n": len(near_boat),
        }
        if not near_bus and not near_boat:
            missing += 1

    # Resolve interchange station ids. A fragment must match exactly one station on that line.
    by_line_name = defaultdict(list)
    for rec in stations.values():
        for line in rec["lines"]:
            by_line_name[(line, rec["name"])].append(rec)

    def find(line, frag):
        hits = [rec for rec in stations.values() if line in rec["lines"] and frag in rec["name"]]
        # Prefer the shortest name so "ลาดพร้าว" does not also catch "ลาดพร้าว 71".
        hits.sort(key=lambda r: len(r["name"]))
        exact = [r for r in hits if r["name"] == frag or r["name"].endswith(frag)]
        pool = exact or hits
        if not pool:
            raise SystemExit(f"no station for {line} {frag}")
        return pool[0]

    interchanges = []
    for label, sides in INTERCHANGES:
        ends = []
        for line, frag in sides:
            rec = find(line, frag)
            ends.append({"id": rec["id"], "line": line, "name": rec["name"], "lat": rec["lat"], "lon": rec["lon"]})
        interchanges.append({"name": label, "ends": ends})

    payload = {
        "source": {
            "publisher": feed["feed_publisher_name"],
            "url": "https://namtang-api.otp.go.th/download/namtang-gtfs.zip",
            "opendata": "https://namtang-api.otp.go.th/opendata",
            "version": feed["feed_version"],
            "start": feed["feed_start_date"],
            "end": feed["feed_end_date"],
            "walk_m": WALK_M,
            "note": "ระยะเป็นเมตรเส้นตรงจากพิกัดสถานีถึงพิกัดป้ายใน GTFS ไม่ใช่เวลาเดิน และไม่ใช่เส้นทางเดินจริง",
        },
        "colors_src": "สีสายจากสคริปต์แผนที่ของเว็บไซต์มาตรการ https://รถไฟฟ้า17-45.th อ่าน 29 ธ.ค. 2569",
        "lines": LINES,
        "stations": sorted(stations.values(), key=lambda r: (r["lines"][0], r["name"])),
        "paths": paths,
        "interchanges": interchanges,
        "lastMile": last_mile,
        "counts": {
            "stations": len(stations),
            "paths": len(paths),
            "interchanges": len(interchanges),
            "stations_without_last_mile": missing,
        },
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(payload["counts"], ensure_ascii=False))
    print("bytes", out.stat().st_size)


if __name__ == "__main__":
    main()
