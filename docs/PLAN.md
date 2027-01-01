# Plan del proyecto — Moto Map

> Documento vivo. Se actualiza cada vez que tomamos una decisión.
> Estado actual: **Fase 0 (laboratorio de pruebas) en curso**. Resultados en `docs/LAB.md`.
> Última actualización: 2027-01-01

## 1. Qué es

Una **app web instalable (PWA)** para iPhone, pensada para viajar en moto. Primero Tailandia y luego el resto del mundo. Es **para uso personal y de amigos**: no es comercial y no hay que preparar la infraestructura para muchos usuarios. El código es público. Permite:

- Ver un mapa con **todas las ciudades, pueblos y aldeas**, que aparecen según el nivel de zoom. Es lo que Google Maps no hace bien en Tailandia.
- Ver las **fronteras de las provincias**.
- Marcar ciudades y provincias como **visitadas** o **vividas**.
- Crear **mapas propios** con ciudades, lugares favoritos y **rutas hechas con tramos de carretera**, con el número de cada carretera bien visible.
- **Descargar mapas por país o por provincia** para usarlos sin conexión con GPS.
- Guardar los datos de cada usuario en **su propio Google Drive**, sin servidor propio.

## 2. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Tipo de app | **App web instalable (PWA).** Se abre un enlace en Safari → "Añadir a pantalla de inicio". No necesita App Store, ni cuenta de desarrollador de Apple, ni Mac. |
| Código | GitHub: `Inteligencia-Financiera/moto-map` (público). Todo el trabajo se guarda ahí. |
| Alojamiento de la app | **GitHub Pages** (gratis, HTTPS). La app ocupa pocos MB y queda guardada en el teléfono después de la primera visita. |
| Mapas descargables | **GitHub Releases** (hasta 2 GB por archivo, sin límite total, descargas gratis). Se fabrican con **GitHub Actions**. Un **Cloudflare Worker** gratuito hace de "puerta": añade el permiso CORS que GitHub no da (comprobado) y permite pedir mapas bajo demanda. **No se usa R2.** |
| Idioma de la app | **Inglés americano (en-US)**. |
| Idioma del proyecto | Nosotros hablamos en **español**, y la documentación del proyecto está en español. El código, en inglés. |
| Nombres en el mapa | **Idioma local del país + inglés**, los dos con el mismo tamaño y en dos líneas: tailandés + inglés en Tailandia, jemer + inglés en Camboya, español + inglés en Perú. Si los dos nombres son iguales (Lima / Lima) o el país es de habla inglesa, se muestra una sola línea. |
| Cobertura | **Mundo entero con conexión.** Sin conexión, descarga **por país o por provincia**, uno cada vez. |
| Datos de usuario | **Google Drive del propio usuario** (una hoja de cálculo de Google Sheets que crea la app). Los datos se guardan primero en el teléfono y se sincronizan después. |
| Unidades | **Kilómetros** por defecto, con opción de millas. |
| Navegación paso a paso | **Más adelante.** De momento solo se muestra la posición GPS. |

## 3. Decisiones pendientes

- [ ] **Nombre definitivo de la app.** "Moto Map" es provisional; se decidirá más adelante.
- [ ] **Colores de los carteles** de carretera según el tipo (se verá con un prototipo).
- [ ] ¿**Dominio propio**? Opcional, unos 10 USD al año. Facilita el trámite con Google y queda más profesional.

## 4. Arquitectura

