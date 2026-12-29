#!/usr/bin/env python3
"""Simplify an OSM Overpass extract into the map basemap.

Input files are Overpass JSON with `out geom`. Coordinates are copied from
those ways and then thinned. Nothing is drawn that the extract does not contain.

Usage:
  python3 tools/build-basemap.py river.json roads.json app/data/basemap.json
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path


def simplify(points, tol):
    if len(points) <= 2:
        return points

    def dist(p, a, b):
        if a == b:
            return math.hypot(p[0] - a[0], p[1] - a[1])
        t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (
            (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2
        )
        t = max(0.0, min(1.0, t))
        return math.hypot(p[0] - (a[0] + t * (b[0] - a[0])), p[1] - (a[1] + t * (b[1] - a[1])))

    keep = {0, len(points) - 1}
    stack = [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        best, idx = 0.0, None
        for k in range(i + 1, j):
            d = dist(points[k], points[i], points[j])
            if d > best:
                best, idx = d, k
        if idx is not None and best > tol:
            keep.add(idx)
            stack.append((i, idx))
            stack.append((idx, j))
    return [points[i] for i in sorted(keep)]


def ways(path, tol, keep_name=False):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    out = []
    for el in data.get("elements", []):
        geom = el.get("geometry") or []
        if len(geom) < 2:
            continue
        pts = simplify([(g["lat"], g["lon"]) for g in geom], tol)
        if len(pts) < 2:
            continue
        row = {"pts": [[round(lat, 5), round(lon, 5)] for lat, lon in pts]}
        tags = el.get("tags") or {}
        if keep_name and tags.get("name"):
            row["name"] = tags["name"]
        if tags.get("highway"):
            row["kind"] = tags["highway"]
        out.append(row)
    return out


def main():
    river_path, roads_path, out_path = sys.argv[1:4]
    river = ways(river_path, 0.00025)
    roads = ways(roads_path, 0.00035)
    # Drop unnamed scraps that add ink without helping orientation.
    roads = [r for r in roads if r.get("kind") in {"motorway", "trunk", "primary"}]
    payload = {
        "source": {
            "publisher": "OpenStreetMap contributors",
            "license": "ODbL",
            "attribution": "© OpenStreetMap contributors",
            "extract": "Overpass API, ways with geometry, read 29 Dec 2026",
            "river": "waterway=river named เจ้าพระยา or Chao Phraya",
            "roads": "highway=motorway, trunk, or primary",
        },
        "river": river,
        "roads": roads,
        "counts": {"river": len(river), "roads": len(roads)},
    }
    out = Path(out_path)
    out.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(json.dumps(payload["counts"]), "bytes", out.stat().st_size)


if __name__ == "__main__":
    main()
