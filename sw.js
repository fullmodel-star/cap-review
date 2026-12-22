/* 704《會考複習》搬家頁的 service worker（2026-12-22：704 已併入 706《會考衝刺本》）
   - 裝好就直接接手（skipWaiting＋clients.claim），已安裝的舊 PWA 打開一次就換成搬家頁。
   - 清掉本 App 的舊快取：cap704-* 整個刪；共用的 rl-fresh 快取只刪本 App 範圍（scope）底下的項目。
     github.io 與合併站都是多支 App 共用同一個網域，不可以刪別支 App 的快取。
   - 只快取搬家頁本身；一律先抓網路，離線才用快取。 */
const CACHE = 'cap704-v26-moved';
const MUST = ['./'];   /* 搬家頁本身：一定要快取成功才接手、才清舊版（失敗就不安裝，舊版留著，下次再試） */
const NICE = ['./manifest.json', './ridgeline-ui.css', './rl-mark-denali-white.png', './icon-192.png', './favicon-32.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(MUST).then(() => Promise.all(NICE.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  const scope = self.registration.scope;
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('cap704-') && k !== CACHE) { await caches.delete(k); continue; }
      if (k === 'rl-fresh') {
        const c = await caches.open(k);
        for (const req of await c.keys()) if (req.url.startsWith(scope)) await c.delete(req);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && req.mode !== 'navigate') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./')))
  );
});
