// เดิมเกม Werewolf อยู่ที่หน้าแรกนี้ และฝากไฟล์ไว้ในเครื่องผู้เล่น ตอนนี้ย้ายไปโฟลเดอร์ werewolf/ แล้ว
// ไฟล์นี้มีไว้เก็บกวาดของเก่า เพื่อให้คนที่เคยเปิดเห็นหน้าเลือกเกม ห้ามลบ
// ไม่สั่ง skipWaiting โดยตั้งใจ: รอให้ปิดเกมก่อน จะได้ไม่ตัดเสียงกลางเกม
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const root = new URL('./', self.location).href;
    for (const name of await caches.keys()) {
      if (!name.startsWith('werewolf-')) continue;
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        if (request.url.startsWith(root) && !request.url.slice(root.length).includes('/')) await cache.delete(request);
      }
    }
    await self.registration.unregister();
  })());
});
