# Laboratorio de pruebas (antes de desarrollar)

Objetivo: comprobar que **todo lo que va a usar la app funciona** antes de escribir la app.

- **Pruebas automáticas:** [`lab-phase0.yml`](../.github/workflows/lab-phase0.yml). Informe completo con capturas en la rama [`lab-results`](https://github.com/Inteligencia-Financiera/moto-map/blob/lab-results/REPORT.md).
- **Pruebas en el iPhone:** [`lab/iphone`](../lab/iphone). Se publica en https://inteligencia-financiera.github.io/moto-map/lab/

## Resultados de las pruebas automáticas (2027-01-01)

| Prueba | Resultado | Detalle |
|---|---|---|
| OpenFreeMap (mapa online del mundo) | ✅ | Responde y permite el acceso desde la app (CORS `*`). Datos hasta zoom 14 |
| Ciudades por zoom | ✅ | En zoom 9 alrededor de Nan ya salen 47 pueblos y 240 aldeas. Nan, Phayao, Lampang, Lamphun, Phrae, Pai… están todas |
| Nombres en dos idiomas | ✅ | Cada lugar trae `name` (local) y `name_en`. Probado en Tailandia, Camboya y Perú |
| Tailandés con MapLibre | ✅ | Se lee bien (algún acento un poco desplazado) |
| **Jemer con MapLibre** | ❌ → ✅ | MapLibre lo escribe mal (no ordena las letras). **Solución probada:** que el navegador dibuje los nombres (modo "canvas"). Así sale perfecto |
| Fronteras | ✅ | Provincias (nivel 4) y distritos (nivel 6). Las **77 provincias** de Tailandia, con nombre en inglés y tailandés |
| Números de carretera | ✅ | 96% de las carreteras troncales y 73% de las principales llevan número. También las rurales (`นน.001`) |
| Datos OSM Tailandia | ✅ | 36 ciudades, 1.042 pueblos, 22.094 aldeas y 5.420 caseríos. 77% de las aldeas con nombre en inglés |
| Rutas por carretera | ✅ | OSRM (FOSSGIS y demo) y Valhalla (FOSSGIS, perfil **moto**): Nan → Pua, unos 60 km por la 101. Todos permiten el acceso desde la app |
| Descarga de datos OSM | ⚠️ → ✅ | Geofabrik a veces rechaza conexiones desde GitHub. **Solución:** reintentos + fuente alternativa (openstreetmap.fr) |
| Fábrica de mapas (planetiler) | ✅ | Tailandia completa en **1 min 32 s** en GitHub Actions (más unos 4 min de descarga) |
| Tamaño de los mapas | ✅ | **Tailandia: 379 MB.** Provincia de Nan: **9 MB**. Datos OSM en bruto: 318 MB |
| Publicar en GitHub Releases | ✅ | `thailand.pmtiles` y `nan.pmtiles` subidos a la release `lab-test-maps` |
| **Mapa bajo demanda** | ✅ | El Worker pidió a GitHub Actions que ejecutara una tarea (`lab-dispatch`) y GitHub la ejecutó. El token está solo en los secretos |
| **Cloudflare Worker (puerta)** | ✅ | `https://moto-map.motomap.workers.dev`. Sirve los archivos de Releases con CORS y lecturas parciales (Range). **Tailandia entera (396 MB) en 12 s**; Nan en 0,3 s |

## Pendiente (necesita tu iPhone y la puesta en marcha de `docs/SETUP.md`)

| Prueba | Necesita |
|---|---|
| Instalación como app | GitHub Pages activado |
| Almacenamiento (300 MB / 1 GB) | GitHub Pages |
| Pantalla siempre encendida | GitHub Pages |
| GPS y qué pasa al bloquear la pantalla | GitHub Pages |
| Mapa online en Safari real (tailandés, jemer) | GitHub Pages |
| Descarga del mapa de Nan desde Releases + modo avión | GitHub Pages |
| Rutas desde el iPhone | GitHub Pages |
| Google: login, crear hoja, escribir y leer | GitHub Pages + Google Cloud |
| Mapa bajo demanda desde el iPhone | — (ya probado desde el servidor) |
