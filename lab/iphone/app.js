// Moto Map Lab: feasibility tests that only a real iPhone can answer.
/* global maplibregl, pmtiles, google */
'use strict';

const CFG = window.LAB_CONFIG || {};
const MAPS_CACHE = 'lab-maps-v1';
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const results = {};

function log(id, msg, cls) {
  const el = document.getElementById('out-' + id);
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.textContent = msg;
  el.appendChild(line);
}

function result(test, ok, detail) {
  results[test] = (ok === true ? 'OK' : ok === false ? 'FALLA' : 'AVISO') + ' — ' + detail;
  document.getElementById('out-summary').textContent =
    Object.entries(results).map(([k, v]) => `${k}: ${v}`).join('\n');
}

const mb = (b) => (b / 1048576).toFixed(0) + ' MB';

// Labels "English / local name"; one line when both are the same.
const EN = ['coalesce', ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];
const LOCAL = ['get', 'name'];
const BILINGUAL = ['case', ['==', EN, LOCAL], LOCAL, ['format', EN, {}, '\n', {}, LOCAL, {}]];

// Canvas mode: the browser draws each name (correct shaping for Khmer, Thai...)
// and MapLibre places it as an image.
const SEP = '\u241F';
function drawLabel(id) {
  const [, enName, localName, size] = id.split(SEP);
  const lines = enName === localName ? [localName] : [enName, localName];
  const ratio = window.devicePixelRatio || 2;
  const px = Number(size) * ratio;
  const font = `600 ${px}px -apple-system, "Noto Sans", sans-serif`;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  ctx.font = font;
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 8 * ratio;
  const lh = Math.ceil(px * 1.35);
  c.width = w; c.height = lh * lines.length + 4 * ratio;
  ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.lineJoin = 'round'; ctx.lineWidth = 3 * ratio; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.fillStyle = '#333';
  lines.forEach((l, i) => { ctx.strokeText(l, w / 2, 2 * ratio + i * lh); ctx.fillText(l, w / 2, 2 * ratio + i * lh); });
  return { img: ctx.getImageData(0, 0, c.width, c.height), ratio };
}

function bilingualLabels(map, canvas) {
  if (canvas) {
    map.on('styleimagemissing', (e) => {
      if (!e.id.startsWith('lbl' + SEP) || map.hasImage(e.id)) return;
      const { img, ratio } = drawLabel(e.id);
      map.addImage(e.id, img, { pixelRatio: ratio });
    });
  }
  const size = ['case', ['in', ['get', 'class'], ['literal', ['city', 'country', 'state']]], '18',
    ['==', ['get', 'class'], 'town'], '16', '14'];
  for (const layer of map.getStyle().layers) {
    if (layer.type === 'symbol' && layer['source-layer'] === 'place') {
      if (canvas) {
        map.setLayoutProperty(layer.id, 'text-field', '');
        map.setLayoutProperty(layer.id, 'icon-size', 1);
        map.setLayoutProperty(layer.id, 'icon-allow-overlap', false);
        map.setLayoutProperty(layer.id, 'icon-ignore-placement', false);
        map.setLayoutProperty(layer.id, 'icon-image', ['concat', 'lbl', SEP, EN, SEP, LOCAL, SEP, size]);
      } else {
        map.setLayoutProperty(layer.id, 'text-field', BILINGUAL);
      }
    }
  }
}

window.addEventListener('error', (e) => result('Error JS', false, `${e.message} (${e.filename}:${e.lineno})`));
window.addEventListener('unhandledrejection', (e) => result('Error JS (promesa)', false, String(e.reason && e.reason.message || e.reason)));

const protocol = new pmtiles.Protocol();
maplibregl.addProtocol('pmtiles', protocol.tile);

// Keep only one map alive at a time (each map holds a WebGL context and GPU memory).
let activeMap = null;
function newMap(options) {
  if (activeMap) { try { activeMap.remove(); } catch { /* ignore */ } }
  activeMap = new maplibregl.Map(options);
  return activeMap;
}

