/* Share the website/app link and offer "Install app" (PWA). */
(function () {
  const url = () => location.origin + location.pathname + '?app=1';
  const msg = 'Buraq Institute: online Quran academy. Open this link and install the app:';
  const say = t => { if (typeof toast === 'function') toast(t); else alert(t); };
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone || window.top !== window;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let deferred = null;

  async function share() {
    const data = { title: 'Buraq Institute', text: msg, url: url() };
    if (navigator.share) { try { await navigator.share(data); } catch (e) {} return; }
    try { await navigator.clipboard.writeText(url()); say('App link copied. Paste it in WhatsApp or any chat.'); }
    catch (e) { window.open('https://wa.me/?text=' + encodeURIComponent(msg + ' ' + url()), '_blank', 'noopener'); }
  }
  async function install() {
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; refresh(); }
    else if (ios) say('On iPhone: tap the Share button in Safari, then "Add to Home Screen".');
    else say('Open the browser menu (three dots) and choose "Install app" or "Add to Home screen".');
  }
  const MOBILE_VP = 'width=device-width, initial-scale=1.0, viewport-fit=cover';
  const isDesktopView = () => { try { return localStorage.getItem('buraq_view') === 'desktop'; } catch (e) { return false; } };
  function paintView() { const b = document.getElementById('appViewBtn'); if (!b) return; const d = isDesktopView(); b.querySelector('i').className = 'fa-solid ' + (d ? 'fa-mobile-screen-button' : 'fa-desktop'); b.querySelector('span').textContent = d ? 'Mobile View' : 'Desktop View'; }
  function toggleView() {
    const d = !isDesktopView();
    try { localStorage.setItem('buraq_view', d ? 'desktop' : 'mobile'); } catch (e) {}
    paintView(); say(d ? 'Switching to desktop view…' : 'Switching to mobile view…');
    /* reload so the browser reads the viewport from scratch (installed apps ignore live changes) */
    setTimeout(() => { try { top.location.reload(); } catch (e) { location.reload(); } }, 350);
  }
  function refresh() {
    const b = document.getElementById('appInstallBtn'); if (b) b.hidden = !!standalone();
    const bar = document.getElementById('installBar'); if (bar && (standalone() || !deferred && !ios)) bar.remove();
  }
  function mount() {
    const t = document.getElementById('themeToggle'); if (!t || document.getElementById('appShareBtn')) return;
    const mk = (id, icon, label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'theme-toggle app-action'; b.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + label + '</span>'; b.addEventListener('click', fn); return b; };
    const inst = mk('appInstallBtn', 'fa-download', 'Install App', install), sh = mk('appShareBtn', 'fa-share-nodes', 'Share App', share);
    const vw = mk('appViewBtn', 'fa-desktop', 'Desktop View', toggleView);
    t.insertAdjacentElement('afterend', vw); t.insertAdjacentElement('afterend', sh); t.insertAdjacentElement('afterend', inst); refresh(); paintView();
  }
  function bar() {
    if (standalone() || document.getElementById('installBar') || !/[?&]app=1/.test(location.search)) return;
    try { if (sessionStorage.getItem('buraq_instbar')) return; } catch (e) {}
    if (!deferred && !ios) return;
    const d = document.createElement('div'); d.id = 'installBar';
    d.innerHTML = '<img src="images/icon-192.png" alt=""><div><b>Buraq Institute App</b><small>' + (deferred ? 'Install for quick access to classes and portals' : 'Tap Share, then "Add to Home Screen"') + '</small></div>' + (deferred ? '<button type="button" id="ibGo">Install</button>' : '') + '<button type="button" id="ibX" aria-label="Close">&times;</button>';
    document.body.appendChild(d);
    const close = () => { d.remove(); try { sessionStorage.setItem('buraq_instbar', '1'); } catch (e) {} };
    d.querySelector('#ibX').onclick = close; const go = d.querySelector('#ibGo'); if (go) go.onclick = () => { install(); close(); };
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refresh(); bar(); });
  window.addEventListener('appinstalled', () => { deferred = null; refresh(); say('App installed. Open it from your home screen.'); });
  const start = () => { mount(); bar(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
