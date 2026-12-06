// 한울타리 볼링 — 서비스워커 v6
// 인터넷이 되면 항상 GitHub의 최신 파일을 사용하고, 인터넷이 안 될 때만 저장본을 보여줍니다.
// (점수 데이터는 브라우저 저장소에 있어서 이 파일과 무관하게 유지됩니다)
const CACHE_NAME = 'bowling-v6';

self.addEventListener('install', e => {
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('bowling') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith('/bowling/')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('/bowling/index.html')))
  );
});
