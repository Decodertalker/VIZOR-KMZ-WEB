/* Vizor G — lógica principal */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const D2R = Math.PI / 180;

  /* ---------- iconos ---------- */
  const ICONS = {
    chev: 'M6 9l6 6 6-6', menu: 'M4 7h16M4 12h16M4 17h10', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
    locate: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z',
    compass: 'M12 2.5l4 9.5-4 9.5-4-9.5zM8 12h8',
    layers: 'M12 3l9 5-9 5-9-5 9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5',
    ruler: 'M3.5 16.5l13-13 4 4-13 13-4-4zM8 8l2.5 2.5M11 5l2 2M5 11l2 2M13 13l2.5 2.5',
    plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18',
    nav: 'M3.5 11.2l16-7.2-7.2 16-2.2-6.6-6.6-2.2z', pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
    copy: 'M9 9h11v11H9zM5 15V4h11', share: 'M12 15V3M7 8l5-5 5 5M5 14v6h14v-6',
    download: 'M12 3v12M7 10l5 5 5-5M5 20h14', upload: 'M12 16V4M7 9l5-5 5 5M5 20h14',
    map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14', moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
    check: 'M5 12.5l5 5 9-10', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    reset: 'M4 4v6h6M20 20v-6h-6M20 9A8 8 0 0 0 6 6L4 10M4 15a8 8 0 0 0 14 3l2-4',
    cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 20 10a4 4 0 0 1-1 8M12 11v7M9 15l3 3 3-3',
    offline: 'M3 3l18 18M9 9a8 8 0 0 0-5 3M5.5 15.5a8 8 0 0 1 4-2M12 19.5h.01M15 11a8 8 0 0 1 5 2M17 14.5a5 5 0 0 0-2-.8',
    app: 'M12 3v11M8 10l4 4 4-4M4 17v3h16v-3', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6.5 6.5 0 0 1 3.5 6', clip: 'M9 4h6l1 2h3v15H5V6h3l1-2zM9 12h6M9 16h6', phone: 'M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-3z', chat: 'M4 5h16v11H9l-5 4V5z', box: 'M4 8l8-4 8 4v8l-8 4-8-4V8zM4 8l8 4 8-4M12 12v8'
  };
  function hydrate(root) {
    (root || document).querySelectorAll('i[data-i]').forEach(el => {
      if (!el.firstChild) el.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + (ICONS[el.dataset.i] || '') + '"/></svg>';
    });
  }
  const ic = n => '<i data-i="' + n + '"></i>';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s || '').toUpperCase().replace(/\s+/g, '');

  /* ---------- estado ---------- */
  const SETTINGS_KEY = 'cajas.settings.v1';
  const S = {
    feats: [], pts: [], areas: [], lines: [], nextId: 1, sel: null, selAreas: [], pos: null,
    layers: { cajas: true, areas: true, rutas: true, etiquetas: true }, base: 'dark', theme: 'dark', themeMode: 'auto',
    radius: 1000, follow: false, userMoved: false, centered: false, meas: { on: false, pts: [] }, pick: null,
    showLine: true, pin: null, evals: [], team: { on: false, list: [], t: 0 }, groups: new Map(), munis: new Map(), seedName: 'GLOBAL ZONA NORTE 1'
  };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'), { sel: null }); } catch (e) { }
  if (S.gRaster === undefined) S.gRaster = !!(navigator.brave || /OPR\//.test(navigator.userAgent));   // Brave y Opera GX bloquean/alteran WebGL: Google va en modo compatible (se puede cambiar en Mapa y capas)
  if (!S.res || S.res.v !== 2) S.res = { pct: 0, end: 0, up: 0, max: 0, snap: !!(S.res && S.res.snap), v: 2 };   // ajustes en 0 por defecto
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ layers: S.layers, base: S.base, theme: S.theme, themeMode: S.themeMode, radius: S.radius, gkey: S.gkey || '', nbMode: S.nbMode, autoOrd: S.autoOrd, gdef: S.gdef, gRaster: !!S.gRaster, res: S.res })); } catch (e) { }
  }

  const lightMap = () => S.base === 'light' || S.base === 'esri' || S.theme === 'light';
  /* ---- capa "Rutas de evaluación": apagada para el administrador (elige técnicos), encendida para el técnico ---- */
  S.evShow = new Set();
  const RCOL = ['#ff5d8f', '#22c55e', '#38bdf8', '#ffb547', '#a78bfa', '#f97316', '#14b8a6', '#eab308'];
  const evAdmin = () => { const u = Cloud.user(); return !!(u && u.role === 'admin'); };
  const evKey = e => e.asg || 'none';
  function evVisible(e) {
    if (evAdmin()) return S.evShow.has(evKey(e)) || !!(S.routeView && e.asg === S.routeView.tech);
    return S.layers.evals !== false;
  }
  /* ---- orden por cercanía para el técnico: se recalcula con su GPS (ruta, números y lista) ---- */
  const evTech = () => { const u = Cloud.user(); return u && u.role !== 'admin' ? u : null; };
  const autoOrdOn = () => S.autoOrd !== false;
  let _ord = { t: 0, lat: 0, lon: 0, n: -1, first: '', list: [], map: new Map(), sig: '' };
  function myOrder() {
    const me = evTech(); if (!me) return _ord = { t: 0, lat: 0, lon: 0, n: -1, first: '', list: [], map: new Map(), sig: '' };
    const mine = S.evals.filter(e => e.asg === me.id && e.estado !== 'hecha').sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9));
    const now = Date.now(), p = S.pos, moved = p ? hav(p.lat, p.lon, _ord.lat, _ord.lon) > 8 : false;
    if (mine.length === _ord.n && (mine[0] ? mine[0].id : '') === _ord.first && !moved && now - _ord.t < 8000) return _ord;
    const list = autoOrdOn() ? nearestOrder(mine, p ? { lat: p.lat, lon: p.lon } : null) : mine, mp = new Map(); list.forEach((e, i) => mp.set(e.id, i + 1));
    const sig = list.map(e => e.id).join(',');
    _ord = { t: now, lat: p ? p.lat : 0, lon: p ? p.lon : 0, n: mine.length, first: mine[0] ? mine[0].id : '', list, map: mp, sig };
    return _ord;
  }
  const dispSeq = e => { const me = evTech(); if (me && e.asg === me.id) { const n = myOrder().map.get(e.id); if (n) return n; } return e.seq; };
  function evRoutes() {   // [{stops, color, fromPos}]
    const me = Cloud.user(), out = [];
    const stops = id => (me && me.role !== 'admin' && id === me.id) ? myOrder().list.filter(e => e.lat != null) : S.evals.filter(e => e.asg === id && e.estado !== 'hecha' && e.lat != null).sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9));
    if (evAdmin()) {
      const ids = new Set(S.evShow); if (S.routeView) ids.add(S.routeView.tech); ids.delete('none');
      let i = 0; for (const id of ids) { const s = stops(id); if (s.length) out.push({ stops: s, color: RCOL[i % RCOL.length], fromPos: false }); i++; }
    } else if (S.layers.evals !== false && me) { const s = stops(me.id); if (s.length) out.push({ stops: s, color: RCOL[0], fromPos: true }); }
    return out;
  }

  const BASES = {
    gmap: { label: 'Google Maps · Mapa', google: true, gtype: 'roadmap', attr: '' },
    gsat: { label: 'Google Maps · Satélite', google: true, gtype: 'satellite', attr: '' },
    ghyb: { label: 'Google Maps · Satélite con calles', google: true, gtype: 'hybrid', attr: '' },
    vec: { label: 'Mapa de calles sin conexión', vector: true, attr: '© OpenStreetMap · Protomaps' },
    none: { label: 'Solo datos (sin conexión)', url: null, attr: 'Modo sin mapa base', bg: null, grid: null }
  };

  if (!BASES[S.base]) S.base = 'gmap';   // ajustes guardados con mapas que ya no existen

  let COL = {};
  function readColors() {
    const cs = getComputedStyle(document.documentElement), v = n => cs.getPropertyValue(n).trim();
    COL = { accent: v('--accent'), node: v('--node'), nueva: v('--new'), user: v('--user'), text: v('--text'), bg: v('--bg'), solid: v('--solid') };
  }
  function applyTheme() {
    document.documentElement.dataset.theme = S.theme;
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.theme === 'light' ? '#e8edf3' : '#0b1220';
    readColors(); if (VEC) VEC.setTheme(S.theme);
    const b = BASES[S.base] || BASES.gmap;
    map.bg = b.bg || (S.theme === 'light' ? '#e8edf3' : '#0b1220');
    map.grid = b.grid || (S.theme === 'light' ? 'rgba(20,30,50,.07)' : 'rgba(255,255,255,.05)');
    map.invalidate();
  }
  /* ---------- tema automático según el sol ---------- */
  function sunTimes(date, lat, lon) {
    const R = Math.PI / 180, DAY = 864e5, J1970 = 2440588, J2000 = 2451545, E = R * 23.4397, J0 = 0.0009;
    const days = date.getTime() / DAY - 0.5 + J1970 - J2000, lw = R * -lon, phi = R * lat;
    const n = Math.round(days - J0 - lw / (2 * Math.PI)), ds = J0 + (0 + lw) / (2 * Math.PI) + n;
    const M = R * (357.5291 + 0.98560028 * ds);
    const L = M + R * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + R * 102.9372 + Math.PI;
    const dec = Math.asin(Math.sin(E) * Math.sin(L));
    const Jn = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    const w = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-0.833 * R) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)))));
    const a = J0 + (w + lw) / (2 * Math.PI) + n, Js = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), Jr = Jn - (Js - Jn);
    const toD = j => new Date((j + 0.5 - J1970) * DAY);
    return { rise: toD(Jr), set: toD(Js) };
  }
  function autoTheme() {
    let th = S.themeMode;
    if (th === 'auto') {
      const p = S.pos ? { lat: S.pos.lat, lon: S.pos.lon } : { lat: 13.5, lon: -86.3 };
      const t = sunTimes(new Date(), p.lat, p.lon), now = Date.now();
      th = now >= t.rise.getTime() && now < t.set.getTime() ? 'light' : 'dark';
    }
    const themeWas = S.theme;
    S.theme = th;
    if (S.theme !== themeWas) applyTheme();
  }
  const THEME_LABEL = { auto: 'Automático (sol)', light: 'Claro', dark: 'Oscuro' };

  /* ---------- Google Maps ---------- */
  const NB = window.AndroidBridge || null;
  let gmap = null, gLoading = null;
  function loadGoogle(key) {
    if (window.google && window.google.maps) return Promise.resolve();
    if (gLoading) return gLoading;
    gLoading = new Promise((res, rej) => {
      window.__gmReady = () => res();
      window.gm_authFailure = () => { DBG('gm_authFailure'); toast('La clave de Google Maps no es válida o no tiene activada “Maps JavaScript API”', 5000); S.gBad = true; applyBase(); };
      const sc = document.createElement('script');
      sc.crossOrigin = 'anonymous';   // así el navegador muestra el texto real de los errores de Google en el registro
      sc.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(key) + '&callback=__gmReady&v=weekly&language=es';
      sc.onerror = () => {
        if (sc.crossOrigin) { DBG('Google con crossorigin falló: se reintenta sin él'); const s2 = document.createElement('script'); s2.src = sc.src; s2.onerror = () => { gLoading = null; rej(new Error('red')); }; sc.remove(); document.head.appendChild(s2); return; }
        gLoading = null; rej(new Error('red'));
      };
      setTimeout(() => { if (!(window.google && window.google.maps)) { gLoading = null; rej(new Error('tiempo')); } }, 8000);
      document.head.appendChild(sc);
    });
    return gLoading;
  }
  async function useGoogle(type) {
    const gk = S.gkey || window.CAJAS_GKEY || '';
    if (!gk) { askKey(); return false; }
    if (!navigator.onLine) { toast('Sin internet: se usa el mapa propio', 3000); return false; }
    DBG('useGoogle', type); try { await loadGoogle(gk); } catch (e) { DBG('loadGoogle FALLÓ', String(e && e.message)); toast('No se pudo cargar Google Maps', 3000); return false; }
    if (!gmap) {
      const c = map.center();
      const gv = google.maps.RenderingType ? { renderingType: S.gRaster ? google.maps.RenderingType.RASTER : google.maps.RenderingType.VECTOR } : {};
      DBG('Map nuevo', { render: S.gRaster ? 'RASTER (compatible)' : 'VECTOR' });
      gmap = new google.maps.Map($('#gmap'), { mapId: window.CAJAS_GMAPID || 'DEMO_MAP_ID', ...gv, center: { lat: c.lat, lng: c.lon }, zoom: map.z, disableDefaultUI: true, gestureHandling: 'greedy', clickableIcons: false, keyboardShortcuts: false, mapTypeId: type });
      $('#gmap').hidden = false; map.attachGoogle(gmap);
    } else { $('#gmap').hidden = false; gmap.setMapTypeId(type); map.attachGoogle(gmap); }
    return true;
  }
  function askKey() {
    const m = modal('<h3>Clave de Google Maps</h3><p class="lead">Para usar el mapa oficial de Google necesitas una clave API de tu cuenta de Google Cloud con “Maps JavaScript API” activada. Pégala aquí; se guarda solo en este teléfono.</p>' +
      '<label class="field"><span>CLAVE API</span><input id="gK" value="' + esc(S.gkey || '') + '" placeholder="AIza…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>' +
      '<div class="btnrow"><button class="btn" id="gC">' + (S.gkey ? 'Quitar clave' : 'Cancelar') + '</button><button class="btn accent" id="gS">' + ic('check') + 'Guardar</button></div>');
    hydrate(m);
    m.querySelector('#gC').onclick = () => { if (S.gkey) { S.gkey = ''; if (BASES[S.base].google) saveSettings(); applyBase(); } closeModal(); };
    m.querySelector('#gS').onclick = () => {
      const v = m.querySelector('#gK').value.trim(); if (v.length < 20) { toast('La clave parece incompleta'); return; }
      S.gkey = v; saveSettings(); closeModal(); if (!BASES[S.base].google) S.base = 'gmap'; saveSettings(); applyBase();
    };
  }
  /* ---------- mapa de calles sin conexión (vectorial) ---------- */
  const VEC_URL = 'mapa/norte.pmtiles', USER_MAP = 'mapa/usuario.pmtiles';
  let VEC = null, vecTried = false, vecUser = false;
  async function ensureVector() {
    if (!vecTried) {
      vecTried = true; vecUser = false;
      try { const r = window.caches && await (await caches.open('mapa-v1')).match(USER_MAP); if (r) { VEC = await Vec.openBlob(await r.blob()); vecUser = !!VEC; } } catch (e) { }
      if (!VEC) VEC = await Vec.openVector(VEC_URL);
    }
    if (VEC) VEC.setTheme(S.theme === 'light' ? 'light' : 'dark');
    return !!VEC;
  }
  async function loadUserMap(file) {
    if (!file) return;
    if (!('caches' in window)) { toast('Este equipo no permite guardar mapas', 4000); return; }
    busy('Guardando mapa sin conexión…');
    try {
      await Vec.openBlob(file, true);   // valida el formato antes de guardar
      await (await caches.open('mapa-v1')).put(USER_MAP, new Response(file));
      VEC = null; vecTried = false; await ensureVector(); await applyBase(); toast('Mapa sin conexión listo', 3000);
    } catch (e) { toast('No se pudo usar el archivo: ' + e.message, 5000); }
    idle();
  }
  const isOffline = () => !navigator.onLine || S.netBad;
  let lastMode = '';
  function dropGoogle() { if (gmap) { map.detachGoogle(); $('#gmap').hidden = true; } }
  async function offlineBase() {
    dropGoogle(); map.setSource(null);
    if (await ensureVector()) { map.setVector(VEC); $('#attrib').textContent = BASES.vec.attr; }
    else { map.setVector(null); $('#attrib').textContent = 'Sin conexión: solo tus datos'; }
    applyTheme();
  }
  async function applyBase() {
    const b = BASES[S.base] || BASES.gmap;
    if (b.google && !isOffline() && !S.gBad) {
      map.setSource(null); map.setVector(null);
      if (await useGoogle(b.gtype)) {
        $('#attrib').textContent = ''; applyTheme();
        if (lastMode === 'auto-off') toast('Conexión recuperada: Google Maps', 2500);
        lastMode = 'online'; netState(); return;
      }
    }
    if (b.vector && !(await ensureVector())) toast('Aún no hay un mapa sin conexión cargado. Agrégalo desde el menú', 4000);
    if (b.url === null) { dropGoogle(); map.setSource(null); map.setVector(null); $('#attrib').textContent = b.attr; applyTheme(); lastMode = 'none'; return; }
    await offlineBase(); lastMode = b.google ? 'auto-off' : 'vec'; netState();
  }
  /* ---------- utilidades geográficas ---------- */
  function hav(lat1, lon1, lat2, lon2) {
    const dLat = (lat2 - lat1) * D2R, dLon = (lon2 - lon1) * D2R;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.sin(dLon / 2) ** 2;
    return 12742000 * Math.asin(Math.min(1, Math.sqrt(a)));
  }
  const lengthM = c => { let s = 0; for (let i = 1; i < c.length; i++) s += hav(c[i - 1][1], c[i - 1][0], c[i][1], c[i][0]); return s; };
  function ringArea(r) {
    const lat0 = r[0][1] * D2R, kx = 111320 * Math.cos(lat0), ky = 110574; let a = 0;
    for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += (p[0] * kx) * (q[1] * ky) - (q[0] * kx) * (p[1] * ky); }
    return Math.abs(a) / 2;
  }
  function bearing(lat1, lon1, lat2, lon2) {
    const y = Math.sin((lon2 - lon1) * D2R) * Math.cos(lat2 * D2R);
    const x = Math.cos(lat1 * D2R) * Math.sin(lat2 * D2R) - Math.sin(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.cos((lon2 - lon1) * D2R);
    return (Math.atan2(y, x) / D2R + 360) % 360;
  }
  const CARD = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
  const cardinal = b => CARD[Math.round(b / 45) % 8];
  function fmtD(m) {
    if (m == null || !isFinite(m)) return '—';
    if (m < 1000) return Math.round(m) + ' m';
    return (m / 1000).toFixed(m < 10000 ? 2 : 1) + ' km';
  }
  const fmtA = m2 => m2 >= 1e6 ? (m2 / 1e6).toFixed(2) + ' km²' : Math.round(m2).toLocaleString('es') + ' m²';
  function pip(x, y, r) {
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; i += 2) {
      const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      j = i;
    }
    return inside;
  }

  /* ---------- registro de diagnóstico ---------- */
  const DBG = (t, d) => { try { GeoMap.dbg(t, d); } catch (e) { } };
  window.addEventListener('error', e => DBG('JS ERROR', (e.message || '') + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno));
  window.addEventListener('unhandledrejection', e => DBG('PROMESA RECHAZADA', String(e.reason && (e.reason.stack || e.reason.message) || e.reason).slice(0, 400)));
  ['error', 'warn'].forEach(k => { const o = console[k]; console[k] = function () { try { DBG('console.' + k, Array.from(arguments).map(x => typeof x === 'string' ? x : (x && x.message) || JSON.stringify(x)).join(' ').slice(0, 300)); } catch (e) { } return o.apply(console, arguments); }; });
  function diagText() {
    let gl = '?'; try { const c = document.createElement('canvas'), x = c.getContext('webgl2') || c.getContext('webgl'); if (x) { const e = x.getExtension('WEBGL_debug_renderer_info'); gl = e ? x.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'webgl sí'; } else gl = 'SIN WEBGL'; } catch (e) { gl = 'error ' + e; }
    const u = Cloud.user(), cv = $('#map') || document.querySelector('canvas'), gd = $('#gmap');
    const H = ['VIZOR G · registro de diagnóstico', new Date().toISOString(), 'app v' + APP_VER + (NB ? ' (Android ' + instName() + ')' : ' (web)'), 'usuario: ' + (u ? u.username + '/' + u.role : '-'),
      'navegador: ' + navigator.userAgent, 'pantalla: ' + screen.width + 'x' + screen.height + ' · ventana ' + innerWidth + 'x' + innerHeight + ' · dpr ' + devicePixelRatio, 'WebGL: ' + gl,
      'online: ' + navigator.onLine + ' · base: ' + S.base + ' (' + ((BASES[S.base] || {}).gtype || '-') + ') · modo google: ' + (map.googleMode() || '-'),
      'google.maps: ' + (window.google && google.maps ? 'v' + google.maps.version + ' · WebGLOverlayView ' + !!google.maps.WebGLOverlayView + ' · MaxZoomService ' + !!google.maps.MaxZoomService : 'NO cargado'),
      'mapId: ' + (window.CAJAS_GMAPID || 'DEMO_MAP_ID') + ' · clave: ' + (window.CAJAS_GKEY || S.gkey ? 'sí (' + String(window.CAJAS_GKEY || S.gkey).slice(0, 6) + '…)' : 'no'),
      'gmap div: ' + (gd ? gd.clientWidth + 'x' + gd.clientHeight + ' hidden=' + gd.hidden : '-') + ' · lienzo: ' + map.w + 'x' + map.h + ' · centro ' + JSON.stringify(map.center()) + ' · z ' + map.z + ' · maxZ ' + map.maxZ,
      'datos: cajas ' + S.pts.length + ' · áreas ' + S.areas.length + ' · rutas ' + S.lines.length + ' · capas ' + JSON.stringify(S.layers), '--- eventos (esta sesión) ---'];
    const pv = GeoMap.prev(); return H.concat(GeoMap.LOG, pv ? ['', '--- eventos de la sesión ANTERIOR (antes de recargar) ---', pv] : []).join('\n');
  }
  function openDiag() {
    if (!isSuper()) return;
    DBG('diagnóstico abierto');
    const t = diagText();
    const m = modal('<h3>Registro de diagnóstico</h3><p class="lead">Copia este texto (o descárgalo) y envíaselo a quien te da soporte. No incluye contraseñas.</p><textarea id="dgT" readonly style="width:100%;height:46vh;font:11px/1.35 monospace;border-radius:12px;padding:8px;background:var(--solid2);color:inherit;border:1px solid var(--line)"></textarea><div class="btnrow"><button class="btn" id="dgD">' + ic('download') + 'Descargar</button><button class="btn accent" id="dgC">' + ic('copy') + 'Copiar</button></div><button class="btn wide" id="dgX" style="margin-top:6px">Cerrar</button>');
    hydrate(m); m.querySelector('#dgT').value = t;
    m.querySelector('#dgC').onclick = async () => toast((await copyText(t)) ? 'Registro copiado' : 'No se pudo copiar: selecciona el texto y cópialo');
    m.querySelector('#dgD').onclick = () => saveBlob(new Blob([t], { type: 'text/plain' }), 'vizor-registro-' + Date.now() + '.txt', true);
    m.querySelector('#dgX').onclick = closeModal;
  }

  /* ---------- puente con la app Android (si existe) ---------- */
  function openExt(url, fallback) { if (NB) NB.openExternal(url, fallback || ''); else window.open(fallback || url, '_blank', 'noopener'); }
  function saveBlob(blob, name, share) {
    if (NB) {
      const fr = new FileReader();
      fr.onload = () => NB.saveFile(name, String(fr.result).split(',')[1], blob.type || 'application/octet-stream', !!share);
      fr.readAsDataURL(blob); return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  /* ---------- UI helpers ---------- */
  let toastT;
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2600);
  }
  function busy(msg) { $('#loadMsg').textContent = msg || 'Procesando…'; $('#loading').classList.remove('done'); }
  function idle() { $('#loading').classList.add('done'); }
  function modal(html) {
    const root = $('#modalRoot');
    root.innerHTML = '<div class="scrim"></div><div class="modal"><div class="grab"></div>' + html + '</div>';
    hydrate(root); root.querySelector('.scrim').onclick = closeModal;
    const x = document.createElement('button'); x.className = 'modal-x'; x.setAttribute('aria-label', 'Cerrar'); x.textContent = '✕';
    x.onclick = () => { const sc = root.querySelector('.scrim'); if (sc && sc.onclick) sc.onclick(); };
    root.querySelector('.modal').prepend(x);
    return root.querySelector('.modal');
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function confirmBox(title, text, okLabel, danger) {
    return new Promise(res => {
      const m = modal('<h3>' + esc(title) + '</h3><p class="lead">' + esc(text) + '</p><div class="btnrow"><button class="btn" data-r="0">Cancelar</button><button class="btn ' + (danger ? 'danger' : 'accent') + '" data-r="1">' + esc(okLabel || 'Aceptar') + '</button></div>');
      m.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { closeModal(); res(b.dataset.r === '1'); });
      m.parentElement.querySelector('.scrim').onclick = () => { closeModal(); res(false); };
    });
  }

  /* ---------- datos ---------- */
  function prep(f) {
    if (f.t === 'p') { f.mx = Merc.mxOf(f.c[0]); f.my = Merc.myOf(f.c[1]); return; }
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
    f.R = f.c.map(ring => {
      const a = new Float64Array(ring.length * 2);
      for (let i = 0; i < ring.length; i++) {
        const x = Merc.mxOf(ring[i][0]), y = Merc.myOf(ring[i][1]); a[i * 2] = x; a[i * 2 + 1] = y;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      return a;
    });
    f.bb = [x0, y0, x1, y1];
  }
  const gkey = f => f.g.join('/');
  function reindex() {
    S.pts = []; S.areas = []; S.lines = []; S.nextId = 1;
    S.areasByName = new Map(); S.areasByGroup = new Map(); S.linesByGroup = new Map();
    S.groups = new Map(); S.munis = new Map();
    S.feats.forEach(f => {
      if (f.id >= S.nextId) S.nextId = f.id + 1;
      if (f.t === 'p') S.pts.push(f);
      else if (f.t === 'a') {
        S.areas.push(f);
        const n = norm(f.n); if (!S.areasByName.has(n)) S.areasByName.set(n, []); S.areasByName.get(n).push(f);
        const k = gkey(f); if (!S.areasByGroup.has(k)) S.areasByGroup.set(k, []); S.areasByGroup.get(k).push(f);
      } else {
        S.lines.push(f);
        const k = gkey(f); if (!S.linesByGroup.has(k)) S.linesByGroup.set(k, []); S.linesByGroup.get(k).push(f);
      }
    });
    S.pts.forEach(p => {
      const m = p.g[0] || 'Sin grupo';
      if (!S.munis.has(m)) S.munis.set(m, new Set());
      if (p.g[1]) S.munis.get(m).add(p.g[1]);
      [m, p.g.slice(0, 2).join(' › ')].forEach((k, i) => {
        if (i === 1 && p.g.length < 2) return;
        let g = S.groups.get(k); if (!g) { g = { label: k, pts: [], lvl: i }; S.groups.set(k, g); }
        g.pts.push(p);
      });
    });
  }
  const kindOf = f => f.st === 'new' ? 'nueva' : KML.kindOf(f);
  const kindLabel = f => f.st === 'new' && f.src !== S.seedName ? 'Caja nueva' : (KML.kindOf(f) === 'caja' ? 'Caja' : 'Nodo / cabina');

  const seedRows = j => j.f.map(f => { const o = Object.assign({}, f, { id: f.i, src: j.name }); delete o.i; return o; });
  async function ensureBase() {
    if (!S.needBase) return true;
    try {
      const j = await Cloud.baseGet();
      if (!j || !j.f) { toast('El administrador aún no ha subido las cajas al servidor', 5000); return false; }
      S.seedName = j.name; const rows = seedRows(j); await DB.putMany(rows); await DB.setMeta('seedName', j.name);
      S.feats = rows; rows.forEach(prep); reindex(); S.needBase = false; updateNearby(); map.invalidate(); toast('Cajas descargadas'); return true;
    } catch (e) { toast('No se pudieron descargar las cajas: ' + Cloud.errText(e), 5000); return false; }
  }
  async function uploadBase() {
    if (!(await confirmBox('Proteger las cajas', 'Se guardará una copia de las cajas base en el servidor, visible solo con sesión iniciada. Después borra data/seed.json del repositorio.', 'Subir'))) return;
    busy('Subiendo las cajas…');
    try { const r = await fetch('data/seed.json'); if (!r.ok) throw new Error('Esta versión ya no incluye seed.json'); const j = await r.json(); await Cloud.basePut(j.name, j.f); toast('Cajas guardadas en el servidor', 5000); }
    catch (e) { toast('No se pudo subir: ' + (e.message || e), 5000); }
    idle();
  }
  // Cada usuario tiene sus evaluaciones y su sincronización, aunque compartan equipo
  async function switchOwner() {
    const u = Cloud.user(); if (!u) return;
    const old = await DB.getMeta('owner'), KEYS = ['evals', 'tomb', 'sync'];
    if (old === u.id) return;
    if (typeof old === 'string') {
      const keep = {}, mine = (await DB.getMeta('stash:' + u.id)) || {};
      for (const k of KEYS) { const v = await DB.getMeta(k); if (v !== undefined) keep[k] = v; }
      await DB.setMeta('stash:' + old, keep);
      for (const k of KEYS) await DB.setMeta(k, mine[k] !== undefined ? mine[k] : (k === 'sync' ? 0 : []));
      await loadEvals(); map.invalidate();
    }
    await DB.setMeta('owner', u.id);
  }
  async function userMetaBox(el, u) {
    let r; try { r = await Cloud.userMeta(u.id); } catch (e) { return; }
    el.innerHTML = '<p class="lead">Creado por: <b>' + esc(r.created_by || 'Sin registro (usuario anterior)') + '</b></p>' +
      (r.blocked ? '<button class="btn wide danger" id="umU">Usuario bloqueado · Desbloquear</button>' : '') +
      (u.role === 'admin' && String(u.username).toLowerCase() !== 'admin' ? '<button class="btn wide" id="umC" style="margin-bottom:6px">' + (r.can_create ? 'Quitar permiso de crear usuarios' : 'Permitir crear usuarios') + '</button>' : '');
    const run = async (p, msg) => { try { await p(); toast(msg); userMetaBox(el, u); } catch (e) { toast(Cloud.errText(e), 4000); } };
    const a = el.querySelector('#umU'), c = el.querySelector('#umC');
    if (a) a.onclick = () => run(() => Cloud.unblock(u.id), 'Usuario desbloqueado');
    if (c) c.onclick = () => run(() => Cloud.setCanCreate(u.id, !r.can_create), 'Permiso actualizado');
  }
  /* ---------- enlaces dentro de la app (Android) ---------- */
  const linksPending = () => { try { return !!(NB && NB.linksReady && !NB.linksReady()); } catch (e) { return false; } };
  const openLinkSettings = () => { toast('Toca “Agregar vínculo” y marca decodertalker.github.io', 6000); NB.openLinkSettings(); };
  /* ---------- novedades: se muestran dos veces a cada usuario y no vuelven a salir ---------- */
  function showNews() {
    const u = Cloud.user(); if (!u || $('#modalRoot').firstChild || !$('#login').hidden) return;
    const key = 'vg_news_343_' + u.id;
    let n = 0; try { n = +localStorage.getItem(key) || 0; } catch (e) { return; }
    if (n >= 2) return;
    try { localStorage.setItem(key, n + 1); } catch (e) { return; }
    const item = (icon, title, text) => '<div class="news"><span class="mi">' + ic(icon) + '</span><div><b>' + title + '</b><small>' + text + '</small></div></div>';
    const m = modal('<h3>Novedades de Vizor G</h3><p class="lead">Esto es lo nuevo en esta actualización.</p>' +
      item('map', 'Mapas más claros', 'Google Maps por defecto y opciones para trabajar sin internet.') +
      item('ruler', 'Medición mejorada', 'Arrastra los puntos, guarda el metraje y compártelo con un enlace.') +
      item('layers', 'Más fácil de usar', 'Nuevo diseño, y las ventanas se cierran deslizando hacia abajo.') +
      item('team', 'Servicio de mapas', 'Por la API de Google Maps, te recomendamos usar tu cuenta en tus equipos habituales. En otros, el acceso podría suspenderse; si pasa, avisa al administrador.') +
      (linksPending() ? '<button class="btn wide" id="nwL">Abrir los enlaces en la app</button>' : '') +
      '<button class="btn wide accent" id="nwOk">Entendido</button>');
    m.querySelector('#nwOk').onclick = closeModal;
    const l = m.querySelector('#nwL'); if (l) l.onclick = openLinkSettings;
  }
  async function loadData() {
    let rows = await DB.all();
    if (!rows.length) {
      $('#loadMsg').textContent = 'Cargando cajas del KMZ…';
      let j = null; try { const r = await fetch('data/seed.json'); if (r.ok) j = await r.json(); } catch (e) { }
      if (j) { S.seedName = j.name; rows = seedRows(j); await DB.putMany(rows); }
      else S.needBase = true;   // las cajas se descargan del servidor después de iniciar sesión
    } else {
      const sn = await DB.getMeta('seedName'); if (sn) S.seedName = sn;
    }
    DB.setMeta('seedName', S.seedName);
    S.feats = rows; rows.forEach(prep); reindex();
  }

  function assocAreas(p) {
    const byName = S.areasByName.get(norm(p.n)); if (byName && byName.length) return byName;
    const cand = S.areasByGroup.get(gkey(p)) || [];
    return cand.filter(a => a.R.some(r => pip(p.mx, p.my, r)));
  }

  /* ---------- mapa y dibujo ---------- */
  const map = new GeoMap($('#map'));
  const labelsSeen = new Set();
  function tracePath(ctx, R, m, step) {
    for (let k = 0; k < R.length; k++) {
      const a = R[k], n = a.length / 2, st = step > 1 ? step : 1;
      for (let i = 0; i < n; i += st) {
        const x = (a[i * 2] - m.cx) * m.s + m.w / 2, y = (a[i * 2 + 1] - m.cy) * m.s + m.h / 2;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
  }
  function draw(ctx, m) {
    const b = m.bounds(), L = S.layers, z = m.z, s = m.s;
    const inView = f => f.bb[2] >= b.x0 && f.bb[0] <= b.x1 && f.bb[3] >= b.y0 && f.bb[1] <= b.y1;
    const sel = S.sel, selGroup = sel ? gkey(sel) : null;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const R = m.rot || 0;   // el texto siempre se ve derecho aunque el mapa esté girado
    const up = (x, y, f) => { if (!R) { f(x, y); return; } ctx.save(); ctx.translate(x, y); ctx.rotate(-R); f(0, 0); ctx.restore(); };

    if (L.areas && z >= 12.5) {
      ctx.beginPath();
      for (const f of S.areas) {
        if (!inView(f)) continue;
        const w = (f.bb[2] - f.bb[0]) * s, h = (f.bb[3] - f.bb[1]) * s; if (w < 3 && h < 3) continue;
        tracePath(ctx, f.R, m, f.R[0].length > 160 && w < 200 ? 3 : 1);
      }
      ctx.fillStyle = hexA(COL.accent, .10); ctx.fill(); ctx.strokeStyle = hexA(COL.accent, .55); ctx.lineWidth = 1.1; ctx.stroke();
    }
    if (L.rutas && z >= 12.5) {
      ctx.beginPath();
      for (const f of S.lines) { if (!inView(f)) continue; tracePath(ctx, f.R, m, 1); }
      ctx.strokeStyle = hexA(COL.node, .7); ctx.lineWidth = 1.6; ctx.stroke();
    }
    if (sel) {
      if (S.selAreas.length) {
        ctx.beginPath(); S.selAreas.forEach(a => tracePath(ctx, a.R, m, 1));
        ctx.fillStyle = hexA(COL.accent, .22); ctx.fill(); ctx.strokeStyle = COL.accent; ctx.lineWidth = 2.2; ctx.stroke();
      }
      const gl = (S.linesByGroup.get(selGroup) || []);
      if (gl.length && L.rutas) { ctx.beginPath(); gl.forEach(l => tracePath(ctx, l.R, m, 1)); ctx.strokeStyle = COL.node; ctx.lineWidth = 2.6; ctx.stroke(); }
    }

    if (L.cajas) {
      const r = z < 11 ? 2.2 : z < 13 ? 3.2 : z < 15 ? 4.6 : z < 17 ? 6.5 : 8;
      const sets = { caja: [], nodo: [], nueva: [] }, edited = [];
      const seen = z < 14 ? new Set() : null;   // alejado: un solo punto por celda de pantalla (menos trabajo, misma imagen)
      for (const p of S.pts) {
        if (p.mx < b.x0 || p.mx > b.x1 || p.my < b.y0 || p.my > b.y1) continue;
        const x = (p.mx - m.cx) * s + m.w / 2, y = (p.my - m.cy) * s + m.h / 2;
        if (seen && p !== sel) { const cell = Math.round(x / r) * 8192 + Math.round(y / r); if (seen.has(cell)) continue; seen.add(cell); }
        sets[kindOf(p)].push(p, x, y); if (p.st === 'edit') edited.push(x, y);
      }
      for (const k of ['caja', 'nodo', 'nueva']) {
        const a = sets[k]; if (!a.length) continue;
        ctx.beginPath();
        for (let i = 0; i < a.length; i += 3) { ctx.moveTo(a[i + 1] + r, a[i + 2]); ctx.arc(a[i + 1], a[i + 2], r, 0, 6.2832); }
        ctx.fillStyle = k === 'caja' ? COL.accent : k === 'nodo' ? COL.node : COL.nueva; ctx.fill();
        if (z >= 11) { ctx.lineWidth = z >= 15 ? 2 : 1.4; ctx.strokeStyle = lightMap() ? 'rgba(255,255,255,.95)' : 'rgba(8,14,26,.85)'; ctx.stroke(); }
      }
      if (edited.length) {
        ctx.beginPath(); for (let i = 0; i < edited.length; i += 2) { ctx.moveTo(edited[i] + r + 3, edited[i + 1]); ctx.arc(edited[i], edited[i + 1], r + 3, 0, 6.2832); }
        ctx.strokeStyle = COL.nueva; ctx.lineWidth = 2; ctx.stroke();
      }
      if (L.etiquetas && z >= 17) {
        labelsSeen.clear(); ctx.font = '600 12px ui-rounded,system-ui,sans-serif'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
        const halo = lightMap() ? 'rgba(255,255,255,.92)' : 'rgba(8,14,26,.9)';
        ctx.fillStyle = COL.text; let n = 0;
        for (const k of ['caja', 'nodo', 'nueva']) {
          const a = sets[k];
          for (let i = 0; i < a.length && n < 160; i += 3) {
            const cell = ((a[i + 1] / 130) | 0) + ':' + ((a[i + 2] / 20) | 0); if (labelsSeen.has(cell)) continue; labelsSeen.add(cell);
            const nm = a[i].n; up(a[i + 1] + r + 5, a[i + 2], (x, y) => { ctx.strokeStyle = halo; ctx.strokeText(nm, x, y); ctx.fillText(nm, x, y); }); n++;
          }
        }
      }
    }

    // selección + línea hacia mí
    if (sel) {
      const [x, y] = m.toScreenN(sel.mx, sel.my);
      const lref = S.pin || S.pos;   // con una georeferencia buscada, la línea va hacia ella; si no, hacia mi ubicación
      if (lref && S.showLine) {
        const [ux, uy] = m.toScreen(lref.lat, lref.lon);
        ctx.setLineDash([7, 7]); ctx.strokeStyle = COL.user; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
        const d = hav(lref.lat, lref.lon, sel.c[1], sel.c[0]);
        pill(ctx, fmtD(d), (ux + x) / 2, (uy + y) / 2 - 12, COL.user);
      }
      ctx.beginPath(); ctx.arc(x, y, 17, 0, 6.2832); ctx.fillStyle = hexA(COL.accent, .18); ctx.fill();
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.2832); ctx.fillStyle = '#fff'; ctx.fill();
    }

    placeHandles();
    // líneas no activas: su color y su etiqueta
    if (S.meas.on) S.meas.lines.forEach((l, k) => {
      if (k === S.meas.cur || !l.pts.length) return;
      const q = l.pts.map(p => m.toScreen(p[1], p[0]));
      ctx.beginPath(); q.forEach((p, i) => i && !l.pts[i][2] ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = lineColor(l); ctx.lineWidth = 4; ctx.stroke();
      for (const p of q) { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 6.2832); ctx.fillStyle = lineColor(l); ctx.fill(); }
      const end = q[q.length - 1]; if (q.length > 1) pill(ctx, lineName(l, k) + ' · ' + fmtD(lineLen(l.pts)), end[0], end[1] - 18, lineColor(l));
    });
    // medición: un punto con p[2] = 1 empieza un tramo aparte (lo caminado en pausa no cuenta)
    if (S.meas.on && S.meas.pts.length) {
      const COLOR = lineColor(S.meas.lines[S.meas.cur]), al = S.meas.lines[S.meas.cur];
      const pts = S.meas.pts.map(p => m.toScreen(p[1], p[0]));
      ctx.beginPath(); pts.forEach((p, i) => i && !S.meas.pts[i][2] ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.strokeStyle = COLOR; ctx.lineWidth = 4; ctx.stroke();
      if (S.meas.live && !S.meas.paused && S.pos) {
        const lp = S.meas.pts[S.meas.pts.length - 1], a0 = m.toScreen(lp[1], lp[0]), b0 = m.toScreen(S.pos.lat, S.pos.lon);
        ctx.save(); ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(b0[0], b0[1]); ctx.stroke(); ctx.restore();
      }
      pts.forEach((p, i) => {
        const q = pts[i - 1], long = i && !S.meas.pts[i][2] && Math.hypot(p[0] - q[0], p[1] - q[1]) > 46;
        if (long && !S.meas.live) { ctx.beginPath(); ctx.arc((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 5, 0, 6.2832); ctx.fillStyle = COLOR; ctx.fill(); }   // toca para insertar un punto
        ctx.beginPath(); ctx.arc(p[0], p[1], i === S.meas.sel ? 11 : 6, 0, 6.2832); ctx.fillStyle = i === S.meas.sel ? '#ffd23f' : '#fff'; ctx.fill(); ctx.strokeStyle = COLOR; ctx.lineWidth = 3; ctx.stroke();
        if (long) pill(ctx, fmtD(segLen(i)), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 16, COLOR);
      });
      if (al.name) { const e = pts[pts.length - 1]; pill(ctx, al.name, e[0], e[1] - 20, COLOR); }
    }

    // equipo (solo administrador)
    if (S.team.on && S.team.list.length && z >= 8) {
      ctx.font = '800 12px ui-rounded,system-ui,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      for (const u of S.team.list) {
        const [x, y] = m.toScreen(u.lat, u.lon); if (x < -60 || y < -60 || x > m.w + 60 || y > m.h + 60) continue;
        const age = Date.now() - new Date(u.updated_at).getTime();
        const col = age < 180000 ? '#22c55e' : age < 900000 ? '#ffb547' : '#8b97a8';
        ctx.beginPath(); ctx.arc(x, y, 16, 0, 6.2832); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
        ctx.fillStyle = '#04141f'; up(x, y, (tx, ty) => ctx.fillText(initials(u.name), tx, ty + .5));
        if (z >= 12) { pill(ctx, (u.name || '').split(' ')[0], x, y + 29, col); ctx.font = '800 12px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; }
      }
      ctx.textAlign = 'start';
    }
    // evaluaciones técnicas pendientes
    if (S.evals.length && z >= 11) {
      for (const R of evRoutes()) {
        ctx.beginPath(); let first = true;
        if (R.fromPos && S.pos) { const st = m.toScreen(S.pos.lat, S.pos.lon); ctx.moveTo(st[0], st[1]); first = false; }
        R.stops.forEach(e => { const [x, y] = m.toScreen(e.lat, e.lon); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); });
        ctx.setLineDash([9, 7]); ctx.strokeStyle = R.color; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.font = '700 11.5px ui-rounded,system-ui,sans-serif'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const rr = z < 14 ? 7 : 11;
      for (const e of S.evals) {
        if (e.lat == null || e.estado === 'hecha' || !evVisible(e)) continue;
        const [x, y] = m.toScreen(e.lat, e.lon); if (x < -30 || y < -30 || x > m.w + 30 || y > m.h + 30) continue;
        ctx.beginPath(); ctx.moveTo(x, y - rr - 3); ctx.lineTo(x + rr + 3, y); ctx.lineTo(x, y + rr + 3); ctx.lineTo(x - rr - 3, y); ctx.closePath();
        ctx.fillStyle = e.tipo === 'Daño' ? '#ff5252' : '#ff5d8f'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#fff'; ctx.stroke();
        const ds = e.asg ? dispSeq(e) : null;
        if (ds != null && z >= 13.5) { ctx.font = '800 11px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; up(x, y, (tx, ty) => ctx.fillText(ds, tx, ty + .5)); ctx.textAlign = 'start'; ctx.font = '700 11.5px ui-rounded,system-ui,sans-serif'; }
        if (z >= 15.5 && e.orden) {
          ctx.lineWidth = 3.5; ctx.strokeStyle = lightMap() ? 'rgba(255,255,255,.92)' : 'rgba(8,14,26,.9)';
          ctx.fillStyle = COL.text; up(x + rr + 8, y, (tx, ty) => { ctx.strokeText(e.orden, tx, ty); ctx.fillText(e.orden, tx, ty); });
        }
      }
    }
    // punto buscado
    const pinPt = S.pin || (S.pick && S.pick.anchor);
    if (pinPt) {
      const [x, y] = m.toScreen(pinPt.lat, pinPt.lon);
      ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.2832); ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 6, y - 14, x - 15, y - 20, x - 15, y - 31); ctx.arc(x, y - 31, 15, Math.PI, 0); ctx.bezierCurveTo(x + 15, y - 20, x + 6, y - 14, x, y); ctx.closePath();
      ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1b2230'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 31, 5.5, 0, 6.2832); ctx.fillStyle = '#1b2230'; ctx.fill();
    }

    // mi ubicación
    if (S.pos) {
      const [x, y] = m.toScreen(S.pos.lat, S.pos.lon), rr = Math.min(S.pos.acc, 150) / m.metersPerPx(S.pos.lat);   // el círculo nunca pasa de 150 m de radio
      if (rr > 14) { ctx.beginPath(); ctx.arc(x, y, rr, 0, 6.2832); ctx.fillStyle = hexA(COL.user, .12); ctx.fill(); ctx.strokeStyle = hexA(COL.user, .4); ctx.lineWidth = 1; ctx.stroke(); }
      if (S.pos.heading != null && isFinite(S.pos.heading) && S.pos.speed > 0.6) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(S.pos.heading * D2R);
        ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-11, -9); ctx.lineTo(11, -9); ctx.closePath(); ctx.fillStyle = COL.user; ctx.fill(); ctx.restore();
      }
      ctx.beginPath(); ctx.arc(x, y, 11, 0, 6.2832); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 7.5, 0, 6.2832); ctx.fillStyle = COL.user; ctx.fill();
    }
  }
  function pill(ctx, text, x, y, color) {
    const R = map.rot || 0; if (R) { ctx.save(); ctx.translate(x, y); ctx.rotate(-R); x = 0; y = 0; }
    ctx.font = '700 12.5px ui-rounded,system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = color; roundRect(ctx, x - w / 2, y - 11, w, 22, 11); ctx.fill();
    ctx.fillStyle = '#04141f'; if (color === '#ff4d9d') ctx.fillStyle = '#fff'; ctx.fillText(text, x, y + .5); ctx.textAlign = 'start';
    if (R) ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function hexA(hex, a) {
    hex = hex.trim();
    if (hex[0] !== '#') return hex;
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    return 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + a + ')';
  }
  map.onDraw = draw;
  // Cada 25 s se comprueba que de verdad haya internet (a veces hay señal pero no datos) y se cambia de mapa solo
  const ping = () => new Promise(res => { const im = new Image(); const t = setTimeout(() => res(false), 8000); im.onload = () => { clearTimeout(t); res(true); }; im.onerror = () => { clearTimeout(t); res(false); }; im.src = 'https://maps.gstatic.com/mapfiles/transparent.png?_=' + Date.now(); });
  let pingFails = 0;
  setInterval(async () => {
    if (document.hidden || !navigator.onLine || !(BASES[S.base] || {}).google) return;
    const ok = await ping(); pingFails = ok ? 0 : pingFails + 1;
    if (ok && (S.netBad || S.gBad || lastMode === 'auto-off')) { S.netBad = false; S.gBad = false; applyBase(); }
    else if (pingFails >= 2 && !S.netBad) { S.netBad = true; netState(); applyBase(); }
  }, 25000);


  /* ---------- toques en el mapa ---------- */
  function hitPoint(px, py) {
    if (!S.layers.cajas) return null;
    const m = map, lim = Math.max(20, (m.z < 13 ? 3 : 7) + 14); let best = null, bd = lim * lim;
    const b = m.bounds();
    for (const p of S.pts) {
      if (p.mx < b.x0 || p.mx > b.x1 || p.my < b.y0 || p.my > b.y1) continue;
      const x = (p.mx - m.cx) * m.s + m.w / 2 - px, y = (p.my - m.cy) * m.s + m.h / 2 - py, d = x * x + y * y;
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  map.onTap = (px, py) => {
    hideResults();
    if (S.pick) return;
    if (S.meas.on) { measureTap(px, py); return; }
    const ht = hitTeam(px, py); if (ht) { openUserDetail(ht); return; }
    const he = hitEval(px, py); if (he) { openEvalDetail(he); return; }
    const h = hitPoint(px, py);
    if (h) select(h, true, true); else if (S.sel) deselect();
  };
  /* ---------- clic derecho (o pulsación larga) en el mapa ---------- */
  let ctxEl = null;
  function closeCtx() { if (ctxEl) { ctxEl.remove(); ctxEl = null; } }
  ['pointerdown', 'wheel', 'keydown', 'blur', 'resize'].forEach(t => window.addEventListener(t, ev => { if (ctxEl && !(ev.target && ev.target.closest && ev.target.closest('#ctxMenu')) && !(t === 'keydown' && ev.key !== 'Escape')) closeCtx(); }, true));
  map.onContext = (px, py, cx, cy) => {
    closeCtx(); if (S.pick || $('#modalRoot').firstChild) return;
    const ll = map.fromScreen(px, py), f = S.meas.on ? null : hitPoint(px, py), ev = f || S.meas.on ? null : hitEval(px, py), adm = isAdmin();
    const lat = f ? f.c[1] : ll.lat, lon = f ? f.c[0] : ll.lon, ct = coordTxt(lat, lon);
    const gUrl = 'https://www.google.com/maps/search/?api=1&query=' + lat.toFixed(6) + ',' + lon.toFixed(6);
    const near = () => { setPin(lat, lon); setTimeout(() => { const n = nearest(S.pin, 400).filter(x => x[0] <= NEAR_R).length; toast(n ? n + (n === 1 ? ' caja' : ' cajas') + ' a menos de ' + NEAR_R + ' m de este punto' : 'No hay cajas a menos de ' + NEAR_R + ' m de este punto', 3500); }, 80); };
    const items = [];
    if (f) {
      items.push(['pin', 'Abrir ' + f.n, () => select(f, true, true)]);
      items.push(['copy', 'Copiar nombre de la caja', async () => { toast(await copyText(f.n) ? 'Nombre copiado' : 'No se pudo copiar'); }]);
      items.push(['ruler', 'Medir desde esta caja', () => startMeasure(f)]);
    }
    if (ev) {
      items.push(['clip', 'Abrir evaluación · ' + (ev.cliente || ev.orden || ''), () => openEvalDetail(ev)]);
      if (adm && !ev.asg) items.push(['team', 'Asignar a un técnico…', () => openAssign(ev)]);
    }
    items.push(['search', 'Cajas cercanas a este punto', near]);
    items.push(['copy', 'Copiar coordenadas', async () => { toast(await copyText(lat.toFixed(6) + ', ' + lon.toFixed(6)) ? 'Coordenadas copiadas' : 'No se pudo copiar'); }]);
    items.push(['share', 'Copiar enlace de Google Maps', async () => { toast(await copyText(gUrl) ? 'Enlace copiado' : 'No se pudo copiar'); }]);
    items.push(['map', 'Abrir en Google Maps', () => openExt('geo:' + lat.toFixed(6) + ',' + lon.toFixed(6) + '?q=' + lat.toFixed(6) + ',' + lon.toFixed(6), gUrl)]);
    items.push(['nav', 'Ir con Waze', () => openExt('waze://?ll=' + lat + ',' + lon + '&navigate=yes', 'https://waze.com/ul?ll=' + lat + ',' + lon + '&navigate=yes&zoom=17')]);
    if (!f) items.push(['ruler', S.meas.on ? 'Medir: sumar este punto' : 'Medir desde aquí', () => { if (!S.meas.on) startMeasure(null); S.meas.pts.push([lon, lat]); S.meas.saved = false; updateMeasure(); }]);
    if (!f && adm) items.push(['plus', 'Agregar caja aquí', () => { const nn = nearest({ lat, lon }, 1)[0]; openForm(null, { n: '', muni: nn && nn[0] < 5000 ? nn[1].g[0] || '' : '', cab: nn && nn[0] < 5000 ? nn[1].g.slice(1).join(' › ') : '', lat: lat.toFixed(6), lon: lon.toFixed(6), d: '' }); }]);
    if (adm && f) items.push(['trash', 'Eliminar esta caja', async () => { if (await confirmBox('¿Eliminar ' + f.n + '?', 'Se quitará también en la web y en los teléfonos.', 'Eliminar', true)) { await removeFeats([f]); deselect(); toast('Caja eliminada'); } }, true]);
    if (S.pin) items.push(['x', 'Quitar el marcador', clearPin]);
    const el = document.createElement('div'); el.id = 'ctxMenu';
    const dg = S.pos ? ' · a ' + fmtD(hav(S.pos.lat, S.pos.lon, lat, lon)).replace(/<[^>]*>/g, '') : '';
    el.innerHTML = '<div class="cm-h">' + esc(f ? f.n : ct) + '<small>' + esc(f ? ct : 'Este punto del mapa') + esc(dg) + '</small></div>' + items.map((it, i) => '<button data-i="' + i + '"' + (it[3] ? ' class="danger"' : '') + '>' + ic(it[0]) + '<span>' + esc(it[1]) + '</span></button>').join('');
    document.body.appendChild(el); hydrate(el); ctxEl = el;
    const W = innerWidth, H = innerHeight, r = el.getBoundingClientRect();
    el.style.left = Math.max(8, Math.min(cx, W - r.width - 8)) + 'px'; el.style.top = Math.max(8, Math.min(cy, H - r.height - 8)) + 'px';
    el.onclick = e2 => { const b = e2.target.closest('[data-i]'); if (!b) return; const it = items[+b.dataset.i]; closeCtx(); it[2](); };
    el.oncontextmenu = e2 => e2.preventDefault();
  };
  const btnN = $('#btnNorth');
  map.onRot = r => { const on = Math.abs(r) > 0.012; if (btnN.hidden === on) btnN.hidden = !on; const ic0 = btnN.firstElementChild; if (ic0) ic0.style.transform = 'rotate(' + (-r) + 'rad)'; };
  btnN.onclick = () => map.resetNorth();
  map.onGoogleLost = async () => {
    const b = BASES[S.base];
    if (b && b.google && gmap && Date.now() - (S._gRe || 0) > 40000) {   // primer intento: crear Google de nuevo con la vista correcta
      S._gRe = Date.now(); try { console.warn('Google desincronizado: se recrea'); map.detachGoogle(); $('#gmap').innerHTML = ''; gmap = null; await useGoogle(b.gtype); return; } catch (e) { }
    }
    if (!S.gRaster) { S.gRaster = true; saveSettings(); map.detachGoogle(); $('#gmap').innerHTML = ''; gmap = null; applyBase(); toast('Google Maps pasa a modo compatible', 4000); }
  };
  map.onUserMove = () => { S.userMoved = true; if (S.follow) { S.follow = false; $('#btnLocate').classList.remove('on'); } };
  map.onMoveEnd = () => { if (!S.pos) updateNearby(); };
  map.onMove = () => { if (S.pick) $('#pickCoords').textContent = coordTxt(map.center().lat, map.center().lon); };
  const coordTxt = (la, lo) => la.toFixed(6) + ', ' + lo.toFixed(6);

  /* ---------- GPS ---------- */
  let lastNb = { lat: 0, lon: 0, t: 0 };
  function startGps() {
    if (!navigator.geolocation) { toast('Este dispositivo no tiene GPS'); return; }
    const pg = $('#pillGps'); pg.hidden = false; pg.className = 'pill'; pg.textContent = 'Buscando GPS…';
    // 1) posición rápida (red / última conocida)  2) GPS preciso en seguida
    navigator.geolocation.getCurrentPosition(p => { if (!S.pos) onPos(p); }, () => { }, { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 });
    if (S.watchId != null) { try { navigator.geolocation.clearWatch(S.watchId); } catch (e) { } }
    S.watchId = navigator.geolocation.watchPosition(onPos, onGpsErr, { enableHighAccuracy: true, maximumAge: 1000, timeout: 60000 });
    // si la persona da el permiso después, se retoma solo (sin recargar la página)
    if (!S.permWatch && navigator.permissions && navigator.permissions.query) {
      S.permWatch = true;
      navigator.permissions.query({ name: 'geolocation' }).then(st => { st.onchange = () => { if (st.state === 'granted') { S.gpsDenied = false; closeGpsHelp(); startGps(); toast('Ubicación activada'); } }; }).catch(() => { });
    }
  }
  function onPos(p) {
    const c = p.coords;
    S.pos = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, heading: c.heading, speed: c.speed };
    const pg = $('#pillGps'); pg.hidden = false; pg.className = 'pill ' + (c.accuracy <= 25 ? 'ok' : 'warn'); pg.textContent = 'GPS ±' + Math.round(c.accuracy) + ' m';
    if (!S.centered) autoTheme();
    if (!S.centered) { S.centered = true; if (!S.userMoved && !S.sel) map.flyTo(S.pos.lat, S.pos.lon, 16.5, 0.4); }
    else if (S.follow && !S.sel && !S.pick) map.flyTo(S.pos.lat, S.pos.lon, Math.max(map.z, 16), 0.4, 400);
    cloudReport();
    if (S.meas.on && S.meas.live) measureStep();
    const now = Date.now();
    if (hav(lastNb.lat, lastNb.lon, S.pos.lat, S.pos.lon) > 8 || now - lastNb.t > 6000) { lastNb = { lat: S.pos.lat, lon: S.pos.lon, t: now }; updateNearby(); }
    if (S.sel) renderDetail(true);
    map.invalidate();
  }
  function onGpsErr(e) {
    // Equipos sin GPS (PC): si falla la alta precisión, se usa la ubicación por red / Wi-Fi
    if ((e.code === 2 || e.code === 3) && !S.lowAcc) {
      S.lowAcc = true; try { if (S.watchId != null) navigator.geolocation.clearWatch(S.watchId); } catch (x) { }
      const pg0 = $('#pillGps'); pg0.hidden = false; pg0.className = 'pill'; pg0.textContent = 'Buscando ubicación…';
      S.watchId = navigator.geolocation.watchPosition(onPos, onGpsErr, { enableHighAccuracy: false, maximumAge: 30000, timeout: 30000 }); return;
    }
    const pg = $('#pillGps'); pg.hidden = false; pg.className = 'pill warn tap';
    pg.textContent = e.code === 1 ? 'GPS sin permiso · toca aquí' : 'Sin señal GPS · toca para reintentar';
    if (e.code === 1) { S.gpsDenied = true; if (!S.gpsToast) { S.gpsToast = true; toast('Sin permiso de ubicación. Toca “GPS sin permiso” para ver cómo activarlo', 4500); } }
    updateCloudPill();
  }
  function closeGpsHelp() { const m = document.querySelector('#modalRoot [data-gpshelp]'); if (m) closeModal(); }
  $('#pillGps').onclick = () => {
    if (!S.gpsDenied) { if (!S.pos) { toast('Buscando señal GPS…'); S.lowAcc = false; startGps(); } return; }
    const web = !NB;
    const m = modal('<h3 data-gpshelp>Activar la ubicación</h3><p class="lead">' + (web
      ? 'El navegador bloqueó la ubicación de esta página. Para verte en el mapa:'
      : 'La app no tiene permiso de ubicación. Para verte en el mapa:') + '</p><ol class="steps">' + (web
      ? '<li>Toca el <b>candado</b> (o el icono de ubicación tachado) a la izquierda de la dirección web.</li><li>Entra a <b>Permisos</b> o <b>Configuración del sitio</b>.</li><li>En <b>Ubicación</b> elige <b>Permitir</b>.</li><li>Vuelve aquí: se activa sola, o pulsa “Reintentar”.</li>'
      : '<li>Abre los <b>Ajustes</b> del teléfono › <b>Aplicaciones</b> › <b>Vizor G</b>.</li><li>Entra a <b>Permisos</b> › <b>Ubicación</b>.</li><li>Elige <b>Permitir solo mientras se usa la app</b> y activa <b>Ubicación precisa</b>.</li><li>Vuelve a la app y pulsa “Reintentar”.</li>') + '</ol>' +
      '<p class="lead">Para ver tu posición, el GPS también debe estar encendido en el dispositivo. Si solo administras desde la computadora, no necesitas activarlo.</p>' +
      '<div class="btnrow"><button class="btn" id="gpC">Cerrar</button><button class="btn accent" id="gpR">Reintentar</button></div>');
    m.querySelector('#gpC').onclick = closeModal;
    m.querySelector('#gpR').onclick = () => { closeModal(); S.gpsDenied = false; $('#pillGps').className = 'pill'; $('#pillGps').textContent = 'Buscando GPS…'; startGps(); };
  };
  $('#btnLocate').onclick = () => {
    if (!S.pos) { toast('Buscando tu ubicación…'); startGpsOnce(); return; }
    S.follow = true; $('#btnLocate').classList.add('on'); S.userMoved = false;
    map.flyTo(S.pos.lat, S.pos.lon, Math.max(map.z, 16.5), S.sel ? 0.3 : 0.4);
  };
  function startGpsOnce() { if (!S.gpsStarted) { S.gpsStarted = true; startGps(); } }

  /* ---------- cercanas ---------- */
  const NEAR_R = 160;   // las cajas cercanas se muestran solo dentro de 160 m de la ubicación o del punto buscado
  function refPoint() { if (S.pin) return { lat: S.pin.lat, lon: S.pin.lon, gps: false, pin: true }; if (S.pos) return { lat: S.pos.lat, lon: S.pos.lon, gps: true }; const c = map.center(); return { lat: c.lat, lon: c.lon, gps: false }; }
  function nearest(ref, max, filter) {
    const out = [];
    for (const p of S.pts) {
      if (filter && !filter(p)) continue;
      const dl = Math.abs(p.c[1] - ref.lat); if (dl > 3) continue;
      out.push([hav(ref.lat, ref.lon, p.c[1], p.c[0]), p]);
    }
    out.sort((a, b) => a[0] - b[0]); return out.slice(0, max);
  }
  function subOf(f) { return f.g.length > 1 ? f.g[0] + ' · ' + f.g[f.g.length - 1] : (f.g[0] || ''); }
  function cardHtml(f, d) {
    return '<button class="card" data-id="' + f.id + '"><div class="row top"><span class="dot ' + kindOf(f) + '"></span><div class="meta"><div class="nm">' + esc(f.n) + '</div><div class="sb">' + esc(subOf(f)) + '</div></div></div><div class="dd">' + fmtD(d).replace(/ (m|km)$/, ' <small>$1</small>') + '</div></button>';
  }
  let _ordSig = '', _noteSig = null;
  // Aviso al técnico cuando la ruta se reordena según su ubicación
  function reorderNotice() {
    if (!evTech() || !S.pos || !autoOrdOn()) return;
    const od = myOrder(); if (od.list.length < 1) { _noteSig = null; return; }
    if (_noteSig === od.sig) return;
    const first = od.list[0], d = first.lat != null ? fmtD(hav(S.pos.lat, S.pos.lon, first.lat, first.lon)) : '';
    const was = _noteSig; _noteSig = od.sig;
    if (od.list.length < 2 && was === null) return;
    toast((was === null ? 'Ruta ordenada por cercanía a tu ubicación' : 'Ruta reordenada según tu ubicación') + ' · 1.º ' + (first.cliente || first.orden || 'orden') + (d ? ' a ' + d : ''), 5000);
    map.invalidate();
  }
  let _hasO = null;
  setInterval(() => { const h = nbOrders(); if (h !== _hasO) { _hasO = h; updateNearby(); } reorderNotice(); }, 3000);
  function nbOrders() {   // solo técnicos con órdenes asignadas
    const me = evTech(); return me ? S.evals.some(e => e.asg === me.id && e.estado !== 'hecha') : false;
  }
  function updateNearby() {
    const hasO = nbOrders() && !S.pin, ordMode = hasO && S.nbMode === 'ordenes', hd = $('#nearby h2');
    const modeChips = hasO ? '<button class="chip' + (!ordMode ? ' on' : '') + '" data-m="cajas">Cajas</button><button class="chip' + (ordMode ? ' on' : '') + '" data-m="ordenes">Órdenes</button>' : '';
    if (hd) hd.textContent = ordMode ? 'Órdenes cercanas' : 'Cajas cercanas';
    if (ordMode) {
      const ref = refPoint(), od = myOrder(), list = od.list;
      $('#nbChips').innerHTML = modeChips + '<button class="chip' + (autoOrdOn() ? ' on' : '') + '" data-oa="1">Orden por cercanía</button>';
      $('#nbSub').textContent = list.length + (list.length === 1 ? ' pendiente' : ' pendientes') + (autoOrdOn() ? ' · ordenadas desde ' + (ref.gps ? 'tu ubicación, en vivo (' + new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ')' : 'el centro del mapa') : ' · en el orden del administrador');
      $('#nbList').innerHTML = list.map(e => {
        const d = e.lat != null ? hav(ref.lat, ref.lon, e.lat, e.lon) : null;
        return '<button class="card" data-ev="' + esc(e.id) + '"><div class="row top"><span style="flex:none;width:24px;height:24px;border-radius:50%;background:#ff5d8f;color:#fff;font:800 12px system-ui;display:grid;place-items:center">' + (od.map.get(e.id) || '') + '</span><div class="meta"><div class="nm">' + esc(e.cliente || e.orden || 'Orden') + '</div><div class="sb">' + esc((e.orden ? e.orden + ' · ' : '') + (e.direccion || e.tipo || '')) + '</div></div></div><div class="dd">' + (d == null ? '<small>sin ubicación</small>' : fmtD(d).replace(/ (m|km)$/, ' <small>$1</small>')) + '</div></button>';
      }).join('') || '<div class="empty">No tienes órdenes pendientes.</div>';
      if (od.sig !== _ordSig) { _ordSig = od.sig; map.invalidate(); }
      return;
    }
    if (!S.pts.length) return;
    const ref = refPoint(), all = nearest(ref, 60), inR = all.filter(a => a[0] <= NEAR_R);
    $('#nbChips').innerHTML = modeChips;
    const list = $('#nbList');
    $('#nbSub').textContent = (inR.length ? inR.length + (inR.length === 1 ? ' caja' : ' cajas') + ' a menos de ' + NEAR_R + ' m' : 'Ninguna a menos de ' + NEAR_R + ' m') + (ref.pin ? ' · desde el punto buscado' : ref.gps ? ' · desde tu ubicación' : ' · desde el centro del mapa');
    if (inR.length) list.innerHTML = inR.slice(0, 40).map(a => cardHtml(a[1], a[0])).join('');
    else list.innerHTML = all.length ? '<div class="empty" style="width:100%">Ninguna caja a menos de ' + NEAR_R + ' m. La más cercana:</div>' + cardHtml(all[0][1], all[0][0]) : '<div class="empty">No hay cajas cargadas.</div>';
  }
  $('#nbChips').onclick = e => {
    const b = e.target.closest('[data-r]'), mo = e.target.closest('[data-m]'), oa = e.target.closest('[data-oa]');
    if (b) { S.radius = +b.dataset.r; saveSettings(); updateNearby(); }
    if (mo) { S.nbMode = mo.dataset.m; saveSettings(); updateNearby(); }
    if (oa) { S.autoOrd = !autoOrdOn(); _ord.t = 0; saveSettings(); updateNearby(); map.invalidate(); }
  };
  setInterval(() => { if (nbOrders() && S.nbMode === 'ordenes' && !document.hidden) updateNearby(); }, 10000);
  $('#nbList').onclick = e => { const ev = e.target.closest('[data-ev]'); if (ev) { const x = S.evals.find(y => y.id === ev.dataset.ev); if (x) openEvalDetail(x); return; } const b = e.target.closest('[data-id]'); if (b) { const f = S.feats.find(x => x.id === +b.dataset.id); if (f) select(f, true); } };
  function dragSheet(grab, onUp, onDown) {
    let y0 = null;
    grab.addEventListener('pointerdown', e => { y0 = e.clientY; });
    grab.addEventListener('pointerup', e => {
      if (y0 == null) return; const dy = e.clientY - y0; y0 = null;
      if (dy < -25) onUp(); else if (dy > 25) onDown(); else (dy >= -25 && dy <= 25) && (grab._tap ? grab._tap() : 0);
    });
  }
  const nb = $('#nearby');
  $('#nbGrab')._tap = () => { nb.dataset.state = nb.dataset.state === 'full' ? 'peek' : 'full'; };
  dragSheet($('#nbGrab'), () => nb.dataset.state = 'full', () => nb.dataset.state = 'peek');
  nb.querySelector('.sheet-h').addEventListener('click', e => { if (!e.target.closest('.chip')) nb.dataset.state = nb.dataset.state === 'full' ? 'peek' : 'full'; });

  /* ---------- búsqueda ---------- */
  const q = $('#q');
  function hideResults() { $('#results').hidden = true; }
  q.addEventListener('input', () => {
    $('#qClear').hidden = !q.value;
    const shared = linkData(q.value); if (shared) { q.value = ''; $('#qClear').hidden = true; q.blur(); openSharedMeasure(shared); return; }
    const t = norm(q.value); const box = $('#results');
    if (t.length < 2) { box.hidden = true; return; }
    const ref = refPoint(); let res = [];
    const gp = Geo.parse(q.value); if (gp) res.push({ geo: gp });
    S.evals.filter(e => evHay(e).includes(t)).slice(0, 5).forEach(e => res.push({ e }));
    const grp = [];
    S.groups.forEach(g => { if (norm(g.label).includes(t)) grp.push(g); });
    grp.sort((a, b) => a.lvl - b.lvl).slice(0, 3).forEach(g => res.push({ g }));
    const hits = [];
    for (const p of S.pts) { const n = norm(p.n); const i = n.indexOf(t); if (i >= 0) hits.push([i, hav(ref.lat, ref.lon, p.c[1], p.c[0]), p]); }
    hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    hits.slice(0, 30).forEach(h => res.push({ f: h[2], d: h[1] }));
    box.hidden = false;
    box.innerHTML = res.length ? res.map((r, i) => r.geo
      ? '<button class="res" data-geo="' + r.geo.lat + ',' + r.geo.lon + '"><span class="dot geo"></span><div><b>Ir a ' + r.geo.lat.toFixed(6) + ', ' + r.geo.lon.toFixed(6) + '</b><small>Georreferencia (' + r.geo.kind + ') · ver en el mapa</small></div></button>'
      : r.e ? '<button class="res" data-ev="' + esc(r.e.id) + '"><span class="dot ev"></span><div><b>' + esc(r.e.cliente || r.e.orden) + '</b><small>Orden ' + esc(r.e.orden || '—') + ' · ' + esc(r.e.tipo || '') + ' · ' + esc(r.e.tecnico || '') + '</small></div></button>'
      : r.g
      ? '<button class="res" data-g="' + esc(r.g.label) + '"><span class="dot nodo"></span><div><b>' + esc(r.g.label) + '</b><small>' + r.g.pts.length + ' cajas · ver zona</small></div></button>'
      : '<button class="res" data-id="' + r.f.id + '"><span class="dot ' + kindOf(r.f) + '"></span><div><b>' + esc(r.f.n) + '</b><small>' + esc(subOf(r.f)) + '</small></div><span class="dist">' + fmtD(r.d) + '</span></button>').join('')
      : '<div class="empty">Sin resultados para “' + esc(q.value) + '”</div>';
  });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('#results .res'); if (b) b.click(); } if (e.key === 'Escape') { q.value = ''; q.dispatchEvent(new Event('input')); q.blur(); } });
  $('#qClear').onclick = () => { q.value = ''; q.dispatchEvent(new Event('input')); };
  $('#results').onclick = e => {
    const b = e.target.closest('.res'); if (!b) return;
    q.blur(); hideResults();
    if (b.dataset.geo) { const p = b.dataset.geo.split(',').map(Number); setPin(p[0], p[1]); return; }
    if (b.dataset.ev) { const e = S.evals.find(x => x.id === b.dataset.ev); if (e) openEvalDetail(e); return; }
    if (b.dataset.g) {
      const g = S.groups.get(b.dataset.g); if (!g) return;
      let a = 90, c = -90, d = 180, f = -180; g.pts.forEach(p => { a = Math.min(a, p.c[1]); c = Math.max(c, p.c[1]); d = Math.min(d, p.c[0]); f = Math.max(f, p.c[0]); });
      deselect(); S.userMoved = true; map.fitBounds(a, d, c, f, 50);
    } else { const f = S.feats.find(x => x.id === +b.dataset.id); if (f) select(f, true); }
  };

  /* ---------- hojas ---------- */
  function setSheetH() {
    let el = null;
    if (S.pick) el = $('#pickBar'); else if (S.meas.on) el = $('#measureBar'); else el = S.sel ? $('#detail') : S.pin ? $('#pinBar') : $('#nearby');
    let h = el && !el.hidden ? el.offsetHeight + (el.id === 'detail' || el.id === 'nearby' ? 0 : 14) : 0;
    if (el && el.style.top) h = 0;  // si el cuadro está movido, no empuja los botones del mapa
    document.documentElement.style.setProperty('--sheet-h', Math.max(h, 0) + 'px');
  }
  function layout() {
    const meas = S.meas.on, pick = !!S.pick;
    $('#nearby').hidden = !!S.sel || meas || pick || !!S.pin;
    $('#pinBar').hidden = !S.pin || !!S.sel || meas || pick;
    const dn = $('#dNear'); if (dn) dn.hidden = !(S.pin && S.sel);
    $('#detail').hidden = !S.sel || meas || pick;
    $('#measureBar').hidden = !meas; $('#pickLayer').hidden = !pick;
    $('#fabs').hidden = pick || !!S.sel; $('#top').hidden = pick; $('#pills').hidden = pick;
    $('#btnMeasure').classList.toggle('on', meas);
    setSheetH();
  }
  const ro = new ResizeObserver(setSheetH); ['#nearby', '#detail', '#measureBar', '#pickBar', '#pinBar'].forEach(s => ro.observe($(s)));

  /* ---------- detalle ---------- */
  function select(f, fly, fromTap) {
    S.sel = f; S.selAreas = assocAreas(f); S.userMoved = true; S.follow = false; $('#btnLocate').classList.remove('on');
    layout(); renderDetail(); $('#detail .d-scroll').scrollTop = 0;
    if (fly) map.flyTo(f.c[1], f.c[0], Math.max(map.z, fromTap ? 16.5 : 17.5), 0.27);
    map.invalidate();
  }
  function deselect() { S.sel = null; S.selAreas = []; layout(); map.invalidate(); }
  $('#dClose').onclick = deselect;
  $('#dGrab').onclick = deselect;
  dragSheet($('#dGrab'), () => { }, deselect);

  // Desplegable "Cajas cercanas al punto buscado" dentro del detalle
  let dNearOpen = false;
  function renderNearBox(f) {
    const box = $('#dNear'); if (!box) return; box.hidden = !S.pin;
    if (!S.pin) return;
    const list = nearest(S.pin, 80).filter(a => a[0] <= NEAR_R);
    $('#dNearBtn').setAttribute('aria-expanded', dNearOpen ? 'true' : 'false'); $('#dNearList').hidden = !dNearOpen;
    $('#dNearBtn span').textContent = 'Cajas a menos de ' + NEAR_R + ' m del punto buscado (' + list.length + ')';
    $('#dNearList').innerHTML = !list.length ? '<div class="empty">Ninguna caja a menos de ' + NEAR_R + ' m del punto.</div>' : list.map(a => '<button class="nrow' + (f && a[1].id === f.id ? ' cur' : '') + '" data-id="' + a[1].id + '"><span class="dot ' + kindOf(a[1]) + '"></span><b>' + esc(a[1].n) + '<br><small>' + esc(subOf(a[1])) + '</small></b><span class="dd2">' + fmtD(a[0]) + '</span></button>').join('');
    hydrate(box);
  }
  $('#dNearBtn').onclick = () => { dNearOpen = !dNearOpen; $('#dNearBtn').setAttribute('aria-expanded', dNearOpen ? 'true' : 'false'); $('#dNearList').hidden = !dNearOpen; };
  $('#dNearList').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const f = S.feats.find(x => x.id === +b.dataset.id); if (f) select(f, true); };
  function renderDetail(soft) {
    const f = S.sel; if (!f) return;
    const k = kindOf(f), rf = S.pin || S.pos, d = rf ? hav(rf.lat, rf.lon != null ? rf.lon : rf.lng, f.c[1], f.c[0]) : null;
    if (soft) { const sd = $('#dStats .dist'); if (sd) sd.textContent = fmtD(d); return; }
    renderNearBox(f);
    $('#dIco').className = 'd-ico ' + k; $('#dIco').innerHTML = ic('box'); hydrate($('#dIco'));
    $('#dName').textContent = f.n; $('#dSub').textContent = subOf(f);
    const estado = f.st === 'new' ? 'Nueva' : f.st === 'edit' ? 'Editada' : 'Original';
    $('#dStats').innerHTML = '<div class="stat"><small>' + (S.pin ? 'Al punto' : 'Distancia') + '</small><b class="dist">' + (d == null ? '—' : fmtD(d)) + '</b></div><div class="stat"><small>Tipo</small><b>' + esc(kindLabel(f)) + '</b></div><div class="stat"><small>Estado</small><b>' + estado + '</b></div>';
    const rows = [['Municipio', f.g[0] || '—'], ['Cabina / carpeta', f.g.slice(1).join(' › ') || '—'], ['Latitud, longitud', f.c[1].toFixed(6) + ', ' + f.c[0].toFixed(6)]];
    Object.keys(f.x || {}).forEach(key => { if (norm(f.x[key]) !== norm(f.n)) rows.push([key, f.x[key]]); });
    if (f.d) rows.push(['Notas', f.d]);
    if (f.src) rows.push(['Origen', f.src]);
    $('#dInfo').innerHTML = rows.map(r => '<div><dt>' + esc(r[0]) + '</dt><dd style="white-space:pre-line">' + esc(r[1]) + '</dd></div>').join('');
  }
  const wazeUrl = f => 'https://waze.com/ul?ll=' + f.c[1] + ',' + f.c[0] + '&navigate=yes&zoom=17';
  $('#aWaze').onclick = () => { const f = S.sel; if (f) openExt('waze://?ll=' + f.c[1] + ',' + f.c[0] + '&navigate=yes', wazeUrl(f)); };
  $('#aGmaps').onclick = () => { const f = S.sel; if (f) openExt('google.navigation:q=' + f.c[1] + ',' + f.c[0], 'https://www.google.com/maps/dir/?api=1&destination=' + f.c[1] + ',' + f.c[0] + '&travelmode=driving'); };
  const shareText = f => f.n + '\n' + f.c[1].toFixed(6) + ',' + f.c[0].toFixed(6) + '\nhttps://maps.google.com/?q=' + f.c[1] + ',' + f.c[0];
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (_) { } ta.remove(); return ok;
    }
  }
  $('#aCopy').onclick = async () => { if (S.sel) toast((await copyText(shareText(S.sel))) ? 'Coordenadas copiadas' : 'No se pudo copiar'); };
  $('#aShare').onclick = async () => {
    const f = S.sel; if (!f) return;
    if (NB) NB.shareText(shareText(f));
    else if (navigator.share) { try { await navigator.share({ title: f.n, text: shareText(f) }); } catch (e) { } }
    else toast((await copyText(shareText(f))) ? 'Copiado para pegar en un mensaje' : 'No se pudo compartir');
  };
  $('#aEdit').onclick = () => S.sel && openForm(S.sel);

  /* ---------- metraje ---------- */
  $('#aMetraje').onclick = () => S.sel && openMetraje(S.sel);
  function openMetraje(f) {
    const rows = []; let big = '—', bigSub = 'Activa el GPS para medir desde tu ubicación';
    const mr = S.pin || S.pos;
    if (mr) {
      const d = hav(mr.lat, mr.lon, f.c[1], f.c[0]), b = bearing(mr.lat, mr.lon, f.c[1], f.c[0]);
      big = fmtD(d); bigSub = 'en línea recta desde ' + (S.pin ? 'el punto buscado' : 'tu ubicación') + ' · rumbo ' + cardinal(b) + ' (' + Math.round(b) + '°)';
      if (!S.pin && S.pos.acc > 30) bigSub += ' · precisión GPS ±' + Math.round(S.pos.acc) + ' m';
    }
    const gk = gkey(f);
    const sameG = S.pts.filter(p => p !== f && gkey(p) === gk);
    if (sameG.length) {
      let bp = null, bd = 1e12; sameG.forEach(p => { const d = hav(f.c[1], f.c[0], p.c[1], p.c[0]); if (d < bd) { bd = d; bp = p; } });
      rows.push(['Caja más cercana en esta cabina', esc(bp.n) + ' · ' + fmtD(bd)]);
    }
    const lines = S.linesByGroup.get(gk) || [];
    if (lines.length) {
      let tot = 0, seg = 0; lines.forEach(l => l.c.forEach(c => { tot += lengthM(c); seg++; }));
      rows.push(['Fibra trazada en esta cabina', fmtD(tot) + ' · ' + seg + ' tramos']);
    }
    S.selAreas.forEach((a, i) => {
      if (i > 1) return;
      rows.push(['Área de cobertura' + (a.n ? ' (' + esc(a.n) + ')' : ''), fmtA(a.c.reduce((s, r) => s + ringArea(r), 0)) + ' · perímetro ' + fmtD(a.c.reduce((s, r) => s + lengthM(r), 0))]);
    });
    rows.push(['Coordenadas', f.c[1].toFixed(6) + ', ' + f.c[0].toFixed(6)]);
    const m = modal('<h3>Metraje · ' + esc(f.n) + '</h3><div class="big">' + big + '</div><p class="lead">' + esc(bigSub) + '</p>' +
      rows.map(r => '<div class="mrow"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>').join('') +
      '<p class="lead" style="margin-top:12px">Las distancias son en línea recta. Para el recorrido por carretera usa “Ir con Waze”. Para el metraje real del cable, traza el recorrido sobre el mapa.</p>' +
      '<div class="btnrow"><button class="btn" id="mmLine">' + ic('nav') + (S.showLine ? 'Ocultar línea' : 'Mostrar línea') + '</button><button class="btn accent" id="mmTrace">' + ic('ruler') + 'Trazar recorrido</button></div>');
    hydrate(m);
    m.querySelector('#mmLine').onclick = () => { S.showLine = !S.showLine; closeModal(); map.invalidate(); };
    m.querySelector('#mmTrace').onclick = () => { closeModal(); startMeasure(f); };
  }
  const LINE_COLORS = ['#ff4d9d', '#ffd23f', '#3ec8ff', '#7ee04f', '#ff8a3d', '#b98cff'];
  const lineColor = l => LINE_COLORS[l.c] || LINE_COLORS[0];
  const lineName = (l, i) => l.name || 'Línea ' + (i + 1);
  function newMeas(pts, lines) {
    const M = { on: true, lines: lines || [{ pts, c: 0, name: '' }], cur: 0, sel: null, live: false, paused: false, saved: true, gps: false, gap: false, t: 0 };
    Object.defineProperty(M, 'pts', { get: () => M.lines[M.cur].pts, set: v => { M.lines[M.cur].pts = v; } });
    return M;
  }
  const lineLen = pts => { let t = 0; for (let i = 1; i < pts.length; i++) if (!pts[i][2]) t += hav(pts[i - 1][1], pts[i - 1][0], pts[i][1], pts[i][0]); return t; };
  const drawnLines = () => S.meas.lines.map((l, i) => ({ l, i })).filter(x => x.l.pts.length > 1);
  const curLen = i => i === S.meas.cur ? traceLen() : lineLen(S.meas.lines[i].pts);
  function pickLine(i) { stopLive(); S.meas.cur = i; S.meas.sel = null; updateMeasure(); }
  function addLine() {
    stopLive();
    const m = modal('<h3>Nueva línea</h3><label class="field"><span>ETIQUETA (OPCIONAL)</span><input id="nlN" maxlength="40" placeholder="Ej. Cliente nuevo 23/24"></label>' +
      '<label class="field"><span>OTRA UBICACIÓN (OPCIONAL)</span><input id="nlU" placeholder="Coordenadas, enlace de Maps o nombre de caja"></label>' +
      '<p class="lead">Si la dejas vacía, marcas la línea donde estás viendo el mapa.</p><div class="btnrow"><button class="btn" id="nlC">Cancelar</button><button class="btn accent" id="nlOk">Agregar</button></div>');
    m.querySelector('#nlC').onclick = closeModal;
    m.querySelector('#nlOk').onclick = async () => {
      const name = m.querySelector('#nlN').value.trim(), txt = m.querySelector('#nlU').value.trim();
      let at = null;
      if (txt) {
        at = await findPlace(txt);
        if (!at) { toast('No reconocí esa ubicación. Pega coordenadas como 13.0871, -86.3565', 4500); return; }
      }
      const M = S.meas, used = M.lines.map(l => l.c);
      let c = LINE_COLORS.findIndex((x, i) => !used.includes(i)); if (c < 0) c = M.lines.length % LINE_COLORS.length;
      // si la única línea está vacía y sin etiqueta, se aprovecha en vez de dejarla colgada
      const empty = M.lines.length === 1 && !M.lines[0].pts.length && !M.lines[0].name;
      if (empty) c = M.lines[0].c; else M.lines.push({ pts: [], c, name: '' });
      M.cur = M.lines.length - 1; M.lines[M.cur].name = name; M.sel = null;
      if (at) { M.pts.push([at.lon, at.lat]); M.saved = false; }
      closeModal(); updateMeasure();
      if (at) { S.follow = false; map.flyTo(at.lat, at.lon, Math.max(map.z, 18), 0.4); }
      toast(at ? 'Línea iniciada en esa ubicación: toca el mapa para continuar' : 'Toca el mapa para marcar la nueva línea', 2800);
    };
  }
  async function findPlace(txt) {
    const g = Geo.parse(txt); if (g && g.lat != null) return { lat: g.lat, lon: g.lon };
    const box = S.pts.find(f => norm(f.n) === norm(txt)); if (box) return { lat: box.c[1], lon: box.c[0] };
    return null;
  }
  function editLine() {
    const M = S.meas, i = M.cur, l = M.lines[i]; let c = l.c;
    const m = modal('<h3>Etiqueta y color</h3><label class="field"><span>ETIQUETA</span><input id="lnN" maxlength="40" placeholder="Ej. Acometida cliente Pérez" value="' + esc(l.name) + '"></label><div class="swatches">' +
      LINE_COLORS.map((x, k) => '<button data-c="' + k + '" class="' + (k === c ? 'on' : '') + '" style="background:' + x + '" aria-label="Color ' + (k + 1) + '"></button>').join('') +
      '</div><div class="btnrow">' + (M.lines.length > 1 ? '<button class="btn danger" id="lnD">Eliminar línea</button>' : '') + '<button class="btn accent" id="lnOk">Listo</button></div>');
    m.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { c = +b.dataset.c; m.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
    m.querySelector('#lnOk').onclick = () => { l.name = m.querySelector('#lnN').value.trim(); l.c = c; M.saved = false; closeModal(); updateMeasure(); };
    const d = m.querySelector('#lnD'); if (d) d.onclick = () => { stopLive(); M.lines.splice(i, 1); M.cur = Math.max(0, i - 1); M.sel = null; M.saved = false; closeModal(); updateMeasure(); };
  }
  function lineChips() {
    const M = S.meas;
    $('#mLines').innerHTML = M.lines.map((l, i) => '<button data-l="' + i + '" class="' + (i === M.cur ? 'on' : '') + '"><i style="background:' + lineColor(l) + '"></i>' + esc(lineName(l, i)) + ' · ' + mTxt(curLen(i)) + '</button>').join('') + '<button data-l="add" class="add">+ Agregar línea</button>';
    $('#mName').textContent = 'Etiqueta y color';
    const all = M.lines.reduce((t, l, i) => t + curLen(i), 0);
    $('#mAll').hidden = M.lines.length < 2; $('#mAll').textContent = 'Todas las líneas: ' + mTxt(all);
  }
  function startMeasure(f) {
    if (S.meas.live) stopLive();
    S.meas = newMeas(f ? [[f.c[0], f.c[1]]] : []);
    if (f && S.sel) { S.sel = null; S.selAreas = []; }
    hideResults(); layout(); updateMeasure();
    if (f) map.flyTo(f.c[1], f.c[0], Math.max(map.z, 17), 0.35);
    toast(f ? 'Toca el mapa para marcar el recorrido desde la caja' : 'Toca el mapa para ir sumando metros. Toca un punto para moverlo', 3600);
  }
  const segLen = i => { const a = S.meas.pts[i - 1], b = S.meas.pts[i]; return hav(a[1], a[0], b[1], b[0]); };
  function traceLen() {
    let t = 0; for (let i = 1; i < S.meas.pts.length; i++) if (!S.meas.pts[i][2]) t += segLen(i);
    const lp = S.meas.pts[S.meas.pts.length - 1];
    if (S.meas.live && !S.meas.paused && S.pos && lp) t += hav(lp[1], lp[0], S.pos.lat, S.pos.lon);
    return t;
  }
  const cableLen = t => { const R = S.meas.res || S.res; return t > 0 ? t * (1 + R.pct / 100) + 2 * R.end + R.up : 0; };
  const mTxt = v => v > 0 ? fmtD(v) : '0 m';
  function updateMeasure() {
    const t = traceLen(), c = cableLen(t), live = S.meas.live, acc = S.pos ? Math.round(S.pos.acc) : null;
    $('#mTotal').textContent = (live ? '≈ ' : '') + mTxt(t);
    $('#mCable').textContent = 'Cable a llevar: ' + mTxt(c);
    const w = $('#mWarn'), over = S.res.max > 0 && c > S.res.max; w.hidden = !over; if (over) w.textContent = 'Supera el máximo de ' + fmtD(S.res.max);
    lineChips();
    $('#mLive').classList.toggle('accent', live); $('#mLive').lastChild.textContent = live ? 'Detener' : 'Medir caminando';
    $('#mPause').hidden = !live; $('#mPause').textContent = S.meas.paused ? 'Reanudar' : 'Pausar';
    $('#mDelPt').hidden = S.meas.sel == null;
    $('#mSub').textContent = S.meas.sel != null ? 'Toca la nueva posición del punto' : live ? (S.meas.paused ? 'En pausa' : acc == null ? 'Buscando GPS…' : 'GPS ±' + acc + ' m · señal ' + (acc <= 10 ? 'buena' : acc <= 25 ? 'regular' : 'débil')) : S.meas.from && S.meas.saved ? 'Medido por ' + (S.meas.from.by || '—') + ' · ' + new Date(S.meas.from.t).toLocaleDateString('es') : 'Metraje del trazado';
    map.invalidate();
  }
  /* ---------- seguir las rutas de fibra ---------- */
  function snapRoute(px, py) {
    let best = null, bd = 24 * 24;
    for (const l of S.lines) for (const seg of l.c) for (let i = 1; i < seg.length; i++) {
      const a = map.toScreen(seg[i - 1][1], seg[i - 1][0]), b = map.toScreen(seg[i][1], seg[i][0]), dx = b[0] - a[0], dy = b[1] - a[1];
      const k = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = (px - a[0] - k * dx) ** 2 + (py - a[1] - k * dy) ** 2;
      if (d < bd) { bd = d; best = { seg, i, p: [seg[i - 1][0] + k * (seg[i][0] - seg[i - 1][0]), seg[i - 1][1] + k * (seg[i][1] - seg[i - 1][1])] }; }
    }
    return best;
  }
  function tapPoint(px, py) {
    const h = hitPoint(px, py); if (h) return [h.c[0], h.c[1]];
    if (S.res.snap && S.layers.rutas) { const r = snapRoute(px, py); if (r) return [r.p[0], r.p[1], 0, r]; }
    const ll = map.fromScreen(px, py); return [ll.lon, ll.lat];
  }
  function measureTap(px, py) {
    const M = S.meas, P = M.pts, scr = P.map(p => map.toScreen(p[1], p[0])), near = (x, y) => Math.hypot(px - x, py - y) < 20;
    if (M.sel != null) { const n = tapPoint(px, py); n[2] = P[M.sel][2]; P[M.sel] = n; M.sel = null; M.saved = false; updateMeasure(); return; }
    const i = scr.findIndex(q => near(q[0], q[1])); if (i >= 0 && !M.live) { M.sel = i; updateMeasure(); return; }
    for (let k = 1; k < P.length && !M.live; k++) if (!P[k][2] && near((scr[k][0] + scr[k - 1][0]) / 2, (scr[k][1] + scr[k - 1][1]) / 2)) {
      const ll = map.fromScreen(px, py); P.splice(k, 0, [ll.lon, ll.lat]); M.sel = k; M.saved = false; updateMeasure(); return;
    }
    const n = tapPoint(px, py), prev = P[P.length - 1], a = prev && prev[3], b = n[3];
    if (a && b && a.seg === b.seg && a.i !== b.i) {   // dos puntos sobre la misma ruta: se copian sus curvas
      const fwd = b.i > a.i; for (let k = a.i; fwd ? k < b.i : k > b.i; fwd ? k++ : k--) { const v = a.seg[fwd ? k : k - 1]; P.push([v[0], v[1]]); }
    }
    P.push(n); M.saved = false; updateMeasure();
  }
  /* ---------- arrastrar los puntos (asas sobre el mapa: funcionan también con Google) ---------- */
  let hLayer = null; const handles = [];
  function placeHandles() {
    if (!hLayer) { hLayer = document.createElement('div'); hLayer.id = 'mHandles'; map.cv.after(hLayer); }
    const P = S.meas.on && !S.meas.live ? S.meas.pts : [], list = [];
    const scr = P.map(p => map.toScreen(p[1], p[0]));
    const c = Math.cos(map.rot), sn = Math.sin(map.rot), turn = q => { const dx = q[0] - map.w / 2, dy = q[1] - map.h / 2; return [dx * c - dy * sn + map.w / 2, dx * sn + dy * c + map.h / 2]; };
    scr.forEach((q, i) => { list.push([turn(q), i, false]); if (i && !P[i][2] && Math.hypot(q[0] - scr[i - 1][0], q[1] - scr[i - 1][1]) > 46) list.push([turn([(q[0] + scr[i - 1][0]) / 2, (q[1] + scr[i - 1][1]) / 2]), i, true]); });
    while (handles.length < list.length) { const d = document.createElement('div'); d.onpointerdown = grabPoint; d.onwheel = e => map.cv.dispatchEvent(new WheelEvent('wheel', e)); hLayer.appendChild(d); handles.push(d); }
    handles.forEach((d, n) => {
      const h = list[n]; d.hidden = !h; if (!h) return;
      d.className = h[2] ? 'mh mid' : 'mh'; d.dataset.i = h[1]; d.style.transform = 'translate(' + h[0][0] + 'px,' + h[0][1] + 'px)';
    });
  }
  function grabPoint(e) {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation();
    const d = e.currentTarget, mid = d.classList.contains('mid'), M = S.meas, r = map.cv.getBoundingClientRect();
    let i = +d.dataset.i, moved = false;
    const at = ev => { const q = { x: ev.clientX - r.left, y: ev.clientY - r.top }; return map.rot ? map._un(q.x, q.y) : q; };
    const start = at(e), from = map.toScreen(M.pts[i][1], M.pts[i][0]), prev = mid ? map.toScreen(M.pts[i - 1][1], M.pts[i - 1][0]) : null;
    const off = mid ? [(from[0] + prev[0]) / 2 - start.x, (from[1] + prev[1]) / 2 - start.y] : [from[0] - start.x, from[1] - start.y];   // el punto no salta bajo el dedo
    let last = null;
    const move = ev => {
      if (ev.pointerId !== e.pointerId) return;
      const q = at(ev); if (!moved && Math.hypot(q.x - start.x, q.y - start.y) < 6) return;
      if (!moved) { moved = true; M.sel = null; if (mid) M.pts.splice(i, 0, [0, 0]); }
      last = [q.x + off[0], q.y + off[1]];
      const ll = map.fromScreen(last[0], last[1]), gap = M.pts[i][2];
      M.pts[i] = gap ? [ll.lon, ll.lat, gap] : [ll.lon, ll.lat]; M.saved = false; updateMeasure();
    };
    const up = ev => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (moved) { const n = tapPoint(last[0], last[1]); n[2] = M.pts[i][2]; M.pts[i] = n; updateMeasure(); }   // al soltar se pega a la caja o ruta cercana
      else if (ev.type === 'pointerup') { const q = at(ev); measureTap(q.x, q.y); }
    };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  /* ---------- enlace de una medición ---------- */
  function encodeMeasure() {
    const L = drawnLines().map(({ l }) => {
      let la = 0, lo = 0; const d = [], g = [];
      l.pts.forEach((p, i) => { const a = Math.round(p[1] * 1e6), b = Math.round(p[0] * 1e6); d.push(a - la, b - lo); la = a; lo = b; if (p[2]) g.push(i); });
      return { d, g, n: l.name, c: l.c };
    });
    const R = S.meas.res || S.res, from = S.meas.from;
    const o = { v: 2, L, r: [R.pct, R.end, R.up], by: (S.meas.saved && from ? from.by : (Cloud.user() || {}).name) || '', t: Date.now() };
    return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  const linkData = text => (String(text || '').match(/(?:#m=|vizorg:\/\/m\/)([A-Za-z0-9_-]{10,})/) || [])[1];
  function openSharedMeasure(code) {
    try {
      const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      const raw = o.v === 2 ? o.L : o.v === 1 ? [o] : null;   // v1: enlaces de una sola línea
      if (!Array.isArray(raw) || !raw.length || raw.length > 20) throw new Error('formato');
      const lines = raw.map(x => {
        if (!Array.isArray(x.d) || x.d.length < 4 || x.d.length > 10000) throw new Error('formato');
        let la = 0, lo = 0; const pts = [];
        for (let i = 0; i < x.d.length; i += 2) {
          la += +x.d[i]; lo += +x.d[i + 1]; const lat = la / 1e6, lon = lo / 1e6;
          if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw new Error('coordenadas');
          pts.push((x.g || []).includes(i / 2) ? [lon, lat, 1] : [lon, lat]);
        }
        return { pts, c: Math.max(0, Math.min(LINE_COLORS.length - 1, x.c | 0)), name: String(x.n || '').slice(0, 40) };
      });
      stopLive(); closeModal(); deselect(); hideResults();
      const n = v => Math.max(0, +v || 0), r = o.r || [];
      S.meas = Object.assign(newMeas(null, lines), { res: { pct: n(r[0]), end: n(r[1]), up: n(r[2]), max: 0 }, from: { by: String(o.by || '').slice(0, 60), t: +o.t || Date.now() } });
      S.follow = false; S.userMoved = true; layout(); updateMeasure();
      const all = lines.flatMap(l => l.pts), ys = all.map(p => p[1]), xs = all.map(p => p[0]);
      map.fitBounds(Math.min(...ys), Math.min(...xs), Math.max(...ys), Math.max(...xs), 70);
      toast('Medición compartida abierta', 2500);
    } catch (e) { toast('El enlace de medición está incompleto o no es válido', 4000); }
  }
  let wakeLock = null;
  async function keepAwake(on) { try { if (on && navigator.wakeLock) wakeLock = await navigator.wakeLock.request('screen'); else if (wakeLock) { await wakeLock.release(); wakeLock = null; } } catch (e) { } }
  // agrega el último tramo hasta donde estás, para que el total no baje al pausar o detener
  function closeTail() {
    const p = S.pos, last = S.meas.pts[S.meas.pts.length - 1];
    if (S.meas.live && !S.meas.paused && p && last && p.acc <= 40 && hav(last[1], last[0], p.lat, p.lon) >= 1) S.meas.pts.push([p.lon, p.lat]);
  }
  function stopLive() { if (S.meas.live) { closeTail(); S.meas.live = false; S.meas.paused = false; keepAwake(false); } }
  async function stopMeasure() {
    if (!S.meas.saved && drawnLines().length && !(await confirmBox('¿Salir sin guardar?', 'El trazado se borrará.', 'Salir', true))) return;
    stopLive(); const oa = $('.openapp'); if (oa) oa.remove(); S.meas = { on: false, pts: [] }; layout(); map.invalidate();
  }
  // Medir caminando: cada vez que el GPS avanza lo suficiente se agrega un punto
  function measureStep() {
    const M = S.meas; if (!M.on || !M.live || M.paused || !S.pos) return;
    const p = S.pos, last = M.pts[M.pts.length - 1], now = Date.now();
    if (p.acc > 40) { updateMeasure(); return; }
    if (!last) M.pts.push([p.lon, p.lat]);
    else if (M.gap) M.pts.push([p.lon, p.lat, 1]);
    else {
      const d = hav(last[1], last[0], p.lat, p.lon);
      if (d < Math.max(4, Math.min(p.acc * 0.6, 12))) { updateMeasure(); return; }
      if (M.t && d > 15 && d / Math.max(1, (now - M.t) / 1000) > 4) { updateMeasure(); return; }   // salto imposible a pie
      M.pts.push([p.lon, p.lat]);
    }
    M.gap = false; M.t = now; M.gps = true; M.saved = false; updateMeasure();
  }
  $('#mGpsPt').onclick = async () => {
    if (!S.pos) { startGpsOnce(); toast('Esperando señal GPS… intenta de nuevo en unos segundos', 3000); return; }
    if (S.pos.acc > 50 && !(await confirmBox('Señal GPS débil', 'La precisión ahora es de ±' + Math.round(S.pos.acc) + ' m. ¿Agregar este punto igual?', 'Agregar'))) return;
    S.meas.pts.push([S.pos.lon, S.pos.lat]); S.meas.gps = true; S.meas.saved = false; updateMeasure(); map.flyTo(S.pos.lat, S.pos.lon, Math.max(map.z, 18), 0.4, 400);
    toast('Punto agregado en tu ubicación (±' + Math.round(S.pos.acc) + ' m)', 2200);
  };
  $('#mLive').onclick = () => {
    if (S.meas.live) { stopLive(); updateMeasure(); toast('Medición detenida', 2000); return; }
    if (S.gpsDenied) { toast('Sin permiso de ubicación. Toca “GPS sin permiso” para activarlo', 4000); return; }
    startGpsOnce(); S.meas.live = true; S.meas.paused = false; S.meas.sel = null; S.meas.t = 0; keepAwake(true);
    S.follow = true; $('#btnLocate').classList.add('on');
    if (S.pos) map.flyTo(S.pos.lat, S.pos.lon, Math.max(map.z, 18), 0.4, 400);
    toast('Camina el trayecto con la pantalla encendida y la app abierta', 4500); measureStep(); updateMeasure();
  };
  $('#mPause').onclick = () => { if (S.meas.paused) { S.meas.paused = false; S.meas.gap = true; S.meas.t = 0; measureStep(); } else { closeTail(); S.meas.paused = true; } updateMeasure(); };

  /* ---------- guardar, compartir y ajustes del metraje ---------- */
  function metrajeText() {
    const list = drawnLines(), lens = list.map(x => curLen(x.i)), t = lens.reduce((a, b) => a + b, 0), cable = lens.reduce((a, b) => a + cableLen(b), 0);
    const each = list.length > 1 || (list[0] && list[0].l.name) ? list.map((x, k) => lineName(x.l, x.i) + ': ' + mTxt(lens[k])).join(' · ') + ' · ' : '';
    return 'Metraje ' + new Date().toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + each + (list.length > 1 ? 'total ' : 'trazado ') + mTxt(t) + ' · cable a llevar ' + mTxt(cable) + ' · medido ' + (S.meas.gps ? 'con GPS' : 'sobre el mapa') + (Cloud.user() ? ' · ' + Cloud.user().name : '');
  }
  function saveMeasure() {
    if (!drawnLines().length) { toast('Marca al menos dos puntos'); return; }
    if (S.meas.live) { stopLive(); updateMeasure(); }
    const ends = drawnLines().flatMap(x => [x.l.pts[0], x.l.pts[x.l.pts.length - 1]]), text = metrajeText();
    const dist = (lat, lon) => Math.min(...ends.map(p => hav(p[1], p[0], lat, lon)));
    const boxes = S.pts.map(f => ({ f, d: dist(f.c[1], f.c[0]) })).filter(x => x.d < 30).sort((a, b) => a.d - b.d).slice(0, 2);
    const evs = S.evals.filter(e => e.estado !== 'hecha').sort((a, b) => (a.lat == null ? 1e12 : dist(a.lat, a.lon)) - (b.lat == null ? 1e12 : dist(b.lat, b.lon))).slice(0, 15);
    if (!boxes.length && !evs.length) { toast('No hay una orden pendiente ni una caja en los extremos. Usa Compartir', 4500); return; }
    const m = modal('<h3>Guardar metraje</h3><p class="lead">' + esc(text) + '</p><label class="field"><span>GUARDAR EN</span><select id="msT">' +
      evs.map((e, i) => '<option value="e' + i + '">Orden ' + esc(e.orden || '—') + ' · ' + esc(e.cliente || '') + '</option>').join('') +
      boxes.map((x, i) => '<option value="b' + i + '">Caja ' + esc(x.f.n) + '</option>').join('') +
      '</select></label><label class="field"><span>LECTURA OTDR (OPCIONAL)</span><input id="msO" placeholder="Ej. 142 m"></label><div class="btnrow"><button class="btn" id="msC">Cancelar</button><button class="btn accent" id="msS">Guardar</button></div>');
    m.querySelector('#msC').onclick = closeModal;
    m.querySelector('#msS').onclick = async () => {
      const v = m.querySelector('#msT').value, o = m.querySelector('#msO').value.trim(), line = text + (o ? ' · OTDR ' + o : ''), k = +v.slice(1);
      if (v[0] === 'e') { const e = evs[k]; e.nota = (e.nota ? e.nota + '\n' : '') + line; e.ts = Date.now(); await saveEvals(); }
      else { const f = boxes[k].f; f.d = (f.d ? f.d + '\n' : '') + line; f.ts = Date.now(); if (f.st !== 'new') f.st = 'edit'; await DB.put(f); syncNow(); }
      S.meas.saved = true; closeModal(); toast('Metraje guardado');
    };
  }
  function shareMeasure() {
    if (!drawnLines().length) { toast('Marca al menos dos puntos'); return; }
    const text = metrajeText(), list = drawnLines();
    const base = window.CAJAS_WEB_URL || (!NB && /^https?:$/.test(location.protocol) ? location.origin + location.pathname : ''), code = encodeMeasure();
    const link = base ? base + '#m=' + code : 'vizorg://m/' + code;
    const m = modal('<h3>Compartir metraje</h3><p class="lead">' + esc(text) + '</p><button class="btn wide accent" id="shW">Enviar enlace por WhatsApp</button><div class="btnrow"><button class="btn" id="shC">Copiar enlace</button><button class="btn" id="shK">Archivo KML</button></div>');
    m.querySelector('#shW').onclick = () => { openExt('https://wa.me/?text=' + encodeURIComponent(text + '\nVer en Vizor G: ' + link)); S.meas.saved = true; };
    m.querySelector('#shC').onclick = async () => { const ok = await copyText(link); if (ok) S.meas.saved = true; toast(ok ? 'Enlace copiado' : 'No se pudo copiar'); };
    m.querySelector('#shK').onclick = () => {
      const argb = c => 'ff' + c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3);   // KML usa aabbggrr
      const place = ({ l, i }) => { const segs = []; l.pts.forEach((p, k) => { if (!k || p[2]) segs.push([]); segs[segs.length - 1].push(p[0].toFixed(6) + ',' + p[1].toFixed(6) + ',0'); });
        return '<Placemark><name>' + esc(lineName(l, i) + ' · ' + mTxt(curLen(i))) + '</name><Style><LineStyle><color>' + argb(lineColor(l)) + '</color><width>4</width></LineStyle></Style><MultiGeometry>' + segs.filter(x => x.length > 1).map(x => '<LineString><coordinates>' + x.join(' ') + '</coordinates></LineString>').join('') + '</MultiGeometry></Placemark>'; };
      const kml = '<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Metraje</name><description>' + esc(text) + '</description>' + list.map(place).join('') + '</Document></kml>';
      saveBlob(new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' }), 'metraje.kml', true); S.meas.saved = true; closeModal();
    };
  }
  function measureSettings() {
    const F = (id, l, v) => '<label class="field"><span>' + l + '</span><input id="' + id + '" type="number" min="0" inputmode="decimal" value="' + v + '"></label>';
    const m = modal('<h3>Ajustes de metraje</h3>' + F('mcP', 'RESERVA (%)', S.res.pct) + F('mcE', 'METROS EXTRA EN CADA EXTREMO', S.res.end) + F('mcU', 'SUBIDAS A POSTE (METROS EN TOTAL)', S.res.up) + F('mcM', 'MÁXIMO DE CABLE (0 = SIN AVISO)', S.res.max) +
      '<button class="opt' + (S.res.snap ? ' on' : '') + '" id="mcS"><b>Seguir las rutas de fibra</b><span class="sw"></span></button><div class="btnrow"><button class="btn accent" id="mcOk">Listo</button></div>');
    let snap = S.res.snap; m.querySelector('#mcS').onclick = e => { snap = !snap; e.currentTarget.classList.toggle('on', snap); };
    m.querySelector('#mcOk').onclick = () => {
      const n = id => Math.max(0, +m.querySelector('#' + id).value || 0);
      S.meas.res = null; S.res = { pct: n('mcP'), end: n('mcE'), up: n('mcU'), max: n('mcM'), snap, v: 2 }; saveSettings(); closeModal(); updateMeasure();
    };
  }
  $('#btnMeasure').onclick = () => S.meas.on ? stopMeasure() : startMeasure(null);
  $('#mUndo').onclick = () => { S.meas.pts.pop(); S.meas.sel = null; updateMeasure(); };
  $('#mClear').onclick = () => { S.meas.pts = []; S.meas.sel = null; S.meas.saved = true; updateMeasure(); };
  $('#mDelPt').onclick = () => { const i = S.meas.sel; if (i == null) return; const gap = S.meas.pts[i][2]; S.meas.pts.splice(i, 1); if (gap && S.meas.pts[i]) S.meas.pts[i][2] = 1; S.meas.sel = null; S.meas.saved = false; updateMeasure(); };
  $('#mName').onclick = editLine;
  $('#mLines').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; if (b.dataset.l === 'add') addLine(); else if (+b.dataset.l === S.meas.cur) editLine(); else pickLine(+b.dataset.l); };
  $('#mSave').onclick = saveMeasure; $('#mShare').onclick = shareMeasure; $('#mCfg').onclick = measureSettings;
  $('#mDone').onclick = stopMeasure;
  // Los cuadros se pueden mover libremente (web con mouse o ventana ancha). La posición se recuerda; doble clic en el encabezado para volver.
  function makeMovable(bar, K, handle) {
    const can = () => window.matchMedia('(pointer:fine),(min-width:700px)').matches;
    let pos = null; try { pos = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { }
    const reset = () => { ['left', 'top', 'right', 'bottom', 'width', 'margin', 'transform'].forEach(p => bar.style[p] = ''); bar.classList.remove('mv'); };
    const place = () => {
      if (!can() || !pos || bar.hidden) { if (!pos || !can()) reset(); return; }
      const par = bar.offsetParent || document.body, pr = par.getBoundingClientRect(), w = Math.min(pos.w || bar.offsetWidth, innerWidth - 8), h = bar.offsetHeight;
      const x = Math.max(4, Math.min(pos.x, innerWidth - w - 4)), y = Math.max(4, Math.min(pos.y, innerHeight - Math.min(h, 120) - 4));
      Object.assign(bar.style, { left: (x - pr.left) + 'px', top: (y - pr.top) + 'px', right: 'auto', bottom: 'auto', margin: '0', width: w + 'px', transform: 'none' }); bar.classList.add('mv');
    };
    let drag = null, moved = false;
    const inHandle = t => handle ? !!t.closest(handle) : true;
    bar.addEventListener('pointerdown', e => {
      if (!can() || e.button > 0 || e.target.closest('button,input,select,textarea,a') || !inHandle(e.target)) return;
      const r = bar.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, id: e.pointerId, x0: e.clientX, y0: e.clientY }; moved = false;
      bar.setPointerCapture(e.pointerId); bar.classList.add('drag');
    });
    bar.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 4) moved = true; if (!moved) return;
      pos = { x: e.clientX - drag.dx, y: e.clientY - drag.dy, w: drag.w }; place();
    });
    const end = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; bar.classList.remove('drag'); if (moved) { try { localStorage.setItem(K, JSON.stringify(pos)); } catch (x) { } setSheetH(); } };
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    bar.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);   // arrastrar no cuenta como toque
    bar.addEventListener('dblclick', e => { if (e.target.closest('button,input') || !inHandle(e.target)) return; pos = null; try { localStorage.removeItem(K); } catch (x) { } reset(); setSheetH(); });
    window.addEventListener('resize', place);
    new MutationObserver(place).observe(bar, { attributes: true, attributeFilter: ['hidden'] });
  }
  makeMovable($('#measureBar'), 'cajas.mb.pos', null);
  makeMovable($('#nearby'), 'cajas.nb.pos', '.sheet-h');
  makeMovable($('#detail'), 'cajas.dt.pos', '.d-head');
  makeMovable($('#pinBar'), 'cajas.pb.pos', '.pb-top');

  /* ---------- agregar / editar ---------- */
  const fc = v => v === '' || v == null ? '' : (isFinite(+v) ? (+v).toFixed(6) : v);
  function parseNums(str) { return (String(str).match(/-?\d+(?:[.,]\d+)?/g) || []).map(n => parseFloat(n.replace(',', '.'))); }
  function openForm(f, draft) {
    const edit = !!f; let d = draft;
    if (!d) {
      d = { n: f ? f.n : '', muni: f ? f.g[0] || '' : '', cab: f ? f.g.slice(1).join(' › ') : '', lat: f ? f.c[1] : '', lon: f ? f.c[0] : '', d: f ? f.d || '' : '' };
      if (!f) {
        const ref = refPoint(), nn = nearest(ref, 1)[0];
        if (nn && nn[0] < 5000) { d.muni = nn[1].g[0] || ''; d.cab = nn[1].g.slice(1).join(' › '); }
      }
    }
    const munis = Array.from(S.munis.keys()).sort();
    const m = modal('<h3>' + (edit ? 'Editar caja' : 'Agregar caja') + '</h3><p class="lead">' + (edit ? 'Cambia los datos o la ubicación. Se marcará como “editada” al exportar.' : 'Escribe las coordenadas, usa tu GPS o fija el punto sobre el mapa.') + '</p>' +
      '<label class="field"><span>NOMBRE DE LA CAJA *</span><input id="fN" value="' + esc(d.n) + '" placeholder="Ej. NI101/102-YALGC0101" autocapitalize="characters" autocomplete="off"></label>' +
      '<div class="two"><label class="field"><span>MUNICIPIO</span><input id="fM" list="dlM" value="' + esc(d.muni) + '" autocomplete="off"><datalist id="dlM">' + munis.map(x => '<option value="' + esc(x) + '">').join('') + '</datalist></label>' +
      '<label class="field"><span>CABINA / CARPETA</span><input id="fC" list="dlC" value="' + esc(d.cab) + '" autocomplete="off"><datalist id="dlC"></datalist></label></div>' +
      '<div class="two"><label class="field"><span>LATITUD</span><input id="fLa" value="' + esc(fc(d.lat)) + '" placeholder="13.4542" autocomplete="off"></label>' +
      '<label class="field"><span>LONGITUD</span><input id="fLo" value="' + esc(fc(d.lon)) + '" placeholder="-86.4069" autocomplete="off"></label></div>' +
      '<div class="btnrow" style="margin:-2px 0 14px"><button class="btn small" id="fGps">' + ic('locate') + 'Mi GPS</button><button class="btn small" id="fPick">' + ic('pin') + 'Fijar en el mapa</button></div>' +
      '<label class="field"><span>NOTAS (OPCIONAL)</span><textarea id="fD" placeholder="Referencia, FAT, estado…">' + esc(d.d) + '</textarea></label>' +
      '<div class="btnrow">' + (edit && canDelete() ? '<button class="btn danger" id="fDel" style="flex:.45">' + ic('trash') + '</button>' : '') + '<button class="btn" id="fCancel">Cancelar</button><button class="btn accent" id="fSave">' + ic('check') + 'Guardar</button></div>');
    hydrate(m);
    const $$ = s => m.querySelector(s);
    const fillCab = () => { const set = S.munis.get($$('#fM').value.trim()); $$('#dlC').innerHTML = set ? Array.from(set).sort().map(x => '<option value="' + esc(x) + '">').join('') : ''; };
    fillCab(); $$('#fM').addEventListener('input', fillCab);
    const splitPaste = () => {
      const a = $$('#fLa'), o = $$('#fLo'); const nums = parseNums(a.value);
      if (nums.length >= 2) { a.value = nums[0]; o.value = nums[1]; }
    };
    $$('#fLa').addEventListener('input', splitPaste);
    const grab = () => ({ n: $$('#fN').value.trim(), muni: $$('#fM').value.trim(), cab: $$('#fC').value.trim(), lat: $$('#fLa').value.trim(), lon: $$('#fLo').value.trim(), d: $$('#fD').value.trim() });
    $$('#fGps').onclick = () => {
      if (!S.pos) { startGpsOnce(); toast('Esperando señal GPS… intenta de nuevo en unos segundos'); return; }
      $$('#fLa').value = S.pos.lat.toFixed(6); $$('#fLo').value = S.pos.lon.toFixed(6); toast('Ubicación actual (±' + Math.round(S.pos.acc) + ' m)');
    };
    $$('#fCancel').onclick = closeModal;
    $$('#fPick').onclick = () => { const dd = grab(); closeModal(); startPick(dd, f); };
    if ($$('#fDel')) $$('#fDel').onclick = async () => {
      if (await confirmBox('¿Eliminar ' + f.n + '?', 'Se quitará de la app. Si ya la exportaste, el archivo anterior no cambia.', 'Eliminar', true)) {
        await removeFeats([f]); deselect(); updateNearby(); map.invalidate(); toast('Caja eliminada');
      }
    };
    $$('#fSave').onclick = async () => {
      const v = grab(); let lat = parseFloat(v.lat.replace(',', '.')), lon = parseFloat(v.lon.replace(',', '.'));
      if (!v.n) { toast('Escribe el nombre de la caja'); $$('#fN').focus(); return; }
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) { toast('Revisa las coordenadas'); return; }
      const nn = nearest({ lat, lon }, 1)[0];
      if (nn && nn[0] > 150000 && !(await confirmBox('Ubicación lejana', 'Este punto queda a ' + fmtD(nn[0]) + ' de la caja más cercana. ¿Las coordenadas son correctas (¿falta el signo − en la longitud?)', 'Guardar igual'))) return;
      const g = [v.muni || 'Sin municipio'].concat(v.cab ? v.cab.split(/\s*›\s*/).filter(Boolean) : []);
      let tgt = f;
      if (edit) {
        const moved = hav(f.c[1], f.c[0], lat, lon) > 0.5;
        if (f.n !== v.n || moved || gkey(f) !== g.join('/') || (f.d || '') !== v.d) { if (f.st !== 'new') f.st = 'edit'; }
        f.n = v.n; f.c = [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6]; f.g = g; f.d = v.d || undefined; f.ts = Date.now();
      } else {
        tgt = { id: S.nextId++, t: 'p', n: v.n, g, c: [Math.round(lon * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6], d: v.d || undefined, st: 'new', ts: Date.now(), src: 'Agregada en la app' };
        S.feats.push(tgt);
      }
      prep(tgt); await DB.put(tgt); syncSoon(); reindex(); closeModal(); select(tgt, true); updateNearby();
      toast(edit ? 'Cambios guardados' : 'Caja agregada');
    };
  }
  function startPick(draft, f) {
    S.pick = { draft, f }; map.lock = null; layout();
    if (draft.lat !== '' && isFinite(parseFloat(draft.lat)) && isFinite(parseFloat(draft.lon))) map.flyTo(parseFloat(draft.lat), parseFloat(draft.lon), Math.max(map.z, 18), 0.5, 500);
    else if (S.pos) map.flyTo(S.pos.lat, S.pos.lon, Math.max(map.z, 18), 0.5, 500);
    $('#pickCoords').textContent = coordTxt(map.center().lat, map.center().lon);
  }
  $('#pickCancel').onclick = () => { const p = S.pick; S.pick = null; map.lock = null; layout(); openForm(p.f, p.draft); };
  $('#pickOk').onclick = () => {
    const p = S.pick, c = (p.anchor && map.lock) ? p.anchor : map.center(); S.pick = null; map.lock = null; p.draft.lat = c.lat.toFixed(6); p.draft.lon = c.lon.toFixed(6); layout(); openForm(p.f, p.draft);
  };
  // Pegar una georeferencia (decimal, grados/minutos/segundos, UTM o enlace de mapa) para colocar el punto
  $('#pickPaste').onclick = async () => {
    let clip = ''; try { clip = await navigator.clipboard.readText(); } catch (e) { }
    const m = modal('<h3>Pegar georeferencia</h3><p class="lead">Pega coordenadas (13.4542, -86.4069), grados/minutos/segundos, UTM o un enlace de Google Maps.</p><label class="field"><span>GEOREFERENCIA</span><input id="ppT" value="' + esc(Geo.parse(clip) ? clip.trim() : '') + '" placeholder="13.4542, -86.4069" autocomplete="off" autocapitalize="off"></label><p class="lead" id="ppE" style="min-height:18px"></p><div class="btnrow"><button class="btn" id="ppX">Cancelar</button><button class="btn accent" id="ppOk">' + ic('check') + 'Ir al punto</button></div>');
    hydrate(m); const q = s => m.querySelector(s); setTimeout(() => { q('#ppT').focus(); q('#ppT').select(); }, 60);
    q('#ppX').onclick = closeModal;
    const go = () => {
      const g = Geo.parse(q('#ppT').value); if (!g) { q('#ppE').textContent = 'No se entendió. Revisa el formato de la georeferencia'; return; }
      closeModal(); if (S.pick) { S.pick.anchor = { lat: g.lat, lon: g.lon }; map.lock = { x: Merc.mxOf(g.lon), y: Merc.myOf(g.lat) }; } map.flyTo(g.lat, g.lon, Math.max(map.z, 18), 0.5, 500); $('#pickCoords').textContent = coordTxt(g.lat, g.lon); toast('Punto marcado. Puedes hacer zoom sin que se mueva; si arrastras el mapa lo ajustas. Luego toca “Fijar aquí”', 4500); map.invalidate();
    };
    q('#ppOk').onclick = go; q('#ppT').onkeydown = e => { if (e.key === 'Enter') go(); };
  };
  $('#btnAdd').onclick = () => { if (S.sel) deselect(); openForm(null); };

  /* ---------- capas ---------- */
  $('#btnLayers').onclick = () => {
    const m = modal('<h3>Mapa y capas</h3><p class="lead">Elige el fondo y qué mostrar sobre el mapa.</p><div id="lyB"></div><div class="sep"></div><div id="lyL"></div><div class="legend"><span><i class="dot"></i>Caja</span><span><i class="dot nodo"></i>Nodo / cabina</span><span><i class="dot nueva"></i>Nueva</span></div>');
    const render = () => {
      const keys = ['gmap', 'gsat', 'ghyb', 'vec', 'none'];
      const lab = k => BASES[k].label;
      const sub = k => k === 'vec' ? '<small>' + (VEC ? 'Calles guardadas en el equipo' : 'Carga un archivo .pmtiles desde el menú') + '</small>' : k === 'none' ? '<small>Tus cajas y rutas, sin fondo</small>' : k === 'ghyb' ? '<small>Imagen con nombres de calles</small>' : '';
      const on = k => S.base === k;
      m.querySelector('#lyB').innerHTML = keys.map(k => '<button class="opt' + (on(k) ? ' on' : '') + '" data-b="' + k + '"><span class="rad"></span><div><b>' + lab(k) + '</b>' + sub(k) + '</div></button>').join('');
      if (BASES[S.base] && BASES[S.base].google) m.querySelector('#lyB').insertAdjacentHTML('beforeend', '<button class="opt' + (S.gRaster ? ' on' : '') + '" data-gr="1"><div><b>Google en modo compatible</b><small>Úsalo si los datos se desfasan al hacer zoom: Google maneja el zoom y los datos se muestran al terminar</small></div><span class="sw"></span></button>');
      const L = [['cajas', 'Cajas y nodos'], ['areas', 'Áreas de cobertura'], ['rutas', 'Rutas de fibra'], ['etiquetas', 'Nombres de las cajas']];
      let h = L.map(l => '<button class="opt' + (S.layers[l[0]] ? ' on' : '') + '" data-l="' + l[0] + '"><b>' + l[1] + '</b><span class="sw"></span></button>').join('');
      if (!evAdmin()) h += '<button class="opt' + (S.layers.evals !== false ? ' on' : '') + '" data-l="evals"><b>Mis evaluaciones y ruta</b><span class="sw"></span></button>';
      else {
        h += '<div class="sep"></div><p class="lead" style="margin:6px 0">Rutas de evaluación · elige qué técnicos ver (apagado por defecto)</p>';
        h += '<button class="opt' + (S.evShow.has('none') ? ' on' : '') + '" data-ev="none"><b>Sin asignar</b><span class="sw"></span></button>';
        h += techList.map(u => '<button class="opt' + (S.evShow.has(u.id) ? ' on' : '') + '" data-ev="' + esc(u.id) + '"><b>' + esc(u.name) + '</b><span class="sw"></span></button>').join('');
        if (!techList.length) h += '<p class="lead" style="margin:6px 0">No hay técnicos activos.</p>';
        else h += '<button class="btn small ghost" data-evall="1" style="margin-top:8px">' + (S.evShow.size ? 'Ocultar todas' : 'Mostrar todas') + '</button>';
      }
      m.querySelector('#lyL').innerHTML = h;
    };
    let techList = [];
    if (evAdmin()) Cloud.listUsers().then(us => { techList = us.filter(u => u.role === 'tecnico' && u.active !== false); render(); }).catch(() => { });
    render();
    m.onclick = e => {
      if (e.target.closest('[data-gr]')) { S.gRaster = !S.gRaster; saveSettings(); try { map.detachGoogle(); $('#gmap').innerHTML = ''; gmap = null; } catch (x) { } applyBase(); render(); toast(S.gRaster ? 'Google en modo compatible' : 'Google en modo normal', 2500); return; }
      const b = e.target.closest('[data-b]'), l = e.target.closest('[data-l]'), ev = e.target.closest('[data-ev]'), ea = e.target.closest('[data-evall]');
      if (ev) { const k = ev.dataset.ev; S.evShow.has(k) ? S.evShow.delete(k) : S.evShow.add(k); map.invalidate(); render(); }
      if (ea) { if (S.evShow.size) S.evShow.clear(); else { techList.forEach(u => S.evShow.add(u.id)); } map.invalidate(); render(); }
      if (b) {
        const k = b.dataset.b;
        S.netBad = false; S.gBad = false; pingFails = 0; netState(); S.base = k; applyBase();
        saveSettings(); render();
      }
      if (l) { const k = l.dataset.l; S.layers[k] = k === 'evals' ? S.layers.evals === false : !S.layers[k]; saveSettings(); map.invalidate(); render(); }
    };
  };

  /* ---------- menú ---------- */
  let installEv = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; });
  $('#btnMenu').onclick = openMenu;
  function openMenu() {
    const nNew = S.pts.filter(p => p.st === 'new').length, nEd = S.pts.filter(p => p.st === 'edit').length;
    const cu = Cloud.user(), adm = cu && cu.role === 'admin', isT = cu && !adm;
    const nEv = S.evals.length, pEv = S.evals.filter(e => e.estado !== 'hecha').length;
    const items = [
      ...(cu && NB ? [['download', 'Buscar actualización', 'Versión instalada: ' + instName(), 'upd']] : []),
      ...(isSuper() ? [['upload', 'Publicar actualización', 'Avisa a todas las aplicaciones que hay una versión nueva', 'relpub'], ['box', 'KMZ subidos (detalle)', 'Quién subió qué, y eliminar a detalle', 'kmzlog'], ['team', 'Dispositivos y sesiones', 'Quién está conectado, desde qué equipo y su última ubicación', 'devices']] : []),
      ...(adm ? [['team', 'Administración', 'Usuarios y ubicación del equipo', 'admin'], ['clip', 'Asignaciones', 'Asignar evaluaciones y rutas a los técnicos', 'asig'], ['box', 'Datos de cajas y KMZ', 'Ver, agregar y eliminar lo que se sincroniza', 'datos']] : []),
      ...(cu ? [['reset', 'Sincronización automática', SY.err ? 'Error: ' + SY.err + ' · toca para reintentar' : (SY.t ? 'Al día · última vez ' + ago(SY.t) : 'Web y app comparten los mismos datos'), 'sync']] : []),
      ...(cu ? [['user', 'Mi cuenta', cu.name + ' · ' + (cu.role === 'admin' ? 'Administrador' : 'Técnico'), 'acct']] : (Cloud.configured() ? [] : [['user', 'Conectar servidor', 'Activa usuarios, administrador y ubicación del equipo', 'srv']])),
      ['clip', isT ? 'Mis evaluaciones y ruta' : 'Evaluaciones técnicas', nEv ? nEv + ' órdenes · ' + pEv + ' pendientes' : (isT ? 'Aquí aparecen las que te asignen' : 'Carga un Excel con clientes y órdenes'), 'evals'],
      ...(isT ? [] : [['upload', 'Importar KMZ / KML', 'Suma o actualiza cajas desde otro archivo', 'imp']]),
      ...(isSuper() ? [['box', 'Proteger las cajas', 'Guardar las cajas base en el servidor', 'base']] : []),
      ...(isSuper() ? [['download', 'Exportar KMZ', 'Todo con tus cambios, listo para Google Earth', 'exp']] : []),
      ...(isT && NB && NB.testNotify ? [['chat', 'Probar notificaciones', 'Revisa permisos, batería y servidor y envía un aviso de prueba', 'nbtest']] : []),
      ...(isSuper() ? [['clip', 'Registro de diagnóstico', 'Copiar lo que carga el mapa para enviarlo a soporte', 'diag']] : []),
      ['moon', 'Tema: ' + THEME_LABEL[S.themeMode], 'Toca para cambiar: automático, claro u oscuro', 'theme']
    ];
    if (installEv) items.push(['app', 'Instalar en el teléfono', 'Úsala como una app más', 'inst']);
    items.push(['map', 'Mapa sin conexión', VEC ? (vecUser ? 'Cargado · toca para reemplazarlo' : 'Incluido · toca para usar otro archivo') : 'Carga un archivo .pmtiles de tu zona', 'mapfile']);
    if (linksPending()) items.push(['nav', 'Abrir enlaces en la app', 'Para que las mediciones compartidas abran aquí', 'links']);
    $('#mapIn').onchange = e => { loadUserMap(e.target.files[0]); e.target.value = ''; };
    if (VEC && !NB && !S.vecSaved) items.push(['download', 'Descargar mapa de calles', 'Guarda el mapa de calles en este teléfono para usarlo sin internet', 'vecsave']);
    const m = modal('<h3>Vizor G <small style="font-size:12px;color:var(--muted);font-weight:500">v3.46 · ' + esc((BASES[S.base] || {}).label || 'mapa') + '</small></h3><div class="kpis"><div class="stat"><small>Cajas</small><b>' + S.pts.length.toLocaleString('es') + '</b></div><div class="stat"><small>Nuevas</small><b>' + nNew + '</b></div><div class="stat"><small>Editadas</small><b>' + nEd + '</b></div></div>' +
      [['Trabajo diario', ['evals', 'asig', 'sync', 'mapfile']], ['Cajas y equipo', ['imp', 'exp', 'datos', 'admin', 'kmzlog']], ['Ajustes y sistema', null]].map((g, n, all) => {
        const used = all.flatMap(x => x[1] || []), L = items.filter(i => g[1] ? g[1].includes(i[3]) : !used.includes(i[3]));
        if (g[1]) L.sort((a, b) => g[1].indexOf(a[3]) - g[1].indexOf(b[3]));
        return L.length ? '<h4 class="mgroup">' + g[0] + '</h4>' + L.map(i => '<button class="menu-item" data-a="' + i[3] + '"><span class="mi">' + ic(i[0]) + '</span><div><b>' + i[1] + '</b><small>' + esc(i[2]) + '</small></div></button>').join('') : '';
      }).join(''));
    hydrate(m);
    m.onclick = async e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; closeModal();
      if (a === 'evals') openEvals();
      if (a === 'admin') openAdmin();
      if (a === 'datos') openDatos();
      if (a === 'asig') openAssign();
      if (a === 'sync') { await syncNow(true); toast(SY.err ? 'No se pudo sincronizar: ' + SY.err : 'Sincronizado', 3000); }
      if (a === 'acct') openAccount();
      if (a === 'upd') checkRelease(true);
      if (a === 'relpub') openRelease();
      if (a === 'devices') openDevices();
      if (a === 'kmzlog') openKmzLog();
      if (a === 'nbtest') { toast('Probando…', 1500); try { NB.testNotify(); } catch (e) { toast('No disponible en esta versión', 3000); } }
      if (a === 'srv') openServer();
      if (a === 'imp') $('#fileIn').click();
      if (a === 'exp') openExport();
      if (a === 'diag') openDiag();
      if (a === 'base') uploadBase();
      if (a === 'links') openLinkSettings();
      if (a === 'mapfile') $('#mapIn').click();
      if (a === 'vecsave') { busy('Descargando mapa de calles…'); try { await Vec.save(VEC_URL); S.vecSaved = true; VEC = null; vecTried = false; await ensureVector(); toast('Mapa de calles guardado en el teléfono'); } catch (e) { toast('No se pudo descargar el mapa: ' + e.message, 4000); } idle(); }
      if (a === 'vecinfo') { await ensureVector(); toast(VEC ? 'Mapa de calles listo. Se usa solo, sin internet.' : 'Esta versión no trae el mapa de calles sin conexión', 4000); }
      if (a === 'theme') { S.themeMode = { auto: 'light', light: 'dark', dark: 'auto' }[S.themeMode]; saveSettings(); autoTheme(); toast('Tema: ' + THEME_LABEL[S.themeMode]); }
      if (a === 'inst' && installEv) { installEv.prompt(); installEv = null; }
    };
  }

  /* ---------- administrador principal · actualizaciones · KMZ subidos ---------- */
  const APP_VER = '3.46', APP_CODE = 65;   // APP_CODE = versionCode de esta versión (igual que app/build.gradle)
  // Enlaces de Google Drive -> descarga directa
  const driveDirect = u => { u = String(u || '').trim(); const m = u.match(/^https:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{10,})/); return m ? 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download&confirm=t' : u; };
  window.__loginInfo = () => {
    const ua = navigator.userAgent || '', mm = ua.match(/Android[^;)]*;\s*([^;)]+?)(?:\sBuild|[;)])/);
    const o = { kind: NB ? 'app' : 'web', device: (mm ? mm[1] : (/iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Otro')) + ' · ' + (/Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navegador') };
    try { let d = localStorage.getItem('vz_did'); if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)); localStorage.setItem('vz_did', d); } o.did = d; } catch (e) { }
    try { const a = NB && NB.deviceId && NB.deviceId(); if (a) o.did = 'a-' + a; } catch (e) { }   // Android: se mantiene al reinstalar
    o.ver = APP_VER;
    if (S.pos && Date.now() - (S.pos.t || Date.now()) < 120000) { o.lat = S.pos.lat; o.lon = S.pos.lon; o.acc = S.pos.acc; }
    return o;
  };
  const isSuper = () => { const u = Cloud.user(); return !!(u && u.role === 'admin' && (u.super || String(u.username || '').toLowerCase() === 'admin')); };
  const instCode = () => { try { return NB && NB.versionCode ? +NB.versionCode() : 0; } catch (e) { return 0; } };
  const verGt = (a, b) => { const x = String(a || '').match(/\d+/g) || [], y = String(b || '').match(/\d+/g) || []; for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = +x[i] || 0, q = +y[i] || 0; if (p !== q) return p > q; } return false; };
  const isNewer = r => verGt(r.version, instName()) || (!verGt(instName(), r.version) && r.code > instCode());
  const instName = () => { try { return NB && NB.versionName ? String(NB.versionName()) : APP_VER; } catch (e) { return APP_VER; } };
  const fdate = t => { try { return new Date(t).toLocaleString('es', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const RS = { get() { try { return localStorage.getItem('vz_relSeen') || ''; } catch (e) { return ''; } }, set(v) { try { localStorage.setItem('vz_relSeen', v); } catch (e) { } } };
  const forcedRel = r => !!(r.mandatory || (r.max_lag > 0 && r.code - instCode() >= r.max_lag) || (r.min_code > 0 && instCode() < r.min_code));
  let lockRel = null;
  setInterval(() => { if (lockRel && NB && !document.querySelector('#upGo')) { if (isNewer(lockRel)) updateModal(lockRel, false); else lockRel = null; } }, 2500);
  function updateModal(r, manual) {
    r = Object.assign({}, r, { url: driveDirect(r.url) }); const forced = forcedRel(r); r.mandatory = forced; if (forced) lockRel = r;
    const m = modal('<h3>Nueva versión ' + esc(r.version) + '</h3><p class="lead">Tienes la ' + esc(instName()) + ' (número ' + instCode() + ') · publicada ' + esc(r.version) + ' (número ' + r.code + ')' + (r.mandatory ? ' · <b>actualización obligatoria: debes instalarla para seguir usando la app</b>' : '') + '.</p>' +
      (r.notes ? '<p class="lead" style="white-space:pre-line;text-align:left">' + esc(r.notes) + '</p>' : '') +
      '<p class="lead">Se descargará el instalador. Al terminar, ábrelo y elige “Instalar”: se actualiza sobre la que ya tienes y no pierdes tus datos.</p>' +
      '<div class="btnrow">' + (r.mandatory ? '' : '<button class="btn" id="upX">Más tarde</button>') + '<button class="btn accent" id="upGo">' + ic('download') + 'Descargar e instalar</button></div>');
    hydrate(m); if (r.mandatory) m.parentElement.querySelector('.scrim').onclick = null;
    const x = m.querySelector('#upX'); if (x) x.onclick = () => { RS.set(r.version + '|' + r.code); closeModal(); };
    m.querySelector('#upGo').onclick = () => { RS.set(r.version + '|' + r.code); openExt(r.url, r.url); if (!r.mandatory) closeModal(); };
  }
  async function checkRelease(manual) {
    if (!Cloud.user() || !NB) return;
    let r; try { r = await Cloud.releaseGet(); } catch (e) { if (manual) toast(Cloud.errText(e), 3500); return; }
    const cur = instCode();
    if (!r || !isNewer(r)) { if (manual) { const m = modal('<h3>Estás al día</h3><p class="lead">Versión instalada: ' + esc(instName()) + (r ? ' (número ' + cur + ') · última publicada: ' + esc(r.version) + ' (número ' + r.code + ')' + '' : ' · el administrador aún no publicó actualizaciones') + '.</p><button class="btn wide" id="upOk">Cerrar</button>'); m.querySelector('#upOk').onclick = closeModal; } return; }
    const rk = r.version + '|' + r.code;
    if (!manual && !forcedRel(r) && RS.get() === rk) return;
    updateModal(r, manual);
  }
  setTimeout(() => checkRelease(false), 6000);
  setInterval(() => { if (!document.hidden) checkRelease(false); }, 10 * 60 * 1000);

  /* ---------- dispositivos y sesiones (solo administrador principal) ---------- */
  const hace = t => { if (!t) return ''; const s = Math.max(0, (Date.now() - new Date(t).getTime()) / 1000); return s < 60 ? 'hace unos segundos' : s < 3600 ? 'hace ' + Math.round(s / 60) + ' min' : s < 86400 ? 'hace ' + Math.round(s / 3600) + ' h' : 'hace ' + Math.round(s / 86400) + ' d'; };
  async function openDevices(st) {
    if (!isSuper()) return;
    st = st || { f: 'act', q: '' };
    busy('Consultando…'); let L; try { L = await Cloud.sessionsList(); } catch (e) { idle(); toast(Cloud.errText(e), 3500); return; } idle();
    const act = L.filter(x => !x.revoked_at), t = norm(st.q);
    const view = L.filter(x => (st.f === 'all' || (st.f === 'act') === !x.revoked_at) && (!t || norm(x.name + ' ' + x.username + ' ' + (x.device || '') + ' ' + (x.ip || '')).includes(t)));
    const nW = act.filter(x => x.platform === 'web').length, nA = act.filter(x => x.platform === 'app').length;
    const card = x => {
      const on = !x.revoked_at, live = on && x.last_seen && Date.now() - new Date(x.last_seen).getTime() < 150000;
      const why = x.revoked_reason === 'closed' ? 'Cerrada por el administrador' : 'Reemplazada por otro dispositivo';
      return '<div class="urow" style="align-items:flex-start;' + (on ? '' : 'opacity:.7') + '"><div class="meta"><b>' + esc(x.name) + ' <small style="font-weight:500">· ' + esc(x.username) + (x.role === 'admin' ? ' · admin' : '') + '</small></b>' +
        '<small><b style="color:' + (x.platform === 'app' ? 'var(--accent)' : 'var(--text)') + '">' + (x.platform === 'app' ? 'App Android' : 'Web') + '</b> · ' + esc(x.device || 'Equipo sin nombre') + (x.app_ver ? ' · v' + esc(x.app_ver) : '') + '</small>' +
        '<small>' + (x.ip ? 'IP ' + esc(x.ip) + ' · ' : '') + 'Inició ' + esc(fdate(x.created_at)) + '</small>' +
        '<small>' + (on ? (live ? '<b style="color:var(--accent)">● En línea</b>' : 'Visto ' + hace(x.last_seen)) + (x.current ? ' · esta sesión' : '') : esc(why) + ' · ' + hace(x.revoked_at)) + '</small>' +
        '<small>' + (x.lat != null ? 'Última ubicación ' + hace(x.loc_at) + (x.acc ? ' (±' + Math.round(x.acc) + ' m)' : '') : 'Sin ubicación') + '</small></div>' +
        '<div style="display:flex;flex-direction:column;gap:6px">' + (x.lat != null ? '<button class="btn small" data-loc="' + esc(x.id) + '">' + ic('pin') + ' Ver</button>' : '') + (on && !x.current ? '<button class="btn small danger" data-cl="' + esc(x.id) + '">Cerrar</button>' : '') + '</div></div>';
    };
    const m = modal('<h3>Dispositivos y sesiones</h3><p class="lead">Cada usuario puede tener <b>una sesión web y una sesión de la app</b> al mismo tiempo. Al entrar desde otro equipo del mismo tipo, la sesión anterior se cierra sola.</p>' +
      '<div class="kpis"><div class="stat"><small>Activas</small><b>' + act.length + '</b></div><div class="stat"><small>Web</small><b>' + nW + '</b></div><div class="stat"><small>App</small><b>' + nA + '</b></div></div>' +
      '<div class="evfilter" style="margin:8px 0">' + [['act', 'Activas'], ['off', 'Cerradas'], ['all', 'Todas']].map(c => '<button class="chip' + (st.f === c[0] ? ' on' : '') + '" data-f="' + c[0] + '">' + c[1] + '</button>').join('') + '</div>' +
      '<input class="evsearch" id="dvQ" placeholder="Buscar usuario, equipo o IP…" value="' + esc(st.q) + '" autocomplete="off"><div id="dvL" style="margin-top:8px">' + (view.length ? view.map(card).join('') : '<p class="lead">No hay sesiones en esta lista.</p>') + '</div>' +
      '<div class="btnrow"><button class="btn" id="dvR">Actualizar</button><button class="btn accent" id="dvX">Cerrar</button></div>');
    hydrate(m); const q = x => m.querySelector(x);
    q('#dvX').onclick = closeModal; q('#dvR').onclick = () => openDevices(st);
    q('#dvQ').onkeydown = ev => { if (ev.key === 'Enter') { st.q = ev.target.value; openDevices(st); } };
    m.onclick = async ev => {
      const f = ev.target.closest('[data-f]'), lo = ev.target.closest('[data-loc]'), cl = ev.target.closest('[data-cl]');
      if (f) { st.f = f.dataset.f; st.q = q('#dvQ').value; openDevices(st); }
      else if (lo) { const x = L.find(y => y.id === lo.dataset.loc); if (x) { closeModal(); setPin(x.lat, x.lon); map.flyTo(x.lat, x.lon, 17, 0.1); toast(x.name + ' · ' + (x.platform === 'app' ? 'App' : 'Web') + ' · ' + hace(x.loc_at), 5000); } }
      else if (cl) { const x = L.find(y => y.id === cl.dataset.cl); if (x && await confirmBox('¿Cerrar la sesión de ' + x.name + '?', (x.platform === 'app' ? 'App Android' : 'Web') + ' · ' + (x.device || '') + '. Ese equipo tendrá que iniciar sesión otra vez.', 'Cerrar sesión', true)) { try { await Cloud.sessionClose(x.id); toast('Sesión cerrada'); } catch (e) { toast(Cloud.errText(e), 3500); } } if (cl) openDevices(st); }
    };
  }

  async function openRelease() {
    if (!isSuper()) return;
    busy('Consultando…'); let cur = null; try { cur = await Cloud.releaseGet(); } catch (e) { idle(); toast(Cloud.errText(e), 3500); return; } idle();
    const m = modal('<h3>Publicar actualización</h3><p class="lead">' + (cur ? 'Publicada ahora: <b>' + esc(cur.version) + '</b> (código ' + cur.code + ') · ' + fdate(cur.published_at) : 'Todavía no hay ninguna publicada.') + '<br>Al publicar, todas las aplicaciones reciben el aviso en menos de un minuto y se les ofrece descargarla.</p>' +
      '<label class="field"><span>NOMBRE DE LA VERSIÓN</span><input id="rlV" value="' + (cur && cur.code >= APP_CODE ? '' : APP_VER) + '" placeholder="Ej. ' + APP_VER + '" autocomplete="off"></label>' +
      '<label class="field"><span>NÚMERO DE VERSIÓN (versionCode; Android exige que el APK tenga un número mayor al instalado)</span><input id="rlC" inputmode="numeric" value="' + Math.max(cur ? cur.code + 1 : 0, instCode() ? instCode() + 1 : APP_CODE) + '" autocomplete="off"></label>' +
      '<label class="field"><span>ENLACE DE DESCARGA DEL APK (https://…)</span><input id="rlU" value="' + esc(cur ? cur.url : '') + '" placeholder="Enlace de Google Drive (compartido: cualquiera con el enlace) o https://…/app.apk" autocapitalize="none" spellcheck="false"></label>' +
      '<label class="field"><span>NOTAS (OPCIONAL)</span><textarea id="rlN" placeholder="Qué cambió en esta versión"></textarea></label>' +
      '<button class="opt" id="rlM"><b>Actualización obligatoria</b><span class="sw"></span></button>' +
      '<label class="field"><span>FORZAR SI LA APP VA N VERSIONES ATRASADA (0 = NO FORZAR)</span><input id="rlL" inputmode="numeric" value="' + (cur ? cur.max_lag | 0 : 5) + '" autocomplete="off"></label>' +
      '<label class="field"><span>NÚMERO MÍNIMO PERMITIDO (0 = SIN MÍNIMO; MENORES SE BLOQUEAN)</span><input id="rlK" inputmode="numeric" value="' + (cur ? cur.min_code | 0 : 0) + '" autocomplete="off"></label>' +
      '<div class="btnrow" style="margin-top:10px"><button class="btn" id="rlX">Cancelar</button><button class="btn accent" id="rlS">' + ic('upload') + 'Publicar</button></div>');
    hydrate(m); const q = x => m.querySelector(x); let mand = false;
    q('#rlM').onclick = () => { mand = !mand; q('#rlM').classList.toggle('on', mand); };
    q('#rlX').onclick = closeModal;
    q('#rlS').onclick = async () => {
      const v = q('#rlV').value.trim(), c = parseInt(q('#rlC').value, 10), u = driveDirect(q('#rlU').value.trim());
      if (!v) { toast('Escribe el nombre de la versión'); return; } if (!(c > 0)) { toast('El número de versión debe ser mayor que 0'); return; } if (!/^https:\/\//.test(u)) { toast('El enlace debe empezar con https://'); return; }
      if (cur && c <= cur.code && !verGt(v, cur.version) && !(await confirmBox('La versión no es mayor a la anterior', 'Se ofrece a quien tenga instalada una versión menor (por nombre o número). ¿Publicar de todos modos?', 'Publicar'))) return;
      busy('Publicando…'); try { await Cloud.releasePublish(v, c, u, q('#rlN').value.trim(), mand, Math.max(0, parseInt(q('#rlL').value, 10) || 0), Math.max(0, parseInt(q('#rlK').value, 10) || 0)); idle(); closeModal(); toast('Publicada la versión ' + v + '. Las aplicaciones recibirán el aviso', 4500); } catch (e) { idle(); toast(Cloud.errText(e), 4500); }
    };
  }

  function srcGroups() {
    const g = new Map(); S.feats.forEach(f => { const k = f.src || 'Sin origen'; const o = g.get(k) || { p: 0, a: 0, l: 0 }; o[f.t]++; g.set(k, o); }); return g;
  }
  /* distritos: NI001/002-JUAN0108 pertenece a JUAN0108 solo si existe una caja llamada JUAN0108 */
  const distSuffix = n => { const m = String(n || '').match(/-\s*([A-Za-z0-9]+)\s*$/); return m ? m[1].toUpperCase() : ''; };
  const headSet = () => { const h = new Set(); S.pts.forEach(p => h.add(norm(p.n))); return h; };
  function groupDist(list, nameOf, heads) {
    const g = new Map(), rest = [];
    list.forEach(x => { const d = distSuffix(nameOf(x)); if (d && heads.has(d)) { if (!g.has(d)) g.set(d, []); g.get(d).push(x); } else rest.push(x); });
    const rest2 = rest.filter(x => { const k = norm(nameOf(x)); if (k && g.has(k)) { g.get(k).unshift(x); return false; } return true; });
    return { groups: Array.from(g).sort((a, b) => a[0] < b[0] ? -1 : 1), rest: rest2 };
  }
  const checkAttr = (on) => on ? ' checked' : '';
  const CK = 'style="width:20px;height:20px;accent-color:var(--accent);flex:none"';
  async function openKmzLog() {
    if (!isSuper()) return;
    busy('Cargando historial…'); let log = []; try { log = await Cloud.uploadsList(); } catch (e) { log = null; } idle();
    const groups = srcGroups(), rows = Array.from(groups);
    const lastOf = k => (log || []).find(x => x.name === k);
    const gone = (log || []).filter(x => !groups.has(x.name));
    const m = modal('<h3>KMZ subidos</h3><p class="lead">Cada archivo con lo que contiene ahora. Entra al detalle para ver o eliminar cajas, áreas y rutas una por una, o elimina el archivo completo.' + (log === null ? '<br><b>Sin conexión: no se pudo cargar quién y cuándo lo subió.</b>' : '') + '</p><div id="klL"></div>' +
      (gone.length ? '<div class="evfilter" style="margin:12px 0 4px"><b style="font-size:13px;color:var(--muted)">SUBIDOS ANTES · YA NO ESTÁN EN EL MAPA</b></div><div id="klG"></div>' : '') +
      '<button class="btn wide" id="klX" style="margin-top:10px">Cerrar</button>');
    hydrate(m);
    m.querySelector('#klL').innerHTML = rows.map(([k, o]) => { const l = lastOf(k); return '<div class="urow"><div class="meta"><b>' + esc(k) + '</b><small>' + o.p.toLocaleString('es') + ' cajas · ' + o.a + ' áreas · ' + o.l + ' rutas' + (l ? '<br>Subido por ' + esc(l.by || '—') + ' · ' + fdate(l.at) : '') + '</small></div><button class="btn small" data-o="' + esc(k) + '">Detalle</button><button class="btn small danger" data-src="' + esc(k) + '">' + ic('trash') + '</button></div>'; }).join('') || '<p class="lead">No hay datos importados.</p>';
    hydrate(m.querySelector('#klL'));
    if (gone.length) m.querySelector('#klG').innerHTML = gone.map(x => '<div class="urow"><div class="meta"><b>' + esc(x.name) + '</b><small>' + x.boxes + ' cajas · ' + x.areas + ' áreas · ' + x.routes + ' rutas<br>' + esc(x.by || '—') + ' · ' + fdate(x.at) + '</small></div></div>').join('');
    m.querySelector('#klX').onclick = closeModal;
    m.querySelector('#klL').onclick = async ev => {
      const o = ev.target.closest('[data-o]'), d = ev.target.closest('[data-src]');
      if (o) openKmzDetail(o.dataset.o);
      if (d) { const k = d.dataset.src, list = S.feats.filter(f => (f.src || 'Sin origen') === k); if (await confirmBox('¿Eliminar “' + k + '”?', 'Se borrarán ' + list.length.toLocaleString('es') + ' elementos de este archivo, también en la web y en los teléfonos. No se puede deshacer.', 'Eliminar todo', true)) { busy('Eliminando…'); await new Promise(r => setTimeout(r, 30)); await removeFeats(list); idle(); toast('Eliminado: ' + list.length + ' elementos'); openKmzLog(); } }
    };
  }
  function openKmzDetail(k, keep) {
    const st = keep || { tab: 'p', q: '', sel: new Set(), grp: true, open: new Set(), heads: headSet() };
    const lab = { p: 'Cajas', a: 'Áreas', l: 'Rutas' };
    const m = modal('<h3>' + esc(k) + '</h3><div class="chips" id="kdT"></div>' +
      '<input class="evsearch" id="kdQ" placeholder="Buscar por nombre…" autocomplete="off" value="' + esc(st.q) + '">' +
      '<div class="evfilter" id="kdTools" style="margin:8px 0 2px"></div><p class="lead" id="kdInfo" style="margin:6px 0"></p><div id="kdL"></div>' +
      '<div class="btnrow" style="position:sticky;bottom:-22px;background:var(--solid);padding:10px 0 4px"><button class="btn" id="kdB">Volver</button><button class="btn danger" id="kdDel" disabled>' + ic('trash') + 'Eliminar (0)</button></div>');
    const q = s2 => m.querySelector(s2);
    let byId = new Map();
    const rowH = f => '<div class="urow" style="margin-left:' + (st.tab === 'p' && st.grp ? 14 : 0) + 'px"><input type="checkbox" data-c="' + f.id + '"' + checkAttr(st.sel.has(f.id)) + ' ' + CK + '><div class="meta"><b>' + esc(f.n) + '</b><small>' + esc(subOf(f)) + '</small></div>' + (f.t === 'p' ? '<button class="btn small" data-v="' + f.id + '">' + ic('pin') + '</button>' : '') + '<button class="btn small danger" data-d="' + f.id + '">' + ic('trash') + '</button></div>';
    const grpH = (key, label, items, open) => {
      const n = items.filter(f => st.sel.has(f.id)).length;
      return '<div class="urow" style="background:var(--solid);border-color:var(--accent)"><input type="checkbox" data-gc="' + esc(key) + '"' + checkAttr(n === items.length && n > 0) + ' ' + CK + '><div class="meta"><b>' + esc(label) + '</b><small>' + items.length.toLocaleString('es') + ' elementos' + (n ? ' · ' + n + ' marcadas' : '') + '</small></div><button class="btn small" data-go="' + esc(key) + '">' + (open ? '▾' : '▸') + '</button></div>';
    };
    let groupsNow = new Map();
    function draw() {
      const all = S.feats.filter(f => (f.src || 'Sin origen') === k), cnt = { p: 0, a: 0, l: 0 };
      byId = new Map(); all.forEach(f => { cnt[f.t]++; byId.set(f.id, f); });
      if (!all.length) { openKmzLog(); return; }
      const t = norm(st.q), list = all.filter(f => f.t === st.tab && (!t || norm(f.n).includes(t)));
      [...st.sel].forEach(id => { if (!byId.has(id)) st.sel.delete(id); });
      q('#kdT').innerHTML = ['p', 'a', 'l'].map(x => '<button class="chip' + (x === st.tab ? ' on' : '') + '" data-t="' + x + '">' + lab[x] + ' · ' + cnt[x].toLocaleString('es') + '</button>').join('');
      const nSel = list.filter(f => st.sel.has(f.id)).length;
      q('#kdTools').innerHTML = '<button class="chip" data-all="1">' + (nSel === list.length && list.length ? 'Quitar selección' : 'Seleccionar todo (' + list.length.toLocaleString('es') + ')') + '</button>' + (st.tab === 'p' ? '<button class="chip' + (st.grp ? ' on' : '') + '" data-grp="1">Agrupar por distrito</button>' : '');
      groupsNow = new Map(); let html = '', info = list.length.toLocaleString('es') + ' resultados';
      if (st.tab === 'p' && st.grp && list.length) {
        const { groups, rest } = groupDist(list, f => f.n, st.heads), force = !!t || (groups.length + (rest.length ? 1 : 0)) === 1;
        groups.forEach(([key, items]) => { groupsNow.set(key, items); const open = force || st.open.has(key); html += grpH(key, key, items, open) + (open ? items.slice(0, 200).map(rowH).join('') + (items.length > 200 ? '<p class="lead" style="margin:0 0 8px 14px">Mostrando 200 de ' + items.length + '. Marca el distrito para elegirlos todos.</p>' : '') : ''); });
        if (rest.length) { groupsNow.set('*', rest); const open = force || st.open.has('*'); html += grpH('*', groups.length ? 'Sin distrito' : 'Todas', rest, open) + (open ? rest.slice(0, 200).map(rowH).join('') + (rest.length > 200 ? '<p class="lead" style="margin:0 0 8px 14px">Mostrando 200 de ' + rest.length + '.</p>' : '') : ''); }
        info += ' · ' + groups.length + (groups.length === 1 ? ' distrito' : ' distritos') + (rest.length ? ' + ' + rest.length + ' sin distrito' : '');
      } else { html = list.slice(0, 80).map(rowH).join(''); if (list.length > 80) info += ' · mostrando 80 (usa “Seleccionar todo” para elegir los ' + list.length.toLocaleString('es') + ')'; }
      q('#kdInfo').textContent = info; q('#kdL').innerHTML = html; hydrate(q('#kdL'));
      const nAll = st.sel.size, del = q('#kdDel'); del.disabled = !nAll; del.lastChild.textContent = 'Eliminar (' + nAll.toLocaleString('es') + ')';
      m._list = list;
    }
    q('#kdT').onclick = ev => { const b = ev.target.closest('[data-t]'); if (b) { st.tab = b.dataset.t; st.sel.clear(); draw(); } };
    q('#kdTools').onclick = ev => {
      if (ev.target.closest('[data-grp]')) { st.grp = !st.grp; draw(); return; }
      if (ev.target.closest('[data-all]')) { const L = m._list || [], all = L.length && L.every(f => st.sel.has(f.id)); L.forEach(f => all ? st.sel.delete(f.id) : st.sel.add(f.id)); draw(); }
    };
    let tm = 0; q('#kdQ').oninput = ev => { clearTimeout(tm); const v = ev.target.value; tm = setTimeout(() => { st.q = v; draw(); }, 350); };
    q('#kdB').onclick = () => openKmzLog();
    q('#kdL').onchange = ev => {
      const c = ev.target.closest('[data-c]'), g = ev.target.closest('[data-gc]');
      if (c) { if (c.checked) st.sel.add(+c.dataset.c); else st.sel.delete(+c.dataset.c); draw(); }
      if (g) { const items = groupsNow.get(g.dataset.gc) || []; items.forEach(f => g.checked ? st.sel.add(f.id) : st.sel.delete(f.id)); draw(); }
    };
    q('#kdL').onclick = async ev => {
      const go = ev.target.closest('[data-go]'), v = ev.target.closest('[data-v]'), d = ev.target.closest('[data-d]');
      if (go) { const key = go.dataset.go; if (st.open.has(key)) st.open.delete(key); else st.open.add(key); draw(); return; }
      if (v) { const f = byId.get(+v.dataset.v); if (f) { closeModal(); select(f, true); } return; }
      if (d) { const f = byId.get(+d.dataset.d); if (f) { if (await confirmBox('¿Eliminar ' + f.n + '?', 'Se quitará también en la web y en los teléfonos.', 'Eliminar', true)) { await removeFeats([f]); st.sel.delete(f.id); toast('Eliminado'); } openKmzDetail(k, st); } }
    };
    q('#kdDel').onclick = async () => {
      const L = [...st.sel].map(id => byId.get(id)).filter(Boolean); if (!L.length) return;
      if (await confirmBox('¿Eliminar ' + L.length.toLocaleString('es') + ' ' + (L.length === 1 ? 'elemento' : 'elementos') + '?', 'Solo de “' + k + '”. Se quitan también en la web y en los teléfonos. No se puede deshacer.', 'Eliminar', true)) {
        busy('Eliminando…'); await new Promise(r => setTimeout(r, 30)); await removeFeats(L); idle(); st.sel.clear(); toast('Eliminado: ' + L.length.toLocaleString('es'));
      }
      openKmzDetail(k, st);
    };
    draw();
  }

  /* ---------- importar ---------- */
  $('#fileIn').onchange = async e => {
    const files = Array.from(e.target.files || []); e.target.value = ''; if (!files.length) return;
    if (Cloud.user() && !isAdmin()) { toast('Solo el administrador puede importar KMZ'); return; }
    busy('Leyendo ' + (files.length > 1 ? files.length + ' archivos' : files[0].name) + '…');
    try {
      const sum = { add: 0, upd: 0, same: 0, p: 0, a: 0, l: 0, names: [] };
      for (const file of files) {
        await new Promise(r => setTimeout(r, 30));
        const list = await KML.readFile(file); if (!list.length) { sum.names.push(file.name + ' (vacío)'); continue; }
        const r = await mergeFeats(list, file.name); ['add', 'upd', 'same', 'p', 'a', 'l'].forEach(k => sum[k] += r[k]); sum.names.push(file.name);
        if (Cloud.user()) Cloud.uploadLog(file.name, r.p, r.a, r.l).catch(() => { });   // historial para el administrador principal
      }
      reindex(); updateNearby(); map.invalidate(); idle();
      modal('<h3>Importación lista</h3><p class="lead">' + esc(sum.names.join(', ')) + '</p><div class="kpis"><div class="stat"><small>Nuevos</small><b>' + sum.add + '</b></div><div class="stat"><small>Actualizados</small><b>' + sum.upd + '</b></div><div class="stat"><small>Sin cambios</small><b>' + sum.same + '</b></div></div>' +
        '<p class="lead">Cajas nuevas o actualizadas: ' + sum.p + ' · áreas: ' + sum.a + ' · rutas: ' + sum.l + '.<br>Lo nuevo aparece en color morado hasta que lo exportes.</p><button class="btn accent wide" id="okI">Entendido</button>').querySelector('#okI').onclick = closeModal;
    } catch (err) { idle(); console.error(err); modal('<h3>No se pudo importar</h3><p class="lead">' + esc(err.message || err) + '</p><button class="btn wide" id="okI">Cerrar</button>').querySelector('#okI').onclick = closeModal; }
  };
  async function mergeFeats(list, srcName) {
    const r = { add: 0, upd: 0, same: 0, p: 0, a: 0, l: 0 }, toSave = [], now = Date.now(), seen = new Set();
    const idx = new Map(); S.pts.forEach(p => { const k = norm(p.n); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(p); });
    const sig = c => c.length + ':' + c[0].length + ':' + c[0][0][0] + ',' + c[0][0][1];
    const gk = f => f.t + '|' + norm(f.n) + '|' + gkey(f);
    const gidx = new Map(), gsig = new Map();
    [...S.areas, ...S.lines].forEach(f => {
      const k = gk(f); if (!gidx.has(k)) gidx.set(k, []); gidx.get(k).push(f); gsig.set(k + '|' + sig(f.c), f);
    });
    for (const n of list) {
      if (n.t === 'p') {
        const cands = idx.get(norm(n.n)) || []; let hit = null, bd = 1e9;
        for (const c of cands) { if (seen.has(c.id)) continue; const d = hav(c.c[1], c.c[0], n.c[1], n.c[0]); if (d < 60 && d < bd) { bd = d; hit = c; } }
        if (!hit && cands.some(c => seen.has(c.id) && hav(c.c[1], c.c[0], n.c[1], n.c[0]) < 3)) { r.same++; continue; }
        if (!hit) { const sg = cands.filter(c => !seen.has(c.id) && gkey(c) === gkey(n)); if (sg.length === 1) hit = sg[0]; }
        if (hit) {
          seen.add(hit.id);
          const moved = hav(hit.c[1], hit.c[0], n.c[1], n.c[0]) > 1, newD = n.d && n.d !== hit.d;
          const newX = n.x && Object.keys(n.x).some(k => (hit.x || {})[k] !== n.x[k]);
          if (moved || newD || newX) {
            hit.c = n.c; if (n.d) hit.d = n.d; if (n.x) hit.x = Object.assign({}, hit.x, n.x);
            if (hit.st !== 'new') hit.st = 'edit'; hit.ts = now; prep(hit); toSave.push(hit); r.upd++; r.p++;
          } else r.same++;
        } else {
          const f = Object.assign(n, { id: S.nextId++, st: 'new', ts: now, src: srcName }); prep(f); S.feats.push(f); S.pts.push(f); seen.add(f.id);
          if (!idx.has(norm(f.n))) idx.set(norm(f.n), []); idx.get(norm(f.n)).push(f); toSave.push(f); r.add++; r.p++;
        }
      } else {
        const k = gk(n), exact = gsig.get(k + '|' + sig(n.c));
        if (exact) { seen.add(exact.id); r.same++; continue; }
        const list1 = (gidx.get(k) || []).filter(f => !seen.has(f.id));
        if (list1.length === 1 && (gidx.get(k) || []).length === 1) {
          const ex = list1[0]; seen.add(ex.id); ex.c = n.c; ex.ts = now; if (ex.st !== 'new') ex.st = 'edit'; prep(ex); toSave.push(ex); r.upd++; r[n.t]++;
        } else {
          const f = Object.assign(n, { id: S.nextId++, st: 'new', ts: now, src: srcName }); prep(f); S.feats.push(f); seen.add(f.id);
          if (!gidx.has(k)) gidx.set(k, []); gidx.get(k).push(f); gsig.set(k + '|' + sig(f.c), f); toSave.push(f); r.add++; r[n.t]++;
        }
      }
    }
    if (toSave.length) { await DB.putMany(toSave); syncSoon(); }
    return r;
  }

  /* ---------- exportar ---------- */
  function today() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function passGate(title, sub) {
    return new Promise(res => {
      const m = modal('<h3>' + esc(title) + '</h3><p class="lead">' + esc(sub) + '</p><label class="field"><span>TU CONTRASEÑA</span><input id="pgP" type="password" autocomplete="current-password"></label><p class="lead" id="pgE" style="color:var(--bad,#ff6b6b);min-height:18px"></p><div class="btnrow"><button class="btn" id="pgX">Cancelar</button><button class="btn accent" id="pgOk">' + ic('check') + 'Continuar</button></div>');
      hydrate(m); const q = s => m.querySelector(s); let done = false; setTimeout(() => q('#pgP').focus(), 50);
      q('#pgX').onclick = () => { closeModal(); res(false); };
      const go = async () => {
        if (done) return; const p = q('#pgP').value; if (!p) { q('#pgE').textContent = 'Escribe tu contraseña'; return; }
        done = true; q('#pgOk').disabled = true; q('#pgE').textContent = 'Comprobando…';
        try { if (await Cloud.verifyPassword(p)) { res(true); return; } q('#pgE').textContent = 'Contraseña incorrecta'; }
        catch (e) { q('#pgE').textContent = Cloud.errText(e); }
        done = false; q('#pgOk').disabled = false; q('#pgP').select();
      };
      q('#pgOk').onclick = go; q('#pgP').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
  }
  async function openExport() {
    if (!Cloud.user()) { toast('Inicia sesión como administrador para exportar'); return; }
    if (!isSuper()) { toast('Solo el administrador principal puede exportar KMZ'); return; }
    if (!(await passGate('Exportar KMZ', 'Por seguridad, escribe tu contraseña de administrador para exportar.'))) return;
    const ch = S.feats.filter(f => f.st), nP = S.pts.length;
    let mode = 'all';
    const m = modal('<h3>Exportar KMZ</h3><p class="lead">Archivo listo para abrir en Google Earth (con carpetas por municipio y cabina).</p>' +
      '<button class="opt on" data-m="all"><span class="rad"></span><div><b>Todo con mis cambios</b><small>' + nP.toLocaleString('es') + ' cajas · ' + S.areas.length.toLocaleString('es') + ' áreas · ' + S.lines.length + ' rutas</small></div></button>' +
      '<button class="opt" data-m="chg"><span class="rad"></span><div><b>Solo nuevas y editadas</b><small>' + ch.length + ' elementos</small></div></button>' +
      '<label class="field" style="margin-top:14px"><span>NOMBRE DEL ARCHIVO</span><input id="xName" value="Cajas_ZonaNorte_' + today() + '"></label>' +
      '<div class="btnrow"><button class="btn accent" id="xGo">' + ic('download') + 'Descargar KMZ</button>' + (navigator.canShare || NB ? '<button class="btn" id="xShare">' + ic('share') + 'Enviar</button>' : '') + '</div>');
    hydrate(m);
    m.onclick = e => { const o = e.target.closest('[data-m]'); if (o) { mode = o.dataset.m; m.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === o)); } };
    const make = async () => {
      const list = mode === 'all' ? S.feats : ch; if (!list.length) { toast('No hay cambios para exportar'); return null; }
      busy('Creando KMZ…'); await new Promise(r => setTimeout(r, 40));
      const kml = KML.build(list, { rootName: S.seedName, docName: S.seedName + ' (actualizado ' + today() + ')' });
      const blob = await KML.toKMZ(kml); idle();
      const nm = (m.querySelector('#xName').value.trim() || 'Cajas').replace(/[\\/:*?"<>|]+/g, '_') + '.kmz'; return { blob, nm };
    };
    m.querySelector('#xGo').onclick = async () => {
      const r = await make(); if (!r) return; saveBlob(r.blob, r.nm, false);
      closeModal(); if (!NB) toast('KMZ listo: ' + r.nm, 1500);
    };
    if (m.querySelector('#xShare')) m.querySelector('#xShare').onclick = async () => {
      const r = await make(); if (!r) return; if (NB) { saveBlob(r.blob, r.nm, true); closeModal(); return; } const file = new File([r.blob], r.nm, { type: 'application/vnd.google-earth.kmz' });
      if (navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: r.nm }); } catch (e) { } closeModal(); } else toast('Este navegador no puede enviar archivos; usa Descargar');
    };
  }

  /* ---------- mapa sin conexión ---------- */
  /* ---------- punto buscado (georreferencia) ---------- */
  function setPin(lat, lon) {
    deselect(); S.pin = { lat, lon }; S.userMoved = true; S.follow = false; $('#btnLocate').classList.remove('on');
    layout(); renderPin(); map.flyTo(lat, lon, Math.max(map.z, 17.5), 0.35); map.invalidate();
  }
  // Ubicación recibida desde otra app (WhatsApp, Maps…): geo:lat,lon o enlace de mapa
  function geoFromShared(raw) {
    let t = String(raw || ''); try { t = decodeURIComponent(t); } catch (e) { }
    let m = t.match(/[?&]q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);
    if (!m) { const g = Geo.parse(t); if (g) return g; }
    if (!m) m = t.match(/^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);
    if (m && !(+m[1] === 0 && +m[2] === 0) && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180) return { lat: +m[1], lon: +m[2] };
    return null;
  }
  window.__geoIntent = () => {
    if (!NB || !NB.takeGeo) return; const raw = NB.takeGeo(); if (!raw) return;
    if (linkData(raw)) { openSharedMeasure(linkData(raw)); return; }
    const g = geoFromShared(raw);
    if (!g) { toast('Ese enlace no trae coordenadas que la app pueda abrir', 4500); return; }
    closeModal(); setPin(g.lat, g.lon); toast('Ubicación recibida', 2500);
  };
  function clearPin() { S.pin = null; layout(); updateNearby(); map.invalidate(); if (S.sel) renderDetail(); }
  function renderPin() {
    const p = S.pin; if (!p) return;
    $('#pinCoords').textContent = coordTxt(p.lat, p.lon);
    const nn = nearest(p, 1)[0], d = S.pos ? hav(S.pos.lat, S.pos.lon, p.lat, p.lon) : null;
    $('#pinNear').textContent = (nn ? 'Caja más cercana: ' + nn[1].n + ' · ' + fmtD(nn[0]) : 'Sin cajas cerca') + (d != null ? ' · a ' + fmtD(d) + ' de ti' : '');
    $('#pinCaja').disabled = !nn;
  }
  $('#pinX').onclick = clearPin;
  $('#pinWaze').onclick = () => { const p = S.pin; if (p) openExt('waze://?ll=' + p.lat + ',' + p.lon + '&navigate=yes', 'https://waze.com/ul?ll=' + p.lat + ',' + p.lon + '&navigate=yes&zoom=17'); };
  $('#pinCaja').onclick = () => { const nn = S.pin && nearest(S.pin, 1)[0]; if (nn) select(nn[1], true); };
  $('#pinAdd').onclick = () => {
    const p = S.pin; if (!p) return; const nn = nearest(p, 1)[0];
    openForm(null, { n: '', muni: nn && nn[0] < 5000 ? nn[1].g[0] || '' : '', cab: nn && nn[0] < 5000 ? nn[1].g.slice(1).join(' › ') : '', lat: p.lat.toFixed(6), lon: p.lon.toFixed(6), d: '' });
  };


  /* ---------- evaluaciones técnicas (Excel) ---------- */
  const EV_COLS = ['Nombre del cliente', 'Contacto del cliente', 'Dirección del cliente', 'Ubicación geográfica caja', 'Orden', 'Tipo de orden', 'Código técnico', 'Nombre del técnico'];
  const nrm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const evHay = e => norm([e.cliente, e.orden, e.tecnico, e.cod, e.contacto, e.direccion].join(' '));
  async function loadEvals() { try { const v = await DB.getMeta('evals'); S.evals = Array.isArray(v) ? v : []; } catch (e) { S.evals = []; } }
  function saveEvals() { const p = DB.setMeta('evals', S.evals); syncSoon(); return p; }
  const evTipoCls = t => t === 'Instalación' ? 'inst' : t === 'Daño' ? 'dano' : 'otro';
  function hitEval(px, py) {
    let best = null, bd = 26 * 26;
    for (const e of S.evals) {
      if (e.lat == null || e.estado === 'hecha' || map.z < 11 || !evVisible(e)) continue;
      const [x, y] = map.toScreen(e.lat, e.lon), d = (x - px) * (x - px) + (y - py) * (y - py);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }
  function normTipo(v) {
    const t = nrm(v);
    if (!t) return '';
    if (/inst|alta|nuev|activ/.test(t)) return 'Instalación';
    if (/dan|aver|falla|repar|soporte|sin servicio|mante/.test(t)) return 'Daño';
    return String(v).trim();
  }
  const FIELD_TESTS = [
    ['cod', /(cod|id|carnet|num).*(tec)|(tec).*(cod|id|carnet)/],
    ['tecnico', /tecn/],
    ['tipo', /tipo|clase|tipo/],
    ['contacto', /contact|telef|\btel\b|celular|\bcel\b|movil|whatsapp/],
    ['direccion', /direc|domicilio|referencia/],
    ['ubic', /ubic|geo|coord|caja|gps|georef/],
    ['orden', /orden|\bot\b|ticket|caso|\bnumero\b/],
    ['cliente', /cliente|nombre|abonado|suscriptor|usuario/],
    ['lat', /^lat/], ['lon', /^(lon|lng)/]
  ];
  function mapHeader(row) {
    const map = {}; let hits = 0;
    row.forEach((h, i) => {
      const t = nrm(h); if (!t) return;
      for (const [k, re] of FIELD_TESTS) if (!(k in map) && re.test(t)) { map[k] = i; hits++; break; }
    });
    return { map, hits };
  }
  let cajaByName = null;
  function findCaja(txt) {
    if (!cajaByName) { cajaByName = new Map(); S.pts.forEach(p => cajaByName.set(norm(p.n), p)); }
    const k = norm(txt); if (!k) return null;
    if (cajaByName.has(k)) return cajaByName.get(k);
    if (k.length >= 5) { const c = S.pts.filter(p => norm(p.n).includes(k)); if (c.length === 1) return c[0]; }
    return null;
  }
  function resolveLoc(e, latTxt, lonTxt) {
    let lat = null, lon = null, caja = '', cajaD = null;
    if (latTxt && lonTxt) { const g = Geo.parse(latTxt + ', ' + lonTxt); if (g) { lat = g.lat; lon = g.lon; } }
    if (lat == null && e.ubic) {
      const g = Geo.parse(e.ubic);
      if (g) { lat = g.lat; lon = g.lon; }
      else { const f = findCaja(e.ubic); if (f) { lat = f.c[1]; lon = f.c[0]; caja = f.n; cajaD = 0; } }
    }
    if (lat != null && !caja) { const nn = nearest({ lat, lon }, 1)[0]; if (nn && nn[0] <= 300) { caja = nn[1].n; cajaD = Math.round(nn[0]); } }
    e.lat = lat == null ? null : Math.round(lat * 1e6) / 1e6; e.lon = lon == null ? null : Math.round(lon * 1e6) / 1e6; e.caja = caja; e.cajaD = cajaD;
  }
  async function importEvalRows(rows, srcName) {
    if (!rows.length) throw new Error('El archivo está vacío');
    let { map: cm, hits } = mapHeader(rows[0]), start = 1;
    if (hits < 3) { // sin encabezados reconocibles: se asume el orden de la plantilla
      cm = { cliente: 0, contacto: 1, direccion: 2, ubic: 3, orden: 4, tipo: 5, cod: 6, tecnico: 7 }; start = 0;
    }
    cajaByName = null;
    const me = Cloud.user(), pre = me ? me.id.slice(0, 8) + ':' : '';
    const g = (r, k) => (k in cm && r[cm[k]] != null ? String(r[cm[k]]).trim() : '');
    const idx = new Map(); S.evals.forEach(e => idx.set(e.key, e));
    let add = 0, upd = 0, noLoc = 0, skip = 0;
    for (let i = start; i < rows.length; i++) {
      const r = rows[i];
      const e = { cliente: g(r, 'cliente'), contacto: g(r, 'contacto'), direccion: g(r, 'direccion'), ubic: g(r, 'ubic'), orden: g(r, 'orden'), tipo: normTipo(g(r, 'tipo')), cod: g(r, 'cod'), tecnico: g(r, 'tecnico') };
      if (!e.cliente && !e.orden) { skip++; continue; }
      resolveLoc(e, g(r, 'lat'), g(r, 'lon'));
      if (e.lat == null) noLoc++;
      e.key = pre + (e.orden ? 'o:' + nrm(e.orden) : 'c:' + nrm(e.cliente + ' ' + e.direccion)); e.owner = me ? me.id : null;
      const old = idx.get(e.key);
      if (old) { Object.assign(old, e, { src: srcName, ts: Date.now() }); upd++; }
      else { const n = Object.assign(e, { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), estado: 'pend', nota: '', src: srcName, ts: Date.now() }); S.evals.push(n); idx.set(n.key, n); add++; }
    }
    await saveEvals(); map.invalidate();
    return { add, upd, noLoc, skip, total: rows.length - start };
  }
  $('#fileEval').onchange = async e => {
    const f = (e.target.files || [])[0]; e.target.value = ''; if (!f) return;
    busy('Leyendo ' + f.name + '…');
    try {
      const rows = await XLS.read(f); const r = await importEvalRows(rows, f.name); r.auto = await autoAssign(); idle();
      const m = modal('<h3>Evaluaciones cargadas</h3><p class="lead">' + esc(f.name) + '</p><div class="kpis"><div class="stat"><small>Nuevas</small><b>' + r.add + '</b></div><div class="stat"><small>Actualizadas</small><b>' + r.upd + '</b></div><div class="stat"><small>Sin ubicación</small><b>' + r.noLoc + '</b></div></div>' +
        (r.noLoc ? '<p class="lead">Las órdenes sin ubicación se ven en la lista pero no en el mapa. Revisa la columna “Ubicación geográfica caja”: puede ser coordenadas (12.1367, -86.2512) o el nombre de la caja.</p>' : '') +
        (r.auto ? '<p class="lead">' + r.auto + ' evaluaciones se asignaron solas a los técnicos con el mismo código técnico.</p>' : '') +
        (r.skip ? '<p class="lead">' + r.skip + ' filas vacías se omitieron.</p>' : '') +
        '<button class="btn accent wide" id="evGo">' + ic('clip') + 'Ver evaluaciones</button>');
      hydrate(m); m.querySelector('#evGo').onclick = () => openEvals();
    } catch (err) { idle(); console.error(err); modal('<h3>No se pudo leer el archivo</h3><p class="lead">' + esc(err.message || err) + '</p><button class="btn wide" id="okE">Cerrar</button>').querySelector('#okE').onclick = closeModal; }
  };
  function evRow(e) {
    return [e.cliente, e.contacto, e.direccion, e.ubic, e.orden, e.tipo, e.cod, e.tecnico];
  }
  async function evTemplate() {
    const exf = S.pts.find(p => kindOf(p) === 'caja'), ex = exf ? exf.n : 'NI101/102-XXXX0101';
    const rows = [EV_COLS,
      ['Juan Pérez López', '88881234', 'Barrio Larreynaga, de la iglesia 2 c. al sur', '12.136789, -86.251234', 'OT-100245', 'Instalación', 'T-0456', 'Carlos Gómez'],
      ['María Rodríguez', '77775678', 'Residencial Los Pinos, casa #12', ex, 'OT-100246', 'Daño', 'T-0457', 'Ana Martínez']];
    saveBlob(await XLS.write(rows, [26, 20, 40, 30, 14, 16, 16, 26], 'Evaluaciones'), 'Plantilla_Evaluaciones.xlsx', true);
  }
  async function evExport() {
    if (!S.evals.length) { toast('Aún no hay evaluaciones'); return; }
    const rows = [EV_COLS.concat(['Estado', 'Nota', 'Caja cercana', 'Latitud', 'Longitud'])];
    S.evals.forEach(e => rows.push(evRow(e).concat([e.estado === 'hecha' ? 'Hecha' : 'Pendiente', e.nota || '', e.caja || '', e.lat == null ? '' : e.lat, e.lon == null ? '' : e.lon])));
    saveBlob(await XLS.write(rows, [26, 20, 40, 30, 14, 16, 16, 26, 12, 30, 24, 12, 12], 'Evaluaciones'), 'Evaluaciones_' + new Date().toISOString().slice(0, 10) + '.xlsx', true);
  }
  const evF = { tipo: '', est: '', asg: '', q: '', src: '' };
  function openEvals() {
    const pend = S.evals.filter(e => e.estado !== 'hecha').length, cu = Cloud.user(), adm = isAdmin(), tech = cu && !adm;
    const rt = tech ? myRoute() : [], nx = rt[0];
    const m = modal('<h3>' + (tech ? 'Mis evaluaciones y ruta' : 'Evaluaciones técnicas') + '</h3>' +
      (rt.length ? '<div class="credbox" style="border-style:solid"><small style="color:var(--muted);text-transform:uppercase;letter-spacing:.6px;font-size:11px">Siguiente parada · ' + rt.length + (rt.length === 1 ? ' pendiente' : ' pendientes') + ' en tu ruta</small><br><b style="user-select:none">#' + (dispSeq(nx) || 1) + ' · ' + esc(nx.cliente || nx.orden) + '</b><br><span style="color:var(--muted);font-size:13px">' + esc(nx.direccion || '') + '</span><div class="btnrow" style="margin-top:10px"><button class="btn waze small" id="rtGo"' + (nx.lat == null ? ' disabled' : '') + '>' + ic('nav') + 'Ir con Waze</button><button class="btn small" id="rtMap">' + ic('pin') + 'Ver mi ruta</button></div></div>' : '') + '<div class="kpis"><div class="stat"><small>Total</small><b>' + S.evals.length + '</b></div><div class="stat"><small>Pendientes</small><b>' + pend + '</b></div><div class="stat"><small>Hechas</small><b>' + (S.evals.length - pend) + '</b></div></div>' +
      '<div class="evtools"><button class="btn accent" id="evImp">' + ic('upload') + 'Importar Excel</button><button class="btn" id="evTpl">' + ic('download') + 'Plantilla</button><button class="btn" id="evExp">' + ic('share') + 'Exportar</button></div>' +
      (adm && S.evals.length ? '<div class="evfilter" style="margin:8px 0 4px"><b style="font-size:13px;color:var(--muted)">ARCHIVOS CARGADOS</b></div><div id="evFiles"></div>' : '') +
      '<div class="evfilter" id="evChips"></div><input class="evsearch" id="evQ" placeholder="Buscar cliente, orden o técnico…" autocomplete="off" value="' + esc(evF.q) + '"><div id="evList"></div>');
    hydrate(m);
    const filesDraw = () => {
      const box = m.querySelector('#evFiles'); if (!box) return; const mp = new Map();
      S.evals.forEach(e => { const k = e.src || 'Sin archivo', o = mp.get(k) || { n: 0, p: 0, h: 0, a: 0 }; o.n++; if (e.estado === 'hecha') o.h++; else o.p++; if (e.asg) o.a++; mp.set(k, o); });
      box.innerHTML = Array.from(mp).map(([k, o]) => '<div class="urow"><div class="meta"><b>' + esc(k) + '</b><small>' + o.n + ' evaluaciones · ' + o.p + ' pendientes · ' + o.h + ' hechas · ' + o.a + ' asignadas</small></div><button class="btn small' + (evF.src === k ? ' accent' : '') + '" data-fv="' + esc(k) + '">Ver</button><button class="btn small danger" data-fd="' + esc(k) + '">' + ic('trash') + '</button></div>').join('');
      hydrate(box);
    };
    const chipsF = () => [['', '', 'Todas'], ['tipo', 'Instalación', 'Instalación'], ['tipo', 'Daño', 'Daño'], ['est', 'pend', 'Pendientes'], ['est', 'hecha', 'Hechas']].concat(adm ? [['asg', 'none', 'Sin asignar'], ['asg', 'any', 'Asignadas']] : []).concat(evF.src ? [['src', '', '✕ ' + (evF.src.length > 26 ? evF.src.slice(0, 25) + '…' : evF.src)]] : []);
    const list = () => {
      m.querySelector('#evChips').innerHTML = chipsF().map(c => '<button class="chip' + ((!c[0] && !evF.tipo && !evF.est && !evF.asg) || (c[0] && evF[c[0]] === c[1]) ? ' on' : '') + '" data-k="' + c[0] + '" data-v="' + c[1] + '">' + c[2] + '</button>').join('');
      const t = norm(evF.q), ref = refPoint();
      let L = S.evals.filter(e => (!evF.tipo || e.tipo === evF.tipo) && (!evF.est || (evF.est === 'hecha') === (e.estado === 'hecha')) && (!evF.asg || (evF.asg === 'none') === !e.asg) && (!evF.src || (e.src || 'Sin archivo') === evF.src) && (!t || evHay(e).includes(t)));
      L.forEach(e => e._d = e.lat != null ? hav(ref.lat, ref.lon, e.lat, e.lon) : null);
      L.sort((a, b) => (a.estado === 'hecha') - (b.estado === 'hecha') || (!(tech && a.asg) - !(tech && b.asg)) || (tech && a.asg && b.asg ? (a.seq || 1e9) - (b.seq || 1e9) : 0) || (a._d == null) - (b._d == null) || (a._d || 0) - (b._d || 0));
      m.querySelector('#evList').innerHTML = L.length ? L.slice(0, 200).map(e =>
        '<button class="evc" data-id="' + esc(e.id) + '"><div class="evt"><b>' + (e.asg && e.seq != null && e.estado !== 'hecha' ? '<span class="badge otro" style="margin-right:6px">#' + e.seq + '</span>' : '') + esc(e.cliente || 'Sin nombre') + '</b><span class="badge ' + evTipoCls(e.tipo) + '">' + esc(e.tipo || 'Sin tipo') + '</span></div>' +
        '<div class="evs">Orden ' + esc(e.orden || '—') + ' · ' + (adm ? (e.asgName ? 'Asignada a ' + esc(e.asgName) : 'Sin asignar') : esc(e.tecnico || '')) + '</div>' +
        (e.direccion ? '<div class="evs">' + esc(e.direccion) + '</div>' : '') +
        '<div class="evm"><span class="st ' + (e.estado === 'hecha' ? 'hecha' : 'pend') + '">' + (e.estado === 'hecha' ? 'Hecha' : 'Pendiente') + '</span><span class="dist">' + (e._d == null ? 'Sin ubicación' : fmtD(e._d)) + '</span></div></button>').join('')
        : '<p class="lead">' + (S.evals.length ? 'Ninguna evaluación coincide con el filtro.' : 'Todavía no hay evaluaciones. Toca “Plantilla” para bajar el Excel con el formato, llénalo y cárgalo con “Importar Excel”.') + '</p>';
    };
    list(); filesDraw();
    m.querySelector('#evImp').onclick = () => { closeModal(); $('#fileEval').click(); };
    if (m.querySelector('#rtGo')) m.querySelector('#rtGo').onclick = () => openExt('waze://?ll=' + nx.lat + ',' + nx.lon + '&navigate=yes', 'https://waze.com/ul?ll=' + nx.lat + ',' + nx.lon + '&navigate=yes&zoom=17');
    if (m.querySelector('#rtMap')) m.querySelector('#rtMap').onclick = () => { closeModal(); fitRoute(rt); };
    m.querySelector('#evTpl').onclick = evTemplate;
    m.querySelector('#evExp').onclick = evExport;
    m.querySelector('#evQ').oninput = ev => { evF.q = ev.target.value; list(); };
    m.addEventListener('click', ev => {
      const fv = ev.target.closest('[data-fv]'), fd = ev.target.closest('[data-fd]');
      if (fv) { evF.src = evF.src === fv.dataset.fv ? '' : fv.dataset.fv; evF.tipo = ''; evF.est = ''; evF.asg = ''; list(); filesDraw(); const lq = m.querySelector('#evQ'); if (lq) lq.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
      if (fd) { deleteEvalFile(fd.dataset.fd).then(ok => { if (ok && evF.src === fd.dataset.fd) evF.src = ''; openEvals(); }); return; }
      const c = ev.target.closest('.chip'); if (c) { evF.tipo = ''; evF.est = ''; evF.asg = ''; if (c.dataset.k) evF[c.dataset.k] = c.dataset.v; list(); return; }
      const b = ev.target.closest('.evc'); if (b) { const e = S.evals.find(x => x.id === b.dataset.id); if (e) openEvalDetail(e); }
    });
  }
  function openEvalDetail(e) {
    const rows = [['Cliente', e.cliente], ['Contacto', e.contacto], ['Dirección', e.direccion], ['Orden', e.orden], ['Tipo de orden', e.tipo], ['Código técnico', e.cod], ['Técnico', e.tecnico],
      ['Ubicación', e.lat != null ? coordTxt(e.lat, e.lon) : 'Sin ubicación' + (e.ubic ? ' (no se entendió “' + e.ubic + '”)' : '')],
      ['Caja', e.caja ? e.caja + (e.cajaD ? ' · a ' + fmtD(e.cajaD) : '') : '—'], ['Asignada a', e.asgName ? e.asgName + (e.seq != null ? ' · parada #' + e.seq : '') : (isAdmin() ? 'Sin asignar' : '')]];
    if (e.lat != null && S.pos) rows.push(['Distancia a ti', fmtD(hav(S.pos.lat, S.pos.lon, e.lat, e.lon))]);
    const digits = String(e.contacto || '').replace(/\D/g, '');
    const m = modal('<h3>' + esc(e.cliente || 'Evaluación') + '</h3><p class="lead"><span class="badge ' + evTipoCls(e.tipo) + '">' + esc(e.tipo || 'Sin tipo') + '</span> &nbsp;Orden ' + esc(e.orden || '—') + ' · <span class="st ' + (e.estado === 'hecha' ? 'hecha' : 'pend') + '">' + (e.estado === 'hecha' ? 'Hecha' : 'Pendiente') + '</span></p>' +
      '<div class="d-actions"><button class="btn waze" id="evW"' + (e.lat == null ? ' disabled' : '') + '>' + ic('nav') + 'Ir con Waze</button><button class="btn" id="evMap"' + (e.lat == null ? ' disabled' : '') + '>' + ic('pin') + 'Ver en el mapa</button></div>' +
      (isAdmin() ? '<div class="evgrid" style="grid-template-columns:1fr 1fr;margin-top:0"><button class="btn ghost" id="evEdit">' + ic('edit') + '<span>Editar datos</span></button><button class="btn ghost" id="evAsg">' + ic('team') + '<span>' + (e.asg ? 'Reasignar' : 'Asignar a técnico') + '</span></button></div>' : '') +
      '<div class="evgrid"><button class="btn ghost" id="evTel"' + (digits ? '' : ' disabled') + '>' + ic('phone') + '<span>Llamar</span></button><button class="btn ghost" id="evWa"' + (digits ? '' : ' disabled') + '>' + ic('chat') + '<span>WhatsApp</span></button><button class="btn ghost" id="evOk">' + ic('check') + '<span>' + (e.estado === 'hecha' ? 'Reabrir' : 'Marcar hecha') + '</span></button></div>' +
      '<dl class="evinfo">' + rows.filter(r => r[1]).map(r => '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
      '<label class="field"><span>NOTA DE LA EVALUACIÓN</span><textarea id="evN" placeholder="Observaciones, metraje, materiales…">' + esc(e.nota || '') + '</textarea></label>' +
      '<div class="evcom"><div class="evfilter" style="margin:4px 0 6px"><b style="font-size:13px;color:var(--muted)">COMENTARIOS</b></div><div id="cmList"><p class="lead">Cargando…</p></div>' + (Cloud.user() ? '<textarea id="cmT" maxlength="1500" placeholder="Escribe un comentario para revisión…" style="min-height:64px"></textarea><button class="btn small accent" id="cmSend" style="margin-top:6px">' + ic('chat') + 'Enviar comentario</button>' : '') + '</div>' +
      '<div class="btnrow">' + (canDeleteEval(e) ? '<button class="btn danger" id="evDel" style="flex:.45">' + ic('trash') + '</button>' : '') + '<button class="btn" id="evBack">Lista</button><button class="btn accent" id="evSave">' + ic('check') + 'Guardar nota</button></div>');
    hydrate(m);
    const $$ = s => m.querySelector(s);
    $$('#evW').onclick = () => openExt('waze://?ll=' + e.lat + ',' + e.lon + '&navigate=yes', 'https://waze.com/ul?ll=' + e.lat + ',' + e.lon + '&navigate=yes&zoom=17');
    $$('#evMap').onclick = () => { closeModal(); if (evAdmin()) S.evShow.add(evKey(e)); const f = e.caja ? S.pts.find(p => p.n === e.caja) : null; if (f && (e.cajaD || 0) <= 300) select(f, true); else setPin(e.lat, e.lon); };
    $$('#evTel').onclick = () => openExt('tel:' + (e.contacto || '').replace(/[^\d+]/g, ''));
    $$('#evWa').onclick = () => openExt('https://wa.me/' + (digits.length === 8 ? '505' + digits : digits));
    $$('#evOk').onclick = async () => { e.estado = e.estado === 'hecha' ? 'pend' : 'hecha'; e.nota = $$('#evN').value.trim(); e.ts = Date.now(); await saveEvals(); map.invalidate(); toast(e.estado === 'hecha' ? 'Evaluación marcada como hecha' : 'Evaluación reabierta'); openEvalDetail(e); };
    $$('#evSave').onclick = async () => { e.nota = $$('#evN').value.trim(); e.ts = Date.now(); await saveEvals(); toast('Nota guardada'); };
    $$('#evBack').onclick = () => openEvals();
    const cmU = 'ev:' + e.key, cmL = $$('#cmList'), me = Cloud.user();
    const fmtAt = s => { const d = new Date(s); return d.toLocaleDateString('es', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }); };
    const cmDraw = L => {
      cmL.innerHTML = L.length ? L.map(c => '<div class="evinfo" style="margin:0 0 6px;padding:8px 10px;border:1px solid var(--line,#ffffff1f);border-radius:10px"><div style="display:flex;gap:6px;align-items:center;font-size:12px;color:var(--muted)"><b style="color:var(--text)">' + esc(c.name) + '</b><span class="badge ' + (c.role === 'admin' ? 'otro' : '') + '">' + (c.role === 'admin' ? 'Admin' : 'Técnico') + '</span><span style="margin-left:auto">' + esc(fmtAt(c.at)) + '</span>' + (isAdmin() ? '<button class="btn small danger" data-cd="' + esc(c.id) + '" style="padding:2px 8px">✕</button>' : '') + '</div><div style="white-space:pre-wrap;margin-top:4px">' + esc(c.body) + '</div></div>').join('') : '<p class="lead">Sin comentarios todavía.</p>';
    };
    const cmLoad = async () => {
      if (!me) { cmL.innerHTML = '<p class="lead">Inicia sesión para ver comentarios.</p>'; return; }
      try { cmDraw(await Cloud.commentsList(cmU)); }
      catch (er) { cmL.innerHTML = '<p class="lead">' + esc(er.code === 'forbidden' ? 'Aún no se sincroniza esta evaluación. Toca Sincronizar y vuelve a abrirla.' : er.code === 'network' ? 'Sin conexión: los comentarios se ven y se envían con internet.' : Cloud.errText(er)) + '</p>'; }
    };
    cmLoad();
    if ($$('#cmSend')) $$('#cmSend').onclick = async () => {
      const t = $$('#cmT').value.trim(); if (!t) { toast('Escribe un comentario'); return; }
      const b = $$('#cmSend'); b.disabled = true;
      try {
        try { await Cloud.commentAdd(cmU, t); } catch (er) { if (er.code !== 'forbidden') throw er; await syncNow(true); await Cloud.commentAdd(cmU, t); }
        $$('#cmT').value = ''; toast('Comentario guardado en el servidor'); await cmLoad();
      } catch (er) { toast(er.code === 'network' ? 'Sin internet: no se pudo enviar el comentario' : Cloud.errText(er), 3500); }
      b.disabled = false;
    };
    cmL.onclick = async ev => { const d = ev.target.closest('[data-cd]'); if (!d) return; if (await confirmBox('¿Eliminar este comentario?', '', 'Eliminar', true)) { try { await Cloud.commentDelete(d.dataset.cd); } catch (er) { toast(Cloud.errText(er)); } openEvalDetail(e); } };
    if ($$('#evEdit')) { $$('#evEdit').onclick = () => openEvalEdit(e); $$('#evAsg').onclick = () => openAssign(e); }
    if ($$('#evDel')) $$('#evDel').onclick = async () => { if (await confirmBox('¿Eliminar esta evaluación?', (e.cliente || '') + ' · orden ' + (e.orden || '—'), 'Eliminar', true)) { S.evals = S.evals.filter(x => x !== e); await addTomb('ev:' + e.key, 'eval'); if (S.routeView) renum(S.routeView.tech); await saveEvals(); map.invalidate(); openEvals(); } };
  }



  /* ---------- sincronización de datos (web ⇄ app) ---------- */
  const SY = { busy: false, t: 0, err: '', info: '' };
  const canDelete = () => !Cloud.user() || isAdmin();
  const canDeleteEval = e => !Cloud.user() || isAdmin() || e.owner === Cloud.user().id;
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const featU = f => f.u || (f.src === S.seedName ? 'seed:' + f.id : (f.u = uuid()));
  const metaGet = async (k, def) => { try { const v = await DB.getMeta(k); return v == null ? def : v; } catch (e) { return def; } };
  async function addTombs(us, kind) {
    if (!Cloud.user() || !us.length) return; const t = await metaGet('tomb', []), have = new Set(t.map(x => x.u));
    us.forEach(u => { if (!have.has(u)) t.push({ u, kind: kind || 'feat' }); }); await DB.setMeta('tomb', t);
  }
  async function deleteEvalFile(src) {
    const L = S.evals.filter(e => (e.src || 'Sin archivo') === src); if (!L.length) return false;
    const asg = L.filter(e => e.asg).length, dn = L.filter(e => e.estado === 'hecha').length;
    if (!(await confirmBox('¿Eliminar “' + src + '”?', 'Se borrarán ' + L.length.toLocaleString('es') + ' evaluaciones de este archivo' + (asg ? ' (' + asg + ' asignadas a técnicos)' : '') + (dn ? ', ' + (asg ? 'y ' : '') + dn + ' ya hechas' : '') + ', también en la web y en los teléfonos. No se puede deshacer.', 'Eliminar todo', true))) return false;
    busy('Eliminando…'); await new Promise(r => setTimeout(r, 30));
    const set = new Set(L), techs = new Set(L.map(e => e.asg).filter(Boolean));
    await addTombs(L.map(e => 'ev:' + e.key), 'eval');
    S.evals = S.evals.filter(e => !set.has(e)); techs.forEach(renum); await saveEvals(); map.invalidate(); idle();
    toast('Eliminado: ' + L.length.toLocaleString('es') + ' evaluaciones', 3000); return true;
  }
  function distOrder(list, start, heads) {
    const { groups, rest } = groupDist(list, e => e.caja || '', heads);
    const cen = it => { const L = it.filter(e => e.lat != null); return L.length ? { lat: L.reduce((a, e) => a + e.lat, 0) / L.length, lon: L.reduce((a, e) => a + e.lon, 0) / L.length } : null; };
    let cur = start, left = groups.map(([k, it]) => ({ it, c: cen(it) })), out = [];
    while (left.length) {
      let bi = 0, bd = 1e12; left.forEach((g, i) => { const d = g.c ? (cur ? hav(cur.lat, cur.lon, g.c.lat, g.c.lon) : 0) : 1e11; if (d < bd) { bd = d; bi = i; } });
      const g = left.splice(bi, 1)[0], o = nearestOrder(g.it, cur); out = out.concat(o);
      const l = o.filter(e => e.lat != null).pop(); if (l) cur = { lat: l.lat, lon: l.lon };
    }
    return out.concat(nearestOrder(rest, cur));
  }
  async function addTomb(u, kind) {
    if (!Cloud.user()) return; const t = await metaGet('tomb', []); if (!t.some(x => x.u === u)) t.push({ u, kind: kind || 'feat' }); await DB.setMeta('tomb', t);
  }
  async function removeFeats(list) {
    if (!list.length) return; const set = new Set(list);
    for (const f of list) if (Cloud.user() && !(f.st === 'new' && !f.sy)) await addTomb(featU(f), 'feat');
    S.feats = S.feats.filter(x => !set.has(x)); await DB.delMany(list.map(f => f.id)); reindex(); updateNearby(); map.invalidate(); syncSoon();
  }
  let syT = 0;
  function syncSoon() { if (!Cloud.user()) return; clearTimeout(syT); syT = setTimeout(() => syncNow(), 2500); }
  function updateSyncPill() {
    const el = $('#pillSync'), u = Cloud.user(); el.hidden = !u; if (!u) return;
    el.className = 'pill ' + (SY.err ? 'warn' : SY.busy ? '' : 'ok'); el.textContent = SY.busy ? (SY.info || 'Sincronizando…') : SY.err ? 'Sin sincronizar' : 'Sincronizado';
  }
  const featData = f => ({ t: f.t, n: f.n, g: f.g, c: f.c, d: f.d, x: f.x, st: f.st, src: f.src, ts: f.ts });
  const evData = e => { const o = Object.assign({}, e); delete o._d; delete o.sy; delete o.id; return o; };
  async function pushAll() {
    const admin = isAdmin(), items = [], done = [];
    S.feats.forEach(f => { if (f.st && (f.ts || 0) > (f.sy || 0)) { items.push({ u: featU(f), kind: 'feat', data: featData(f), deleted: false }); done.push(() => { f.sy = f.ts; return f; }); } });
    const snap = new Map(); S.feats.forEach(f => snap.set(f, f.ts));
    S.evals.forEach(e => { if ((e.ts || 0) > (e.sy || 0)) { items.push({ u: 'ev:' + e.key, kind: 'eval', data: evData(e), deleted: false }); const ts = e.ts; done.push(() => { e.sy = ts; return null; }); } });
    const allTomb = await metaGet('tomb', []), tomb = allTomb.filter(t => admin || t.kind === 'eval');
    tomb.forEach(t => items.push({ u: t.u, kind: t.kind, data: null, deleted: true }));
    if (!items.length) return 0;
    const chunks = []; let cur = [], sz = 0;
    items.forEach(it => { const s = JSON.stringify(it).length; if (cur.length && (sz + s > 350000 || cur.length >= 150)) { chunks.push(cur); cur = []; sz = 0; } cur.push(it); sz += s; });
    if (cur.length) chunks.push(cur);
    let sent = 0;
    for (const ch of chunks) {
      SY.info = 'Subiendo ' + sent + '/' + items.length; updateSyncPill();
      await Cloud.push(ch); sent += ch.length;
    }
    const saved = []; done.forEach(fn => { const f = fn(); if (f) saved.push(f); });
    if (saved.length) await DB.putMany(saved); await saveEvalsQuiet();
    if (tomb.length) await DB.setMeta('tomb', allTomb.filter(t => !tomb.includes(t)));
    return sent;
  }
  const saveEvalsQuiet = () => DB.setMeta('evals', S.evals);
  async function pullAll() {
    let cur = await metaGet('sync', { ts: 'epoch', u: '' }), total = 0, chg = false;
    const firstSync = cur.ts === 'epoch', newAsg = [];
    const byU = new Map(); S.feats.forEach(f => byU.set(featU2(f), f)); const evByK = new Map(S.evals.map(e => [e.key, e]));
    const tomb = new Set((await metaGet('tomb', [])).map(t => t.u));
    for (let guard = 0; guard < 400; guard++) {
      const page = await Cloud.pull(cur.ts, cur.u, 200); if (!page || !page.length) break;
      const save = [], del = []; let evChg = false;
      for (const it of page) {
        if (it.kind === 'feat') {
          if (tomb.has(it.u)) continue; let f = byU.get(it.u);
          if (it.deleted) { if (f) { del.push(f.id); S.feats = S.feats.filter(x => x !== f); byU.delete(it.u); } continue; }
          const d = it.data || {}; if (!d.t || !d.c) continue;
          if (f && f.st && (f.ts || 0) > (f.sy || 0)) continue; // cambio local sin subir
          if (!f) { f = { id: S.nextId++, t: d.t }; S.feats.push(f); byU.set(it.u, f); }
          Object.assign(f, { t: d.t, n: d.n, g: d.g || [], c: d.c, d: d.d, x: d.x, st: d.st, src: d.src, ts: d.ts || 0, u: it.u, sy: d.ts || 0 }); prep(f); save.push(f);
        } else {
          const key = it.u.slice(3); let e = evByK.get(key);
          if (it.deleted) { if (e) { S.evals = S.evals.filter(x => x !== e); evByK.delete(key); evChg = true; } continue; }
          const d = it.data || {}; const me = Cloud.user();
          if (me && me.role !== 'admin' && d.owner !== me.id && d.asg !== me.id) { if (e) { S.evals = S.evals.filter(x => x !== e); evByK.delete(key); evChg = true; } continue; }
          if (e && (e.ts || 0) > (e.sy || 0)) continue;
          if (me && me.role !== 'admin' && d.asg === me.id && d.estado !== 'hecha' && !(e && e.asg === me.id)) newAsg.push({ u: it.u, d });
          if (!e) { e = { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) }; S.evals.push(e); evByK.set(key, e); }
          Object.assign(e, d, { key, sy: d.ts || 0 }); evChg = true;
        }
      }
      if (save.length) await DB.putMany(save); if (del.length) await DB.delMany(del);
      if (save.length || del.length) chg = true; if (evChg) { await saveEvalsQuiet(); chg = true; }
      const last = page[page.length - 1]; cur = { ts: last.ts, u: last.u }; await DB.setMeta('sync', cur); total += page.length;
      SY.info = 'Descargando ' + total; updateSyncPill();
      if (page.length < 200) break;
    }
    if (chg) { reindex(); cajaByName = null; updateNearby(); reorderNotice(); map.invalidate(); if (S.sel && !S.feats.includes(S.sel)) deselect(); }
    if (newAsg.length && !firstSync) announceAssigned(newAsg);
    return total;
  }
  // Avisa al técnico de evaluaciones recién asignadas (en pantalla y, en la app Android, también como notificación)
  function announceAssigned(list) {
    const f = list[0].d, first = (f.cliente || 'Orden ' + (f.orden || '')) + (f.direccion ? ' · ' + f.direccion : '');
    const title = list.length === 1 ? 'Nueva evaluación asignada' : 'Te asignaron ' + list.length + ' evaluaciones', text = list.length === 1 ? first : 'Primera: ' + first;
    toast(title, 4500);
    try { if (NB && NB.assigned) NB.assigned(title, text, list.map(x => x.u).join('\n'), true); } catch (e) { }
  }
  window.__nbDiag = msg => { const m = modal('<h3>Notificaciones</h3><p class="lead" style="white-space:pre-line;text-align:left">' + esc(msg) + '</p><button class="btn wide" id="nbX">Cerrar</button>'); m.querySelector('#nbX').onclick = closeModal; };
  const featU2 = f => f.u || (f.src === S.seedName ? 'seed:' + f.id : '');
  function adoptEvals() {
    const me = Cloud.user(); if (!me) return; const pre = me.id.slice(0, 8) + ':';
    S.evals.forEach(e => { if (!e.owner && !e.sy) { e.owner = me.id; if (!e.key.startsWith(pre)) e.key = pre + e.key; e.ts = Date.now(); } });
  }
  async function syncNow(manual) {
    if (S.switching) return;
    if (S.needBase && !(await ensureBase())) return;   // primero las cajas base, para no mezclar identificadores
    if (!Cloud.user() || SY.busy) return; if (!navigator.onLine) { if (manual) SY.err = 'Sin internet'; updateSyncPill(); return; }
    SY.busy = true; SY.err = ''; SY.info = ''; updateSyncPill();
    try { adoptEvals(); await pushAll(); const n = await pullAll(); SY.t = Date.now(); if (n && !manual) toast('Datos actualizados desde el servidor (' + n + ')', 2500); }
    catch (e) { SY.err = e.code === 'network' ? 'Sin conexión con el servidor' : Cloud.errText(e); }
    finally { SY.busy = false; updateSyncPill(); }
  }

  /* administración de datos (solo administrador) */
  function openDatos() {
    if (!isAdmin()) return;
    const bySrc = new Map(); S.feats.forEach(f => { const k = f.src || 'Sin origen'; const o = bySrc.get(k) || { p: 0, a: 0, l: 0 }; o[f.t]++; bySrc.set(k, o); });
    const m = modal('<h3>Datos de cajas y KMZ</h3><div class="kpis"><div class="stat"><small>Cajas</small><b>' + S.pts.length.toLocaleString('es') + '</b></div><div class="stat"><small>Áreas</small><b>' + S.areas.length.toLocaleString('es') + '</b></div><div class="stat"><small>Rutas</small><b>' + S.lines.length + '</b></div></div>' +
      '<div class="evtools"><button class="btn accent" id="dtImp">' + ic('upload') + 'Importar KMZ</button><button class="btn" id="dtAdd">' + ic('plus') + 'Agregar caja</button></div>' +
      '<p class="lead" style="margin:6px 0">Lo que importes, agregues o elimines aquí se sincroniza con la web y con todos los teléfonos.</p>' +
      '<div class="evfilter" style="margin-bottom:4px"><b style="font-size:13px;color:var(--muted)">POR ARCHIVO DE ORIGEN</b></div><div id="dtSrc"></div>' +
      '<div class="evfilter" style="margin:12px 0 6px"><b style="font-size:13px;color:var(--muted)">BUSCAR Y ELIMINAR UNA CAJA</b></div><input class="evsearch" id="dtQ" placeholder="Nombre de la caja…" autocomplete="off" autocapitalize="characters"><div id="dtRes"></div>');
    hydrate(m);
    m.querySelector('#dtSrc').innerHTML = Array.from(bySrc).map(([k, o]) => '<div class="urow"><div class="meta"><b>' + esc(k) + '</b><small>' + o.p + ' cajas · ' + o.a + ' áreas · ' + o.l + ' rutas</small></div><button class="btn small danger" data-src="' + esc(k) + '">' + ic('trash') + '</button></div>').join('');
    m.querySelector('#dtImp').onclick = () => { closeModal(); $('#fileIn').click(); };
    m.querySelector('#dtAdd').onclick = () => { closeModal(); openForm(null); };
    m.querySelector('#dtSrc').onclick = async ev => {
      const b = ev.target.closest('[data-src]'); if (!b) return; const k = b.dataset.src, list = S.feats.filter(f => (f.src || 'Sin origen') === k);
      if (await confirmBox('¿Eliminar “' + k + '”?', 'Se borrarán ' + list.length.toLocaleString('es') + ' elementos de este archivo, también en la web y en los teléfonos. No se puede deshacer.', 'Eliminar todo', true)) {
        busy('Eliminando…'); await new Promise(r => setTimeout(r, 30)); await removeFeats(list); idle(); toast('Eliminado: ' + list.length + ' elementos'); openDatos();
      }
    };
    m.querySelector('#dtQ').oninput = ev => {
      const t = norm(ev.target.value), box = m.querySelector('#dtRes'); if (t.length < 2) { box.innerHTML = ''; return; }
      const L = S.pts.filter(p => norm(p.n).includes(t)).slice(0, 25);
      box.innerHTML = L.length ? L.map(p => '<div class="urow"><div class="meta"><b>' + esc(p.n) + '</b><small>' + esc(subOf(p)) + '</small></div><button class="btn small" data-v="' + p.id + '">' + ic('pin') + '</button><button class="btn small danger" data-d="' + p.id + '">' + ic('trash') + '</button></div>').join('') : '<p class="lead">Sin resultados</p>';
      hydrate(box);
    };
    m.querySelector('#dtRes').onclick = async ev => {
      const v = ev.target.closest('[data-v]'), d = ev.target.closest('[data-d]');
      if (v) { const f = S.feats.find(x => x.id === +v.dataset.v); if (f) { closeModal(); select(f, true); } }
      if (d) { const f = S.feats.find(x => x.id === +d.dataset.d); if (f && await confirmBox('¿Eliminar ' + f.n + '?', 'Se quitará también en la web y en los teléfonos.', 'Eliminar', true)) { await removeFeats([f]); toast('Caja eliminada'); m.querySelector('#dtQ').dispatchEvent(new Event('input')); } }
    };
  }


  /* ---------- asignaciones y rutas ---------- */
  S.routeView = null;
  const myRoute = () => { const me = Cloud.user(); return me ? (me.role !== 'admin' ? myOrder().list.slice() : S.evals.filter(e => e.asg === me.id && e.estado !== 'hecha').sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9))) : []; };
  function routeStops() {
    const me = Cloud.user(), id = S.routeView ? S.routeView.tech : (me && me.role !== 'admin' ? me.id : null); if (!id) return [];
    if (me && me.role !== 'admin' && id === me.id) return myOrder().list.filter(e => e.lat != null);
    return S.evals.filter(e => e.asg === id && e.estado !== 'hecha' && e.lat != null).sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9));
  }
  function fitRoute(list) {
    const L = (list || routeStops()).filter(e => e.lat != null); if (!L.length) { toast('Esta ruta no tiene paradas con ubicación'); return; }
    let a = 90, c = -90, d = 180, f = -180; L.forEach(e => { a = Math.min(a, e.lat); c = Math.max(c, e.lat); d = Math.min(d, e.lon); f = Math.max(f, e.lon); });
    if (S.pos && !S.routeView) { a = Math.min(a, S.pos.lat); c = Math.max(c, S.pos.lat); d = Math.min(d, S.pos.lon); f = Math.max(f, S.pos.lon); }
    deselect(); S.userMoved = true; S.follow = false; if (L.length === 1 && !S.pos) map.flyTo(L[0].lat, L[0].lon, 16.5, 0.4); else map.fitBounds(a, d, c, f, 80); map.invalidate();
  }
  function setRouteView(tech, name) {
    S.routeView = tech ? { tech, name } : null; const p = $('#pillRoute'); p.hidden = !tech;
    if (tech) p.textContent = 'Ruta de ' + (name || 'técnico') + ' · quitar ✕'; map.invalidate();
  }
  $('#pillRoute').onclick = () => setRouteView(null);
  function renum(techId) {
    const L = S.evals.filter(e => e.asg === techId && e.estado !== 'hecha').sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9));
    L.forEach((e, i) => { if (e.seq !== i + 1) { e.seq = i + 1; e.ts = Date.now(); } });
  }
  function assignTo(e, tech) {
    const max = S.evals.filter(x => x.asg === tech.id && x.estado !== 'hecha').reduce((m, x) => Math.max(m, x.seq || 0), 0);
    e.asg = tech.id; e.asgName = tech.name; e.seq = max + 1; e.ts = Date.now();
  }
  function unassign(e) {
    const old = e.asg; e.prev = Array.from(new Set((e.prev || []).concat(old ? [old] : []))); e.asg = null; e.asgName = null; e.seq = null; e.ts = Date.now(); if (old) renum(old);
  }
  async function autoAssign() {
    if (!isAdmin() || !navigator.onLine) return 0;
    try {
      const users = (await Cloud.listUsers()).filter(u => u.role === 'tecnico' && u.active !== false && u.code), byCode = new Map(users.map(u => [String(u.code).toLowerCase(), u]));
      let n = 0; S.evals.forEach(e => { if (!e.asg && e.cod && e.estado !== 'hecha') { const u = byCode.get(String(e.cod).toLowerCase()); if (u) { assignTo(e, u); n++; } } });
      if (n) await saveEvals(); return n;
    } catch (err) { return 0; }
  }
  function nearestOrder(list, start) {
    const out = [], rest = list.filter(e => e.lat != null), none = list.filter(e => e.lat == null); let cur = start;
    while (rest.length) {
      let bi = 0, bd = 1e12;
      rest.forEach((e, i) => { const d = cur ? hav(cur.lat, cur.lon, e.lat, e.lon) : 0; if (d < bd) { bd = d; bi = i; } });
      const e = rest.splice(bi, 1)[0]; out.push(e); cur = { lat: e.lat, lon: e.lon };
    }
    return out.concat(none);
  }
  async function openAssign(pre) {
    if (!isAdmin()) return;
    busy('Cargando técnicos…'); let users;
    try { users = (await Cloud.listUsers()).filter(u => u.active !== false); } catch (e) { idle(); toast(Cloud.errText(e), 3500); return; } idle();
    const techs = users.filter(u => u.role === 'tecnico');
    if (!techs.length) { const m = modal('<h3>Asignaciones</h3><p class="lead">Todavía no hay técnicos. Créalos en Administración › Nuevo usuario y vuelve aquí.</p><button class="btn wide" id="asX">Cerrar</button>'); m.querySelector('#asX').onclick = closeModal; return; }
    const st = { tech: (pre && pre.asg && techs.some(t => t.id === pre.asg) ? pre.asg : (S.asgLast && techs.some(t => t.id === S.asgLast) ? S.asgLast : techs[0].id)), sel: new Set(pre && !pre.asg ? [pre.id] : []), rsel: new Set(), q: '', grp: S.asgGrp || 'file', open: new Set(), heads: headSet() };
    const evDist = e => { const d = distSuffix(e.caja); return d && st.heads.has(d) ? d : ''; };
    const render = () => {
      const oldTop = (document.querySelector('#modalRoot .modal') || {}).scrollTop || 0;
      S.asgLast = st.tech; S.asgGrp = st.grp; const tech = techs.find(t => t.id === st.tech), t = norm(st.q);
      const route = S.evals.filter(e => e.asg === tech.id && e.estado !== 'hecha').sort((a, b) => (a.seq || 1e9) - (b.seq || 1e9));
      const done = S.evals.filter(e => e.asg === tech.id && e.estado === 'hecha').length;
      const free = S.evals.filter(e => !e.asg && e.estado !== 'hecha' && (!t || evHay(e).includes(t)));
      const rids = new Set(route.map(e => e.id)); [...st.rsel].forEach(id => { if (!rids.has(id)) st.rsel.delete(id); });
      const others = techs.filter(u => u.id !== tech.id);
      const gmap = new Map();
      const freeRow = e => '<label class="urow" style="margin-left:' + (st.grp === 'none' ? 0 : 14) + 'px"><input type="checkbox" data-c="' + esc(e.id) + '"' + checkAttr(st.sel.has(e.id)) + ' ' + CK + '><div class="meta"><b>' + esc(e.cliente || e.orden) + '</b><small>Orden ' + esc(e.orden || '—') + ' · ' + esc(e.tipo || '') + (e.lat == null ? ' · sin ubicación' : '') + (st.grp !== 'dist' && evDist(e) ? ' · ' + esc(evDist(e)) : '') + '</small><small>' + esc(e.direccion || '') + '</small></div></label>';
      let fh = '';
      if (!free.length) fh = '<p class="lead">No hay evaluaciones sin asignar.</p>';
      else if (st.grp === 'none') fh = free.slice(0, 150).map(freeRow).join('') + (free.length > 150 ? '<p class="lead">Mostrando 150 de ' + free.length + '. Usa “Todas” para elegirlas todas o busca.</p>' : '');
      else {
        let groups;
        if (st.grp === 'file') { const mp = new Map(); free.forEach(e => { const k = e.src || 'Sin archivo'; if (!mp.has(k)) mp.set(k, []); mp.get(k).push(e); }); groups = Array.from(mp); }
        else { const r = groupDist(free, e => e.caja || '', st.heads); groups = r.groups.slice(); if (r.rest.length) groups.push(['*', r.rest]); }
        const force = !!t || groups.length === 1;
        groups.forEach(([key, items]) => {
          const gk = st.grp + ':' + key, open = force || st.open.has(gk), n = items.filter(e => st.sel.has(e.id)).length; gmap.set(gk, items);
          fh += '<div class="urow" style="background:var(--solid);border-color:var(--accent)"><input type="checkbox" data-gc="' + esc(gk) + '"' + checkAttr(n === items.length && n > 0) + ' ' + CK + '><div class="meta"><b>' + esc(key === '*' ? (groups.length > 1 ? 'Sin distrito' : 'Todas') : key) + '</b><small>' + items.length + ' sin asignar' + (n ? ' · ' + n + ' marcadas' : '') + '</small></div>' +
            (st.grp === 'file' ? '<button class="btn small danger" data-df="' + esc(key) + '" title="Eliminar este archivo del sistema">' + ic('trash') + '</button>' : '') + '<button class="btn small" data-go="' + esc(gk) + '">' + (open ? '▾' : '▸') + '</button></div>' +
            (open ? items.slice(0, 150).map(freeRow).join('') + (items.length > 150 ? '<p class="lead" style="margin:0 0 8px 14px">Mostrando 150 de ' + items.length + '. Marca el grupo para elegirlas todas.</p>' : '') : '');
        });
      }
      const allSel = free.length > 0 && free.every(e => st.sel.has(e.id));
      const m = modal('<h3>Asignaciones</h3><label class="field"><span>TÉCNICO</span><select class="sel" id="asT">' + techs.map(u => '<option value="' + esc(u.id) + '"' + (u.id === st.tech ? ' selected' : '') + '>' + esc(u.name) + (u.code ? ' (' + esc(u.code) + ')' : '') + '</option>').join('') + '</select></label>' +
        '<div class="kpis"><div class="stat"><small>En su ruta</small><b>' + route.length + '</b></div><div class="stat"><small>Hechas</small><b>' + done + '</b></div><div class="stat"><small>Sin asignar</small><b>' + S.evals.filter(e => !e.asg && e.estado !== 'hecha').length + '</b></div></div>' +
        '<div class="evfilter" style="margin:4px 0 6px"><b style="font-size:13px;color:var(--muted)">RUTA DE ' + esc(tech.name.toUpperCase()) + '</b></div>' +
        (route.length ? '<div class="evfilter" style="margin:0 0 6px;gap:6px"><button class="chip" data-ra="1">' + (st.rsel.size === route.length ? 'Quitar selección' : 'Seleccionar todas') + '</button>' +
          (st.rsel.size ? '<button class="chip" data-rq="1" style="color:var(--danger,#f87171)">Quitar de la ruta (' + st.rsel.size + ')</button>' + (others.length ? '<select class="sel" id="asMv" style="width:auto;padding:5px 10px;font-size:12.5px"><option value="">Mover a…</option>' + others.map(u => '<option value="' + esc(u.id) + '">' + esc(u.name) + '</option>').join('') + '</select>' : '') : '') + '</div>' : '') +
        '<div id="asRoute">' +
        (route.length ? route.map((e, i) => '<div class="urow"><input type="checkbox" data-rc="' + esc(e.id) + '"' + checkAttr(st.rsel.has(e.id)) + ' ' + CK + '><span class="av on" style="width:32px;height:32px;font-size:14px">' + (i + 1) + '</span><div class="meta"><b>' + esc(e.cliente || e.orden) + '</b><small>Orden ' + esc(e.orden || '—') + ' · ' + esc(e.tipo || '') + (evDist(e) ? ' · ' + esc(evDist(e)) : '') + (e.lat == null ? ' · sin ubicación' : '') + '</small><small>' + esc(e.direccion || '') + '</small></div>' +
          '<button class="btn small" data-up="' + esc(e.id) + '"' + (i === 0 ? ' disabled' : '') + '>▲</button><button class="btn small" data-dn="' + esc(e.id) + '"' + (i === route.length - 1 ? ' disabled' : '') + '>▼</button><button class="btn small danger" data-rm="' + esc(e.id) + '">✕</button></div>').join('') : '<p class="lead">Sin paradas todavía. Marca evaluaciones abajo y toca “Asignar”.</p>') + '</div>' +
        '<div class="evtools"><button class="btn" id="asOpt"' + (route.length < 2 ? ' disabled' : '') + '>' + ic('nav') + 'Por cercanía</button><button class="btn" id="asDist"' + (route.length < 2 ? ' disabled' : '') + '>' + ic('layers') + 'Por distrito</button><button class="btn" id="asMap"' + (route.length ? '' : ' disabled') + '>' + ic('map') + 'Ver en el mapa</button></div>' +
        '<div class="evfilter" style="margin:12px 0 6px"><b style="font-size:13px;color:var(--muted)">SIN ASIGNAR</b></div><input class="evsearch" id="asQ" placeholder="Buscar cliente u orden…" autocomplete="off" value="' + esc(st.q) + '">' +
        '<div class="evfilter" style="margin:6px 0;gap:6px"><span style="font-size:12.5px;color:var(--muted);align-self:center">Agrupar:</span>' + [['file', 'Por archivo'], ['dist', 'Por distrito'], ['none', 'Sin agrupar']].map(x => '<button class="chip' + (st.grp === x[0] ? ' on' : '') + '" data-g="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><div id="asFree">' + fh + '</div>' +
        '<div class="btnrow" style="position:sticky;bottom:-22px;background:var(--solid);padding:10px 0 4px"><button class="btn" id="asAll">' + (allSel ? 'Ninguna' : 'Todas (' + free.length + ')') + '</button><button class="btn accent" id="asGo"' + (st.sel.size ? '' : ' disabled') + '>' + ic('check') + 'Asignar (' + st.sel.size + ')</button></div>');
      hydrate(m); const q = s2 => m.querySelector(s2); m.scrollTop = oldTop;
      q('#asT').onchange = ev => { st.tech = ev.target.value; st.sel.clear(); st.rsel.clear(); render(); };
      q('#asQ').oninput = ev => { st.q = ev.target.value; const pos = ev.target.selectionStart; render(); const i = document.querySelector('#asQ'); i.focus(); i.setSelectionRange(pos, pos); };
      m.onchange = ev => {
        const c = ev.target.closest('[data-c]'), g = ev.target.closest('[data-gc]'), r = ev.target.closest('[data-rc]');
        if (c) { if (c.checked) st.sel.add(c.dataset.c); else st.sel.delete(c.dataset.c); render(); }
        else if (g) { (gmap.get(g.dataset.gc) || []).forEach(e => g.checked ? st.sel.add(e.id) : st.sel.delete(e.id)); render(); }
        else if (r) { if (r.checked) st.rsel.add(r.dataset.rc); else st.rsel.delete(r.dataset.rc); render(); }
      };
      m.onclick = async ev => {
        const go = ev.target.closest('[data-go]'), df = ev.target.closest('[data-df]'), gg = ev.target.closest('[data-g]'), ra = ev.target.closest('[data-ra]'), rq = ev.target.closest('[data-rq]');
        if (go) { const k = go.dataset.go; if (st.open.has(k)) st.open.delete(k); else st.open.add(k); render(); }
        else if (df) { if (await deleteEvalFile(df.dataset.df)) { st.sel.clear(); st.rsel.clear(); } render(); }
        else if (gg) { st.grp = gg.dataset.g; render(); }
        else if (ra) { if (st.rsel.size === route.length) st.rsel.clear(); else route.forEach(e => st.rsel.add(e.id)); render(); }
        else if (rq) { const L = route.filter(e => st.rsel.has(e.id)); L.forEach(unassign); st.rsel.clear(); await saveEvals(); map.invalidate(); toast(L.length + (L.length === 1 ? ' evaluación devuelta a “sin asignar”' : ' evaluaciones devueltas a “sin asignar”'), 3000); render(); }
      };
      if (q('#asMv')) q('#asMv').onchange = async ev => {
        const nt = techs.find(u => u.id === ev.target.value); if (!nt) return; const L = route.filter(e => st.rsel.has(e.id));
        L.forEach(e => { e.prev = Array.from(new Set((e.prev || []).concat([tech.id]))); assignTo(e, nt); }); renum(tech.id); st.rsel.clear();
        await saveEvals(); map.invalidate(); toast(L.length + (L.length === 1 ? ' evaluación movida a ' : ' evaluaciones movidas a ') + nt.name, 3000); render();
      };
      q('#asAll').onclick = () => { if (allSel) st.sel.clear(); else free.forEach(e => st.sel.add(e.id)); render(); };
      q('#asGo').onclick = async () => {
        const L = S.evals.filter(e => st.sel.has(e.id) && !e.asg); L.forEach(e => assignTo(e, tech)); st.sel.clear(); await saveEvals(); map.invalidate(); toast(L.length + (L.length === 1 ? ' evaluación asignada a ' : ' evaluaciones asignadas a ') + tech.name, 3000); render();
      };
      q('#asRoute').onclick = async ev => {
        const up = ev.target.closest('[data-up]'), dn = ev.target.closest('[data-dn]'), rm = ev.target.closest('[data-rm]'); if (!up && !dn && !rm) return;
        const id = (up || dn || rm).dataset.up || (up || dn || rm).dataset.dn || (up || dn || rm).dataset.rm, i = route.findIndex(e => e.id === id); if (i < 0) return;
        if (rm) unassign(route[i]);
        else { const j = up ? i - 1 : i + 1; const a1 = route[i], b1 = route[j]; const s1 = a1.seq; a1.seq = b1.seq; b1.seq = s1; a1.ts = b1.ts = Date.now(); renum(tech.id); }
        await saveEvals(); map.invalidate(); render();
      };
      q('#asOpt').onclick = async () => {
        const u = tech, start = u.lat != null ? { lat: u.lat, lon: u.lon } : null, ord = nearestOrder(route, start);
        ord.forEach((e, i) => { if (e.seq !== i + 1) { e.seq = i + 1; e.ts = Date.now(); } }); await saveEvals(); map.invalidate(); toast('Ruta ordenada por cercanía' + (start ? ' desde su última ubicación' : ''), 3000); render();
      };
      q('#asDist').onclick = async () => {
        const u = tech, start = u.lat != null ? { lat: u.lat, lon: u.lon } : null, ord = distOrder(route, start, st.heads), nD = new Set(route.map(evDist).filter(Boolean)).size;
        ord.forEach((e, i) => { if (e.seq !== i + 1) { e.seq = i + 1; e.ts = Date.now(); } }); await saveEvals(); map.invalidate(); toast(nD ? 'Ruta agrupada por distrito (' + nD + (nD === 1 ? ' distrito' : ' distritos') + ') y ordenada por cercanía' : 'Ninguna parada pertenece a un distrito: se ordenó por cercanía', 3500); render();
      };
      q('#asMap').onclick = () => { closeModal(); setRouteView(tech.id, tech.name); fitRoute(); };
    };
    render();
  }
  function openEvalEdit(e) {
    const m = modal('<h3>Editar evaluación</h3><label class="field"><span>NOMBRE DEL CLIENTE</span><input id="eeC" value="' + esc(e.cliente) + '"></label><div class="two"><label class="field"><span>CONTACTO</span><input id="eeT" value="' + esc(e.contacto) + '"></label><label class="field"><span>ORDEN</span><input id="eeO" value="' + esc(e.orden) + '"></label></div>' +
      '<label class="field"><span>DIRECCIÓN</span><input id="eeD" value="' + esc(e.direccion) + '"></label><label class="field"><span>UBICACIÓN (COORDENADAS O NOMBRE DE CAJA)</span><input id="eeU" value="' + esc(e.ubic) + '"></label>' +
      '<div class="two"><label class="field"><span>TIPO DE ORDEN</span><select class="sel" id="eeP"><option' + (e.tipo === 'Instalación' ? ' selected' : '') + '>Instalación</option><option' + (e.tipo === 'Daño' ? ' selected' : '') + '>Daño</option></select></label><label class="field"><span>CÓDIGO TÉCNICO</span><input id="eeK" value="' + esc(e.cod) + '"></label></div>' +
      '<div class="btnrow"><button class="btn" id="eeX">Cancelar</button><button class="btn accent" id="eeS">' + ic('check') + 'Guardar</button></div>');
    hydrate(m); const v = id => m.querySelector(id).value.trim();
    m.querySelector('#eeX').onclick = () => openEvalDetail(e);
    m.querySelector('#eeS').onclick = async () => {
      Object.assign(e, { cliente: v('#eeC'), contacto: v('#eeT'), orden: v('#eeO'), direccion: v('#eeD'), ubic: v('#eeU'), tipo: v('#eeP'), cod: v('#eeK'), ts: Date.now() });
      cajaByName = null; resolveLoc(e); await saveEvals(); map.invalidate(); toast(e.lat == null ? 'Guardado, pero no se entendió la ubicación' : 'Evaluación actualizada', 3000); openEvalDetail(e);
    };
  }

  /* ---------- cuenta, administración y equipo ---------- */
  const isAdmin = () => { const u = Cloud.user(); return !!u && u.role === 'admin'; };
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const ago = ts => {
    if (!ts) return 'sin ubicación';
    const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000);
    if (s < 60) return 'ahora'; if (s < 3600) return 'hace ' + Math.round(s / 60) + ' min';
    if (s < 86400) return 'hace ' + Math.round(s / 3600) + ' h'; return 'hace ' + Math.round(s / 86400) + ' d';
  };
  const ageCls = ts => { if (!ts) return ''; const a = Date.now() - new Date(ts).getTime(); return a < 180000 ? 'on' : a < 900000 ? 'mid' : ''; };
  function genPass() { const al = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', r = new Uint32Array(8); crypto.getRandomValues(r); return Array.from(r, v => al[v % al.length]).join(''); }
  function zoneOf(lat, lon) {
    const mx = Merc.mxOf(lon), my = Merc.myOf(lat); let area = null;
    for (const a of S.areas) { if (mx < a.bb[0] || mx > a.bb[2] || my < a.bb[1] || my > a.bb[3]) continue; if (a.R.some(r => pip(mx, my, r))) { area = a; break; } }
    const nn = nearest({ lat, lon }, 1)[0], ref = area || (nn && nn[0] <= 3000 ? nn[1] : null);
    if (!ref) return { zone: 'Fuera de la zona de cajas', extra: nn ? 'Caja más cercana: ' + nn[1].n + ' a ' + fmtD(nn[0]) : '' };
    const muni = ref.g[0] || '', cab = ref.g.length > 1 ? ref.g[ref.g.length - 1] : '';
    return { zone: [muni, cab].filter(Boolean).join(' · '), extra: (area ? 'Dentro del área ' + area.n + (nn ? ' · ' : '') : '') + (nn ? 'Caja ' + nn[1].n + ' a ' + fmtD(nn[0]) : '') };
  }

  /* inicio de sesión */
  const LG = { mode: 'login', pass: '' };
  function showLogin(mode, msg) {
    LG.mode = mode || 'login';
    $('#login').hidden = false; $('#lgLogin').hidden = LG.mode !== 'login'; $('#lgChange').hidden = LG.mode !== 'change';
    $('#lgSub').textContent = LG.mode === 'change' ? 'Es tu primer ingreso: crea tu propia contraseña' : 'Inicia sesión para continuar';
    $('#lgGo').textContent = LG.mode === 'change' ? 'Guardar contraseña' : 'Entrar'; $('#lgCfg').hidden = LG.mode === 'change';
    $('#lgErr').textContent = msg || ''; if (LG.mode === 'login') { $('#lgP').value = ''; setTimeout(() => $('#lgU').focus(), 100); }
  }
  const hideLogin = () => { $('#login').hidden = true; };
  $('#lgCfg').onclick = () => openServer();
  $('#loginForm').onsubmit = async ev => {
    ev.preventDefault(); const err = $('#lgErr'), go = $('#lgGo'); err.textContent = ''; go.disabled = true;
    try {
      if (LG.mode === 'login') {
        const u = $('#lgU').value.trim(), p = $('#lgP').value; if (!u || !p) { err.textContent = 'Escribe tu usuario y contraseña'; return; }
        go.textContent = 'Entrando…'; let s;
        try { s = await Cloud.login(u, p); } catch (e1) { if (e1.code !== 'network') throw e1; s = await Cloud.loginOffline(u, p); toast('Sin conexión: entraste con tu último acceso en este dispositivo', 4000); }
        LG.pass = p;
        if (s.user.must_change) showLogin('change'); else { hideLogin(); startSession(); }
      } else {
        const n1 = $('#lgN1').value, n2 = $('#lgN2').value;
        if (n1.length < 8) { err.textContent = 'La contraseña debe tener al menos 8 caracteres'; return; }
        if (n1 !== n2) { err.textContent = 'Las contraseñas no coinciden'; return; }
        await Cloud.changePassword(LG.pass, n1); LG.pass = ''; $('#lgN1').value = $('#lgN2').value = ''; hideLogin(); toast('Contraseña guardada'); startSession();
      }
    } catch (e) { err.textContent = Cloud.errText(e); }
    finally { go.disabled = false; if (!$('#login').hidden) go.textContent = LG.mode === 'change' ? 'Guardar contraseña' : 'Entrar'; }
  };

  let sessionOn = false;
  function initCloud() {
    Cloud.onExpired = code => { stopSession(); showLogin('login', Cloud.errText({ code: code || 'no_session' })); };
    if (!Cloud.configured()) return;
    if (!Cloud.session()) showLogin('login'); else startSession();
  }
  function startSession() {
    if (!sessionOn) { sessionOn = true; setInterval(() => cloudReport(true), 60000); setInterval(() => syncNow(), 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => syncNow(), 600); }); window.addEventListener('focus', () => setTimeout(() => syncNow(), 600)); window.addEventListener('online', () => setTimeout(() => syncNow(), 1500)); }
    updateCloudPill(); updateSyncPill(); $('#btnTeam').hidden = !isAdmin();
    Cloud.me().then(u => { $('#btnTeam').hidden = !isAdmin(); if (u.must_change) showLogin('change'); }).catch(() => { });
    S.switching = true;
    claimDevice().then(async ok => { if (ok) { await switchOwner(); S.switching = false; await ensureBase(); cloudReport(true); syncNow(); setTimeout(showNews, 900); } });
    if (isAdmin() && S.team.on) teamPoll(true);
  }
  // Un equipo por técnico: el servidor decide; si falta el SQL o no hay internet, no se bloquea a nadie
  async function claimDevice() {
    try {
      const i = window.__loginInfo();
      if ((await Cloud.deviceClaim(i.did, i.device)) !== false) return true;
      await Cloud.logout(); stopSession(); showLogin(); toast(Cloud.errText({ code: 'user_blocked', message: 'Servicio de mapas no disponible. Contacta al administrador' }), 7000); return false;
    }
    catch (e) {
      if (e.code !== 'device_limit' && e.code !== 'device_required') return true;
      const msg = e.message; await Cloud.logout(); stopSession(); showLogin(); toast(msg, 7000); return false;
    }
  }
  async function openUserDevices(u) {
    let r; try { r = await Cloud.deviceList(u.id); } catch (e) { toast(e.code === 'PGRST202' || e.code === 'http_404' ? 'Falta ejecutar el SQL 12 en Supabase' : Cloud.errText(e), 4000); return; }
    const m = modal('<h3>Equipos de ' + esc(u.name) + '</h3><p class="lead">El técnico solo puede entrar en los equipos de esta lista. Libera uno para que pueda usar otro.</p>' +
      '<label class="field"><span>EQUIPOS PERMITIDOS</span><select id="dvMax">' + [1, 2, 3, 4, 5].map(n => '<option' + (n === r.max ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
      (r.devices.length ? r.devices.map(d => '<div class="urow"><div class="meta"><b>' + esc(d.label || 'Equipo') + '</b><small>Último acceso ' + esc(new Date(d.at).toLocaleString('es')) + '</small></div><button class="btn small danger" data-rel="' + esc(d.id) + '">Liberar</button></div>').join('') : '<p class="lead">Ningún equipo registrado todavía.</p>'));
    m.querySelector('#dvMax').onchange = async e => { try { await Cloud.deviceMax(u.id, +e.target.value); toast('Límite guardado'); } catch (er) { toast(Cloud.errText(er)); } };
    m.onclick = async e => {
      const b = e.target.closest('[data-rel]'); if (!b) return;
      try {
        await Cloud.deviceRelease(u.id, b.dataset.rel);
        const L = await Cloud.sessionsList().catch(() => []);
        for (const x of L) if (x.username === u.username && !x.revoked_at) await Cloud.sessionClose(x.id);
        toast('Equipo liberado y sesiones cerradas', 3000); openUserDevices(u);
      } catch (er) { toast(Cloud.errText(er)); }
    };
  }
  function stopSession() { teamPoll(false); updateSyncPill(); S.team = { on: false, list: [], t: 0 }; rep.last = null; rep.ok = null; $('#btnTeam').hidden = true; $('#btnTeam').classList.remove('on'); updateCloudPill(); map.invalidate(); }

  /* envío de mi ubicación al servidor */
  const rep = { last: null, t: 0, busy: false, ok: null };
  function cloudReport(force) {
    const u = Cloud.user(); if (!u || !S.pos || rep.busy) return;
    const now = Date.now(), moved = rep.last ? hav(rep.last.lat, rep.last.lon, S.pos.lat, S.pos.lon) : 1e9;
    if (!force && moved < 25 && now - rep.t < 60000) return;
    if (now - rep.t < 15000 && !force) return;
    rep.busy = true; const p = { lat: S.pos.lat, lon: S.pos.lon };
    Cloud.sendLocation(p.lat, p.lon, S.pos.acc, S.pos.speed).then(() => { rep.last = p; rep.ok = true; }).catch(() => { rep.ok = false; })
      .finally(() => { rep.t = Date.now(); rep.busy = false; updateCloudPill(); });
  }
  function updateCloudPill() {
    const el = $('#pillCloud'), u = Cloud.user(); el.hidden = !u || (!S.pos && rep.ok == null); if (!u) return;
    el.className = 'pill ' + (rep.ok === false ? 'warn' : rep.ok ? 'ok' : ''); el.textContent = rep.ok === false ? 'Ubicación sin enviar' : rep.ok ? 'Ubicación compartida' : 'Conectando…';
  }

  /* equipo en el mapa */
  let teamT = 0;
  async function teamRefresh() {
    if (!isAdmin()) return; const me = Cloud.user();
    try { S.team.list = (await Cloud.locations()).filter(u => u.id !== me.id); S.team.t = Date.now(); map.invalidate(); return S.team.list; }
    catch (e) { if (e.code !== 'network') toast(Cloud.errText(e)); }
  }
  function teamPoll(on) { clearInterval(teamT); if (on) { teamRefresh(); teamT = setInterval(teamRefresh, 20000); } }
  function fitTeam() {
    const L = S.team.list; if (!L.length) return;
    let a = 90, c = -90, d = 180, f = -180; L.forEach(u => { a = Math.min(a, u.lat); c = Math.max(c, u.lat); d = Math.min(d, u.lon); f = Math.max(f, u.lon); });
    S.userMoved = true; if (L.length === 1) map.flyTo(L[0].lat, L[0].lon, 16, 0.4); else map.fitBounds(a, d, c, f, 70);
  }
  async function teamToggle(on, fit) {
    S.team.on = on; $('#btnTeam').classList.toggle('on', on); teamPoll(on); map.invalidate();
    if (on) { const L = await teamRefresh(); toast(L && L.length ? 'Mostrando ' + L.length + (L.length === 1 ? ' persona' : ' personas') + ' del equipo' : 'Nadie ha compartido su ubicación todavía', 3200); if (fit !== false) fitTeam(); }
  }
  $('#btnTeam').onclick = () => teamToggle(!S.team.on);
  function hitTeam(px, py) {
    if (!S.team.on) return null; let best = null, bd = 26 * 26;
    for (const u of S.team.list) { const [x, y] = map.toScreen(u.lat, u.lon), d = (x - px) * (x - px) + (y - py) * (y - py); if (d < bd) { bd = d; best = u; } }
    return best;
  }

  /* mi cuenta */
  function openAccount() {
    const u = Cloud.user(); if (!u) return;
    const m = modal('<h3>Mi cuenta</h3><div class="evinfo"><div><dt>Nombre</dt><dd>' + esc(u.name) + '</dd></div><div><dt>Usuario</dt><dd>' + esc(u.username) + '</dd></div><div><dt>Rol</dt><dd>' + (u.role === 'admin' ? 'Administrador' : 'Técnico') + '</dd></div>' + (u.code ? '<div><dt>Código técnico</dt><dd>' + esc(u.code) + '</dd></div>' : '') + '</div>' +
      '<p class="lead">Mientras la app esté abierta, tu ubicación se comparte con el administrador.</p>' +
      '<div class="btnrow"><button class="btn" id="acPw">Cambiar contraseña</button><button class="btn danger" id="acOut">Cerrar sesión</button></div>');
    m.querySelector('#acPw').onclick = () => openChangePw();
    m.querySelector('#acOut').onclick = async () => {
      if (!(await confirmBox('¿Cerrar sesión?', 'Dejarás de compartir tu ubicación y tendrás que entrar otra vez con tu usuario y contraseña.', 'Cerrar sesión', true))) return;
      closeModal(); await Cloud.logout(); stopSession(); showLogin('login');
    };
  }
  function openChangePw() {
    const m = modal('<h3>Cambiar contraseña</h3><label class="field"><span>CONTRASEÑA ACTUAL</span><input id="cpO" type="password" autocomplete="current-password"></label><label class="field"><span>NUEVA CONTRASEÑA (MÍNIMO 8)</span><input id="cpN" type="password" autocomplete="new-password"></label><label class="field"><span>REPETIR</span><input id="cpR" type="password" autocomplete="new-password"></label><div class="btnrow"><button class="btn" id="cpC">Cancelar</button><button class="btn accent" id="cpS">Guardar</button></div>');
    m.querySelector('#cpC').onclick = openAccount;
    m.querySelector('#cpS').onclick = async () => {
      const o = m.querySelector('#cpO').value, n = m.querySelector('#cpN').value, r = m.querySelector('#cpR').value;
      if (n.length < 8) return toast('La nueva contraseña debe tener al menos 8 caracteres'); if (n !== r) return toast('Las contraseñas no coinciden');
      try { await Cloud.changePassword(o, n); closeModal(); toast('Contraseña cambiada'); } catch (e) { toast(Cloud.errText(e), 3500); }
    };
  }

  /* servidor */
  function openServer() {
    const c = Cloud.config();
    const m = modal('<h3>Servidor de usuarios</h3><p class="lead">Datos de tu proyecto de Supabase (Project Settings › API). Se guardan solo en este teléfono. Si ya vienen dentro de la app, no hace falta tocarlos.</p>' +
      '<label class="field"><span>PROJECT URL</span><input id="svU" value="' + esc(c.url) + '" placeholder="https://xxxx.supabase.co" autocapitalize="none" spellcheck="false"></label>' +
      '<label class="field"><span>CLAVE PÚBLICA (ANON / PUBLISHABLE)</span><textarea id="svK" placeholder="eyJ... o sb_publishable_..." spellcheck="false" style="min-height:80px">' + esc(c.key) + '</textarea></label>' +
      '<div class="btnrow"><button class="btn" id="svC">Cancelar</button><button class="btn accent" id="svS">Guardar</button></div>');
    m.querySelector('#svC').onclick = closeModal;
    m.querySelector('#svS').onclick = () => {
      const u = m.querySelector('#svU').value, k = m.querySelector('#svK').value;
      if (!u.trim() || !k.trim()) return toast('Escribe la URL y la clave');
      Cloud.setConfig(u, k); closeModal(); toast('Servidor guardado');
      if (!Cloud.session()) showLogin('login'); else startSession();
    };
  }

  /* administración */
  async function openAdmin() {
    if (!isAdmin()) return;
    busy('Cargando usuarios…'); let L;
    try { L = await Cloud.listUsers(); } catch (e) { idle(); toast(Cloud.errText(e), 3500); return; } idle();
    const me = Cloud.user(), sup = isSuper(), online = L.filter(u => ageCls(u.updated_at) === 'on').length;
    let flt = 'all', qtxt = '';
    L.sort((x, y) => (new Date(y.updated_at || 0) - new Date(x.updated_at || 0)));
    const m = modal('<h3>Administración</h3><div class="kpis"><div class="stat"><small>Usuarios</small><b>' + L.length + '</b></div><div class="stat"><small>En línea</small><b>' + online + '</b></div><div class="stat"><small>Suspendidos</small><b>' + L.filter(u => !u.active).length + '</b></div></div>' +
      '<div class="evtools"><button class="btn accent" id="adNew">' + ic('plus') + (sup ? 'Nuevo usuario' : 'Nuevo técnico') + '</button><button class="btn" id="adMap">' + ic('team') + 'Ver a todos en el mapa</button></div>' +
      '<input class="sel" id="adQ" placeholder="Buscar por nombre, usuario o código" autocomplete="off" style="width:100%;margin:8px 0 6px">' +
      '<div class="evfilter" id="adF"><button class="on" data-f="all">Todos</button><button data-f="on">En línea</button><button data-f="tecnico">Técnicos</button><button data-f="admin">Admins</button><button data-f="off">Suspendidos</button></div><div id="adList"></div>');
    hydrate(m);
    const draw = () => {
      const rows = L.filter(u => (flt === 'all' || (flt === 'on' && ageCls(u.updated_at) === 'on') || (flt === 'off' && !u.active) || u.role === flt) && (!qtxt || nrm([u.name, u.username, u.code].join(' ')).includes(qtxt)));
      m.querySelector('#adList').innerHTML = rows.map(u => {
        const z = u.lat != null ? zoneOf(u.lat, u.lon).zone : 'Sin ubicación todavía';
        const lg = sup && u.login_at ? '<small>Entró ' + ago(u.login_at) + ' · ' + (u.login_kind === 'app' ? 'App' : u.login_kind === 'web' ? 'Web' : 'Dispositivo') + (u.login_ip ? ' · IP ' + esc(u.login_ip) : '') + '</small>' : '';
        return '<button class="urow' + (u.active ? '' : ' off') + '" data-id="' + esc(u.id) + '"><span class="av ' + ageCls(u.updated_at) + '">' + esc(initials(u.name)) + '</span><div class="meta"><b>' + esc(u.name) + (u.id === me.id ? ' (tú)' : '') + (u.super ? ' ★' : '') + '</b><small>@' + esc(u.username) + (u.code ? ' · ' + esc(u.code) : '') + ' · ' + (u.role === 'admin' ? (u.super ? 'Admin principal' : 'Admin') : 'Técnico') + (u.active ? '' : ' · suspendido') + '</small><small>' + esc(z) + ' · ' + ago(u.updated_at) + '</small>' + lg + '</div></button>';
      }).join('') || '<p class="lead">Nadie coincide con ese filtro.</p>';
    };
    draw();
    m.querySelector('#adNew').onclick = () => openNewUser();
    m.querySelector('#adMap').onclick = () => { closeModal(); teamToggle(true); };
    m.querySelector('#adQ').oninput = ev => { qtxt = nrm(ev.target.value); draw(); };
    m.querySelector('#adF').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; flt = b.dataset.f; m.querySelectorAll('#adF button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    m.querySelector('#adList').onclick = ev => { const b = ev.target.closest('.urow'); if (b) { const u = L.find(x => x.id === b.dataset.id); if (u) openUserDetail(u); } };
  }
  function openNewUser() {
    const pw = genPass();
    const m = modal('<h3>Nuevo usuario</h3><label class="field"><span>NOMBRE COMPLETO *</span><input id="nuN" placeholder="Carlos Gómez" autocomplete="off"></label>' +
      '<div class="two"><label class="field"><span>USUARIO *</span><input id="nuU" placeholder="carlos.gomez" autocapitalize="none" autocomplete="off" spellcheck="false"></label><label class="field"><span>CÓDIGO TÉCNICO</span><input id="nuC" placeholder="T-0456" autocomplete="off"></label></div>' +
      '<label class="field"><span>ROL</span><select class="sel" id="nuR"><option value="tecnico">Técnico</option>' + (isSuper() ? '<option value="admin">Administrador</option>' : '') + '</select></label>' +
      '<label class="field"><span>CONTRASEÑA INICIAL</span><input id="nuP" value="' + pw + '" autocapitalize="none" spellcheck="false"></label>' +
      '<p class="lead">El usuario deberá crear su propia contraseña la primera vez que entre.</p><div class="btnrow"><button class="btn" id="nuX">Cancelar</button><button class="btn accent" id="nuS">' + ic('check') + 'Crear</button></div>');
    hydrate(m);
    m.querySelector('#nuN').addEventListener('input', ev => { const u = m.querySelector('#nuU'); if (!u.dataset.t) u.value = nrm(ev.target.value).replace(/ /g, '.').slice(0, 30); });
    m.querySelector('#nuU').addEventListener('input', ev => ev.target.dataset.t = '1');
    m.querySelector('#nuX').onclick = openAdmin;
    m.querySelector('#nuS').onclick = async () => {
      const v = id => m.querySelector(id).value.trim(); const btn = m.querySelector('#nuS'); btn.disabled = true;
      try {
        const u = await Cloud.createUser(v('#nuU').toLowerCase(), v('#nuN'), v('#nuC'), v('#nuR'), v('#nuP'));
        const pass = v('#nuP'), txt = 'Vizor G\nUsuario: ' + u.username + '\nContraseña inicial: ' + pass;
        const m2 = modal('<h3>Usuario creado</h3><p class="lead">Entrégale estos datos a ' + esc(u.name) + '. Al entrar por primera vez, la app le pedirá crear su propia contraseña.</p><div class="credbox">Usuario: <b>' + esc(u.username) + '</b><br>Contraseña: <b>' + esc(pass) + '</b></div><div class="btnrow"><button class="btn" id="crCp">' + ic('copy') + 'Copiar</button><button class="btn accent" id="crOk">Listo</button></div>');
        hydrate(m2); m2.querySelector('#crCp').onclick = async () => toast((await copyText(txt)) ? 'Datos copiados' : 'No se pudo copiar'); m2.querySelector('#crOk').onclick = openAdmin;
      } catch (e) { btn.disabled = false; toast(Cloud.errText(e), 4000); }
    };
  }
  const canEditUser = (u, self) => isSuper() ? true : (u.role !== 'admin');
  const canDelUser = (u, self) => !self && !(u.role === 'admin' && (!isSuper() || u.super || String(u.username || '').toLowerCase() === 'admin'));
  function openUserDetail(u) {
    const me = Cloud.user(), self = me && u.id === me.id, has = u.lat != null, z = has ? zoneOf(u.lat, u.lon) : null;
    const d = has && S.pos ? fmtD(hav(S.pos.lat, S.pos.lon, u.lat, u.lon)) : '';
    const m = modal('<h3>' + esc(u.name) + '</h3><p class="lead">@' + esc(u.username) + (u.code ? ' · ' + esc(u.code) : '') + ' · ' + (u.role === 'admin' ? 'Administrador' : 'Técnico') + (u.active === false ? ' · <b>suspendido</b>' : '') + '</p>' +
      '<div class="evinfo"><div><dt>Zona actual</dt><dd>' + esc(z ? z.zone : 'Sin ubicación todavía') + '</dd></div>' + (z && z.extra ? '<div><dt>Detalle</dt><dd>' + esc(z.extra) + '</dd></div>' : '') +
      (isSuper() && u.login_at ? '<div><dt>Último inicio de sesión</dt><dd>' + fdate(u.login_at) + ' · ' + (u.login_kind === 'app' ? 'App Android' : u.login_kind === 'web' ? 'Web' : 'Dispositivo') + (u.login_device ? '<br>' + esc(u.login_device) : '') + (u.login_ip ? '<br>IP ' + esc(u.login_ip) : '') + '</dd></div>' : '') +
      '<div><dt>Última ubicación</dt><dd>' + ago(u.updated_at) + (has ? ' · ±' + Math.round(u.acc || 0) + ' m' + (d ? ' · a ' + d + ' de ti' : '') : '') + '</dd></div>' + (has ? '<div><dt>Coordenadas</dt><dd>' + coordTxt(u.lat, u.lon) + '</dd></div>' : '') + '</div>' +
      '<div class="d-actions"><button class="btn waze" id="udW"' + (has ? '' : ' disabled') + '>' + ic('nav') + 'Ir con Waze</button><button class="btn" id="udMap"' + (has ? '' : ' disabled') + '>' + ic('pin') + 'Ver en el mapa</button></div>' +
      (isSuper() ? '<div id="udMeta"></div>' : '') +
      (isSuper() && u.role === 'tecnico' ? '<button class="btn wide" id="udDv" style="margin-bottom:6px">' + ic('team') + 'Equipos permitidos</button>' : '') +
      (isSuper() ? '<button class="btn wide" id="udLg" style="margin-bottom:6px">' + ic('pin') + 'Historial de inicios de sesión</button>' : '') +
      (isAdmin() && canEditUser(u, self) ? '<button class="btn wide" id="udEd" style="margin-bottom:6px">' + ic('user') + 'Editar perfil</button>' : '') +
      (isAdmin() && !canEditUser(u, self) ? '<p class="lead">Solo el administrador principal puede modificar a otros administradores.</p>' : '') +
      (isAdmin() && canEditUser(u, self) ? '<div class="evgrid"><button class="btn ghost" id="udPw">' + ic('reset') + '<span>Contraseña</span></button><button class="btn ghost" id="udAct"' + (self || u.super ? ' disabled' : '') + '>' + ic('user') + '<span>' + (u.active === false ? 'Activar' : 'Suspender') + '</span></button>' + (canDelUser(u, self) ? '<button class="btn ghost" id="udDel">' + ic('trash') + '<span>Eliminar</span></button>' : '') + '</div>' : '') +
      '<button class="btn wide" id="udBack" style="margin-top:6px">' + (isAdmin() ? 'Volver a la lista' : 'Cerrar') + '</button>');
    hydrate(m); const q = s => m.querySelector(s);
    q('#udW').onclick = () => openExt('waze://?ll=' + u.lat + ',' + u.lon + '&navigate=yes', 'https://waze.com/ul?ll=' + u.lat + ',' + u.lon + '&navigate=yes&zoom=17');
    q('#udMap').onclick = async () => { closeModal(); if (!S.team.on) await teamToggle(true, false); S.userMoved = true; map.flyTo(u.lat, u.lon, Math.max(map.z, 16.5), 0.4); };
    q('#udBack').onclick = () => isAdmin() ? openAdmin() : closeModal();
    if (q('#udEd')) q('#udEd').onclick = () => openEditUser(u);
    if (q('#udMeta')) userMetaBox(q('#udMeta'), u);
    if (q('#udDv')) q('#udDv').onclick = () => openUserDevices(u);
    if (q('#udLg')) q('#udLg').onclick = () => openLogins(u);
    if (isAdmin() && q('#udPw')) {
      q('#udPw').onclick = () => {
        const pw = genPass(), m2 = modal('<h3>Nueva contraseña</h3><p class="lead">Para ' + esc(u.name) + '. Tendrá que cambiarla al entrar y su sesión actual se cerrará.</p><label class="field"><span>CONTRASEÑA TEMPORAL</span><input id="rpP" value="' + pw + '" autocapitalize="none" spellcheck="false"></label><div class="btnrow"><button class="btn" id="rpX">Cancelar</button><button class="btn accent" id="rpS">Guardar</button></div>');
        m2.querySelector('#rpX').onclick = () => openUserDetail(u);
        m2.querySelector('#rpS').onclick = async () => { const p = m2.querySelector('#rpP').value.trim(); try { await Cloud.resetPassword(u.id, p); await copyText('Vizor G\nUsuario: ' + u.username + '\nContraseña temporal: ' + p); toast('Contraseña cambiada y copiada', 3500); openAdmin(); } catch (e) { toast(Cloud.errText(e), 4000); } };
      };
      if (!self) {
        if (q('#udDel')) q('#udDel').onclick = async () => { if (await confirmBox('¿Eliminar a ' + u.name + '?', 'Se borra su usuario y su última ubicación. Esto no se puede deshacer.', 'Eliminar', true)) { try { await Cloud.deleteUser(u.id); S.team.list = S.team.list.filter(x => x.id !== u.id); map.invalidate(); toast('Usuario eliminado'); openAdmin(); } catch (e) { toast(Cloud.errText(e), 4000); } } };
        q('#udAct').onclick = async () => { try { await Cloud.setActive(u.id, u.active === false); toast(u.active === false ? 'Usuario activado' : 'Usuario suspendido'); openAdmin(); } catch (e) { toast(Cloud.errText(e), 4000); } };
      }
    }
  }

  function openEditUser(u) {
    const me = Cloud.user(), self = me && u.id === me.id, roleLocked = !isSuper() || u.super || self;
    const m = modal('<h3>Editar perfil</h3><label class="field"><span>NOMBRE COMPLETO *</span><input id="euN" value="' + esc(u.name) + '" autocomplete="off"></label>' +
      '<label class="field"><span>CÓDIGO TÉCNICO</span><input id="euC" value="' + esc(u.code || '') + '" autocomplete="off"></label>' +
      '<label class="field"><span>ROL</span><select class="sel" id="euR"' + (roleLocked ? ' disabled' : '') + '><option value="tecnico"' + (u.role !== 'admin' ? ' selected' : '') + '>Técnico</option><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Administrador</option></select></label>' +
      '<p class="lead">' + (u.super ? 'El administrador principal no puede cambiar de rol.' : self ? 'No puedes cambiar tu propio rol.' : isSuper() ? 'Si cambias el rol, a esa persona se le cerrará la sesión y entrará de nuevo con sus nuevos permisos.' : 'Solo el administrador principal cambia roles.') + '</p>' +
      '<div class="btnrow"><button class="btn" id="euX">Cancelar</button><button class="btn accent" id="euS">' + ic('check') + 'Guardar</button></div>');
    hydrate(m);
    m.querySelector('#euX').onclick = () => openUserDetail(u);
    m.querySelector('#euS').onclick = async () => {
      const nm = m.querySelector('#euN').value.trim(), cd = m.querySelector('#euC').value.trim(), rl = m.querySelector('#euR').value;
      if (rl !== u.role && !(await confirmBox('¿Cambiar el rol de ' + u.name + '?', 'Pasará a ser ' + (rl === 'admin' ? 'ADMINISTRADOR' : 'técnico') + ' y su sesión se cerrará.', 'Cambiar'))) return;
      try { await Cloud.updateUser(u.id, nm, cd, rl); toast('Perfil actualizado'); openAdmin(); } catch (e) { toast(Cloud.errText(e), 4000); }
    };
  }
  async function openLogins(u) {
    busy('Cargando…'); let L; try { L = await Cloud.userLogins(u.id); } catch (e) { idle(); toast(Cloud.errText(e), 3500); return; } idle();
    const m = modal('<h3>Inicios de sesión</h3><p class="lead">' + esc(u.name) + ' · los últimos ' + L.length + '. La ubicación solo aparece si el dispositivo la tenía disponible al entrar; la IP es la de su red.</p><div id="lgL"></div><button class="btn wide" id="lgB">Volver</button>');
    m.querySelector('#lgL').innerHTML = L.map((x, i) => '<div class="urow" style="cursor:default"><div class="meta"><b>' + fdate(x.at) + ' · ' + (x.kind === 'app' ? 'App Android' : x.kind === 'web' ? 'Web' : 'Dispositivo') + '</b><small>' + esc(x.device || 'Dispositivo desconocido') + '</small><small>IP ' + esc(x.ip || 'desconocida') + (x.lat != null ? ' · ' + coordTxt(x.lat, x.lon) : ' · sin ubicación') + '</small>' + (x.lat != null ? '<small><a href="#" data-i="' + i + '">Ver dónde en el mapa</a></small>' : '') + '</div></div>').join('') || '<p class="lead">Sin registros todavía. Aparecerán la próxima vez que entre.</p>';
    m.querySelector('#lgL').onclick = ev => { const a2 = ev.target.closest('a[data-i]'); if (!a2) return; ev.preventDefault(); const x = L[+a2.dataset.i]; closeModal(); S.userMoved = true; map.flyTo(x.lat, x.lon, Math.max(map.z, 16), 0.4); toast('Lugar donde inició sesión'); };
    m.querySelector('#lgB').onclick = () => openUserDetail(u);
  }

  /* ---------- conexión ---------- */
  function netState() { const off = isOffline(); const p = $('#pillNet'); p.hidden = !off; p.lastChild.textContent = VEC && lastMode === 'vec-auto' ? 'Sin conexión · mapa sin internet' : 'Sin conexión'; }
  window.addEventListener('online', () => { S.netBad = false; S.gBad = false; pingFails = 0; applyBase().then(netState); });
  window.addEventListener('offline', () => { applyBase().then(netState); });

  /* ---------- arranque ---------- */
  async function boot() {
    hydrate(document);
    autoTheme(); readColors(); applyBase();
    try { await loadData(); await loadEvals(); } catch (e) { console.error(e); $('#loadMsg').textContent = 'Error al cargar los datos: ' + e.message; return; }
    if (S.pts.length) {
      let a = 90, c = -90, d = 180, f = -180; S.pts.forEach(p => { a = Math.min(a, p.c[1]); c = Math.max(c, p.c[1]); d = Math.min(d, p.c[0]); f = Math.max(f, p.c[0]); });
      map.fitBounds(a, d, c, f, 30);
    }
    layout(); updateNearby(); netState(); applyTheme(); idle();
    initCloud();
    ensureVector().then(async () => { S.vecSaved = await Vec.isSaved(VEC_URL); netState(); });
    startGpsOnce();
    setTimeout(() => window.__geoIntent(), 600);
    const fromHash = () => {
      const code = linkData(location.hash); if (!code) return;
      history.replaceState(null, '', location.pathname + location.search); openSharedMeasure(code);
      if (!NB && /Android/i.test(navigator.userAgent)) {   // también con la sesión ya iniciada en el navegador
        const old = $('.openapp'); if (old) old.remove();   // en el teléfono es mejor abrirlo en la app (no gasta otro equipo)
        const a = document.createElement('a'); a.className = 'btn wide accent openapp'; a.textContent = 'Abrir en la app Vizor G';
        a.href = 'intent://m/' + code + '#Intent;scheme=vizorg;package=com.cajasgpon.app;end';
        document.body.appendChild(a);
      }
    };
    addEventListener('hashchange', fromHash); fromHash();
    if (!NB && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      // Actualización automática de la web: cuando se publica una versión nueva, la página se recarga sola (sin Ctrl+F5)
      let skip = !navigator.serviceWorker.controller, reloading = false; // la primera toma de control (instalación inicial) no recarga
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (skip) { skip = false; return; } if (reloading) return; reloading = true;
        const tryReload = () => { if ($('#modalRoot').firstChild || (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.value)) setTimeout(tryReload, 4000); else location.reload(); };
        setTimeout(tryReload, 800);
      });
      navigator.serviceWorker.register('sw.js').then(reg => {
        const chk = () => { try { reg.update(); } catch (e) { } };
        setInterval(chk, 5 * 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) chk(); });
      }).catch(() => { });
    }
    window.__back = () => {
      if ($('#modalRoot').firstChild) { const sc = $('#modalRoot .scrim'); if (sc && sc.onclick) sc.onclick(); return true; }
      if (S.pick) { $('#pickCancel').click(); return true; }
      if (S.meas.on) { stopMeasure(); return true; }
      if (!$('#results').hidden) { hideResults(); return true; }
      if (S.sel) { deselect(); return true; }
      if (!$('#login').hidden) return true;
      if (S.pin) { clearPin(); return true; }
      if ($('#nearby').dataset.state === 'full') { $('#nearby').dataset.state = 'peek'; return true; }
      return false;
    };
    document.addEventListener('keydown', e => { if (e.key === 'Escape') window.__back(); });
    setInterval(autoTheme, 60000);
    window.__app = { syncNow, removeFeats, zoneOf, teamRefresh, sunTimes, autoTheme, S, map, select, openForm, setPin, openEvals, openEvalDetail, importEvalRows, evVisible, evRoutes };
  }
  boot();
})();
