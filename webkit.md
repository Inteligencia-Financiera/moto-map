# WebKit / Chromium lab run

```
[webkit] controlled by service worker: True
[webkit] WebGL support: {'webgl2': True, 'webgl1': True}
[webkit] diag log: 'WebGL2: sí · WebGL: sí · GPU: Apple GPU\nMapLibre 5.24.2 · conexión: sí\nEstilo: HTTP 200, 43311 bytes, 88 ms\nTileJSON: HTTP 200, 19254 bytes, 12 ms\nTesela (Nan z9): HTTP 200, 69625 bytes, 16 ms\nFuente: HTTP 200, 76580 bytes, 20 ms\nIconos: HTTP 200, 27737 bytes, 15 ms\nLibrería MapLibre (unpkg): HTTP 200, 1060736 bytes, 17 ms\nCreando un mapa de prueba…\n· evento styledata a los 0.1 s\n· evento load a los 2.0 s\n· evento idle a los 2.0 s'
[webkit] console.warning: Expected value to be of type number, but found null instead.
[webkit] console.warning: Expected value to be of type number, but found null instead.
[webkit] maponline log: 'Modo de nombres: MapLibre\n· evento styledata a los 0.0 s\n· evento load a los 0.7 s\n· evento idle a los 1.1 s\nMapa cargado en 1.1 s. Revisa que los nombres se lean bien.\nModo de nombres: canvas (texto del navegador)\n· evento styledata a los 0.1 s\n· evento load a los 0.4 s\n· evento idle a los 1.9 s\nMapa cargado en 1.9 s. Revisa que los nombres se lean bien.'
[webkit] offline log: 'Descargando… 9 MB / 9 MB\nOPFS falló (The operation failed for an unknown transient reason (e.g. out of memory).); probando con Cache API…\nDescargado 9 MB en 0 s y guardado en el teléfono (Cache API).\nNo se pudo guardar el estilo: The operation failed for an unknown transient reason (e.g. out of memory).\nAbriendo el mapa descargado…\nError: The operation failed for an unknown transient reason (e.g. out of memory).'
[webkit] routing log: 'Valhalla (FOSSGIS): 60.5 km en 0.6 s\nOSRM (FOSSGIS): 60.2 km en 0.8 s'
[webkit] summary: '0 WebGL: OK — WebGL2\n0 Mapa de prueba: OK — se dibuja\n5 Mapa online: AVISO — cargado en 1.9 s: confirma a mano tailandés/jemer/español\n6 Descarga desde Releases: OK — 9 MB en 0 s\n6 Mapa sin conexión: FALLA — The operation failed for an unknown transient reason (e.g. out of memory).\n7 Rutas Valhalla (FOSSGIS): OK — 60.5 km\n7 Rutas OSRM (FOSSGIS): OK — 60.2 km'
[chromium] controlled by service worker: True
[chromium] WebGL support: {'webgl2': True, 'webgl1': True}
[chromium] console.warning: [.WebGL-0x1b5c0031b000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[chromium] console.warning: [.WebGL-0x1b5c0031b000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[chromium] console.warning: [.WebGL-0x1b5c0031b000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels
[chromium] console.warning: [.WebGL-0x1b5c0031b000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)
[chromium] diag log: 'WebGL2: sí · WebGL: sí · GPU: ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)\nMapLibre 5.24.2 · conexión: sí\nEstilo: HTTP 200, 43311 bytes, 22 ms\nTileJSON: HTTP 200, 19254 bytes, 9 ms\nTesela (Nan z9): HTTP 200, 69625 bytes, 13 ms\nFuente: HTTP 200, 76580 bytes, 11 ms\nIconos: HTTP 200, 27737 bytes, 10 ms\nLibrería MapLibre (unpkg): HTTP 200, 1060736 bytes, 9 ms\nCreando un mapa de prueba…\n· evento styledata a los 0.0 s\n· evento load a los 0.7 s\n· evento idle a los 0.7 s'
[chromium] console.warning: Expected value to be of type number, but found null instead.
[chromium] console.warning: Expected value to be of type number, but found null instead.
[chromium] console.warning: Expected value to be of type number, but found null instead.
[chromium] maponline log: 'Modo de nombres: MapLibre\n· evento styledata a los 0.0 s\n· evento load a los 0.4 s\n· evento idle a los 0.8 s\nMapa cargado en 0.8 s. Revisa que los nombres se lean bien.\nModo de nombres: canvas (texto del navegador)\n· evento styledata a los 0.0 s\n· evento load a los 0.4 s\n· evento idle a los 0.9 s\nMapa cargado en 0.9 s. Revisa que los nombres se lean bien.'
[chromium] offline log: 'Descargando… 9 MB / 9 MB\nDescargado 9 MB en 0 s y guardado en el teléfono (OPFS).\nEstilo, iconos y fuentes guardados para usar sin conexión (16/16).\nAbriendo el mapa descargado…\nArchivo en el teléfono: 9 MB. Conexión: sí\nMapa válido: zoom 0–14\n· evento styledata a los 0.0 s\n· evento load a los 0.3 s\n· evento idle a los 0.8 s\nMostrando mapa desde el teléfono (con conexión).'
[chromium] routing log: 'Valhalla (FOSSGIS): 60.5 km en 0.3 s\nOSRM (FOSSGIS): 60.2 km en 0.3 s'
[chromium] summary: '0 WebGL: OK — WebGL2\n0 Mapa de prueba: OK — se dibuja\n5 Mapa online: AVISO — cargado en 0.9 s: confirma a mano tailandés/jemer/español\n6 Descarga desde Releases: OK — 9 MB en 0 s\n6 Mapa sin conexión: OK — funciona (repite en modo avión)\n7 Rutas Valhalla (FOSSGIS): OK — 60.5 km\n7 Rutas OSRM (FOSSGIS): OK — 60.2 km'
```
