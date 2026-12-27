/* Processing indicator: while data is being saved or sent, the button shows a spinning circle
   and "Processing..." so it is clear that something is happening. Works for every form submit and
   for any button marked data-busy. It waits for network requests started after the click to finish. */
(function () {
  const MIN_MS = 900, MAX_MS = 25000, POLL_MS = 120;
  let seq = 0; const active = new Set();
  const nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function () {
      const id = ++seq; active.add(id);
      const p = nativeFetch.apply(this, arguments);
      const done = () => active.delete(id);
      p.then(done, done);
      return p;
    };
  }
  const idleSince = mark => { for (const id of active) if (id > mark) return false; return true; };

  function start(btn, text) {
    if (!btn || btn.classList.contains('is-loading')) return;
    const html = btn.innerHTML, wasDisabled = btn.disabled, w = btn.offsetWidth, t0 = Date.now(), mark = seq;
    if (w) btn.style.minWidth = w + 'px';
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = '<span class="pp-spin" aria-hidden="true"></span><span>' + (text || btn.dataset.loadingText || 'Processing...') + '</span>';
    setTimeout(() => { if (btn.classList.contains('is-loading')) btn.disabled = true; }, 0);
    let idle = 0;
    const timer = setInterval(() => {
      const el = Date.now() - t0;
      idle = idleSince(mark) ? idle + 1 : 0;
      if ((el >= MIN_MS && idle >= 2) || el >= MAX_MS) {
        clearInterval(timer);
        if (btn.isConnected) {
          btn.innerHTML = html; btn.disabled = wasDisabled; btn.style.minWidth = '';
          btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy');
        }
      }
    }, POLL_MS);
  }
  window.Busy = { start };

  document.addEventListener('submit', e => {
    const f = e.target;
    if (!f || f.hasAttribute('data-nobusy') || f.getAttribute('role') === 'search') return;
    const b = e.submitter || f.querySelector('button[type="submit"], button:not([type])');
    if (b && !b.hasAttribute('data-nobusy')) start(b);
  }, true);

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-busy]');
    if (b) start(b, b.dataset.busy || undefined);
  }, true);
})();
