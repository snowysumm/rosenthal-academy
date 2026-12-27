// 羅森塔爾學院 · 離線快取
// 網路優先：有網路時一律載入最新版本並更新快取；離線時改用上次的版本。
// 只處理本站檔案，Firebase、Google 字型等外部服務不經過這裡。
const CACHE = 'rosenthal-academy-v1.8.1-room';
const SHELL = [
  './', 'index.html', 'release-1.6.js', 'nihongo-data.js', 'nihongo.js', 'room-lines.js', 'room-home.js', 'campus-nav.js',
  'cloud-save.js', 'cloud-save-core.js', 'firebase-config.js', 'apple-touch-icon.png',
  'homepage-candidate.webp', 'library.webp', 'council.webp',
  'noctiel-smile-alpha.webp', 'noctiel-default-alpha.webp', 'moy-default-alpha.webp', 'moy-smile-alpha.webp', 'noctiel-teach-alpha.webp', 'noctiel-smile.webp', 'noctiel-teach.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rosenthal-academy-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req).then(res => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true })
    .then(hit => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
    .then(hit => hit || Response.error())));
});