```
iPhone (PWA en Safari / pantalla de inicio)
 ├── App (HTML/JS)  ← descargada una vez desde GitHub Pages y guardada en el teléfono
 ├── Motor de mapa: MapLibre GL JS
 ├── Almacenamiento local: IndexedDB / OPFS
 │     ├── datos del usuario (visitados, mapas, rutas, favoritos)
 │     └── mapas descargados (archivos .pmtiles por país o provincia)
 ├── GPS: Geolocation API (+ "Keep screen on" con Screen Wake Lock)
 │
 ├──► Mapa online: teselas vectoriales de OpenStreetMap (OpenFreeMap u otra fuente gratis)
 ├──► Mapas descargables: Cloudflare Worker (puerta) ──► GitHub Releases
 ├──► Rutas por carretera (con conexión): Valhalla de FOSSGIS (perfil moto), con OSRM de FOSSGIS como alternativa
 └──► Google Drive / Sheets del usuario (login con Google, permiso drive.file)

GitHub (Inteligencia-Financiera/moto-map)
 ├── Código de la app
 ├── GitHub Pages   → sirve la app
 ├── GitHub Actions → "fábrica" de mapas: descarga OSM, genera .pmtiles, publica en Releases
 └── GitHub Releases → almacén de mapas descargables

Cloudflare Worker (gratis, no almacena nada)
 ├── GET  /map/{id}     → entrega el archivo de Releases al teléfono con permiso CORS
 └── POST /request/{id} → pide a GitHub Actions que fabrique un mapa que todavía no existe
                          (la llave de GitHub se guarda en el Worker, nunca en la app)
```

### 4.1 Datos del mapa: OpenStreetMap

- **Lugares:** etiqueta `place` = city / town / village / hamlet. El estilo decide qué se muestra en cada nivel de zoom.
- **Fronteras en Tailandia:**
  - `admin_level` 4 = provincia (changwat, 77).
  - `admin_level` 6 = distrito (amphoe, 878).
  - `admin_level` 8 = subdistrito (tambon, unos 7.255).
- **Carreteras:** la etiqueta `ref` contiene el número. Sistema tailandés:
  - 1 dígito = nacionales principales.
  - 2 dígitos = primarias.
  - 3 dígitos = secundarias.
  - 4 dígitos = provinciales.
  - Autopistas: M7, M9.
  - Rurales: código de provincia + número (ej. ชม.3009).
- **Dibujo de nombres:** MapLibre no ordena bien las letras del jemer (probado). Los nombres de lugares se dibujan con el propio navegador (Canvas 2D) y se colocan en el mapa como imágenes. Así salen bien el jemer, el tailandés y cualquier otro alfabeto, con las fuentes del iPhone.
- **Nombres:** en OpenStreetMap, `name` ya está en el idioma local de cada país (tailandés, jemer, español…) y `name:en` es el nombre en inglés. La app muestra los dos. Si falta el inglés, o si coincide con el local, se muestra una sola línea. Esto funciona igual en todo el mundo, sin configurar nada por país.

### 4.2 Datos del usuario en Google Drive

- Login con Google (Google Identity Services), sin servidor propio.
- Permiso **`drive.file`**: la app solo ve los archivos que crea ella misma. Google no exige auditoría de seguridad con este permiso.
- La app crea en el Drive del usuario una hoja **"Moto Map Data"** con estas pestañas:
  - `PlaceStatus`: id del lugar (OSM), tipo (ciudad/provincia), nombre, estado (`visited` / `lived`), fecha.
  - `Maps`: id, nombre, fecha de creación, color.
  - `MapItems`: id del mapa, tipo (ciudad/favorito/ruta), referencia.
  - `Routes`: id, nombre, tramos (*encoded polyline*), carreteras (números), distancia.
  - `Favorites`: id, nombre, coordenadas, icono, nota.
- **Primero en local:** todo se guarda en el teléfono al momento y se sube a Drive cuando hay conexión. Si Google pide volver a conectar, no se pierde nada.
- **Trámite con Google (una sola vez):**
  1. Crear un proyecto en Google Cloud (gratis).
  2. Configurar la pantalla de consentimiento.
  3. Publicar en modo **Production**, con página de política de privacidad y verificación del dominio.
  4. Esperar la revisión de la marca (unos días).

  Mientras siga en modo *Testing*, solo entran las cuentas apuntadas a mano (máximo 100) y hay que volver a dar permiso cada 7 días aproximadamente. **Decisión:** publicar directamente en **Production**, así nadie tiene que apuntar los Gmail de los amigos. Con solo el permiso `drive.file`, que Google considera no sensible, no hace falta revisión de Google. No hay que subir logo, porque eso obliga a verificar la marca.

### 4.3 Mapas sin conexión

