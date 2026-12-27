/* Portal top bar branding (logo, portal name, role, date). The only light/dark switch is the website menu. */
(function () {
  const ICONS = { portal: 'fa-book-quran', adminApp: 'fa-screwdriver-wrench', teacherApp: 'fa-chalkboard-user' };
  function brand(app) {
    const bar = app.querySelector('.portal-topbar'); if (!bar || bar.dataset.pro) return;
    const old = bar.querySelector('strong'), hdr = app.querySelector('.section-header');
    const name = ((old && old.textContent) || 'Portal').replace(/^\s*Buraq\s+/i, '').trim();
    const sub = hdr && hdr.querySelector('p') ? hdr.querySelector('p').textContent.trim() : '';
    const role = app.id === 'portal' ? 'Student' : app.id === 'teacherApp' ? 'Teacher' : 'Admin';
    const wrap = document.createElement('div'); wrap.className = 'pt-brand';
    wrap.innerHTML = '<span class="pt-logo"><img src="images/logo-gold.png" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'i\'),{className:\'fa-solid ' + (ICONS[app.id] || 'fa-book-quran') + '\'}))"></span>' +
      '<span class="pt-text"><small>BURAQ INSTITUTE</small><b>' + name.replace(/</g, '&lt;') + '</b></span>' +
      '<span class="pt-role">' + role + '</span>' + (sub ? '<span class="pt-sub">' + sub.replace(/</g, '&lt;') + '</span>' : '');
    if (old) old.replaceWith(wrap); else bar.insertBefore(wrap, bar.firstChild);
    const d = document.createElement('span'); d.className = 'pt-date'; d.textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const act = bar.querySelector(':scope > div:not(.pt-brand)'); if (act) act.insertBefore(d, act.firstChild);
    bar.dataset.pro = '1'; if (hdr) hdr.classList.add('pt-hidden');
  }
  function inject() { document.querySelectorAll('.portal-app').forEach(brand); }
  const start = () => { inject(); new MutationObserver(inject).observe(document.body, { childList: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
