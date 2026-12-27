/* Buraq Institute service worker: network-first, so updates always show; cache is only an offline fallback. */
const CACHE = 'buraq-v62';
const CORE = ['./', 'manifest.webmanifest', 'images/logo.png', 'images/logo-gold.png', 'images/icon-192.png', 'admin-center.js', 'advance.css', 'advance.js', 'app-share.js', 'app.js', 'desktop.html', 'extras-v2.js', 'extras.js', 'home.js', 'icons.js', 'index.html', 'lang.js', 'learn.js', 'lms.js', 'more.js', 'noor.css', 'noor-plus.js', 'payments-cloud.js', 'courses-pro.js', 'pages.js', 'player.js', 'portal-pro.css', 'portal-shell.css', 'portal-theme.js', 'privacy.html', 'reviews.js', 'schedule-requests.js', 'schedule.js', 'script.js', 'sleep-timer.js', 'style.css', 'supabase-auth-bridge.js', 'supabase-config.js', 'terms.html', 'tools.html', 'tools.js', 'ui-busy.js', 'upgrade.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r)));
});
