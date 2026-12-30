// 離線快取：網頁、data.js、live.js 都先抓網路（確保看到最新資料），失敗才用快取
const CACHE = "tw-dash-v16-feed-time";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: "reload"})))).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  // 網頁本身也先抓網路（改版後馬上看到新版），離線才用快取
  if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html") || url.pathname.endsWith("version.json") || url.pathname.endsWith("data.js") || url.pathname.endsWith("live.js") || url.pathname.endsWith("strategy_trials.js") || url.pathname.endsWith("system_health.js") || url.pathname.endsWith("contrarian_research.js") || url.pathname.endsWith("benchmark_0050.js") || url.pathname.endsWith("forward_evaluation.js") || url.pathname.endsWith("point_in_time_audit.js") || url.pathname.endsWith("live_private.js")) {
    e.respondWith(fetch(e.request, {cache: "no-store"}).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })));
});