- Se generan con **planetiler** a partir de OpenStreetMap, en formato **PMTiles**: un archivo por país o provincia. Medido: Tailandia 379 MB (1 min 32 s de fabricación) y una provincia como Nan 9 MB.
- Datos de origen: Geofabrik, con reintentos y openstreetmap.fr como alternativa (Geofabrik a veces rechaza conexiones desde GitHub).
- El mapa **con conexión** del mundo entero sale de una fuente pública gratuita (OpenFreeMap u otra) y no cuesta nada. Lo que sigue es solo para los mapas **descargables**.
- **Sistema híbrido:**
  - **Ya fabricados:** Tailandia (país + 77 provincias) y los países del sudeste asiático. Descarga al instante.
  - **Bajo demanda:** cualquier otro país o provincia. La primera vez que alguien lo pide, la app avisa: *"Preparing your map, about 5 minutes"*. GitHub Actions lo fabrica y lo publica en Releases, y a partir de ahí queda disponible para todos al instante.
  - **Actualización:** una vez al mes, GitHub Actions vuelve a fabricar los mapas con datos nuevos de OSM y sustituye los antiguos.
- **Países grandes** (EE. UU., Brasil, China, Rusia, India…): se descargan **solo por provincia o estado**, porque el país entero ocuparía varios GB. Cada archivo debe pesar menos de 2 GB, el límite de Releases.
- **Recursos de la fábrica:** GitHub Actions es gratis en repositorios públicos (4 CPU, 16 GB de RAM, unos 14 GB de disco). Basta para cualquier país mediano o estado.
- **Coste: 0 €**, aunque algún día esté disponible el mundo entero.
- **Plan B:** si GitHub pusiera límites, los archivos se mueven a Cloudflare R2. Solo cambia la puerta; la app no se toca.
- **Plan C, sin Cloudflare:** descargar el archivo en Safari y usar "Import map" en la app. Funciona, pero son pasos manuales y no permite pedir mapas bajo demanda.
- **Experiencia de uso:**
  - Antes de descargar: *"Download Thailand map? Approx. X MB. Make sure you're on Wi-Fi."* → **Download / Cancel**.
  - Pantalla **Downloaded Maps**: lista con el tamaño de cada mapa, el espacio total usado, **Delete** y **Update** cuando haya versión nueva.
  - No se permite descargar el mundo entero.
- **Riesgo:** iOS podría borrar datos de una web app si el teléfono se queda sin espacio. La app lo detectará y ofrecerá volver a descargar.

### 4.4 Qué se guarda en cada sitio

| Qué | Tamaño | Dónde | Por qué |
|---|---|---|---|
| **Datos del usuario**: visitados, "Mis mapas", rutas, favoritos | Pocos KB o MB, incluso tras años de uso | **Google Sheets del usuario** (y copia en el teléfono) | Son personales, se pueden ver y editar, y sirven de copia de seguridad |
| **Cartografía base**: carreteras, ciudades, fronteras | Cientos de MB por país | **Se descarga directamente al teléfono** desde GitHub Releases (a través del Worker) | Es igual para todos y, para usarla sin conexión, tiene que estar en el teléfono |

- **Sheets no sirve para la cartografía:** tiene un límite de 50.000 caracteres por celda y 10 millones de celdas, y no admite archivos binarios.
- **Guardarla en el Drive de cada usuario no aporta nada:**
  - Sin conexión se necesita en el teléfono, no en la nube.
  - Alguien tendría que generarla y subirla primero, y ocuparía los 15 GB gratis del usuario.
  - Google corta las descargas de archivos públicos compartidos cuando las hace mucha gente.
- **Extra propuesto:** exportar cada mapa propio como archivo **KML/GPX** a Drive, para abrirlo en Google My Maps, Google Earth u otras apps de moto.

### 4.5 GPS

- Punto azul con la posición. Funciona **sin internet** si el mapa está descargado.
- En una web app, **con la pantalla bloqueada el GPS se congela**. Al desbloquear vuelve en uno o dos segundos.
- Botón **"Keep screen on"** para que la pantalla no se apague mientras se conduce, y modo oscuro para ahorrar batería.
- Si algún día hace falta GPS con la pantalla apagada (grabar el recorrido, avisos por voz), se empaqueta el mismo código como app nativa con Capacitor y se distribuye por TestFlight (99 USD al año).

