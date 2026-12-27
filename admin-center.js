/* Buraq Institute: Admin Control Center (Supabase). Opens after admin login. */
(function () {
  const C = () => window.BURAQ_SUPABASE, B = () => C().url.replace(/\/$/, '');
  const tok = () => sessionStorage.getItem('buraq_tok');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Course list used when creating an ID (taken from the website's course list, with a safe fallback). */
  const FALLBACK_COURSES = ['Noorani Qaida', 'Nazra with Tajweed', 'Tajweed', 'Tarjuma', 'Hifz ul Quran', 'Arabic Grammar', 'Arabic Language', 'Usool-e-Hadith', 'Spoken English', 'Hadiths'];
  const courses = () => { try { if (typeof COURSES !== 'undefined' && COURSES.length) return COURSES.map(c => c.n); } catch (e) {} return FALLBACK_COURSES; };
  const matchCourse = txt => { const t = String(txt || '').trim().toLowerCase(); if (!t) return ''; return courses().find(n => n.toLowerCase() === t) || courses().find(n => t.includes(n.toLowerCase()) || n.toLowerCase().includes(t)) || ''; };
  const courseSelect = (id, selected, placeholder) => '<select id="' + id + '"><option value="">' + esc(placeholder || 'Select a course') + '</option>' +
    courses().map(n => '<option value="' + esc(n) + '"' + (n === selected ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';

  async function api(path, o = {}) {
    const r = await fetch(B() + path, Object.assign({}, o, { headers: Object.assign({ apikey: C().anonKey, Authorization: 'Bearer ' + tok(), 'Content-Type': 'application/json', Prefer: 'return=representation' }, o.headers || {}) }));
    const t = await r.text(); let j; try { j = JSON.parse(t); } catch (e) { j = t; }
    if (r.status === 401) throw new Error('Session expired. Please log in again.');
    if (!r.ok) { let m = (j && (j.message || j.msg)) || t; if (/permission denied/i.test(m)) m += ' (Run 004_grants.sql in the Supabase SQL Editor.)'; throw new Error(m); }
    return j;
  }
  const pick = (p, re) => { const k = Object.keys(p || {}).find(k => re.test(k) && p[k]); return k ? p[k] : ''; };
  const genPw = () => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  const waNumber = phone => { let p = String(phone || '').replace(/\D/g, ''); if (p.startsWith('00')) p = p.slice(2); else if (p.startsWith('0')) p = '92' + p.slice(1); return p; };
  let st = { tab: 'req', inq: [], cred: [], q: '', msg: '', last: null, profiles: [], courses: [], schedules: [], enrollments: [], scheduleRequests: [], reqPending: 0 };

  async function createUser(role, name, phone, course) {
    const year = new Date().getFullYear(), prefix = 'BI-' + year + '-';
    const rows = await api('/rest/v1/credentials?select=code&role=eq.' + role);
    const n = rows.map(r => String(r.code)).filter(c => role === 'teacher' ? c.startsWith('TCH-') : c.startsWith(prefix))
      .map(c => parseInt(c.split('-').pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0) + 1;
    const code = role === 'teacher' ? 'TCH-' + String(n).padStart(3, '0') : prefix + String(n).padStart(4, '0');
    const pw = genPw(), email = window.supaEmailFor(code);
    const r = await fetch(B() + '/auth/v1/signup', { method: 'POST', headers: { apikey: C().anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw, data: { full_name: name } }) });
    let j = {};
    try { j = await r.json(); } catch (_) {}
    if (!r.ok) {
      const reason = j.msg || j.message || j.error_description || j.error || 'Sign-up failed.';
      if (/already registered|already been registered|user already exists/i.test(reason)) {
        const res = await window.supaRepairLogin(code, pw).catch(() => 'failed');
        if (res !== 'fixed') throw new Error('This login email already exists in Supabase Auth and could not be repaired automatically. Run 005_login_repair.sql, then press Repair login.');
        const prof = await api('/rest/v1/profiles?select=id&student_code=eq.' + encodeURIComponent(code)).catch(() => []);
        if (prof[0]) { await api('/rest/v1/profiles?id=eq.' + prof[0].id, { method: 'PATCH', body: JSON.stringify({ role, full_name: name, phone: phone || null }) }); await api('/rest/v1/credentials', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify({ code, role, email, password: pw, full_name: name, phone: phone || '', course: course || '' }) }); return { code, pw, name, phone, role, course }; }
        throw new Error('Login repaired but its profile was not found.');
      }
      throw new Error(reason);
    }
    const uid = (j.user && j.user.id) || j.id;
    if (!uid) throw new Error('Supabase did not return a user ID. The account was not created. Check Authentication settings and try again.');
    // If email confirmation is ON, Supabase gives no session. Activate the login through the admin-only repair function instead of failing.
    if (!j.session && !j.access_token) {
      const res = await window.supaRepairLogin(code, pw).catch(e => { throw new Error('Account created but could not be activated: ' + e.message + ' Run supabase/migrations/005_login_repair.sql in the SQL Editor.'); });
      if (res !== 'fixed') throw new Error('Account could not be activated (' + res + ').');
    }
    await api('/rest/v1/profiles?id=eq.' + uid, { method: 'PATCH', body: JSON.stringify({ role, full_name: name, student_code: code, phone: phone || null }) });
    await api('/rest/v1/credentials', { method: 'POST', body: JSON.stringify({ code, role, email, password: pw, full_name: name, phone: phone || '', course: course || '' }) });
    return { code, pw, name, phone, role, course };
  }

  function waLink(c) {
    const m = 'Assalam-o-Alaikum ' + c.name + '!\nBuraq Institute portal login:\nID: ' + c.code + '\nPassword: ' + (c.pw || c.password) + (c.course ? '\nCourse: ' + c.course : '') + '\nLogin: ' + location.origin + location.pathname;
    return 'https://wa.me/' + waNumber(c.phone) + '?text=' + encodeURIComponent(m);
  }

  async function loadAdminSchedules(){
    const [profiles,enrollments,classes,coursesRows,scheduleRequests]=await Promise.all([
      api('/rest/v1/profiles?select=id,role,student_code,full_name'),
      api('/rest/v1/enrollments?select=id,student_id,teacher_id,course_id'),
      api('/rest/v1/classes?select=id,enrollment_id,starts_at,duration_min,meeting_url&starts_at=gte.'+encodeURIComponent(new Date().toISOString())+'&order=starts_at.asc&limit=200'),
      api('/rest/v1/courses?select=id,title,active'),
      api('/rest/v1/complaints?select=id,author_id,subject,message,status,created_at&subject=ilike.*Schedule*&order=created_at.desc&limit=100')
    ]);
    st.profiles=profiles;st.enrollments=enrollments;st.schedules=classes;st.courses=coursesRows;st.scheduleRequests=scheduleRequests;
  }
  async function createWeeklySchedule(){
    const sc=id=>document.getElementById(id)?.value||'';
    const student=st.profiles.find(p=>p.student_code===sc('scStudent')&&p.role==='student');
    const teacher=st.profiles.find(p=>p.student_code===sc('scTeacher')&&p.role==='teacher');
    const courseName=sc('scCourse'),day=sc('scDay'),time=sc('scTime'),endTime=sc('scEndTime'),weeks=Number(sc('scWeeks'))||8,link=sc('scLink').trim();
    if(!student||!teacher||!courseName||!time||!endTime){const missing=[];if(!student)missing.push('a valid Student account');if(!teacher)missing.push('a valid Teacher account');if(!courseName)missing.push('a Course');if(!time)missing.push('a Start time');if(!endTime)missing.push('an End time');st.msg='Cannot publish schedule: select '+missing.join(', ')+'. Only Supabase-linked accounts with a profile and ID can be scheduled. Students available: '+st.profiles.filter(p=>p.role==='student'&&p.student_code).length+'; teachers available: '+st.profiles.filter(p=>p.role==='teacher'&&p.student_code).length+'.';return render();}
    const [sh,sm]=time.split(':').map(Number),[eh,em]=endTime.split(':').map(Number);const calculated=(eh*60+em)-(sh*60+sm);if(calculated<=0||calculated>240){st.msg='End time must be after start time (maximum class duration: 4 hours).';return render();}
    let course=st.courses.find(c=>c.title.toLowerCase()===courseName.toLowerCase());
    if(!course){const made=await api('/rest/v1/courses',{method:'POST',body:JSON.stringify({title:courseName,active:true})});course=Array.isArray(made)?made[0]:made;}
    let enrollment=st.enrollments.find(e=>e.student_id===student.id&&e.course_id===course.id);
    if(enrollment){await api('/rest/v1/enrollments?id=eq.'+enrollment.id,{method:'PATCH',body:JSON.stringify({teacher_id:teacher.id,status:'active'})});}
    else {const made=await api('/rest/v1/enrollments',{method:'POST',body:JSON.stringify({student_id:student.id,teacher_id:teacher.id,course_id:course.id,status:'active'})});enrollment=Array.isArray(made)?made[0]:made;}
    if(!enrollment?.id)throw new Error('The student-teacher enrollment was not returned by Supabase. Check the Admin role and the enrollments table permissions.');
    const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],target=days.indexOf(day),now=new Date(),first=new Date(now);first.setHours(0,0,0,0);first.setDate(first.getDate()+((target-first.getDay()+7)%7));
    const [hh,mm]=time.split(':').map(Number);const rows=[];
    for(let i=0;i<weeks;i++){const d=new Date(first);d.setDate(first.getDate()+7*i);d.setHours(hh,mm,0,0);if(d<=now)d.setDate(d.getDate()+7);rows.push({enrollment_id:enrollment.id,starts_at:d.toISOString(),duration_min:calculated,meeting_url:link||null});}
    try{await api('/rest/v1/classes',{method:'POST',body:JSON.stringify(rows)});}catch(err){throw new Error('The student/teacher assignment was prepared, but Supabase could not save the class sessions: '+err.message+' Check that migration 001 classes table and admin RLS policies are installed.');}
    st.msg='';await load();
  }
  async function load() {
    st.msg = '';
    try {
      st.inq = await api('/rest/v1/inquiries?select=*&order=created_at.desc&limit=500');
      st.cred = await api('/rest/v1/credentials?select=*&order=created_at.desc&limit=1000');
      if (window.BuraqSchedule && window.BuraqSchedule.pendingCount) st.reqPending = await window.BuraqSchedule.pendingCount();
      if (st.tab === 'sch') await loadAdminSchedules();
    } catch (e) { st.msg = e.message; }
    render();
  }

  function css() {
    if (document.getElementById('acCss')) return;
    const s = document.createElement('style'); s.id = 'acCss';
    s.textContent = `#ac{position:fixed;inset:0;z-index:9999;background:radial-gradient(900px 420px at 92% -8%,rgba(228,189,102,.16),transparent 62%),var(--pp-bg,#f4efe5);color:var(--pp-text,#26190f);font:15px/1.5 Inter,system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;overflow:hidden}
#ac *{box-sizing:border-box}
#ac header{position:sticky;top:0;z-index:55;background:var(--pp-grad-top,linear-gradient(135deg,#1b110a,#3a2516 58%,#5b3b1e));color:#fff;padding:10px max(14px,env(safe-area-inset-right)) 10px max(14px,env(safe-area-inset-left));display:flex;gap:8px;align-items:center;min-height:58px;border-bottom:1px solid rgba(228,189,102,.35);box-shadow:0 6px 22px -10px rgba(0,0,0,.55)}
#ac header h1{font-size:.95rem;min-width:0;margin:0;flex:1;color:var(--pp-gold-2,#e4bd66);font-weight:700;line-height:1.25}
#ac nav{position:sticky;top:58px;z-index:50;display:flex;gap:8px;overflow-x:auto;padding:10px 14px;background:var(--pp-surface,#fffdf9);border-bottom:1px solid var(--pp-line,#e6dac7);scrollbar-width:none}
#ac nav::-webkit-scrollbar{display:none}
#ac nav button{flex:0 0 auto;min-width:max-content;border:1px solid var(--pp-line,#e6dac7);border-radius:999px;padding:9px 15px;background:var(--pp-surface-2,#faf4e8);color:var(--pp-text,#26190f);font:600 .88rem/1.2 inherit;font-family:inherit;white-space:nowrap;cursor:pointer;transition:transform .2s,border-color .2s}
#ac nav button:hover{border-color:var(--pp-gold,#b58528)}
#ac nav button.on{background:var(--pp-grad-gold,linear-gradient(135deg,#b58528,#e4bd66));color:#24160b;border-color:transparent}
#ac main{flex:1;overflow:auto;padding:14px 14px max(40px,env(safe-area-inset-bottom));min-width:0;-webkit-overflow-scrolling:touch}
#ac .head{position:relative;overflow:hidden;isolation:isolate;background:var(--pp-grad-top,linear-gradient(135deg,#1b110a,#3a2516 58%,#5b3b1e));color:#fff;border:1px solid rgba(228,189,102,.28);border-radius:18px;padding:18px 20px;margin:0 0 14px;box-shadow:var(--pp-shadow-md,0 18px 38px -18px rgba(38,25,15,.34))}
#ac .head::before{content:"";position:absolute;z-index:-1;right:-50px;top:-70px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(228,189,102,.34),transparent 68%)}
#ac .head small{display:inline-block;padding:3px 11px;border-radius:999px;font-size:.66rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--pp-gold-2,#e4bd66);background:rgba(228,189,102,.14);border:1px solid rgba(228,189,102,.3)}
#ac .head h2{margin:8px 0 4px;font-size:clamp(1.3rem,4.6vw,1.8rem);line-height:1.25;color:#fff}
#ac .head p{margin:0;color:rgba(255,255,255,.78);font-size:.9rem}
#ac .stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0 0 14px}
#ac .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));gap:12px;align-items:start}
#ac .c{background:var(--pp-surface,#fffdf9);color:var(--pp-text,#26190f);border:1px solid var(--pp-line,#e6dac7);border-radius:16px;padding:14px 16px;box-shadow:var(--pp-shadow-sm,0 8px 20px -12px rgba(38,25,15,.2));min-width:0;overflow-wrap:anywhere}
#ac .stats .c{border-top:3px solid var(--pp-gold,#b58528);font-size:.82rem;color:var(--pp-muted,#74655a)}
#ac .stats .c b{font-size:1.7rem;display:block;color:var(--pp-gold,#b58528);line-height:1.2}
#ac .ok{border-color:#25d366;background:linear-gradient(180deg,var(--pp-surface,#fffdf9),var(--pp-green-soft,#e2f1ea))}
#ac small{color:var(--pp-muted,#74655a)}
#ac button.b{display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:10px;padding:10px 14px;min-height:40px;background:var(--pp-grad-gold,#b58528);color:#24160b;font:600 .86rem/1 inherit;font-family:inherit;margin:8px 8px 0 0;cursor:pointer;transition:transform .2s,filter .2s}
#ac button.b:hover{transform:translateY(-1px);filter:brightness(1.05)}
#ac button.g{background:#1f9d57;color:#fff}#ac button.r{background:#a8322a;color:#fff}#ac button.o{background:#5a4a3a;color:#fff}
#ac a{text-decoration:none}
#ac header button.b{margin:0;min-height:38px;padding:8px 12px;flex:0 0 auto}
#ac label{font-weight:600;font-size:.85rem;display:block}
#ac input,#ac select{width:100%;min-height:44px;padding:10px 12px;border:1.5px solid var(--pp-line,#e6dac7);border-radius:11px;margin:4px 0 12px;font:inherit;font-size:16px;background:var(--pp-surface,#fffdf9);color:var(--pp-text,#26190f);transition:border-color .2s,box-shadow .2s}
#ac input:focus,#ac select:focus{outline:none;border-color:var(--pp-gold,#b58528);box-shadow:0 0 0 4px var(--pp-gold-soft,rgba(181,133,40,.13))}
#ac .tag{font-size:.72rem;font-weight:700;background:var(--pp-gold-soft,rgba(181,133,40,.13));color:var(--pp-text,#26190f);border-radius:8px;padding:2px 8px}
#ac code{background:var(--pp-gold-soft,rgba(181,133,40,.13));color:var(--pp-text,#26190f);padding:2px 7px;border-radius:6px;font-size:.92em}
#ac .err{color:var(--pp-red,#a8322a);font-weight:600;background:var(--pp-red-soft,#fbe3e0);padding:10px 14px;border-radius:12px;margin:0 0 12px}
#ac .empty{color:var(--pp-muted,#74655a);padding:18px 4px}
#ac summary{cursor:pointer;color:var(--pp-gold,#b58528);font-weight:600;margin-top:6px}
#ac .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
@media(min-width:1100px){#ac{display:grid;grid-template-columns:240px 1fr;grid-template-rows:auto 1fr}#ac header{grid-column:1/3}
#ac nav{flex-direction:column;overflow:visible;padding:14px;border-bottom:0;border-right:1px solid var(--pp-line,#e6dac7);gap:8px}#ac nav button{text-align:left;border-radius:12px;padding:12px 14px}
#ac main{padding:22px 28px 40px}#ac .stats{grid-template-columns:repeat(4,minmax(0,1fr))}}`;
    s.textContent += `@media(max-width:1099px){#ac{display:flex!important;flex-direction:column!important}#ac nav{display:flex!important;flex-direction:row!important;overflow-x:auto!important;border-right:0!important;border-bottom:1px solid var(--pp-line)!important;padding:8px 12px!important}#ac nav button{text-align:center!important;flex:0 0 auto!important}#ac main{padding:12px!important}#ac .grid{grid-template-columns:minmax(0,1fr)!important}#ac .stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(min-width:1100px){#ac .grid{grid-template-columns:repeat(auto-fit,minmax(320px,1fr))!important}}`;
    document.head.appendChild(s);
  }

  const TABS = { pay: ['Payments', 'Student receipts'],
    req: ['Admission Requests', 'Review new registrations, confirm the course and create the student ID and password.'],
    stu: ['Students', 'All student IDs, passwords and courses. Send the login details on WhatsApp.'],
    tch: ['Teachers', 'All teacher IDs and passwords. Send the login details on WhatsApp.'],
    add: ['Create ID and Password', 'Create a new student or teacher account and choose the course from the list.'],
    oth: ['Messages and Complaints', 'Contact messages, complaints and other submissions from the website.'],
    sch: ['Schedule & Time Manager', 'Set exact start/end times, publish recurring classes, and review teacher schedule requests.']
  };

  function card(c) {
    return '<div class="c"><div class="row"><b>' + esc(c.full_name) + '</b> <span class="tag">' + esc(c.role) + '</span></div>' +
      '<small>ID:</small> <code>' + esc(c.code) + '</code> <small>Password:</small> <code>' + esc(c.password) + '</code><br>' +
      '<small>' + esc(c.phone || 'No phone') + (c.course ? ' | ' + esc(c.course) : '') + '</small><br>' +
      '<a href="' + waLink(c) + '" target="_blank" rel="noopener"><button type="button" class="b g">WhatsApp</button></a><button type="button" class="b o" data-a="copy" data-i="' + esc(c.code) + '">Copy</button><button type="button" class="b" data-a="repair" data-busy="Repairing..." data-i="' + esc(c.code) + '">Repair login</button></div>';
  }
  const matchQ = c => { const q = st.q.trim().toLowerCase(); return !q || [c.full_name, c.code, c.phone, c.course].some(v => String(v || '').toLowerCase().includes(q)); };
  const searchBox = () => '<input id="acQ" type="search" placeholder="Search by name, ID, phone or course" value="' + esc(st.q) + '" style="margin-top:0">';

  function render() { draw(); const p = document.getElementById('acPay'); if (p) window.showReceipts(p); }
  function draw() {
    const root = document.getElementById('ac'); if (!root) return;
    const req = st.inq.filter(i => i.type === 'registration' && i.status === 'new');
    const oth = st.inq.filter(i => i.type !== 'registration');
    const stu = st.cred.filter(c => c.role === 'student'), tch = st.cred.filter(c => c.role === 'teacher');
    const tabs = [['pay', 'Payments'], ['req', 'Requests (' + req.length + ')'], ['stu', 'Students (' + stu.length + ')'], ['tch', 'Teachers (' + tch.length + ')'], ['sch', 'Schedule & Time Manager' + (st.reqPending ? ' <b class="acb">' + st.reqPending + '</b>' : '')], ['add', '+ Create ID'], ['oth', 'Messages (' + oth.length + ')']];
    let h = '<header><h1>Buraq Admin Center</h1><button type="button" class="b o" data-a="classic">Classic panel</button><button type="button" class="b r" data-a="out">Logout</button></header>' +
      '<nav>' + tabs.map(t => '<button type="button" class="' + (st.tab === t[0] ? 'on' : '') + '" data-a="tab" data-i="' + t[0] + '">' + t[1] + '</button>').join('') + '</nav><main>';
    h += '<div class="head"><small>Admin Center</small><h2>' + TABS[st.tab][0] + '</h2><p>' + TABS[st.tab][1] + '</p></div>';
    h += '<div class="stats"><div class="c"><b>' + req.length + '</b>Pending requests</div><div class="c"><b>' + stu.length + '</b>Students</div><div class="c"><b>' + tch.length + '</b>Teachers</div><div class="c"><b>' + oth.filter(i => i.type === 'complaint').length + '</b>Complaints</div></div>';
    if (st.msg) h += '<p class="err">' + esc(st.msg) + '</p>';
    if (st.last) h += '<div class="c ok" style="margin-bottom:12px"><b>Account created</b> <span class="tag">' + esc(st.last.role) + '</span><br>' + esc(st.last.name) + '<br>ID: <code>' + esc(st.last.code) + '</code> Password: <code>' + esc(st.last.pw) + '</code>' + (st.last.course ? '<br>Course: ' + esc(st.last.course) : '') +
      '<br><a href="' + waLink(st.last) + '" target="_blank" rel="noopener"><button type="button" class="b g">Send on WhatsApp</button></a></div>';
    if (st.tab === 'stu' || st.tab === 'tch') h += '<div style="margin-bottom:12px">' + searchBox() + '</div>';
    h += '<div class="grid">';
    if (st.tab === 'pay') h += '<div class="c" id="acPay"></div>';
    if (st.tab === 'req') h += req.length ? req.map(i => {
      const p = i.payload || {}, want = pick(p, /course/i), sel = matchCourse(want);
      return '<div class="c"><div class="row"><b>' + esc(pick(p, /name/i) || 'New request') + '</b> <span class="tag">' + esc(want || 'No course') + '</span></div>' +
        '<small>' + esc(pick(p, /phone|whats|mobile|contact/i)) + ' ' + esc(pick(p, /country|city/i)) + ' | ' + esc(new Date(i.created_at).toLocaleString()) + '</small>' +
        '<details><summary>Details</summary><small>' + Object.keys(p).map(k => esc(k) + ': ' + esc(p[k])).join('<br>') + '</small></details>' +
        '<label style="margin-top:10px">Course for this student</label>' + courseSelect('acC_' + i.id, sel) +
        '<button type="button" class="b" data-a="approve" data-busy="Creating ID..." data-i="' + i.id + '">Approve + create ID</button><button type="button" class="b r" data-a="reject" data-busy="Rejecting..." data-i="' + i.id + '">Reject</button></div>';
    }).join('') : '<p class="empty">No pending requests.</p>';
    if (st.tab === 'stu') { const l = stu.filter(matchQ); h += l.map(card).join('') || '<p class="empty">No students found.</p>'; }
    if (st.tab === 'tch') { const l = tch.filter(matchQ); h += l.map(card).join('') || '<p class="empty">No teachers found.</p>'; }
    if (st.tab === 'add') h += '<div class="c"><label for="acRole">Role</label><select id="acRole"><option value="student">Student</option><option value="teacher">Teacher</option></select>' +
      '<label for="acName">Full name</label><input id="acName" autocomplete="off" placeholder="e.g. Abdullah Khan">' +
      '<label for="acPhone">WhatsApp number</label><input id="acPhone" inputmode="tel" placeholder="03xx xxxxxxx or +92...">' +
      '<label for="acCourse">Course</label>' + courseSelect('acCourse', '', 'Select a course') +
      '<button type="button" class="b" data-a="add" data-busy="Creating ID...">Create ID + Password</button></div>';
    if (st.tab === 'sch') {
      const students = st.profiles.filter(c=>c.role==='student' && c.student_code), teachers = st.profiles.filter(c=>c.role==='teacher' && c.student_code);
      h += '<div class="grid schedule-manager-grid"><div class="c sr-wrap" id="acSchedReq"></div><div class="c schedule-form-card"><span class="tag">ADMIN · TIME CONTROL</span><h3>Set class day & time</h3><p class="muted">Choose the exact start and end time. The system publishes the next occurrences automatically.</p><label>Student</label><select id="scStudent"><option value="">'+(students.length?'Select student':'No linked student profiles found')+'</option>'+students.map(c=>'<option value="'+esc(c.student_code)+'">'+esc(c.full_name||c.student_code)+' ('+esc(c.student_code)+')</option>').join('')+'</select><label>Teacher</label><select id="scTeacher"><option value="">'+(teachers.length?'Select teacher':'No linked teacher profiles found')+'</option>'+teachers.map(c=>'<option value="'+esc(c.student_code)+'">'+esc(c.full_name||c.student_code)+' ('+esc(c.student_code)+')</option>').join('')+'</select><label>Course</label><select id="scCourse"><option value="">Select course</option>'+courses().map(c=>'<option>'+esc(c)+'</option>').join('')+'</select><label>Class day</label><select id="scDay"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option><option>Saturday</option><option>Sunday</option></select><div class="row"><div style="flex:1"><label>Start time</label><input id="scTime" type="time" value="17:00" required></div><div style="flex:1"><label>End time</label><input id="scEndTime" type="time" value="17:30" required></div></div><label>Repeat for</label><select id="scWeeks"><option value="4">4 weeks</option><option value="8" selected>8 weeks</option><option value="12">12 weeks</option></select><label>Online meeting link (optional)</label><input id="scLink" type="url" placeholder="https://..."><button type="button" class="b" data-a="scheduleAdd">Publish weekly timetable</button><p><small>Saved to your existing Supabase classes and enrollments tables. No SQL changes required.</small></p>'+(students.length&&teachers.length?'':'<p class="err">One or more account profiles are missing their Student/Teacher ID. Recreate or repair those account profiles before scheduling.</p>')+'</div></div>';
    }
    if (st.tab === 'oth') h += oth.map(i => '<div class="c"><span class="tag">' + esc(i.type) + '</span> <small>' + esc(new Date(i.created_at).toLocaleString()) + '</small><br><small>' + Object.keys(i.payload || {}).map(k => esc(k) + ': ' + esc(i.payload[k])).join('<br>') + '</small></div>').join('') || '<p class="empty">No messages yet.</p>';
    root.innerHTML = h + '</div></main>';
    if (st.tab === 'sch' && window.BuraqSchedule && window.BuraqSchedule.mountAdmin) window.BuraqSchedule.mountAdmin(document.getElementById('acSchedReq'), { onCount: n => { st.reqPending = n; const b = root.querySelector('nav button[data-i="sch"]'); if (b) b.innerHTML = 'Schedule & Time Manager' + (n ? ' <b class="acb">' + n + '</b>' : ''); }, onChange: () => { load(); } });
    if(st.tab==='sch') { const box=document.getElementById('acScheduleRows'); if(box){ box.innerHTML=st.schedules.map(c=>{const en=st.enrollments.find(e=>e.id===c.enrollment_id)||{},sp=st.profiles.find(p=>p.id===en.student_id)||{},tp=st.profiles.find(p=>p.id===en.teacher_id)||{},d=new Date(c.starts_at),end=new Date(d.getTime()+(c.duration_min||30)*60000);return '<div class="c" style="margin:8px 0"><b>'+esc(d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'}))+'</b><br>'+esc(d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}))+' – '+esc(end.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}))+'<br>'+esc(sp.full_name||'Student')+' · '+esc(tp.full_name||'Teacher')+'<br><small>'+esc(c.duration_min||30)+' minutes</small> <button type="button" class="b r" data-a="scheduleDelete" data-i="'+esc(c.id)+'">Cancel class</button></div>';}).join('')||'<p class="empty">No upcoming classes found.</p>'; } const rq=document.getElementById('acScheduleRequests');if(rq){rq.innerHTML=st.scheduleRequests.map(r=>{const p=st.profiles.find(x=>x.id===r.author_id)||{};return '<div class="c" style="margin:8px 0"><b>'+esc(r.subject)+'</b><br><small>'+esc(p.full_name||'Teacher')+' · '+esc(new Date(r.created_at).toLocaleString())+'</small><p>'+esc(r.message).replace(/\n/g,'<br>')+'</p><span class="tag">'+esc(r.status)+'</span>'+(r.status!=='resolved'?'<br><button type="button" class="b" data-a="scheduleRequestResolve" data-i="'+esc(r.id)+'">Mark reviewed</button>':'')+'</div>';}).join('')||'<p class="empty">No teacher schedule requests.</p>'; }}
  }

  async function act(a, i) {
    st.msg = '';
    try {
      if (a === 'tab') { st.tab = i; st.last = null; st.q = ''; return render(); }
      if (a === 'out') { sessionStorage.removeItem('buraq_tok'); document.getElementById('ac').remove(); document.body.classList.remove('no-scroll'); if (typeof logout === 'function') logout(); else location.reload(); return; }
      if (a === 'classic') { document.getElementById('ac').remove(); return openAdmin(); }
      if (a === 'copy') {
        const c = st.cred.find(x => x.code === i); if (!c) return;
        const t = 'ID: ' + c.code + '\nPassword: ' + c.password + (c.course ? '\nCourse: ' + c.course : '');
        if (navigator.clipboard) await navigator.clipboard.writeText(t).catch(() => {});
        const b = document.querySelector('#ac [data-a="copy"][data-i="' + i + '"]'); if (b) { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500); }
        return;
      }
      if (a === 'repair') {
        const c = st.cred.find(x => x.code === i); if (!c) return;
        let res = await window.supaRepairLogin(c.code, c.password);
        if (res === 'missing') {   // no auth user exists at all: create it, then activate
          await fetch(B() + '/auth/v1/signup', { method: 'POST', headers: { apikey: C().anonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: window.supaEmailFor(c.code), password: c.password, data: { full_name: c.full_name } }) });
          res = await window.supaRepairLogin(c.code, c.password);
        }
        st.msg = res === 'fixed' ? 'Login repaired for ' + c.code + '. It now signs in with the saved password.' : 'Repair result for ' + c.code + ': ' + res;
        return load();
      }
      if (a === 'reject') { await api('/rest/v1/inquiries?id=eq.' + i, { method: 'PATCH', body: JSON.stringify({ status: 'rejected' }) }); return load(); }
      if (a === 'approve') {
        const q = st.inq.find(x => String(x.id) === String(i)), p = q.payload || {};
        const sel = document.getElementById('acC_' + i), course = (sel && sel.value) || pick(p, /course/i);
        if (!course) { st.msg = 'Please select a course for this student.'; return render(); }
        st.last = await createUser('student', pick(p, /name/i) || 'Student', pick(p, /phone|whats|mobile|contact/i), course);
        await api('/rest/v1/inquiries?id=eq.' + i, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) });
        return load();
      }
      if (a === 'add') {
        const n = document.getElementById('acName').value.trim(), role = document.getElementById('acRole').value, course = document.getElementById('acCourse').value;
        if (!n) { st.msg = 'Please enter the full name.'; return render(); }
        if (role === 'student' && !course) { st.msg = 'Please select a course.'; return render(); }
        st.last = await createUser(role, n, document.getElementById('acPhone').value, course);
        st.tab = st.last.role === 'teacher' ? 'tch' : 'stu'; return load();
      }
    } catch (e) { st.msg = e.message; render(); }
  }

  window.openAdminCenter = function (initialTab) {
    if (initialTab && ['req','stu','tch','sch','add','oth'].includes(initialTab)) st.tab=initialTab;
    if (!tok()) { alert('Please log in again.'); return; }
    css(); let r = document.getElementById('ac');
    if (!r) {
      r = document.createElement('div'); r.id = 'ac'; document.body.appendChild(r);
      r.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { if(b.dataset.a==='scheduleAdd'){ createWeeklySchedule().catch(e=>{st.msg=e.message;render();}); } else if(b.dataset.a==='scheduleDelete'){ api('/rest/v1/classes?id=eq.'+encodeURIComponent(b.dataset.i),{method:'DELETE'}).then(load).catch(e=>{st.msg=e.message;render();}); } else if(b.dataset.a==='scheduleRequestResolve'){ api('/rest/v1/complaints?id=eq.'+encodeURIComponent(b.dataset.i),{method:'PATCH',body:JSON.stringify({status:'resolved'})}).then(load).catch(e=>{st.msg=e.message;render();}); } else act(b.dataset.a, b.dataset.i); } });
      r.addEventListener('input', e => {
        if (e.target.id !== 'acQ') return;
        const pos = e.target.selectionStart; st.q = e.target.value; render();
        const n = document.getElementById('acQ'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} }
      });
    }
    document.body.classList.add('no-scroll'); r.innerHTML = '<div class="pp-loader"><span class="pp-spin"></span>Loading Admin Center...</div>'; load();
  };
})();

