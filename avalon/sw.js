// เปลี่ยนเลขเวอร์ชันนี้ทุกครั้งที่ออกเวอร์ชันใหม่ (รวมถึงเมื่อเปลี่ยนไฟล์เสียง)
const CACHE_NAME = 'avalon-gm-v0.4';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png',
  './fonts/trirong-thai-400-normal.woff2',
  './fonts/trirong-thai-700-normal.woff2',
  './fonts/trirong-latin-400-normal.woff2',
  './fonts/trirong-latin-700-normal.woff2',
  './fonts/uncial-antiqua-latin-400-normal.woff2',
  './audio/01_all_close_eyes.mp3',
  './audio/02_evil_wake_up.mp3',
  './audio/03_evil_identify.mp3',
  './audio/04_evil_close_eyes.mp3',
  './audio/05_merlin_wake_up.mp3',
  './audio/06_merlin_evil_thumbs_up.mp3',
  './audio/07_merlin_close_eyes_evil_thumbs_down.mp3',
  './audio/09_percival_wake_up.mp3',
  './audio/10_percival_identify.mp3',
  './audio/11_percival_close_eyes_percival_thumbs_down.mp3',
  './audio/13_all_open_eyes.mp3'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(
        names.filter(name => name.startsWith('avalon-') && name !== CACHE_NAME).map(name => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

// เสียง: ใช้ไฟล์ที่เก็บไว้ในเครื่องก่อน
// iPhone ขอไฟล์เสียงทีละช่วง จึงต้องตัดส่งเฉพาะช่วงที่ขอ
async function audioResponse(request) {
  const cached = await caches.match(request.url);
  if (!cached) return fetch(request);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!range) return cached;
  const data = await cached.arrayBuffer();
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : Infinity, data.byteLength - 1);
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${data.byteLength}` } });
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${data.byteLength}`,
      'Content-Length': String(end - start + 1)
    }
  });
}

// หน้าแอป: เอาของใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้ของที่เก็บไว้
async function pageResponse(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    return (await caches.match(request, { ignoreSearch: true })) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(url.pathname.endsWith('.mp3') ? audioResponse(event.request) : pageResponse(event.request));
});