## 5. Funcionalidades

### 5.1 Mapa base
- Estilo propio: ciudades y pueblos según el zoom, fronteras de provincias, carteles con el número de carretera.
- Etiquetas en inglés + nombre local.
- Búsqueda de lugares.

### 5.2 Visitado / Vivido
- Tocar una ciudad → panel con tres opciones:
  - **Not visited**: gris, el valor por defecto.
  - **Visited**: naranja.
  - **Lived**: verde (una noche o más).
- Mantener pulsado dentro de una provincia → mismas opciones, y la provincia se rellena de color.
- Extra: contador "23/77 provinces visited".

### 5.3 Mis mapas
- Botón **+** → "New map" → nombre.
- Dentro de un mapa se pueden añadir ciudades, **favoritos** (❤️) y **rutas**.
- **Crear una ruta por tramos:**
  1. Modo "Draw route".
  2. Tocar el punto A sobre una carretera y después el punto B → la app calcula el camino siguiendo la carretera.
  3. Añadir puntos intermedios para forzar una carretera concreta.
  4. Encadenar varios tramos, aunque no estén unidos.
  5. Guardar con un nombre.
- En las rutas guardadas, **carteles grandes con el número de la carretera** y un color según el tipo.

### 5.4 Mapas sin conexión
Ver el apartado 4.3.

## 6. Fases

| Fase | Contenido | Dificultad |
|---|---|---|
| **0. Validar datos** | Generar un mapa de prueba de Tailandia. Comprobar ciudades (Nan, Phayao…), aldeas, provincias, números de carretera y nombres en dos idiomas, y que el tailandés y el jemer se vean bien escritos. Medir cuánto pesan Tailandia y una provincia. | Baja-media |
| **1. Mapa base** | PWA instalable en GitHub Pages, MapLibre, estilo propio, GPS, Keep screen on. | Media |
| **2. Visitado/Vivido + Google** | Marcar ciudades y provincias. Login con Google. Sincronización con Sheets. Trámite de producción en Google. | Media |
| **3. Mis mapas** | Mapas, favoritos y rutas por tramos (con conexión). Carteles de carretera. | Alta |
| **4. Sin conexión** | Fábrica de mapas en GitHub Actions, publicación en Releases, Cloudflare Worker (puerta + bajo demanda), aviso de tamaño, Downloaded Maps, búsqueda sin internet, rutas sin internet (si se puede). | Media-alta |
| **5. Extras** | Navegación, exportar GPX, más países, versión nativa con TestFlight (opcional). | — |

## 7. Costes previstos

| Concepto | Coste |
|---|---|
| GitHub (código, Pages, Actions, Releases) | 0 |
| Cloudflare Worker (100.000 peticiones al día) | 0 |
| Google Cloud (login + Drive) | 0 |
| Dominio propio (opcional) | unos 10 USD al año |
| App nativa con TestFlight (futuro, opcional) | 99 USD al año |

## 8. Riesgos

- **iOS y las web apps:** límites de almacenamiento y de GPS en segundo plano. Apple puede cambiar las reglas.
- **Calidad de OpenStreetMap:** puede faltar alguna aldea remota. Cualquiera puede añadirla en OSM.
- **Alfabetos complejos (tailandés, jemer, birmano…):** los motores de mapas web a veces colocan mal los acentos y signos de estos alfabetos. Hay que comprobarlo en la Fase 0 y, si falla, usar alguna de las soluciones que existen (texto preparado al generar el mapa o una fuente especial).
- **Transliteración:** los nombres en inglés no son uniformes (Lampang/Lumpang, Lamphun/Lampoon). La búsqueda tendrá que ser tolerante.
- **Rutas sin conexión:** requieren meter la red de carreteras en el teléfono. Es la parte técnicamente más difícil.
- **GitHub como almacén de mapas:** no está pensado para repartir archivos a mucha gente. Para un grupo de amigos no es problema; si algún día lo fuera, pasamos al plan B (R2).
- **Repositorio público:** no se deben subir nunca claves secretas. El ID de cliente de Google no es secreto. La llave de GitHub que usa el Worker se guarda como secreto en Cloudflare.
