// Bewaart de app op het toestel. Verhoog VERSIE als je bestanden wijzigt.
const VERSIE = 'clash-gids-21';
const FILES = ['./', 'en.js?v=21', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const IMGS = 'archer-queen balloon-squad balloon dragon-rider dragon electro-dragon ev-clan-games ev-cwl ev-raid-weekend ev-ranked ev-seizoen ev-trader giant hog-rider lava-hound pekka-titan-squad root-rider super-bowler super-dragon super-witch super-yeti th10 th11 th12 th13 th14 th15 th16 th17 th18 th19 th2 th3 th4 th5 th6 th7 th8 th9 thrower witch yeti'.split(' ').map(n => `img/${n}.png`);
const FONTS = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSIE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await Promise.allSettled(IMGS.map(u => c.add(u)));
  try { // lettertypen zijn een extraatje: zonder werkt de app ook
    const css = await fetch(FONTS);
    const urls = (await css.clone().text()).match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || [];
    await c.put(FONTS, css);
    await Promise.allSettled(urls.map(u => c.add(u)));
  } catch {}
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('clash-gids-') && k !== VERSIE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const opts = { ignoreVary: true, ignoreSearch: e.request.mode === 'navigate' };
  if (e.request.mode === 'navigate') { // pagina: eerst internet, dan de bewaarde versie
    e.respondWith((async () => {
      const c = await caches.open(VERSIE);
      try {
        const r = await fetch(e.request);
        if (r.ok) await c.put('./', r.clone());
        return r;
      } catch { return (await c.match('./', opts)) || Response.error(); }
    })());
  } else {
    e.respondWith(caches.match(e.request, opts).then(r => r || fetch(e.request)));
  }
});
