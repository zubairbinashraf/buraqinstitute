(function(){
const $=id=>document.getElementById(id), KEY='buraq_tphotos';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const okPhoto=p=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(p||'');
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
const sb=()=>window.BURAQ_SUPABASE||{};
const api=(q,o={})=>{const t=sessionStorage.getItem('buraq_tok')||sb().anonKey;return fetch(sb().url+'/rest/v1/teacher_photos'+q,{...o,headers:{apikey:sb().anonKey,Authorization:'Bearer '+(o.method?t:sb().anonKey),'Content-Type':'application/json',...o.headers}})};

/* Teacher photos on course cards */
function paint(){
  const all=Object.values(load()).filter(t=>okPhoto(t.photo));
  document.querySelectorAll('.course-card').forEach(card=>{
    card.querySelector('.bq-tchs')?.remove();
    const name=card.querySelector('h3')?.textContent.trim();
    const list=all.filter(t=>(t.courses||[]).includes(name));
    if(!list.length)return;
    const d=document.createElement('div');d.className='bq-tchs';
    d.innerHTML=list.map(t=>`<span class="bq-tch"><img src="${t.photo}" alt="">${esc(t.name)}</span>`).join('');
    card.querySelector('.course-meta')?.before(d);
  });
}
async function sync(){
  try{const r=await api('?select=code,name,photo,courses');if(!r.ok)return;
    const m=load();(await r.json()).forEach(t=>m[t.code]=t);save(m);paint();}catch(e){}
}

/* Teacher portal: My Profile */
window.BQProfile=function(box,s){
  const mine=load()[s.id]||{};let photo=mine.photo||'';
  const names=[...new Set([...document.querySelectorAll('.course-card h3')].map(h=>h.textContent.trim()))];
  box.innerHTML=`<div class="bq-box"><img id="bqPrev" alt="Profile picture" src="${okPhoto(photo)?photo:'images/icon-192.png'}">
  <h3>${esc(s.name||s.id)}</h3><p><label class="btn btn-sm btn-outline">Choose picture<input type="file" id="bqFile" accept="image/*" hidden></label></p>
  <p>Courses I teach</p><div class="bq-list">${names.map(n=>`<label><input type="checkbox" value="${esc(n)}" ${(mine.courses||[]).includes(n)?'checked':''}> ${esc(n)}</label>`).join('')}</div>
  <button type="button" class="btn btn-gold" id="bqSave">Save profile</button><p id="bqMsg" role="status"></p></div>`;
  $('bqFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();
    img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=240;const m=Math.min(img.width,img.height);
      c.getContext('2d').drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,240,240);
      photo=c.toDataURL('image/jpeg',.8);$('bqPrev').src=photo;URL.revokeObjectURL(img.src)};
    img.onerror=()=>$('bqMsg').textContent='This file could not be read. Choose a JPG or PNG.';
    img.src=URL.createObjectURL(f)};
  $('bqSave').onclick=async()=>{
    if(!okPhoto(photo)){$('bqMsg').textContent='Choose a picture first.';return}
    const row={code:s.id,name:s.name||s.id,photo,courses:[...box.querySelectorAll('.bq-list input:checked')].map(i=>i.value)};
    const m=load();m[s.id]=row;save(m);paint();
    let ok=false;try{ok=(await api('?on_conflict=code',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(row)})).ok}catch(e){}
    $('bqMsg').textContent=ok?'Saved. Everyone can see it now.':'Saved on this device only. Run migration 006 in Supabase and log in again.';
  };
};

/* Ayah and hadith: copy / share */
function tools(){
  ['ayahCard','hadithCard'].forEach(id=>{const card=$(id);if(!card)return;
    const bar=document.createElement('div');bar.className='bq-tools';
    const text=()=>[...card.querySelectorAll('p')].map(p=>p.innerText.trim()).filter(Boolean).join('\n\n');
    ['Copy','Share'].forEach(label=>{const b=document.createElement('button');b.type='button';b.className='bq-act';b.textContent=label;
      b.onclick=async()=>{try{if(label==='Share'&&navigator.share)await navigator.share({text:text()});else{await navigator.clipboard.writeText(text());b.textContent='Copied';setTimeout(()=>b.textContent=label,1500)}}catch(e){}};
      bar.appendChild(b)});
    card.appendChild(bar)});
}

