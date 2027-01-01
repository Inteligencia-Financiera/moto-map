"""Phase 0 lab: look inside our own generated .pmtiles (planetiler output).

Usage: python check_local_tiles.py tile_z14.pbf tile_z10.pbf > report.md
"""
import gzip
import sys
from collections import Counter

import mapbox_vector_tile

for path in sys.argv[1:]:
    raw = open(path, "rb").read()
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    t = mapbox_vector_tile.decode(raw)
    places = t.get("place", {}).get("features", [])
    print(f"- `{path}`: layers {sorted(t.keys())}; places {dict(Counter(f['properties'].get('class') for f in places))}")
    for f in places[:5]:
        pr = f["properties"]
        print(f"  - class={pr.get('class')} name=`{pr.get('name')}` name_en=`{pr.get('name_en')}`")
