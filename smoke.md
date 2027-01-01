# Worker smoke test — Fri Jan  1 09:37:50 UTC 2027

URL: https://moto-map.motomap.workers.dev

```
--- HEAD nan.pmtiles
HTTP/2 200 
content-length: 9272253
accept-ranges: bytes
access-control-allow-origin: *
--- Range 0-6 (PMTiles magic)
HTTP/2 206 
content-range: bytes 0-6/9272253
PMTiles
--- full download nan.pmtiles
HTTP 200, 9272253 bytes, 0.146157 s, 63440362 B/s
--- full download thailand.pmtiles
HTTP 200, 396395954 bytes, 4.442803 s, 89222041 B/s
--- dispatch endpoint (expects 501 until GH_DISPATCH_TOKEN is set)
Dispatched (HTTP 200)
```
