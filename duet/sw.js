// เปลี่ยนเลขเวอร์ชันนี้ทุกครั้งที่ออกเวอร์ชันใหม่ ให้ตรงกับ VERSION ใน index.html
const CACHE_NAME = 'duet-v0.4';
const urlsToCache = [
  './',
  './index.html',
  './game.js',
  './manifest.json',
  './icon-512.png',
  './fonts/trirong-thai-400-normal.woff2',
  './fonts/trirong-thai-700-normal.woff2',
  './fonts/trirong-latin-400-normal.woff2',
  './fonts/trirong-latin-700-normal.woff2',
  './fonts/cinzel-latin-700-normal.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// ทุกเกมใช้ที่เก็บร่วมกัน ลบได้เฉพาะแคชเก่าของ Duet
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names.filter(name => name.startsWith('duet-') && name !== CACHE_NAME).map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// เอาของใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้ของที่เก็บไว้
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) await (await caches.open(CACHE_NAME)).put(event.request, response.clone());
      return response;
    } catch (error) {
      return (await (await caches.open(CACHE_NAME)).match(event.request, { ignoreSearch: true })) || Response.error();
    }
  })());
});
