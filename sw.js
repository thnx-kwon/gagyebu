// 앱 화면 파일만 저장해 두고 바로 띄움 (데이터는 저장하지 않음). 새 버전은 화면에서 version.json으로 확인해 설치.
const CACHE = 'gagyebu-65823f3dfc';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => {
  // 중간 캐시(브라우저·GitHub)에 남은 옛 파일 말고 새로 받아서 저장
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // 데이터(구글) 요청은 건드리지 않음
  if (url.pathname.endsWith('version.json') || e.request.cache === 'no-store') return;   // 버전 확인은 항상 네트워크
  const key = url.pathname.endsWith('/') ? './' : e.request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
