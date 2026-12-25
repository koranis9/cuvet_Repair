// Service worker — ใช้ path แบบสัมพัทธ์ จึงวางในโฟลเดอร์ไหนบน server ก็ได้
const CACHE = 'repair-v22';
const FILES = ['manifest.json', 'icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  // API, หน้าแอป และรูปที่อัปโหลด: ดึงจาก server ทุกครั้ง (ไม่ cache)
  if (req.method !== 'GET' || url.origin !== location.origin ||
      url.pathname.endsWith('api.php') || url.pathname.endsWith('/') ||
      url.pathname.endsWith('index.html') || url.pathname.includes('/uploads/')) {
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
