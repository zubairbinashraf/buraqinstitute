/* Buraq shared class schedule client. Uses existing Supabase classes/enrollments tables. */
(function(){
  const cfg=()=>window.BURAQ_SUPABASE||{}, base=()=>String(cfg().url||'').replace(/\/$/,''), key=()=>cfg().anonKey||'', token=()=>sessionStorage.getItem('buraq_tok')||'';
  const headers=()=>({apikey:key(),Authorization:'Bearer '+token(),'Content-Type':'application/json'});
  async function get(path){const r=await fetch(base()+path,{headers:headers()});const t=await r.text();let j;try{j=t?JSON.parse(t):[]}catch(_){j=[]}if(!r.ok)throw new Error(j.message||j.details||'Could not load class schedule ('+r.status+').');return j;}
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function upcoming(){
    if(!base()||!key()||!token())return [];
    const user=await get('/auth/v1/user'); if(!user||!user.id)throw new Error('Please sign in again to view your timetable.');
    const role=(window.currentAccount&&window.currentAccount()?.role)||'';
    let enrollPath='/rest/v1/enrollments?select=id,student_id,teacher_id,course_id&';
    // The authenticated profile determines which side of each enrollment is visible.
    const prof=await get('/rest/v1/profiles?select=id,role,student_code,full_name&id=eq.'+encodeURIComponent(user.id));
    const p=Array.isArray(prof)?prof[0]:null; if(!p)throw new Error('Your account profile could not be found.');
    enrollPath += p.role==='teacher'?'teacher_id=eq.':'student_id=eq.'; enrollPath+=encodeURIComponent(user.id);
    const ens=await get(enrollPath); if(!ens.length)return [];
    const ids=ens.map(e=>e.id), now=new Date(), end=new Date(now);end.setDate(end.getDate()+7);
    const inList='('+ids.join(',')+')';
    const classes=await get('/rest/v1/classes?select=id,enrollment_id,starts_at,duration_min,meeting_url&enrollment_id=in.'+encodeURIComponent(inList)+'&starts_at=gte.'+encodeURIComponent(now.toISOString())+'&starts_at=lt.'+encodeURIComponent(end.toISOString())+'&order=starts_at.asc');
    const studentIds=[...new Set(ens.map(e=>e.student_id))], teacherIds=[...new Set(ens.map(e=>e.teacher_id).filter(Boolean))], courseIds=[...new Set(ens.map(e=>e.course_id).filter(Boolean))];
    let students=[],teachers=[],courses=[];
    if(studentIds.length)students=await get('/rest/v1/profiles?select=id,full_name,student_code&id=in.'+encodeURIComponent('('+studentIds.join(',')+')'));
    if(teacherIds.length)teachers=await get('/rest/v1/profiles?select=id,full_name,student_code&id=in.'+encodeURIComponent('('+teacherIds.join(',')+')'));
    if(courseIds.length)courses=await get('/rest/v1/courses?select=id,title&id=in.'+encodeURIComponent('('+courseIds.join(',')+')'));
    return classes.map(c=>{const e=ens.find(x=>x.id===c.enrollment_id)||{};const s=students.find(x=>x.id===e.student_id)||{};const t=teachers.find(x=>x.id===e.teacher_id)||{};const course=courses.find(x=>x.id===e.course_id)||{};return {...c,student:s.full_name||s.student_code||'',course:course.title||'Class',teacher:p.role==='teacher'?'You':(t.full_name||'Teacher')};});
  }
  async function assignedStudents(){
    if(!base()||!key()||!token())return [];
    const user=await get('/auth/v1/user');if(!user?.id)return [];
    const prof=await get('/rest/v1/profiles?select=id,role,student_code,full_name&id=eq.'+encodeURIComponent(user.id));const teacher=Array.isArray(prof)?prof[0]:null;
    if(!teacher||teacher.role!=='teacher')return [];
    const ens=await get('/rest/v1/enrollments?select=id,student_id,teacher_id,course_id&teacher_id=eq.'+encodeURIComponent(user.id)+'&status=eq.active');if(!ens.length)return [];
    const sids=[...new Set(ens.map(e=>e.student_id))],cids=[...new Set(ens.map(e=>e.course_id))];
    const students=await get('/rest/v1/profiles?select=id,student_code,full_name&id=in.'+encodeURIComponent('('+sids.join(',')+')'));
    const courses=cids.length?await get('/rest/v1/courses?select=id,title&id=in.'+encodeURIComponent('('+cids.join(',')+')')):[];
    return ens.map(e=>{const sp=students.find(x=>x.id===e.student_id)||{},cp=courses.find(x=>x.id===e.course_id)||{};return {id:sp.student_code||sp.id,name:sp.full_name||sp.student_code||'Student',course:cp.title||'',teacherId:teacher.student_code||teacher.id,teacher:teacher.full_name||'Teacher',supabaseStudentId:sp.id};}).filter(x=>x.id);
  }
  async function saveProgressReport(studentCode,record){
    if(!base()||!key()||!token())throw new Error('Please sign in again before syncing this report.');
    const user=await get('/auth/v1/user');if(!user?.id)throw new Error('Teacher login session expired.');
    const rows=await get('/rest/v1/profiles?select=id,student_code&id=eq.'+encodeURIComponent(user.id));const teacher=Array.isArray(rows)?rows[0]:null;
    const stu=await get('/rest/v1/profiles?select=id,student_code&student_code=eq.'+encodeURIComponent(studentCode));const student=Array.isArray(stu)?stu[0]:null;
    if(!teacher||!student)throw new Error('The teacher or student Supabase profile is missing.');
    const details={lessonType:record.lessonType||'hifz',surahNumber:record.surahNumber||null,surahName:record.surahName||'',ayahFrom:record.ayahFrom||null,ayahTo:record.ayahTo||null,paraNumber:record.paraNumber||null,sabqi:record.sabqi||'',manzil:record.manzil||'',attendance:record.attendance||'',grade:record.grade||'',remarks:record.remarks||'',photo:record.photo||''};
    const del=await fetch(base()+'/rest/v1/progress_notes?student_id=eq.'+encodeURIComponent(student.id)+'&teacher_id=eq.'+encodeURIComponent(user.id)+'&note_date=eq.'+encodeURIComponent(record.date),{method:'DELETE',headers:headers()});if(!del.ok){const t=await del.text();throw new Error('Could not update the cloud report: '+t);}
    const res=await fetch(base()+'/rest/v1/progress_notes',{method:'POST',headers:{...headers(),Prefer:'return=minimal'},body:JSON.stringify({student_id:student.id,teacher_id:user.id,note_date:record.date,sabaq:record.sabaq||'',remarks:JSON.stringify(details)})});if(!res.ok){const t=await res.text();throw new Error('Cloud report save failed: '+t);}return true;
  }
  async function loadTeacherReports(studentCode){
    if(!base()||!key()||!token())return [];
    const stu=await get('/rest/v1/profiles?select=id,student_code&student_code=eq.'+encodeURIComponent(studentCode));const student=Array.isArray(stu)?stu[0]:null;if(!student)return [];
    const rows=await get('/rest/v1/progress_notes?select=id,note_date,sabaq,remarks,teacher_id&student_id=eq.'+encodeURIComponent(student.id)+'&order=note_date.desc&limit=100');
    return rows.map(r=>{let d={};try{d=JSON.parse(r.remarks||'{}')}catch(_){d={remarks:r.remarks||''}}return {date:r.note_date,sabaq:r.sabaq||'',sabqi:d.sabqi||'',manzil:d.manzil||'',attendance:d.attendance||'',grade:d.grade||'',remarks:d.remarks||'',photo:d.photo||'',lessonType:d.lessonType||'hifz',surahNumber:d.surahNumber||null,surahName:d.surahName||'',ayahFrom:d.ayahFrom||null,ayahTo:d.ayahTo||null,paraNumber:d.paraNumber||null,by:r.teacher_id};});
  }
  async function loadStudentReports(){
    if(!base()||!key()||!token())return [];
    const user=await get('/auth/v1/user');if(!user?.id)return [];
    const rows=await get('/rest/v1/progress_notes?select=id,note_date,sabaq,remarks,teacher_id&student_id=eq.'+encodeURIComponent(user.id)+'&order=note_date.desc&limit=100');
    return rows.map(r=>{let d={};try{d=JSON.parse(r.remarks||'{}')}catch(_){d={remarks:r.remarks||''}}return {date:r.note_date,sabaq:r.sabaq||'',sabqi:d.sabqi||'',manzil:d.manzil||'',attendance:d.attendance||'',grade:d.grade||'',remarks:d.remarks||'',photo:d.photo||'',lessonType:d.lessonType||'hifz',surahNumber:d.surahNumber||null,surahName:d.surahName||'',ayahFrom:d.ayahFrom||null,ayahTo:d.ayahTo||null,paraNumber:d.paraNumber||null,by:r.teacher_id};});
  }
  function renderWeekGrid(rows,role){const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];return '<div class="week-timetable">'+days.map((day,idx)=>{const items=rows.filter(c=>((new Date(c.starts_at).getDay()+6)%7)===idx);return '<section class="timetable-day"><header><b>'+day+'</b><span>'+items.length+' class'+(items.length===1?'':'es')+'</span></header>'+(items.length?items.map(c=>{const d=new Date(c.starts_at),end=new Date(d.getTime()+(c.duration_min||30)*60000);return '<article class="timetable-class"><strong>'+esc(c.course)+'</strong><time>'+esc(d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}))+' – '+esc(end.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}))+'</time><small>'+esc(role==='teacher'?(c.student||'Assigned student'):(c.teacher||'Teacher'))+'</small>'+(c.meeting_url?'<a href="'+esc(c.meeting_url)+'" target="_blank" rel="noopener">Join class</a>':'')+'</article>';}).join(''):'<p class="timetable-empty">No classes</p>')+'</section>';}).join('')+'</div>'; }
  async function requestTimeChange(studentId,day,time,endTime,note){if(!base()||!key()||!token())throw new Error('Please sign in again before sending a schedule request.');const u=await get('/auth/v1/user');const message='Student: '+studentId+'\nRequested day: '+day+'\nRequested time: '+time+'–'+endTime+'\nNote: '+(note||'No additional note');const r=await fetch(base()+'/rest/v1/complaints',{method:'POST',headers:{...headers(),Prefer:'return=representation'},body:JSON.stringify({author_id:u.id,subject:'Schedule time request',message})});const t=await r.text();let j;try{j=JSON.parse(t)}catch(_){j={message:t}}if(!r.ok)throw new Error(j.message||j.details||'Could not submit schedule request.');return j;}
  function renderList(rows,role){if(!rows.length)return role==='student'?'<li class="empty-li">No classes scheduled in the coming 7 days.</li>':'<div class="empty-li">No classes scheduled in the coming 7 days.</div>';return rows.map(c=>{const d=new Date(c.starts_at),tag=role==='student'?'li':'article';return '<'+tag+' class="schedule-event"><div class="schedule-date"><b>'+esc(d.toLocaleDateString(undefined,{weekday:'short'}))+'</b><span>'+esc(d.toLocaleDateString(undefined,{day:'numeric',month:'short'}))+'</span></div><div class="schedule-info"><strong>'+esc(c.course)+'</strong><small>'+esc(d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}))+' · '+esc(c.duration_min||30)+' min'+(role==='teacher'&&c.student?' · '+esc(c.student):'')+'</small></div>'+(c.meeting_url?'<a class="btn btn-sm btn-gold" href="'+esc(c.meeting_url)+'" target="_blank" rel="noopener">Join</a>':'')+'</'+tag+'>';}).join('');}
  window.BuraqSchedule={upcoming,renderList,renderWeekGrid,requestTimeChange,assignedStudents,saveProgressReport,loadStudentReports,loadTeacherReports};
})();
