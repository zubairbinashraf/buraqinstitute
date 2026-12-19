/* Buraq Institute service worker: network-first, so updates always show; cache is only an offline fallback. */
const CACHE = 'buraq-v30';
const CORE = ['./', 'index.html', 'style.css', 'script.js', 'extras.js', 'upgrade.css', 'reviews.js', 'sleep-timer.js', 'pages.js', 'images/logo.png', 'images/logo-gold.png', 'supabase-config.js', 'supabase-auth.js', 'admin-center.js', 'ui-busy.js', 'portal-pro.css', 'portal-shell.css', 'schedule.js', 'schedule-requests.js', 'portal-theme.js', 'app-share.js', 'desktop.html', 'privacy.html', 'terms.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r)));
});
