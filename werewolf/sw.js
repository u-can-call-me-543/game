const CACHE_NAME = 'werewolf-v6-14-cache';
const urlsToCache = [
  './',
  'index.html',
  'cards.css',
  '01_all_close_eyes.mp3',
  'manifest.json',
  'icon-512.png',
  'alarm.mp3',
  'bgm.mp3',
  'bless.mp3',
  'bodyguard-sleep.mp3',
  'bodyguard-turn.mp3',
  'card.mp3',
  'cult-awaken.mp3',
  'cult-sleep.mp3',
  'cupid_sleep.mp3',
  'cupid_turn.mp3',
  'drunk-sleep.mp3',
  'drunk-wake.mp3',
  'elder-sleep.mp3',
  'elder-turn.mp3',
  'gavel.mp3',
  'gunshot.mp3',
  'hell_hound_sleep.mp3',
  'hell_hound_turn.mp3',
  'hiccup.mp3',
  'huntress-sleep.mp3',
  'huntress-turn.mp3',
  'mason_sleep.mp3',
  'mason_wake.mp3',
  'minion_sleep.mp3',
  'minion_wake.mp3',
  'morning.mp3',
  'priest_sleep.mp3',
  'priest_turn.mp3',
  'reload.mp3',
  'revealer-sleep.mp3',
  'revealer-turn.mp3',
  'seer-sleep.mp3',
  'seer_eye_sleep.mp3',
  'seer_eye_turn.mp3',
  'seer_turn.mp3',
  'setup_complete.mp3',
  'shuffle.mp3',
  'thug_sleep.mp3',
  'thug_turn.mp3',
  'vampire_sleep.mp3',
  'vampire_turn.mp3',
  'win.mp3',
  'witch_sleep.mp3',
  'witch_turn.mp3',
  'wolf.mp3',
  'wolf_sleep.mp3',
  'wolf_turn.mp3',
];
// ไฟล์ใดโหลดไม่ได้ก็ข้ามไป ไม่ให้ล้มทั้งชุด
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => Promise.allSettled(urlsToCache.map(url => cache.add(new Request(url, { cache: 'reload' })))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith('werewolf-') && n !== CACHE_NAME).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // หน้าเกม: เอาของใหม่จากเน็ตก่อนเสมอ เน็ตไม่มีค่อยใช้ที่เก็บไว้ จะได้ไม่ค้างเวอร์ชันเก่า
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('index.html')));
    return;
  }
  event.respondWith(caches.match(req).then(hit => {
    if (!hit) return fetch(req);
    return req.headers.has('range') ? partial(hit, req.headers.get('range')) : hit;
  }));
});
// iPhone ขอไฟล์เสียงเป็นช่วง (Range) ต้องตอบกลับแบบ 206
async function partial(response, range) {
  const blob = await response.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m || (!m[1] && !m[2])) return new Response(blob, { headers: response.headers });
  const start = m[1] ? Number(m[1]) : Math.max(0, blob.size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${start}-${end}/${blob.size}`,
    'Content-Length': String(end - start + 1),
    'Accept-Ranges': 'bytes'
  } });
}
