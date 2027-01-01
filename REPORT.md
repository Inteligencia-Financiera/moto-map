# Phase 0 lab report

Run: https://github.com/Inteligencia-Financiera/moto-map/actions/runs/53134398516 — Fri Jan  1 11:51:33 UTC 2027

## Download diagnostics

```
curl: (7) Failed to connect to download.geofabrik.de port 443 after 716 ms: Could not connect to server
--- following: 
--- protomaps builds
[{"key":"20230918.pmtiles","size":114683195425,"uploaded":"2023-09-18T11:02:48.409Z","version":"0.0.0"},{"key":"20230925.pmtiles","size":114804580614,"md5sum":"fgkfaoZYjf3PDTGgwOqnIg==","uploaded":"2023-09-25T10:59:15.461Z","version":"0.1.0"},{"key":"20231002.pmtiles","size":114848760756,"md5sum":"vR5aTJI70kFhl65G/16bMQ==","uploaded":"2023-10-02T16:47:30.874Z","version":"0.2.0"},{"key":"20231009.pmtiles","size":114952517844,"uploaded":"2023-10-09T10:10:14.864Z","version":"0.3.0"},{"key":"20231016.pmtiles","size":115092229733,"md5sum":"8POUuaeFIS3KRqUPwwS2Dg==","uploaded":"2023-10-16T09:31:29.9
```

## OpenFreeMap (online map tiles)

- TileJSON: HTTP 200, CORS `*`
- Tile URL template: `https://tiles.openfreemap.org/planet/20261227_080001_pt/{z}/{x}/{y}.pbf`  maxzoom=14
- Style 'liberty': HTTP 200, CORS `*`, glyphs `https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf`

### Nan (TH)

- z7 (243 KB, CORS `*`): places {'city': 52, 'town': 93, 'country': 3, 'state': 18}; boundary admin_levels {2: 2, 4: 1}; road refs []
- z9 (67 KB, CORS `*`): places {'city': 1, 'town': 47, 'village': 240, 'state': 1}; boundary admin_levels {4: 1, 2: 1, 6: 1}; road refs ['101']
- z11 (31 KB, CORS `*`): places {'town': 2, 'village': 121, 'hamlet': 51}; boundary admin_levels {6: 1}; road refs ['101']
  - place fields: `capital, class, name, name:be, name:da, name:de, name:el, name:en, name:fr, name:it, name:ja, name:ka, name:ko, name:latin, name:lt, name:nl, name:nonlatin, name:pl, name:ru, name:sl, name:sv, name:th, name:uk, name:ur, name:vi, name:zh, name_de, name_en, name_int, rank`
  - example: class=town name=`น่าน` name_en=`Nan` name:latin=`Nan` name_int=`Nan`
  - example: class=town name=`เวียงสา` name_en=`Wiang Sa` name:latin=`Wiang Sa` name_int=`Wiang Sa`
  - example: class=village name=`ภูเพียง` name_en=`Phu Phiang` name:latin=`Phu Phiang` name_int=`Phu Phiang`
  - example: class=village name=`บ้านตอง` name_en=`Ban Tong` name:latin=`Ban Tong` name_int=`Ban Tong`
- z13 (23 KB, CORS `*`): places {'town': 1, 'village': 12, 'hamlet': 7}; boundary admin_levels {6: 1}; road refs ['101', '1168', '1169']
- z14 (60 KB, CORS `*`): places {'town': 1, 'village': 5, 'hamlet': 3, 'neighbourhood': 1}; boundary admin_levels {6: 1}; road refs ['101', '1091', '1168', '1169', 'นน.001']

### Phnom Penh (KH)

- z7 (129 KB, CORS `*`): places {'city': 74, 'town': 53, 'country': 2, 'state': 4}; boundary admin_levels {4: 1, 2: 3}; road refs ['CT.02', 'CT.30', 'CT.31', 'CT.41', 'E4']
- z9 (80 KB, CORS `*`): places {'city': 18, 'town': 111, 'village': 125, 'country': 1, 'island': 8}; boundary admin_levels {4: 1, 6: 1}; road refs ['1', '2', '3', '4', '5', '6', '8', 'E4']
- z11 (57 KB, CORS `*`): places {'city': 2, 'town': 27, 'village': 89, 'hamlet': 110, 'island': 4}; boundary admin_levels {6: 1, 4: 1}; road refs ['0', '1', '2', '3', '4', '5', '6', 'E4']
  - place fields: `capital, class, name, name:af, name:am, name:ar, name:az, name:be, name:bg, name:bn, name:br, name:bs, name:ca, name:cs, name:cy, name:da, name:de, name:el, name:en, name:eo, name:es, name:et, name:eu, name:fa, name:fi, name:fr, name:fy, name:ga, name:gd, name:he, name:hi, name:hr, name:hu, name:hy, name:id, name:is, name:it, name:ja, name:ka, name:kk, name:kn, name:ko, name:la, name:latin, name:lb, name:lt, name:lv, name:mk, name:ml, name:mt, name:nl, name:nonlatin, name:oc, name:pa, name:pl, name:pnb, name:pt, name:ro, name:ru, name:sk, name:sl, name:sq, name:sr, name:sv, name:ta, name:te, name:th, name:tr, name:uk, name:ur, name:vi, name:zh, name:zh-Hans, name:zh-Hant, name_de, name_en, name_int, rank`
  - example: class=city name=`រាជធានីភ្នំពេញ` name_en=`Phnom Penh` name:latin=`Phnom Penh` name_int=`Phnom Penh`
  - example: class=city name=`ក្រុងតាខ្មៅ` name_en=`Ta Khmao` name:latin=`Ta Khmao` name_int=`Ta Khmao`
  - example: class=town name=`ឧដុង្` name_en=`Oudong` name:latin=`Oudong` name_int=`Oudong`
  - example: class=town name=`បាត់ដឹង` name_en=`Bat Doeng` name:latin=`Bat Doeng` name_int=`Bat Doeng`