/* Next prayer countdown (times of the chosen city, compared with this device's clock) */
function prayer(){
  const ul=$('prayerList');if(!ul)return;
  const box=document.createElement('div');box.className='bq-next';box.hidden=true;ul.before(box);
  setInterval(()=>{
    const items=[...ul.querySelectorAll('li')].map(li=>{const m=li.textContent.match(/(\d{1,2}):(\d{2})\s*([AP]M)?/i);if(!m||/sunrise|طلوع/i.test(li.textContent))return null;
      let h=+m[1];if(m[3])h=h%12+(/pm/i.test(m[3])?12:0);return{li,s:h*3600+m[2]*60,name:li.textContent.replace(m[0],'').trim()}}).filter(Boolean);
    box.hidden=!items.length;if(!items.length)return;
    const d=new Date(),now=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();
    let i=items.findIndex(x=>x.s>now);if(i<0)i=0;
    const next=items[i],prev=items[(i-1+items.length)%items.length];
    const left=(next.s-now+86400)%86400,span=(next.s-prev.s+86400)%86400||86400;
    items.forEach(x=>x.li.classList.toggle('bq-now',x===prev));
    box.innerHTML=`Next: ${esc(next.name)}<b>${[left/3600,left/60%60,left%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')}</b><progress max="${span}" value="${span-left}"></progress>`;
  },1000);
}
function init(){tools();prayer();paint();sync()}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();

/* Teacher portal: student overview */
window.BQOverview=function(box,mine,reports){
  const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const rows=mine.map(a=>{const r=[...(reports[a.id]||[])].sort((x,y)=>String(y.date).localeCompare(String(x.date)));
    const marked=r.filter(x=>x.attendance&&x.attendance!=='leave'),p=marked.filter(x=>['present','late'].includes(String(x.attendance).toLowerCase())).length;
    return{id:a.id,name:a.name,pct:marked.length?Math.round(p/marked.length*100):null,date:r[0]?.date||'-',sabaq:r[0]?.sabaq||'-'}});
  box.innerHTML=`<div class="form-group"><input id="bqQ" placeholder="Search student"></div><button type="button" class="btn btn-sm btn-gold" id="bqCsv">Download CSV</button><table><thead><tr><th>Student</th><th>Attendance</th><th>Last report</th><th>Sabaq</th></tr></thead><tbody id="bqRows"></tbody></table>`;
  const q=box.querySelector('#bqQ'),draw=()=>box.querySelector('#bqRows').innerHTML=rows.filter(r=>String(r.name).toLowerCase().includes(q.value.toLowerCase())).map(r=>`<tr><td>${e(r.name)}</td><td>${r.pct==null?'-':r.pct+'%'+(r.pct<75?' ⚠️':'')}</td><td>${e(r.date)}</td><td>${e(r.sabaq)}</td></tr>`).join('')||'<tr><td colspan="4">No students found.</td></tr>';
  q.oninput=draw;draw();
  box.querySelector('#bqCsv').onclick=()=>{const cell=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
    const csv=[['ID','Name','Attendance %','Last report','Sabaq'],...rows.map(r=>[r.id,r.name,r.pct,r.date,r.sabaq])].map(r=>r.map(cell).join(',')).join('\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='students.csv';a.click()};
};

(function(){const fit=()=>{const n=document.querySelector('.navbar');if(n&&document.body.dataset.page==='noor'){scrollTo(0,0);document.documentElement.style.setProperty('--nt',Math.max(0,n.getBoundingClientRect().bottom)+'px')}};
new MutationObserver(()=>setTimeout(fit,50)).observe(document.body,{attributes:true,attributeFilter:['data-page']});addEventListener('resize',fit);addEventListener('load',fit);setTimeout(fit,300)})();
