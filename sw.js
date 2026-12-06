/* 현장 언어 부스터 — 오프라인 캐시. 앱 파일만 담는다(AI 호출은 담지 않는다).
   파일을 고치면 VER 를 올린다 — 안 올리면 설치된 앱이 옛 화면을 계속 연다. */
const VER = 'lingo-v1';
const FILES = ['./', './index.html', './content.js', './pron.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;     // AI 등 바깥 요청은 그대로
  /* 네트워크 먼저(새 판을 바로 받는다) · 끊기면 캐시 */
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(VER).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
