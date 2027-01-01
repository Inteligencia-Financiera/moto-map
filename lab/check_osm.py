"""Phase 0 lab: inspect OpenStreetMap data for Thailand.

Usage: python check_osm.py places.osm.pbf roads.osm.pbf > report.md
"""
import sys
from collections import Counter

import osmium

TOWNS_TO_CHECK = ["Nan", "Phayao", "Lampang", "Lamphun", "Phrae", "Pai",
                  "Mae Hong Son", "Chiang Rai", "Uttaradit", "Loei"]


class Places(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.place = Counter()
        self.place_en = Counter()
        self.found = {}
        self.provinces = []

    def _place(self, o):
        p = o.tags.get("place")
        if p in ("city", "town", "village", "hamlet"):
            self.place[p] += 1
            if "name:en" in o.tags:
                self.place_en[p] += 1
            en = o.tags.get("name:en", "")
            if en in TOWNS_TO_CHECK and p in ("city", "town") and en not in self.found:
                self.found[en] = (p, o.tags.get("name", ""), o.tags.get("population", "?"))

    def node(self, n):
        self._place(n)

    def relation(self, r):
        if (r.tags.get("boundary") == "administrative"
                and r.tags.get("admin_level") == "4"
                and r.tags.get("ISO3166-2", "").startswith("TH-")):
            self.provinces.append((r.tags.get("name:en", "?"), r.tags.get("name", "?")))


class Roads(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.total = Counter()
        self.with_ref = Counter()
        self.refs = Counter()

    def way(self, w):
        h = w.tags.get("highway")
        if not h:
            return
        self.total[h] += 1
        ref = w.tags.get("ref")
        if ref:
            self.with_ref[h] += 1
            self.refs[ref.split(";")[0].strip()] += 1


def main():
    p = Places()
    p.apply_file(sys.argv[1])
    r = Roads()
    r.apply_file(sys.argv[2])

    print("## OpenStreetMap data — Thailand\n")
    print("### Places\n")
    print("| place | count | with name:en |")
    print("|---|---|---|")
    for k in ("city", "town", "village", "hamlet"):
        c = p.place[k]
        pct = f"{100 * p.place_en[k] / c:.0f}%" if c else "-"
        print(f"| {k} | {c} | {p.place_en[k]} ({pct}) |")

    print("\n### Towns Google Maps hides (should be city/town)\n")
    for t in TOWNS_TO_CHECK:
        v = p.found.get(t)
        print(f"- {t}: " + (f"place={v[0]}, name={v[1]}, population={v[2]}" if v else "**NOT FOUND as city/town**"))

    print(f"\n### Provinces (admin_level=4 with ISO3166-2 TH-*): **{len(set(p.provinces))}** (expected 77)\n")
    print(", ".join(sorted(f"{en} / {th}" for en, th in set(p.provinces))))

    print("\n### Roads with a number (ref)\n")
    print("| highway | ways | with ref |")
    print("|---|---|---|")
    for h in ("motorway", "trunk", "primary", "secondary", "tertiary"):
        t = r.total[h]
        pct = f"{100 * r.with_ref[h] / t:.0f}%" if t else "-"
        print(f"| {h} | {t} | {r.with_ref[h]} ({pct}) |")
    print("\nSample refs: " + ", ".join(f"`{k}`" for k, _ in r.refs.most_common(40)))


if __name__ == "__main__":
    main()
