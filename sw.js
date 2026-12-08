/* Service worker de Plenitud 60+: hace que la app funcione sin cobertura.
   - Al instalarse guarda la app, los iconos, el dibujo de músculos y todas las fotos
     que aparecen en index.html (las busca en el propio HTML, así no hay que mantener una lista).
   - index.html: primero la red (para tener siempre la última versión) y, si no hay red
     o tarda más de 4 s, la copia guardada.
   - Fotos, iconos y SVG: se sirven de la copia y se actualizan por detrás.
   - Vídeos: solo se guardan si el usuario los descarga desde su perfil (caché "plenitud-videos",
     que se conserva entre versiones). Se sirven por trozos (Range), que es lo que pide Safari.
   - Lo de otros dominios (el ranking en Supabase) no se toca.
   Si se cambia este fichero, subir VERSION para que se borre la copia antigua de la app. */
const VERSION = 'v2';
const APP = 'plenitud-app-' + VERSION;
const VIDEOS = 'plenitud-videos';
const BASE = ['./', 'index.html', 'manifest.json', 'musculos.svg', 'icono.png', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP);
    await cache.addAll(BASE);
    try {
      const html = await (await cache.match('index.html')).text();
      const fotos = [...new Set(html.match(/foto-[a-z0-9-]+\.jpg/g) || [])];
      await cache.addAll(fotos);
    } catch (err) { /* si falla alguna foto, la app sigue funcionando y se guardará al verla */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const claves = await caches.keys();
    await Promise.all(claves.filter(k => k.startsWith('plenitud-app-') && k !== APP).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.mp4')) { e.respondWith(video(req, url)); return; }
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) { e.respondWith(pagina(req)); return; }
  e.respondWith(recurso(req, e));
});

/* index.html: red primero (con 4 s de margen) y, si no, la copia. */
async function pagina(req) {
  const cache = await caches.open(APP);
  try {
    const res = await Promise.race([
      fetch(req, { cache: 'no-store' }),
      new Promise((_, rej) => setTimeout(() => rej(new Error('lenta')), 4000))
    ]);
    if (res.ok) cache.put('index.html', res.clone());
    return res;
  } catch (err) {
    return (await cache.match('index.html')) || Response.error();
  }
}

/* Fotos, iconos, SVG, manifest: copia al momento y se refresca por detrás. */
async function recurso(req, e) {
  const cache = await caches.open(APP);
  const copia = await cache.match(req, { ignoreSearch: true });
  const red = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; });
  if (copia) { e.waitUntil(red.catch(() => {})); return copia; }
  return red.catch(() => Response.error());
}

/* Vídeos descargados: se sirven desde la copia respetando las peticiones por trozos. */
async function video(req, url) {
  const cache = await caches.open(VIDEOS);
  const copia = await cache.match(url.origin + url.pathname);
  if (!copia) return fetch(req);
  const blob = await copia.blob();
  const tam = blob.size, rango = req.headers.get('range');
  const base = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' };
  if (!rango) return new Response(blob, { status: 200, headers: { ...base, 'Content-Length': String(tam) } });
  const m = /bytes=(\d*)-(\d*)/.exec(rango) || [];
  let ini = m[1] ? +m[1] : 0, fin = m[2] ? +m[2] : tam - 1;
  if (!m[1] && m[2]) { ini = Math.max(0, tam - +m[2]); fin = tam - 1; }
  fin = Math.min(fin, tam - 1);
  if (ini > fin) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${tam}` } });
  return new Response(blob.slice(ini, fin + 1), { status: 206, headers: { ...base, 'Content-Range': `bytes ${ini}-${fin}/${tam}`, 'Content-Length': String(fin - ini + 1) } });
}
