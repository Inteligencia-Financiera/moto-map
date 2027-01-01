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

## Resultados en el iPhone (2027-01-01, iOS con Safari 27.2)

| Prueba | Resultado | Detalle |
|---|---|---|
| Instalación como app | ✅ | Se abre desde la pantalla de inicio, con service worker |
| WebGL / mapa de prueba | ✅ | WebGL2, GPU de Apple. El mapa se dibuja en 0,4 s |
| Servicios del mapa desde el iPhone | ✅ | Estilo, teselas, fuentes e iconos responden en 40–80 ms |
| Almacenamiento | ✅ | Cuota de 39 GB, persistente. **OPFS: 1 GB en 4,8 s y 2 GB en 23 s.** La Cache API falla con 1 GB y deja la app en mal estado → **decisión: mapas en OPFS** |
| Mapa online (normal y canvas) | ✅ | Carga en menos de 1 s |
| Descarga desde Releases (vía Worker) | ✅ | Nan (9 MB) en 1 s, guardado en OPFS |
| Mapa desde el archivo del teléfono | ✅ | Se dibuja desde OPFS, **también en modo avión** |
| Rutas OSRM (FOSSGIS) | ✅ | 60,2 km en 0,8 s |
| Rutas Valhalla (FOSSGIS, moto) | ⚠️ | "Load failed" en el iPhone, pero funciona en WebKit y Chrome. Repetir. **Decisión: OSRM como principal y Valhalla como alternativa** |
| Google: login + crear hoja + escribir + leer | ✅ | Con el permiso `drive.file`. La app encuentra su hoja en Drive |
| Mapa bajo demanda desde el iPhone | ✅ | Worker → GitHub Actions |
| Pantalla siempre encendida | ⏳ | Activado; falta confirmar a mano que no se apaga |
| GPS | ⚠️ | **En Safari (pestaña) funciona.** En la app instalada (pantalla de inicio) falla siempre con "User denied Geolocation" sin preguntar, incluso con una app nueva (`/gps-test/`) y tras borrar los datos. Hay otros desarrolladores que describen lo mismo desde iOS 26 ([Apple Developer Forums](https://developer.apple.com/forums/thread/804381)). "Safari Websites" está en "While Using the App" y sigue fallando → **es una limitación de iOS, no de la app**. Opciones en estudio: icono que abre en Safari ("Open as Web App" desactivado) o app nativa con Capacitor |
| Jemer en modo canvas (visual) | ✅ | Phnom Penh: el jemer sale bien escrito y los nombres más grandes se leen bien → **decisión: nombres de lugares en modo canvas** |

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
