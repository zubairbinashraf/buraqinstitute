/* Buraq Institute Supabase Auth bridge. Uses only the project's public anon key. */
(function () {
  const cfg = () => window.BURAQ_SUPABASE || {};
  const base = () => String(cfg().url || '').replace(/\/$/, '');
  const key = () => cfg().anonKey || '';
  const enabled = () => /^https:\/\//i.test(base()) && !!key();
  const headers = (token) => ({ apikey: key(), Authorization: 'Bearer ' + (token || key()), 'Content-Type': 'application/json' });
  const codeEmail = code => String(code || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') + '@login.buraqinstitute.com';
  async function request(path, options) {
    let res;
    try { res = await fetch(base() + path, options); }
    catch (err) { throw new Error('Could not reach Supabase. Check the internet connection, project URL, and browser network/CORS errors. Details: ' + (err && err.message ? err.message : 'Network request failed.')); }
    const raw = await res.text(); let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch (_) { data = { message: raw }; }
    if (!res.ok) {
      let msg = data.msg || data.message || data.error_description || data.error || 'Supabase request failed (' + res.status + ').';
      if (/email not confirmed/i.test(msg)) msg = 'This account is not activated yet. Please ask the administrator to press "Repair login" for your ID in the Admin Center.';
      if (/invalid login credentials/i.test(msg)) msg = 'Incorrect ID or password.';
      throw new Error(msg);
    }
    return data;
  }
  window.supaEnabled = enabled;
  window.supaEmailFor = codeEmail;
  window.supaLogin = async function (identity, password) {
    if (!enabled()) throw new Error('Supabase is not configured.');
    const raw = String(identity || '').trim();
    const email = raw.includes('@') ? raw.toLowerCase() : codeEmail(raw);
    let auth;
    try {
      const attempt = pw => request('/auth/v1/token?grant_type=password', { method: 'POST', headers: headers(), body: JSON.stringify({ email, password: pw }) });
      try { auth = await attempt(password); }
      catch (e1) {
        // WhatsApp copy/paste often adds a trailing space or newline: retry once with the trimmed password.
        if (String(password) !== String(password).trim() && /incorrect id or password/i.test(e1.message)) auth = await attempt(String(password).trim()); else throw e1;
      }
    } catch (err) {
      const expected = String(window._loginRole || 'student').toLowerCase();
      if (/incorrect id or password|invalid login credentials/i.test(err.message)) {
        const label = expected === 'teacher' ? 'Teacher ID' : expected === 'admin' ? 'Admin email' : 'Student ID';
        throw new Error('Incorrect ' + label + ' or password. Check the ID and password exactly as sent to you. If it is still wrong, ask the administrator to press "Repair login".');
      }
      throw err;
    }
    if (!auth.access_token || !auth.user || !auth.user.id) throw new Error('Login response was incomplete. Please contact the administrator.');
    const rows = await request('/rest/v1/profiles?select=id,role,student_code,full_name&id=eq.' + encodeURIComponent(auth.user.id), {
      method: 'GET', headers: headers(auth.access_token)
    });
    const profile = Array.isArray(rows) ? rows[0] : null;
    if (!profile) throw new Error('Your account profile is missing. Ask the administrator to recreate the account.');
    // Repair older accounts that were created before the Student/Teacher code was written to profiles.
    if (!profile.student_code && raw && !raw.includes('@')) {
      try {
        await request('/rest/v1/profiles?id=eq.' + encodeURIComponent(auth.user.id), {
          method: 'PATCH', headers: Object.assign(headers(auth.access_token), { Prefer: 'return=minimal' }),
          body: JSON.stringify({ student_code: raw.trim() })
        });
        profile.student_code = raw.trim();
      } catch (_) { /* Keep login working; Admin Center will show the missing profile mapping. */ }
    }
    const expectedRole = (window._loginRole || '').toLowerCase();
    if (expectedRole && expectedRole !== profile.role) throw new Error('This account is registered as ' + profile.role + ', not ' + expectedRole + '. Please use the correct portal.');
    try {
      sessionStorage.setItem('buraq_tok', auth.access_token);
      if (auth.refresh_token) sessionStorage.setItem('buraq_refresh', auth.refresh_token);
    } catch (_) {}
    return { id: profile.student_code || auth.user.id, role: profile.role, name: profile.full_name || auth.user.user_metadata?.full_name || '', email: auth.user.email || email, access_token: auth.access_token };
  };
  window.supaRepairLogin = async function (code, password) {
    const tok = sessionStorage.getItem('buraq_tok');
    const out = await request('/rest/v1/rpc/admin_repair_login', { method: 'POST', headers: headers(tok), body: JSON.stringify({ p_code: code, p_password: password || null }) });
    return typeof out === 'string' ? out : (out && out.message) || 'fixed';
  };
  window.supaCreateAccount = async function (role, code, password, name, phone, course) {
    if (!enabled()) throw new Error('Supabase is not configured.');
    const email = codeEmail(code);
    const created = await request('/auth/v1/signup', {
      method: 'POST', headers: headers(), body: JSON.stringify({ email, password, data: { full_name: name || '' } })
    });
    const uid = created.user?.id || created.id;
    if (!uid) throw new Error('Supabase did not create a confirmed account. In Authentication > Providers > Email, disable email confirmation, then try again.');
    const adminToken = sessionStorage.getItem('buraq_tok') || created.access_token || key();
    await request('/rest/v1/profiles?id=eq.' + encodeURIComponent(uid), {
      method: 'PATCH', headers: Object.assign(headers(adminToken), { Prefer: 'return=minimal' }),
      body: JSON.stringify({ role, full_name: name || '', student_code: code, phone: phone || null })
    });
    return { id: code, email, role, name, course: course || '' };
  };
})();
