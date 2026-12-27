/* Payment receipts in Supabase (needs migration 007) */
(function () {
  const cfg = () => window.BURAQ_SUPABASE, base = () => cfg().url.replace(/\/$/, ''), tok = () => sessionStorage.getItem('buraq_tok');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const call = async (path, o = {}) => {
    const r = await fetch(base() + path, { ...o, headers: { apikey: cfg().anonKey, Authorization: 'Bearer ' + tok(), ...o.headers } });
    if (!r.ok) throw new Error((await r.text()).slice(0, 200));
    return r;
  };
  window.uploadReceipt = async (file, info) => {
    const uid = JSON.parse(atob(tok().split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub;
    const path = `${uid}/${Date.now()}.${file.type.split('/')[1]}`;
    await call('/storage/v1/object/receipts/' + path, { method: 'POST', headers: { 'Content-Type': file.type }, body: file });
    await call('/rest/v1/payment_receipts', { method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ ...info, file_path: path }) });
  };
  window.myReceipts = async () => (await call('/rest/v1/payment_receipts?select=title,txn,status')).json();
  window.showReceipts = async box => {
    box.textContent = 'Loading…';
    try {
      const rows = await (await call('/rest/v1/payment_receipts?select=*&order=created_at.desc&limit=100')).json();
      box.innerHTML = rows.map(p => `<p><b>${esc(p.student_name)}</b> (${esc(p.student_code)})<br>${esc(p.title)} · Rs ${esc(p.amount)} · ${esc(p.method)} · Ref ${esc(p.txn)}<br><small>${esc(new Date(p.created_at).toLocaleString())} · <b>${esc(p.status)}</b></small><br><button type="button" class="b o" data-f="${esc(p.file_path)}">View receipt</button> <button type="button" class="b" data-id="${esc(p.id)}" data-s="Paid">Mark paid</button> <button type="button" class="b r" data-id="${esc(p.id)}" data-s="Rejected">Reject</button></p>`).join('') || 'No receipts yet.';
      box.onclick = async e => {
        const d = e.target.dataset;
        try {
          if (d.f) {
            const w = window.open('', '_blank');
            const blob = await (await call('/storage/v1/object/authenticated/receipts/' + d.f)).blob();
            if (w) w.location = URL.createObjectURL(blob);
          } else if (d.s) {
            await call('/rest/v1/payment_receipts?id=eq.' + d.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: d.s }) });
            window.showReceipts(box);
          }
        } catch (x) { alert(x.message); }
      };
    } catch (x) { box.textContent = 'Receipts load nahi hui. 007_payment_receipts.sql run karein. ' + x.message; }
  };
})();
/* Student side: copy the office's Paid / Rejected decision into payment history */
window.syncReceiptStatus = async () => {
  if (!sessionStorage.getItem('buraq_tok') || typeof payments === 'undefined') return;
  try {
    const cfg = window.BURAQ_SUPABASE;
    const r = await fetch(cfg.url.replace(/\/$/, '') + '/rest/v1/payment_receipts?select=txn,amount,status', { headers: { apikey: cfg.anonKey, Authorization: 'Bearer ' + sessionStorage.getItem('buraq_tok') } });
    if (!r.ok) return;
    let changed = false;
    (await r.json()).forEach(x => payments.forEach(p => { if (p.txn === x.txn && p.amount === +x.amount && p.status !== x.status) { p.status = x.status; changed = true; } }));
    if (changed) { store.save('payments', payments); renderHistory(); }
  } catch (e) { /* offline */ }
};
/* Vouchers, payments and requests shared across devices (needs migration 008) */
(function () {
  const KEYS = ['vouchers', 'payments', 'requests'];
  const call = (path, o = {}) => {
    const c = window.BURAQ_SUPABASE, t = sessionStorage.getItem('buraq_tok');
    if (!t) return Promise.reject(Error('no session'));
    return fetch(c.url.replace(/\/$/, '') + '/rest/v1/portal_data' + path, { ...o, headers: { apikey: c.anonKey, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...o.headers } })
      .then(r => { if (!r.ok) throw Error('cloud ' + r.status); return r; });
  };
  window.cloudPush = (sid, key, value) => {
    if (!sid || !KEYS.includes(key)) return;
    const clean = key === 'payments' ? value.map(({ proof, ...p }) => p) : value;
    call('?on_conflict=student_code,key', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ student_code: sid, key, value: clean }) }).catch(e => console.warn(e.message));
  };
  /* copies the cloud rows into this browser; resolves true if anything changed */
  window.cloudPull = async sid => {
    try {
      const rows = await (await call('?select=key,value&student_code=eq.' + encodeURIComponent(sid))).json();
      let changed = false;
      KEYS.forEach(k => {
        const name = 'buraq_' + sid + '_' + k, row = rows.find(r => r.key === k), old = localStorage.getItem(name);
        if (!row) { if (old) window.cloudPush(sid, k, JSON.parse(old)); return; }
        let value = row.value;
        if (k === 'payments') { const mine = JSON.parse(old || '[]'); value = value.map(p => ({ ...p, proof: mine.find(m => m.receipt === p.receipt)?.proof })); }
        const next = JSON.stringify(value);
        if (next !== old) { localStorage.setItem(name, next); changed = true; }
      });
      return changed;
    } catch (e) { return false; }
  };
})();
