// Little Play English offline support.
// Shell and Sunny Hills scenes are cached up front. Curriculum voice clips and pictures are saved
// one by one as the child meets them, so the first visit stays light. A parent can download them all from the parent area.
const CACHE = 'little-talk-v24';          // app files: bump on every release
const MEDIA = 'little-talk-media-1';     // voice and pictures: kept across releases; bump only if clips are re-made
const FILES = ['./', 'index.html', 'style.css', 'core.js', 'data.js', 'engine.js', 'activities.js', 'canh.js', 'art.js', 'acts.js', 'games.js', 'skin.css', 'fields.js', 'playmat.js', 'garden.js', 'sunny.css', 'shell.js', 'manifest.webmanifest', 'gecko.js', 'img/tk_wave.webp', 'img/tk_jump.webp', 'img/tk_bed.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'img/index.json', 'voice/index.json',
  'sunny/Baloo2.woff2', 'sunny/gecko.png', 'sunny/Story.ttf', 'sunny/car.mp3', 'sunny/cat.mp3', 'sunny/chirp.mp3', 'sunny/cow.mp3', 'sunny/cricket.mp3', 'sunny/crow.mp3', 'sunny/dog.mp3', 'sunny/fields.webp', 'sunny/friends.webp', 'sunny/frog.mp3', 'sunny/garden.webp', 'sunny/gecko.mp3', 'sunny/heli.mp3', 'sunny/hen.mp3', 'sunny/house_house.webp', 'sunny/house_tall.webp', 'sunny/house_toys.webp', 'sunny/jet.mp3', 'sunny/logo.webp', 'sunny/neighbors.webp', 'sunny/paper.webp', 'sunny/pig.mp3', 'sunny/pocket_land.webp', 'sunny/police.mp3', 'sunny/rooster.mp3', 'sunny/sheep.mp3', 'sunny/train.mp3', 'sunny/truck.mp3', 'sunny/village.webp'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== MEDIA && k.startsWith('little-talk')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// iPhone asks for sound in pieces ("Range"), so a saved file has to be cut the same way
async function partOf(res, range) {
  const buf = await res.arrayBuffer(), m = /bytes=(\d+)-(\d*)/.exec(range);
  if (!m) return new Response(buf, { headers: res.headers });
  const from = +m[1], to = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${buf.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
}
async function media(req) {
  const c = await caches.open(MEDIA), url = req.url.split('#')[0];
  let res = await c.match(url);
  if (!res) {
    const net = await fetch(url);                 // the whole file, never a piece
    if (net.status !== 200) return net;
    await c.put(url, net.clone()).catch(() => { });
    res = net;
  }
  const range = req.headers.get('range');
  return range ? partOf(res, range) : res;
}
// app files: newest from the network, but never wait more than 2.5 s for it
async function app(req) {
  const c = await caches.open(CACHE);
  const saved = await c.match(req, { ignoreSearch: true });
  if (saved && new URL(req.url).pathname.includes('/sunny/')) {
    const range = req.headers.get('range');
    return range ? partOf(saved, range) : saved;
  }
  const net = fetch(req).then(r => { if (r.status === 200) c.put(req, r.clone()).catch(() => {}); return r; });
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 2500))]);
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const path = new URL(e.request.url).pathname;
  e.respondWith(/\/(voice|img)\/[^/]+\.(mp3|webp)$/.test(path) ? media(e.request) : app(e.request));
});