- z13 (105 KB, CORS `*`): places {'city': 1, 'town': 9, 'village': 66, 'hamlet': 55, 'suburb': 3}; boundary admin_levels {6: 1}; road refs ['1']
- z14 (290 KB, CORS `*`): places {'city': 1, 'town': 6, 'village': 49, 'hamlet': 18, 'suburb': 1, 'neighbourhood': 3}; boundary admin_levels {6: 1}; road refs ['1']

### Cusco (PE)

- z7 (122 KB, CORS `*`): places {'city': 13, 'town': 77, 'village': 6, 'aboriginal_lands': 11, 'state': 14, 'province': 2}; boundary admin_levels {None: 2, 4: 1}; road refs []
- z9 (77 KB, CORS `*`): places {'city': 2, 'town': 30, 'village': 220, 'state': 1}; boundary admin_levels {6: 1, 4: 1}; road refs ['PE-28B', 'PE-28F', 'PE-28G', 'PE-3S', 'PE-3SF']
- z11 (47 KB, CORS `*`): places {'city': 1, 'town': 8, 'village': 178, 'hamlet': 128, 'suburb': 4}; boundary admin_levels {8: 1, 6: 1}; road refs ['PE-28B', 'PE-28F', 'PE-28G', 'PE-3S']
  - place fields: `capital, class, name, name:af, name:ar, name:az, name:be, name:bg, name:bn, name:br, name:ca, name:co, name:cs, name:cy, name:da, name:de, name:el, name:en, name:eo, name:es, name:et, name:eu, name:fa, name:fi, name:fr, name:ga, name:gd, name:he, name:hi, name:hr, name:hu, name:hy, name:id, name:is, name:it, name:ja, name:ka, name:kn, name:ko, name:la, name:latin, name:lt, name:lv, name:mk, name:mt, name:nl, name:oc, name:pl, name:pt, name:ro, name:ru, name:sk, name:sl, name:sq, name:sr, name:sv, name:ta, name:te, name:th, name:tr, name:uk, name:ur, name:vi, name:zh, name_de, name_en, name_int, rank`
  - example: class=city name=`Cuzco` name_en=`Cuzco` name:latin=`Cuzco` name_int=`Cuzco`
  - example: class=town name=`Urubamba` name_en=`Urubamba` name:latin=`Urubamba` name_int=`Urubamba`
  - example: class=town name=`Calca` name_en=`Calca` name:latin=`Calca` name_int=`Calca`
  - example: class=town name=`Anta` name_en=`Anta` name:latin=`Anta` name_int=`Anta`
- z13 (79 KB, CORS `*`): places {'city': 1, 'village': 12, 'hamlet': 19, 'suburb': 3}; boundary admin_levels {8: 1}; road refs ['CU-1109', 'CU-1110', 'PE-28G', 'PE-3S']
- z14 (371 KB, CORS `*`): places {'city': 1, 'hamlet': 1, 'suburb': 2, 'quarter': 3, 'neighbourhood': 39}; boundary admin_levels {8: 1}; road refs ['CU-117', 'PE-28G', 'PE-3S']

## Public routing servers (Nan -> Pua, should follow road 101)

- **OSRM demo (router.project-osrm.org)**: HTTP 200, CORS `*`, 60.2 km, roads {'101': 6}
- **FOSSGIS OSRM (routing.openstreetmap.de)**: HTTP 200, CORS `*`, 60.2 km, roads {'101': 6}
- **FOSSGIS Valhalla (valhalla1.openstreetmap.de, motorcycle)**: HTTP 200, CORS `*`, 60.5 km, roads {'ถนนผากอง': 1, 'ถนนมหายศ': 1, '101': 3, 'AH13': 4}

## Label rendering screenshots

### canvas-nan-z11
![canvas-nan-z11.png](screens/canvas-nan-z11.png)

### canvas-phnom-penh-z9
![canvas-phnom-penh-z9.png](screens/canvas-phnom-penh-z9.png)

### canvas-siem-reap-z11
![canvas-siem-reap-z11.png](screens/canvas-siem-reap-z11.png)

### cusco-z9
![cusco-z9.png](screens/cusco-z9.png)

### nan-z11
![nan-z11.png](screens/nan-z11.png)

### nan-z13
![nan-z13.png](screens/nan-z13.png)

### nan-z9
![nan-z9.png](screens/nan-z9.png)

### north-thailand-z7
![north-thailand-z7.png](screens/north-thailand-z7.png)

### phnom-penh-z9
![phnom-penh-z9.png](screens/phnom-penh-z9.png)

### siem-reap-z11
![siem-reap-z11.png](screens/siem-reap-z11.png)

## OSM data download

- ❌ `https://download.geofabrik.de/asia/thailand-latest.osm.pbf` → 000 https://download.geofabrik.de/asia/thailand-latest.osm.pbf curl: (7) Failed to connect to download.geofabrik.de port 443 after 626 ms: Could not connect to server after 104 s
- ❌ `https://download.openstreetmap.fr/extracts/asia/thailand.osm.pbf` → 404 https://download.openstreetmap.fr/extracts/asia/thailand.osm.pbf  after 0 s