const Lab = {
  async install() {
    const standalone = window.navigator.standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    log('install', 'Modo app (pantalla de inicio): ' + (standalone ? 'sí' : 'no'), standalone ? 'ok' : 'warn');
    log('install', 'Service worker activo: ' + (navigator.serviceWorker && navigator.serviceWorker.controller ? 'sí' : 'no (recarga una vez)'));
    log('install', 'Navegador: ' + navigator.userAgent);
    result('1 Instalación', standalone, standalone ? 'abierta como app' : 'abierta en Safari, no como app');
  },

  async storage(sizeMb) {
    const id = 'storage';
    try {
      const est = await navigator.storage.estimate();
      log(id, `Espacio permitido: ${mb(est.quota)} · usado: ${mb(est.usage)}`);
      const persisted = navigator.storage.persist ? await navigator.storage.persist() : false;
      log(id, 'Almacenamiento persistente concedido: ' + (persisted ? 'sí' : 'no'), persisted ? 'ok' : 'warn');
      log(id, 'OPFS createWritable disponible: ' +
        (typeof FileSystemFileHandle !== 'undefined' && 'createWritable' in FileSystemFileHandle.prototype ? 'sí' : 'no'));

      const total = sizeMb * 1048576;
      const chunk = new Uint8Array(1048576).fill(7);
      let written = 0;
      const t0 = performance.now();
      const stream = new ReadableStream({
        pull(ctrl) {
          if (written >= total) { ctrl.close(); return; }
          ctrl.enqueue(chunk); written += chunk.length;
        },
      });
      const cache = await caches.open('lab-storage-test');
      await cache.put('/storage-test.bin', new Response(stream));
      const back = await cache.match('/storage-test.bin');
      const blob = await back.blob();
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      const ok = blob.size === total;
      log(id, `Escrito y leído ${mb(blob.size)} en ${secs} s`, ok ? 'ok' : 'bad');
      const after = await navigator.storage.estimate();
      log(id, `Usado ahora: ${mb(after.usage)}`);
      await caches.delete('lab-storage-test');
      log(id, 'Archivo de prueba borrado.');
      result(`2 Almacenamiento ${sizeMb} MB`, ok, `cuota ${mb(est.quota)}, persistente ${persisted ? 'sí' : 'no'}`);
    } catch (e) {
      log(id, 'Error: ' + e.message, 'bad');
      result(`2 Almacenamiento ${sizeMb} MB`, false, e.message);
    }
  },

  async storageOpfs(sizeMb, btn) {
    const id = 'storage';
    if (btn) btn.disabled = true;
    const est = await navigator.storage.estimate();
    log(id, `Espacio permitido: ${mb(est.quota)} · usado: ${mb(est.usage)}`);
    const test = `2 Almacenamiento OPFS ${sizeMb} MB`;
    try {
      const dir = await navigator.storage.getDirectory();
      const handle = await dir.getFileHandle('storage-test.bin', { create: true });
      const w = await handle.createWritable();
      const chunk = new Uint8Array(4 * 1048576).fill(7);
      const t0 = performance.now();
      for (let done = 0; done < sizeMb; done += 4) await w.write(chunk);
      await w.close();
      const file = await handle.getFile();
      const secs = ((performance.now() - t0) / 1000).toFixed(1);
      const ok = file.size >= sizeMb * 1048576;
      log(id, `OPFS: escrito ${mb(file.size)} en ${secs} s`, ok ? 'ok' : 'bad');
      await dir.removeEntry('storage-test.bin');
      log(id, 'Archivo de prueba OPFS borrado.');
      result(test, ok, `${mb(file.size)} en ${secs} s`);
    } catch (e) {
      log(id, 'OPFS error: ' + e.message, 'bad');
      result(test, false, e.message);
      try { await (await navigator.storage.getDirectory()).removeEntry('storage-test.bin'); } catch { /* ignore */ }
    } finally { if (btn) btn.disabled = false; }
  },

  async diagnose() {
    const id = 'diag';
    const c = document.createElement('canvas');
    const gl2 = c.getContext('webgl2');
    const gl = gl2 || document.createElement('canvas').getContext('webgl');
    let renderer = '-';
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    }
    log(id, `WebGL2: ${gl2 ? 'sí' : 'no'} · WebGL: ${gl ? 'sí' : 'no'} · GPU: ${renderer}`, gl ? 'ok' : 'bad');
    log(id, `MapLibre ${maplibregl.getVersion ? maplibregl.getVersion() : '?'} · conexión: ${navigator.onLine ? 'sí' : 'no'}`);
    result('0 WebGL', !!gl, gl2 ? 'WebGL2' : gl ? 'solo WebGL1' : 'sin WebGL');

    const timed = async (label, url, opts) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const t0 = performance.now();
      try {
        const r = await fetch(url, { ...opts, signal: ctrl.signal, cache: 'no-store' });
        const buf = await r.arrayBuffer();
        const ms = Math.round(performance.now() - t0);
        log(id, `${label}: HTTP ${r.status}, ${buf.byteLength} bytes, ${ms} ms`, r.ok ? 'ok' : 'bad');
        return { ok: r.ok, buf };
      } catch (e) {
        log(id, `${label}: FALLA (${e.name === 'AbortError' ? 'sin respuesta en 15 s' : e.message})`, 'bad');
        return { ok: false };
      } finally { clearTimeout(timer); }
    };
    const st = await timed('Estilo', STYLE_URL);
    const tj = await timed('TileJSON', 'https://tiles.openfreemap.org/planet');
    if (tj.ok) {
      const tpl = JSON.parse(new TextDecoder().decode(tj.buf)).tiles[0];
      await timed('Tesela (Nan z9)', tpl.replace('{z}', 9).replace('{x}', 399).replace('{y}', 228));
    }
    if (st.ok) {
      const style = JSON.parse(new TextDecoder().decode(st.buf));
      await timed('Fuente', style.glyphs.replace('{fontstack}', 'Noto Sans Regular').replace('{range}', '0-255'));
      if (typeof style.sprite === 'string') await timed('Iconos', style.sprite + '.json');
    }
    await timed('Librería MapLibre (unpkg)', 'https://unpkg.com/maplibre-gl@5/dist/maplibre-gl.js');

    log(id, 'Creando un mapa de prueba…');
    try {
      const map = newMap({ container: 'map-diag', style: STYLE_URL, center: [100.77, 18.78], zoom: 9 });
      this._diag = map;
      this.watchMap(map, id);
      map.once('idle', () => result('0 Mapa de prueba', true, 'se dibuja'));
    } catch (e) {
      log(id, 'No se pudo crear el mapa: ' + e.message, 'bad');
      result('0 Mapa de prueba', false, e.message);
    }
  },

  async reset() {
    if (!confirm('Borrar la caché del laboratorio, los mapas descargados y recargar?')) return;
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(regs.map((r) => r.unregister()));
    await Promise.all((await caches.keys()).map((k) => caches.delete(k)));
    try {
      const dir = await navigator.storage.getDirectory();
      for await (const key of dir.keys()) await dir.removeEntry(key);
    } catch { /* ignore */ }
    location.reload();
  },

  async wakeLock() {
    const id = 'wakelock';
    if (!('wakeLock' in navigator)) {
      log(id, 'Wake Lock no disponible en este iOS.', 'bad');
      result('3 Pantalla encendida', false, 'API no disponible');
      return;
    }
    try {
      const lock = await navigator.wakeLock.request('screen');
      log(id, 'Activado ' + new Date().toLocaleTimeString() + '. No toques el móvil durante 2 minutos.', 'ok');
      lock.addEventListener('release', () => log(id, 'Liberado ' + new Date().toLocaleTimeString(), 'warn'));
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible' && lock.released) {
          await navigator.wakeLock.request('screen');
          log(id, 'Reactivado al volver a la app.');
        }
      });
      result('3 Pantalla encendida', null, 'activado: confirma a mano que no se apagó en 2 min');
    } catch (e) {
      log(id, 'Error: ' + e.message, 'bad');
      result('3 Pantalla encendida', false, e.message);
    }
  },

  async gpsPermission() {
    try {
      const st = await navigator.permissions.query({ name: 'geolocation' });
      log('gps', `Estado del permiso según el navegador: ${st.state}`);
    } catch (e) { log('gps', 'No se pudo consultar el permiso: ' + e.message); }
  },

  gps() {
    const id = 'gps';
    this.gpsPermission();
    let last = null;
    let maxGap = 0;
    let fixes = 0;
    navigator.geolocation.watchPosition((pos) => {
      const now = Date.now();
      if (last) maxGap = Math.max(maxGap, (now - last) / 1000);
      last = now; fixes++;
      const c = pos.coords;
      document.getElementById('out-gps').textContent =
        `Posiciones recibidas: ${fixes}\nÚltima: ${c.latitude.toFixed(5)}, ${c.longitude.toFixed(5)} ` +
        `(precisión ${Math.round(c.accuracy)} m, velocidad ${c.speed == null ? '-' : (c.speed * 3.6).toFixed(0) + ' km/h'})\n` +
        `Mayor hueco entre posiciones: ${maxGap.toFixed(0)} s`;
      result('4 GPS', true, `precisión ${Math.round(c.accuracy)} m, mayor hueco ${maxGap.toFixed(0)} s`);
    }, (err) => {
      log(id, 'Error: ' + err.message, 'bad');
      result('4 GPS', false, err.message);
    }, { enableHighAccuracy: true, maximumAge: 0 });
  },

  mapOnline(center, zoom, canvas = false) {
    const id = 'maponline';
    const [lon, lat] = center.split(',').map(Number);
    if (this._online && this._online === activeMap && this._onlineCanvas === canvas) { this._online.jumpTo({ center: [lon, lat], zoom }); return; }
    const t0 = performance.now();
    const map = newMap({ container: 'map-online', style: STYLE_URL, center: [lon, lat], zoom });
    this._online = map;
    this._onlineCanvas = canvas;
    log(id, 'Modo de nombres: ' + (canvas ? 'canvas (texto del navegador)' : 'MapLibre'));
    this.watchMap(map, id);
    map.on('load', () => bilingualLabels(map, canvas));
    map.once('idle', () => {
      const s = ((performance.now() - t0) / 1000).toFixed(1);
      log(id, `Mapa cargado en ${s} s. Revisa que los nombres se lean bien.`, 'ok');
      result('5 Mapa online', null, `cargado en ${s} s: confirma a mano tailandés/jemer/español`);
    });
    map.on('error', (e) => log(id, 'Error: ' + (e.error && e.error.message), 'bad'));
  },

  mapUrl(name) {
    if (!CFG.WORKER_URL) return null;
    return `${CFG.WORKER_URL.replace(/\/$/, '')}/map/${CFG.RELEASE_TAG}/${name}`;
  },

  // Offline maps are stored as files in the Origin Private File System (OPFS).
  async opfsDir() { return navigator.storage.getDirectory(); },

  async downloadMap(name) {
    const id = 'offline';
    const url = this.mapUrl(name);
    if (!url) { log(id, 'Falta configurar el Cloudflare Worker (WORKER_URL).', 'warn'); return; }
    try {
      const head = await fetch(url, { method: 'HEAD' });
      const size = Number(head.headers.get('Content-Length') || 0);
      if (!confirm(`Descargar ${name}? Aprox. ${mb(size)}.`)) return;
      const t0 = performance.now();
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      log(id, 'Descargando…');
      const progressLine = document.getElementById('out-offline').lastChild;
      let got = 0;
      const counter = new TransformStream({
        transform(chunk, ctrl) {
          got += chunk.length;
          progressLine.textContent = `Descargando… ${mb(got)} / ${mb(size)}`;
          ctrl.enqueue(chunk);
        },
      });
      const toOpfs = resp.body.pipeThrough(counter);
      let where = 'OPFS';
      try {
        const dir = await this.opfsDir();
        const handle = await dir.getFileHandle(name, { create: true });
        await toOpfs.pipeTo(await handle.createWritable());
      } catch (err) {
        // Plan B: Cache API (worked for 300 MB on the iPhone). Download again.
        log(id, `OPFS falló (${err.message}); probando con Cache API…`, 'warn');
        try { await (await this.opfsDir()).removeEntry(name); } catch { /* ignore */ }
        got = 0;
        const again = await fetch(url);
        await (await caches.open(MAPS_CACHE)).put(name, new Response(again.body.pipeThrough(new TransformStream({
          transform(chunk, ctrl) { got += chunk.length; progressLine.textContent = `Descargando… ${mb(got)} / ${mb(size)}`; ctrl.enqueue(chunk); },
        })), { headers: { 'Content-Length': String(size) } }));
        where = 'Cache API';
      }
      const s = ((performance.now() - t0) / 1000).toFixed(0);
      log(id, `Descargado ${mb(got)} en ${s} s y guardado en el teléfono (${where}).`, 'ok');
      await this.cacheStyleAssets();
      result('6 Descarga desde Releases', true, `${mb(got)} en ${s} s`);
    } catch (e) {
      log(id, 'Error: ' + e.message, 'bad');
      result('6 Descarga desde Releases', false, e.message);
    }
  },

  // Save the style and fetch sprites and common font ranges once, so the
  // service worker keeps them for offline use.
  async cacheStyleAssets() {
    const id = 'offline';
    try {
      const style = await (await fetch(STYLE_URL)).json();
      const dir = await this.opfsDir();
      const w = await (await dir.getFileHandle('style.json', { create: true })).createWritable();
      await w.write(JSON.stringify(style)); await w.close();
      const urls = [];
      if (typeof style.sprite === 'string') {
        for (const sfx of ['.json', '.png', '@2x.json', '@2x.png']) urls.push(style.sprite + sfx);
      }
      const stacks = new Set();
      for (const l of style.layers) {
        const f = l.layout && l.layout['text-font'];
        if (Array.isArray(f) && typeof f[0] === 'string') stacks.add(f.join(','));
      }
      for (const st of stacks) {
        for (const r of ['0-255', '256-511', '3584-3839', '8192-8447']) {
          urls.push(style.glyphs.replace('{fontstack}', encodeURIComponent(st)).replace('{range}', r));
        }
      }
      const res = await Promise.allSettled(urls.map((u) => fetch(u)));
      log(id, `Estilo, iconos y fuentes guardados para usar sin conexión (${res.filter((r) => r.status === 'fulfilled').length}/${urls.length}).`);
    } catch (e) {
      log(id, 'No se pudo guardar el estilo: ' + e.message, 'warn');
    }
  },

  async showOffline(name) {
    const id = 'offline';
    log(id, 'Abriendo el mapa descargado…');
    try {
      const dir = await this.opfsDir();
      let file;
      try { file = await (await dir.getFileHandle(name)).getFile(); } catch { file = null; }
      if (!file || !file.size) {
        const cached = await (await caches.open(MAPS_CACHE)).match(name);
        file = cached ? new File([await cached.blob()], name) : null;
      }
      if (!file) { log(id, 'Todavía no está descargado.', 'warn'); return; }
      log(id, `Archivo en el teléfono: ${mb(file.size)}. Conexión: ${navigator.onLine ? 'sí' : 'NO (modo avión)'}`);
      const archive = new pmtiles.PMTiles(new pmtiles.FileSource(file));
      const header = await archive.getHeader();
      log(id, `Mapa válido: zoom ${header.minZoom}–${header.maxZoom}`);
      protocol.add(archive);
      let style;
      try { style = JSON.parse(await (await (await dir.getFileHandle('style.json')).getFile()).text()); }
      catch { style = await (await fetch(STYLE_URL)).json(); }
      for (const [key, src] of Object.entries(style.sources)) {
        if (src.type === 'vector') style.sources[key] = { type: 'vector', url: 'pmtiles://' + name };
        else delete style.sources[key];
      }
      style.layers = style.layers.filter((l) => !l.source || style.sources[l.source]);
      const map = newMap({ container: 'map-offline', style, center: [100.77, 18.78], zoom: 11 });
      this._offline = map;
      this.watchMap(map, id);
      map.on('load', () => bilingualLabels(map, true));
      map.once('idle', () => {
        log(id, `Mostrando mapa desde el teléfono (${navigator.onLine ? 'con' : 'SIN'} conexión).`, 'ok');
        result('6 Mapa sin conexión', true, navigator.onLine ? 'funciona (repite en modo avión)' : 'funciona en modo avión');
      });
    } catch (e) {
      log(id, 'Error: ' + e.message, 'bad');
      result('6 Mapa sin conexión', false, e.message);
    }
  },

  async deleteMap(name) {
    try { await (await this.opfsDir()).removeEntry(name); } catch { /* not there */ }
    await (await caches.open(MAPS_CACHE)).delete(name);
    const est = await navigator.storage.estimate();
    log('offline', `Borrado. Usado ahora: ${mb(est.usage)}`);
  },

  // Log what a map is doing, to find out why it does not show.
  watchMap(map, id) {
    const t0 = performance.now();
    const t = () => ((performance.now() - t0) / 1000).toFixed(1) + ' s';
    const seen = new Set();
    for (const ev of ['styledata', 'load', 'idle', 'webglcontextlost']) {
      map.on(ev, () => { if (!seen.has(ev)) { seen.add(ev); log(id, `· evento ${ev} a los ${t()}`); } });
    }
    map.on('error', (e) => log(id, `· error a los ${t()}: ${(e.error && e.error.message) || e.message || e}`, 'bad'));
    setTimeout(() => {
      if (seen.has('idle')) return;
      const c = map.getCanvas();
      log(id, `· a los 20 s: estilo cargado=${map.isStyleLoaded()}, teselas cargadas=${map.areTilesLoaded()}, ` +
        `lienzo ${c.width}x${c.height}`, 'warn');
    }, 20000);
  },


  async routing() {
    const id = 'routing';
    const a = [100.7735, 18.7833];
    const b = [100.916, 19.179];
    const body = { locations: [{ lon: a[0], lat: a[1] }, { lon: b[0], lat: b[1] }], costing: 'motorcycle' };
    // text/plain avoids a CORS preflight; Valhalla reads the JSON body anyway.
    const tests = {
      'Valhalla (FOSSGIS)': ['https://valhalla1.openstreetmap.de/route',
        { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) }],
      'OSRM (FOSSGIS)': [`https://routing.openstreetmap.de/routed-car/route/v1/driving/${a};${b}?overview=false`, {}],
    };
    for (const [name, [url, opts]] of Object.entries(tests)) {
      try {
        const t0 = performance.now();
        const d = await (await fetch(url, opts)).json();
        const km = d.trip ? d.trip.summary.length : d.routes[0].distance / 1000;
        const s = ((performance.now() - t0) / 1000).toFixed(1);
        log(id, `${name}: ${km.toFixed(1)} km en ${s} s`, 'ok');
        result('7 Rutas ' + name, true, `${km.toFixed(1)} km`);
      } catch (e) {
        log(id, `${name}: error ${e.message}`, 'bad');
        result('7 Rutas ' + name, false, e.message);
      }
    }
  },

  google() {
    const id = 'google';
    if (!CFG.GOOGLE_CLIENT_ID) { log(id, 'Falta configurar GOOGLE_CLIENT_ID.', 'warn'); return; }
    const run = () => {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: CFG.GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/drive.file',
        callback: async (tok) => {
          if (tok.error) { log(id, 'Login cancelado o fallido: ' + tok.error, 'bad'); result('8 Google', false, tok.error); return; }
          log(id, 'Conectado con Google (token válido ' + tok.expires_in + ' s).', 'ok');
          const auth = { Authorization: 'Bearer ' + tok.access_token, 'Content-Type': 'application/json' };
          try {
            const sheet = await (await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
              method: 'POST', headers: auth,
              body: JSON.stringify({ properties: { title: 'Moto Map Lab test' } }) })).json();
            if (!sheet.spreadsheetId) throw new Error(JSON.stringify(sheet.error || sheet));
            log(id, 'Hoja creada en tu Drive: ' + sheet.spreadsheetUrl, 'ok');
            const range = encodeURIComponent('A1:C1');
            await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheet.spreadsheetId}/values/${range}:append?valueInputOption=RAW`, {
              method: 'POST', headers: auth, body: JSON.stringify({ values: [['Nan', 'visited', new Date().toISOString()]] }) });
            const read = await (await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheet.spreadsheetId}/values/${range}`,
              { headers: auth })).json();
            log(id, 'Leído de la hoja: ' + JSON.stringify(read.values), 'ok');
            const found = await (await fetch("https://www.googleapis.com/drive/v3/files?q=" +
              encodeURIComponent("name='Moto Map Lab test' and trashed=false"), { headers: auth })).json();
            log(id, `La app encuentra ${found.files ? found.files.length : 0} hoja(s) suya(s) en Drive.`);
            result('8 Google', true, 'login, crear hoja, escribir y leer: OK');
          } catch (e) {
            log(id, 'Error: ' + e.message, 'bad');
            result('8 Google', false, e.message);
          }
        },
      });
      client.requestAccessToken();
    };
    if (window.google && google.accounts) { run(); return; }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = run;
    s.onerror = () => log(id, 'No se pudo cargar el script de Google.', 'bad');
    document.head.appendChild(s);
  },

  async dispatch() {
    const id = 'dispatch';
    if (!CFG.WORKER_URL) { log(id, 'Falta configurar el Cloudflare Worker (WORKER_URL).', 'warn'); return; }
    try {
      const r = await fetch(CFG.WORKER_URL.replace(/\/$/, '') + '/lab/dispatch', { method: 'POST' });
      const t = await r.text();
      log(id, `Respuesta: ${r.status} ${t}`, r.ok ? 'ok' : 'bad');
      result('9 Bajo demanda', r.ok, r.ok ? 'GitHub Actions recibió la petición' : t);
    } catch (e) {
      log(id, 'Error: ' + e.message, 'bad');
      result('9 Bajo demanda', false, e.message);
    }
  },

  async copyResults() {
    const text = 'Moto Map Lab — ' + new Date().toISOString() + '\n' + navigator.userAgent + '\n\n' +
      document.getElementById('out-summary').textContent + '\n\n' +
      [...document.querySelectorAll('pre[id^="out-"]')].filter((p) => p.id !== 'out-summary')
        .map((p) => p.id.replace('out-', '') + ':\n' + p.innerText).join('\n\n');
    try { await navigator.clipboard.writeText(text); alert('Resultados copiados. Pégalos en el chat.'); }
    catch { prompt('Copia este texto:', text); }
  },
};

window.Lab = Lab;
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
