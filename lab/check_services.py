"""Phase 0 lab: check the external online services the app will use.

- OpenFreeMap vector tiles (what data fields and places they contain)
- Public routing servers (CORS for browsers + road following in Thailand)

Usage: python check_services.py > report.md
"""
import json
import math
from collections import Counter

import mapbox_vector_tile
import requests

ORIGIN = "https://inteligencia-financiera.github.io"
UA = {"User-Agent": "moto-map-lab/0.1 (+https://github.com/Inteligencia-Financiera/moto-map)"}

POINTS = {
    "Nan (TH)": (100.7735, 18.7833),
    "Phnom Penh (KH)": (104.9160, 11.5625),
    "Cusco (PE)": (-71.9675, -13.5320),
}


def tile_xy(lon, lat, z):
    n = 2 ** z
    x = int((lon + 180) / 360 * n)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
    return x, y


def cors(resp):
    return resp.headers.get("Access-Control-Allow-Origin", "(none)")


def openfreemap():
    print("## OpenFreeMap (online map tiles)\n")
    tj = requests.get("https://tiles.openfreemap.org/planet", headers={**UA, "Origin": ORIGIN}, timeout=30)
    print(f"- TileJSON: HTTP {tj.status_code}, CORS `{cors(tj)}`")
    meta = tj.json()
    url = meta["tiles"][0]
    print(f"- Tile URL template: `{url}`  maxzoom={meta.get('maxzoom')}")
    st = requests.get("https://tiles.openfreemap.org/styles/liberty", headers={**UA, "Origin": ORIGIN}, timeout=30)
    print(f"- Style 'liberty': HTTP {st.status_code}, CORS `{cors(st)}`, glyphs `{st.json().get('glyphs')}`\n")

    for label, (lon, lat) in POINTS.items():
        print(f"### {label}\n")
        for z in (7, 9, 11, 13, 14):
            x, y = tile_xy(lon, lat, z)
            r = requests.get(url.format(z=z, x=x, y=y), headers={**UA, "Origin": ORIGIN}, timeout=30)
            if r.status_code != 200:
                print(f"- z{z}: HTTP {r.status_code}")
                continue
            t = mapbox_vector_tile.decode(r.content)
            places = t.get("place", {}).get("features", [])
            classes = Counter(f["properties"].get("class") for f in places)
            admin = Counter(f["properties"].get("admin_level") for f in t.get("boundary", {}).get("features", []))
            refs = sorted({str(f["properties"].get("ref")) for f in t.get("transportation_name", {}).get("features", [])
                           if f["properties"].get("ref")})[:15]
            print(f"- z{z} ({len(r.content) // 1024} KB, CORS `{cors(r)}`): places {dict(classes)}; "
                  f"boundary admin_levels {dict(admin)}; road refs {refs}")
            if z == 11 and places:
                keys = sorted({k for f in places for k in f["properties"].keys()})
                print(f"  - place fields: `{', '.join(keys)}`")
                for f in places[:4]:
                    pr = f["properties"]
                    print(f"  - example: class={pr.get('class')} name=`{pr.get('name')}` "
                          f"name_en=`{pr.get('name_en')}` name:latin=`{pr.get('name:latin')}` "
                          f"name_int=`{pr.get('name_int')}`")
        print()


def routing():
    print("## Public routing servers (Nan -> Pua, should follow road 101)\n")
    a, b = (100.7735, 18.7833), (100.9160, 19.1790)
    tests = {
        "OSRM demo (router.project-osrm.org)":
            f"https://router.project-osrm.org/route/v1/driving/{a[0]},{a[1]};{b[0]},{b[1]}?steps=true&overview=false",
        "FOSSGIS OSRM (routing.openstreetmap.de)":
            f"https://routing.openstreetmap.de/routed-car/route/v1/driving/{a[0]},{a[1]};{b[0]},{b[1]}?steps=true&overview=false",
    }
    for name, u in tests.items():
        try:
            r = requests.get(u, headers={**UA, "Origin": ORIGIN}, timeout=60)
            d = r.json()
            route = d["routes"][0]
            refs = Counter(s.get("ref", "") for leg in route["legs"] for s in leg["steps"] if s.get("ref"))
            print(f"- **{name}**: HTTP {r.status_code}, CORS `{cors(r)}`, "
                  f"{route['distance'] / 1000:.1f} km, roads {dict(refs)}")
        except Exception as e:  # noqa: BLE001
            print(f"- **{name}**: FAILED ({e})")

    body = {"locations": [{"lon": a[0], "lat": a[1]}, {"lon": b[0], "lat": b[1]}],
            "costing": "motorcycle", "units": "kilometers"}
    try:
        r = requests.post("https://valhalla1.openstreetmap.de/route", data=json.dumps(body),
                          headers={**UA, "Origin": ORIGIN, "Content-Type": "text/plain"}, timeout=60)
        d = r.json()
        if "trip" not in d:
            raise RuntimeError(f"HTTP {r.status_code}, CORS `{cors(r)}`, answer: {str(d)[:300]}")
        summ = d["trip"]["summary"]
        streets = Counter(n for m in d["trip"]["legs"][0]["maneuvers"] for n in m.get("street_names", []))
        print(f"- **FOSSGIS Valhalla (valhalla1.openstreetmap.de, motorcycle)**: HTTP {r.status_code}, "
              f"CORS `{cors(r)}`, {summ['length']:.1f} km, roads {dict(streets)}")
    except Exception as e:  # noqa: BLE001
        print(f"- **FOSSGIS Valhalla**: FAILED ({e})")
    print()


if __name__ == "__main__":
    for fn in (openfreemap, routing):
        try:
            fn()
        except Exception as e:  # noqa: BLE001
            print(f"\n**{fn.__name__} FAILED: {e}**\n")
