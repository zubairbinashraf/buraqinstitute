/* Buraq schedule request pipeline: Teacher request -> Admin review (approve / reject) -> published classes -> Student timetable.
   Uses the existing Supabase tables only (complaints, profiles, enrollments, classes, courses). No SQL changes needed. */
(function () {
  'use strict';
  const cfg = () => window.BURAQ_SUPABASE || {};
  const base = () => String(cfg().url || '').replace(/\/$/, '');
  const key = () => cfg().anonKey || '';
  const token = () => sessionStorage.getItem('buraq_tok') || '';
  const hdr = () => ({ apikey: key(), Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SUBJECT = 'Schedule time request';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const FALLBACK_COURSES = ['Noorani Qaida', 'Nazra with Tajweed', 'Tajweed', 'Tarjuma', 'Hifz ul Quran', 'Arabic Grammar', 'Arabic Language', 'Usool-e-Hadith', 'Spoken English', 'Hadiths'];
  const courseList = () => { try { if (typeof COURSES !== 'undefined' && COURSES.length) return COURSES.map(c => c.n); } catch (e) {} return FALLBACK_COURSES; };
  const enc = encodeURIComponent;
  const inList = ids => enc('(' + ids.join(',') + ')');

  async function call(method, path, body) {
    if (!base() || !key() || !token()) throw new Error('Please sign in again to continue.');
    const r = await fetch(base() + path, { method, headers: Object.assign(hdr(), method === 'GET' ? {} : { Prefer: 'return=representation' }), body: body == null ? undefined : JSON.stringify(body) });
    const t = await r.text(); let j; try { j = t ? JSON.parse(t) : []; } catch (e) { j = t; }
    if (r.status === 401) throw new Error('Your session expired. Please sign in again.');
    if (!r.ok) throw new Error((j && (j.message || j.details || j.hint)) || String(t) || ('Request failed (' + r.status + ')'));
    return j;
  }
  const get = p => call('GET', p);

  const to12 = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); if (!m) return t || ''; let h = +m[1]; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + m[2] + ' ' + ap; };
  const minutes = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? (+m[1]) * 60 + (+m[2]) : NaN; };
  const ago = iso => { const s = Math.max(1, (Date.now() - new Date(iso).getTime()) / 1000); if (s < 3600) return Math.round(s / 60) + ' min ago'; if (s < 86400) return Math.round(s / 3600) + ' h ago'; return Math.round(s / 86400) + ' d ago'; };

  /* ---------- request (de)serialisation ---------- */
  function parse(row) {
    let d = null;
    try { const j = JSON.parse(row.message); if (j && typeof j === 'object') d = j; } catch (e) {}
    if (!d) { // requests sent by the older portal version were plain text
      const m = String(row.message || ''), g = re => ((m.match(re) || [])[1] || '').trim();
      d = { student: g(/Student:\s*(.+)/), day: g(/Requested day:\s*(.+)/), start: g(/Requested time:\s*(\d{1,2}:\d{2})/), end: g(/Requested time:\s*\d{1,2}:\d{2}\s*[–-]\s*(\d{1,2}:\d{2})/), note: g(/Note:\s*(.+)/) };
      if (/^No additional note$/i.test(d.note)) d.note = '';
    }
    const decision = d.decision || (row.status === 'resolved' ? 'reviewed' : 'pending');
    return Object.assign({}, d, { id: row.id, authorId: row.author_id, createdAt: row.created_at, status: row.status, decision, pending: decision === 'pending' });
  }
  const payloadOf = (r, extra) => JSON.stringify(Object.assign({ v: 2, student: r.student, studentName: r.studentName || '', day: r.day, start: r.start, end: r.end, note: r.note || '' }, extra || {}));

  async function sendRequest(studentCode, day, start, end, note) {
    const u = await get('/auth/v1/user');
    if (!u || !u.id) throw new Error('Teacher login session expired. Please sign in again.');
    if (!studentCode) throw new Error('Select a student first.');
    if (!(minutes(end) > minutes(start))) throw new Error('End time must be later than start time.');
    const res = await call('POST', '/rest/v1/complaints', { author_id: u.id, subject: SUBJECT, message: JSON.stringify({ v: 2, student: studentCode, day, start, end, note: note || '' }) });
    return Array.isArray(res) ? res[0] : res;
  }

  async function listRequests() {
    const rows = await get('/rest/v1/complaints?select=id,author_id,subject,message,status,created_at&subject=ilike.' + enc('*Schedule time request*') + '&order=created_at.desc&limit=200');
    const reqs = rows.map(parse);
    if (!reqs.length) return reqs;
    const authorIds = [...new Set(reqs.map(r => r.authorId))], codes = [...new Set(reqs.map(r => r.student).filter(Boolean))];
    let profiles = [], students = [], enrolls = [], courses = [];
    try { profiles = await get('/rest/v1/profiles?select=id,full_name,student_code&id=in.' + inList(authorIds)); } catch (e) {}
    try { if (codes.length) students = await get('/rest/v1/profiles?select=id,full_name,student_code&student_code=in.' + inList(codes)); } catch (e) {}
    try {
      const sids = students.map(s => s.id);
      if (sids.length) { enrolls = await get('/rest/v1/enrollments?select=student_id,teacher_id,course_id&student_id=in.' + inList(sids)); const cids = [...new Set(enrolls.map(e => e.course_id).filter(Boolean))]; if (cids.length) courses = await get('/rest/v1/courses?select=id,title&id=in.' + inList(cids)); }
    } catch (e) {}
    reqs.forEach(r => {
      const t = profiles.find(p => p.id === r.authorId) || {}, s = students.find(p => p.student_code === r.student) || {};
      r.teacherName = t.full_name || t.student_code || 'Teacher'; r.teacherCode = t.student_code || '';
      r.studentName = r.studentName || s.full_name || r.student;
      const en = enrolls.find(e => e.student_id === s.id && e.teacher_id === r.authorId) || enrolls.find(e => e.student_id === s.id);
      const c = en && courses.find(c => c.id === en.course_id); r.suggestedCourse = c ? c.title : '';
    });
    return reqs;
  }
  async function pendingCount() { try { return (await listRequests()).filter(r => r.pending).length; } catch (e) { return 0; } }

  /* ---------- admin actions ---------- */
  async function approve(req, opt) {
    opt = opt || {};
    const courseName = String(opt.course || '').trim();
    if (!courseName) throw new Error('Choose a course before approving.');
    const weeks = Math.min(26, Math.max(1, Number(opt.weeks) || 8)), link = String(opt.link || '').trim();
    const dayIdx = DAYS.indexOf(req.day), dur = minutes(req.end) - minutes(req.start);
    if (dayIdx < 0 || !(dur > 0) || dur > 240) throw new Error('This request has an invalid day or time. Reject it and ask the teacher to send it again.');
    const tRows = await get('/rest/v1/profiles?select=id,full_name&id=eq.' + enc(req.authorId));
    const sRows = await get('/rest/v1/profiles?select=id,full_name&role=eq.student&student_code=eq.' + enc(req.student));
    const teacher = tRows[0], student = sRows[0];
    if (!teacher) throw new Error('The requesting teacher profile was not found.');
    if (!student) throw new Error('Student ' + req.student + ' has no cloud profile yet, so the class cannot be published. Create the student ID from Admin Center first.');
    let course = (await get('/rest/v1/courses?select=id,title&title=eq.' + enc(courseName)))[0];
    if (!course) { const made = await call('POST', '/rest/v1/courses', { title: courseName, active: true }); course = Array.isArray(made) ? made[0] : made; }
    let enrollment = (await get('/rest/v1/enrollments?select=id&student_id=eq.' + enc(student.id) + '&course_id=eq.' + enc(course.id)))[0];
    if (enrollment) await call('PATCH', '/rest/v1/enrollments?id=eq.' + enc(enrollment.id), { teacher_id: teacher.id, status: 'active' });
    else { const made = await call('POST', '/rest/v1/enrollments', { student_id: student.id, teacher_id: teacher.id, course_id: course.id, status: 'active' }); enrollment = Array.isArray(made) ? made[0] : made; }
    if (!enrollment || !enrollment.id) throw new Error('Supabase did not return the enrollment. Check admin permissions.');
    const now = new Date(), first = new Date(now); first.setHours(0, 0, 0, 0); first.setDate(first.getDate() + ((dayIdx - first.getDay() + 7) % 7));
    const [hh, mm] = req.start.split(':').map(Number);
    const existing = await get('/rest/v1/classes?select=starts_at&enrollment_id=eq.' + enc(enrollment.id) + '&starts_at=gte.' + enc(now.toISOString()));
    const have = new Set(existing.map(c => new Date(c.starts_at).getTime()));
    const rows = [];
    for (let i = 0; i < weeks; i++) {
      const d = new Date(first); d.setDate(first.getDate() + 7 * i); d.setHours(hh, mm, 0, 0);
      if (d <= now) d.setDate(d.getDate() + 7);
      if (have.has(d.getTime())) continue;
      rows.push({ enrollment_id: enrollment.id, starts_at: d.toISOString(), duration_min: dur, meeting_url: link || null });
    }
    if (rows.length) await call('POST', '/rest/v1/classes', rows);
    await call('PATCH', '/rest/v1/complaints?id=eq.' + enc(req.id), { status: 'resolved', message: payloadOf(req, { decision: 'approved', course: courseName, weeks, decidedAt: new Date().toISOString() }) });
    return { published: rows.length, student: student.full_name, teacher: teacher.full_name };
  }
  async function reject(req, reason) {
    await call('PATCH', '/rest/v1/complaints?id=eq.' + enc(req.id), { status: 'resolved', message: payloadOf(req, { decision: 'rejected', reason: String(reason || '').trim(), decidedAt: new Date().toISOString() }) });
  }
  async function cancelClass(id) { await call('DELETE', '/rest/v1/classes?id=eq.' + enc(id)); }

  async function publishedClasses(days) {
    const now = new Date(), end = new Date(now); end.setDate(end.getDate() + (days || 14));
    const cls = await get('/rest/v1/classes?select=id,enrollment_id,starts_at,duration_min,meeting_url&starts_at=gte.' + enc(now.toISOString()) + '&starts_at=lt.' + enc(end.toISOString()) + '&order=starts_at.asc&limit=300');
    if (!cls.length) return [];
    const ens = await get('/rest/v1/enrollments?select=id,student_id,teacher_id,course_id&id=in.' + inList([...new Set(cls.map(c => c.enrollment_id))]));
    const pids = [...new Set(ens.flatMap(e => [e.student_id, e.teacher_id]).filter(Boolean))], cids = [...new Set(ens.map(e => e.course_id).filter(Boolean))];
    const profs = pids.length ? await get('/rest/v1/profiles?select=id,full_name,student_code&id=in.' + inList(pids)) : [];
    const crs = cids.length ? await get('/rest/v1/courses?select=id,title&id=in.' + inList(cids)) : [];
    return cls.map(c => { const e = ens.find(x => x.id === c.enrollment_id) || {}, s = profs.find(p => p.id === e.student_id) || {}, t = profs.find(p => p.id === e.teacher_id) || {}, k = crs.find(p => p.id === e.course_id) || {}; return Object.assign({}, c, { student: s.full_name || s.student_code || 'Student', teacher: t.full_name || t.student_code || 'Teacher', course: k.title || 'Class' }); });
  }

  /* ---------- rendering ---------- */
  const pill = r => '<span class="sr-pill ' + (r.decision === 'approved' ? 'ok' : r.decision === 'rejected' ? 'no' : r.decision === 'reviewed' ? 'done' : 'wait') + '">' + (r.decision === 'approved' ? 'Approved' : r.decision === 'rejected' ? 'Declined' : r.decision === 'reviewed' ? 'Reviewed' : 'Pending') + '</span>';
  const dur = r => { const d = minutes(r.end) - minutes(r.start); return d > 0 ? d + ' min' : ''; };

  function requestCard(r) {
    const courseOpts = ['<option value="">Select course</option>'].concat(courseList().map(c => '<option' + (c === r.suggestedCourse ? ' selected' : '') + '>' + esc(c) + '</option>')).join('');
    let h = '<article class="sr-card' + (r.pending ? ' is-pending' : '') + '" data-rid="' + esc(r.id) + '"><header><span class="sr-av">' + esc((r.teacherName || 'T').charAt(0).toUpperCase()) + '</span><div><b>' + esc(r.teacherName) + '</b><small>Teacher' + (r.teacherCode ? ' · ' + esc(r.teacherCode) : '') + ' · ' + esc(ago(r.createdAt)) + '</small></div>' + pill(r) + '</header>' +
      '<div class="sr-facts"><div><small>Student</small><b>' + esc(r.studentName) + '</b><em>' + esc(r.student) + '</em></div><div><small>Day</small><b>' + esc(r.day || '—') + '</b></div><div><small>Time</small><b>' + esc(to12(r.start)) + ' – ' + esc(to12(r.end)) + '</b><em>' + esc(dur(r)) + '</em></div></div>' +
      (r.note ? '<p class="sr-note">“' + esc(r.note) + '”</p>' : '');
    if (r.decision === 'approved') h += '<p class="sr-done">Published' + (r.course ? ' for <b>' + esc(r.course) + '</b>' : '') + (r.weeks ? ' · ' + r.weeks + ' weeks' : '') + '. The student can see it in the timetable.</p>';
    if (r.decision === 'rejected') h += '<p class="sr-done no">Declined' + (r.reason ? ': ' + esc(r.reason) : '.') + '</p>';
    if (r.pending) h += '<div class="sr-actions"><div class="sr-fields"><label>Course<select data-f="course">' + courseOpts + '</select></label><label>Repeat<select data-f="weeks"><option value="4">4 weeks</option><option value="8" selected>8 weeks</option><option value="12">12 weeks</option><option value="24">24 weeks</option></select></label><label>Meeting link (optional)<input data-f="link" type="url" placeholder="https://..."></label></div>' +
      '<div class="sr-reason" hidden><label>Reason for declining (shown to the teacher)<input data-f="reason" maxlength="160" placeholder="e.g. Slot already taken"></label></div>' +
      '<div class="sr-btns"><button type="button" class="b g" data-sr="approve">Approve &amp; publish</button><button type="button" class="b r" data-sr="reject">Decline</button></div></div>';
    return h + '</article>';
  }

  function myRequestsHtml(reqs) {
    if (!reqs.length) return '<p class="sr-empty">You have not sent any schedule requests yet.</p>';
    return '<div class="sr-list compact">' + reqs.map(r => '<div class="sr-mini"><div><b>' + esc(r.studentName || r.student) + (r.studentName && r.studentName !== r.student ? ' <em>' + esc(r.student) + '</em>' : '') + '</b><small>' + esc(r.day) + ' · ' + esc(to12(r.start)) + ' – ' + esc(to12(r.end)) + ' · ' + esc(ago(r.createdAt)) + '</small>' + (r.decision === 'rejected' && r.reason ? '<small class="no">Reason: ' + esc(r.reason) + '</small>' : '') + (r.decision === 'approved' ? '<small class="ok">Published to the timetable' + (r.weeks ? ' for ' + r.weeks + ' weeks' : '') + '</small>' : '') + '</div>' + pill(r) + '</div>').join('') + '</div>';
  }
  async function myRequests() { const rows = await get('/rest/v1/complaints?select=id,author_id,subject,message,status,created_at&subject=ilike.' + enc('*Schedule time request*') + '&order=created_at.desc&limit=30'); const reqs = rows.map(parse); const codes = [...new Set(reqs.map(r => r.student).filter(Boolean))];
    if (codes.length) { try { const st = await get('/rest/v1/profiles?select=student_code,full_name&student_code=in.' + inList(codes)); reqs.forEach(r => { const m = st.find(x => x.student_code === r.student); if (m && m.full_name) r.studentName = m.full_name; }); } catch (e) {} }
    reqs.forEach(r => { r.studentName = r.studentName || r.student; }); return reqs; }

  /* Admin dashboard block: summary + requests + published classes. Works in the classic panel and in Admin Center. */
  async function mountAdmin(box, opts) {
    opts = opts || {};
    if (!box) return;
    if (!token()) { box.innerHTML = '<p class="sr-empty">Sign in with your cloud Admin account to review teacher schedule requests.</p>'; return; }
    box.innerHTML = '<div class="sr-loading"><span class="pp-spin"></span> Loading schedule requests…</div>';
    let reqs = [], classes = [], err = '';
    try { [reqs, classes] = await Promise.all([listRequests(), publishedClasses(14)]); } catch (e) { err = e.message; }
    if (!box.isConnected) return;
    const pend = reqs.filter(r => r.pending), hist = reqs.filter(r => !r.pending).slice(0, 12);
    const week = classes.filter(c => new Date(c.starts_at) < new Date(Date.now() + 7 * 864e5));
    if (opts.onCount) opts.onCount(pend.length);
    const byDay = {}; classes.forEach(c => { const k = new Date(c.starts_at).toDateString(); (byDay[k] = byDay[k] || []).push(c); });
    box.innerHTML = (err ? '<p class="sr-err">' + esc(err) + '</p>' : '') +
      '<div class="sr-stats"><div><b>' + pend.length + '</b><small>Pending requests</small></div><div><b>' + week.length + '</b><small>Classes this week</small></div><div><b>' + new Set(classes.map(c => c.student)).size + '</b><small>Students scheduled</small></div></div>' +
      '<h4 class="sr-h"><i class="fa-solid fa-inbox"></i> Teacher requests <span class="sr-count">' + pend.length + '</span></h4>' +
      '<div class="sr-list">' + (pend.map(requestCard).join('') || '<p class="sr-empty">No pending requests. New teacher requests appear here automatically.</p>') + '</div>' +
      (hist.length ? '<details class="sr-hist"><summary>Recently reviewed (' + hist.length + ')</summary><div class="sr-list">' + hist.map(requestCard).join('') + '</div></details>' : '') +
      '<h4 class="sr-h"><i class="fa-solid fa-calendar-check"></i> Published classes · next 14 days</h4>' +
      '<div class="sr-pub">' + (Object.keys(byDay).map(k => '<section><h5>' + esc(new Date(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })) + '</h5>' + byDay[k].map(c => { const d = new Date(c.starts_at), e = new Date(d.getTime() + (c.duration_min || 30) * 60000), f = x => x.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}); return '<div class="sr-class"><time>' + esc(f(d)) + ' – ' + esc(f(e)) + '</time><div><b>' + esc(c.student) + '</b><small>' + esc(c.course) + ' · ' + esc(c.teacher) + '</small></div><button type="button" class="b r sm" data-sr-cancel="' + esc(c.id) + '">Cancel</button></div>'; }).join('') + '</section>').join('') || '<p class="sr-empty">No classes published yet.</p>') + '</div>';
    const reload = () => mountAdmin(box, opts);
    const handler = async e => {
      const cx = e.target.closest('[data-sr-cancel]');
      if (cx) { if (!confirm('Cancel this class session? The student and teacher will no longer see it.')) return; cx.disabled = true; try { await cancelClass(cx.dataset.srCancel); if (opts.onChange) opts.onChange(); reload(); } catch (x) { alert(x.message); cx.disabled = false; } return; }
      const b = e.target.closest('[data-sr]'); if (!b) return;
      const card = b.closest('.sr-card'), req = reqs.find(r => String(r.id) === card.dataset.rid), f = n => (card.querySelector('[data-f="' + n + '"]') || {}).value || '';
      if (b.dataset.sr === 'reject') {
        const rs = card.querySelector('.sr-reason');
        if (rs.hidden) { rs.hidden = false; b.textContent = 'Confirm decline'; card.querySelector('[data-f="reason"]').focus(); return; }
      }
      const all = card.querySelectorAll('button'); const label = b.textContent; all.forEach(x => x.disabled = true); b.textContent = 'Processing…';
      try {
        if (b.dataset.sr === 'approve') { const out = await approve(req, { course: f('course'), weeks: f('weeks'), link: f('link') }); if (typeof toast === 'function') toast('Approved. ' + out.published + ' classes published for ' + out.student + '.'); }
        else { await reject(req, f('reason')); if (typeof toast === 'function') toast('Request declined.'); }
        if (opts.onChange) opts.onChange(); reload();
      } catch (x) { all.forEach(y => y.disabled = false); b.textContent = label; let m = card.querySelector('.sr-err'); if (!m) { m = document.createElement('p'); m.className = 'sr-err'; card.appendChild(m); } m.textContent = x.message; }
    };
    if (box._srHandler) box.removeEventListener('click', box._srHandler);
    box._srHandler = handler; box.addEventListener('click', handler);
  }

  /* ---------- Weekly timetable (student + teacher): one row per real date, next 7 days ---------- */
  const t12 = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  function rel(d, end) { const ms = d - Date.now(); if (ms <= 0) return end > Date.now() ? 'Live now' : ''; const m = Math.round(ms / 60000); if (m < 60) return 'in ' + m + ' min'; if (m < 720) return 'in ' + Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); return ''; }
  function renderWeekGrid(rows, role) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(today.getDate() + i); return d; });
    const key = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
    const by = {}; rows.forEach(c => { const k = key(new Date(c.starts_at)); (by[k] = by[k] || []).push(c); });
    const strip = days.map((d, i) => { const n = (by[key(d)] || []).length; return '<button type="button" class="tt-chip' + (i === 0 ? ' today' : '') + (n ? ' has' : '') + '" data-tt="' + key(d) + '"><small>' + (i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' })) + '</small><b>' + d.getDate() + '</b><i>' + (n ? n + (n === 1 ? ' class' : ' classes') : '—') + '</i></button>'; }).join('');
    const body = days.map((d, i) => {
      const items = (by[key(d)] || []).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));
      return '<section class="tt-day' + (i === 0 ? ' today' : '') + (items.length ? '' : ' empty') + '" id="tt-' + key(d) + '"><div class="tt-date"><small>' + d.toLocaleDateString('en-US', { weekday: 'long' }) + '</small><b>' + d.getDate() + '</b><span>' + d.toLocaleDateString('en-US', { month: 'short' }) + (i === 0 ? ' · Today' : i === 1 ? ' · Tomorrow' : '') + '</span></div><div class="tt-items">' +
        (items.length ? items.map(c => { const s = new Date(c.starts_at), e = new Date(s.getTime() + (c.duration_min || 30) * 60000), who = role === 'teacher' ? (c.student || 'Student') : (c.teacher || 'Teacher'), r = rel(s, e);
          return '<article class="tt-card"><div class="tt-time"><b>' + esc(t12(s)) + '</b><small>to ' + esc(t12(e)) + '</small><em>' + (c.duration_min || 30) + ' min</em></div><div class="tt-info"><strong>' + esc(c.course) + '</strong><span><i>' + esc((who || '?').charAt(0).toUpperCase()) + '</i>' + esc(who) + '</span></div>' + (r ? '<span class="tt-rel' + (r === 'Live now' ? ' live' : '') + '">' + esc(r) + '</span>' : '') + (c.meeting_url ? '<a class="tt-join" href="' + esc(c.meeting_url) + '" target="_blank" rel="noopener">Join class</a>' : '') + '</article>'; }).join('') : '<p class="tt-none">No classes scheduled</p>') + '</div></section>';
    }).join('');
    return '<div class="tt-week"><div class="tt-strip">' + strip + '</div><div class="tt-days">' + body + '</div></div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-tt]'); if (!b) return; const el = document.getElementById('tt-' + b.dataset.tt); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); } });

  const S = window.BuraqSchedule = window.BuraqSchedule || {};
  S.renderWeekGrid = renderWeekGrid;
  Object.assign(S, { sendRequest, listRequests, myRequests, myRequestsHtml, pendingCount, approveRequest: approve, rejectRequest: reject, mountAdmin, publishedClasses });
  // Keep the older entry point working but route it through the new structured request.
  S.requestTimeChange = (studentCode, day, start, end, note) => sendRequest(studentCode, day, start, end, note);
})();
