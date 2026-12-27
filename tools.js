const $=id=>document.getElementById(id), M=$('main'), au=$('au');
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('bqt_'+k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem('bqt_'+k,JSON.stringify(v))}catch(e){}};
try{if(localStorage.getItem('buraq_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const json=async u=>{const r=await fetch(u);if(!r.ok)throw Error();return r.json()};
const fail=el=>el.innerHTML='<p>Could not load. Check your internet and try again.</p>';
const load=async()=>{const d=await Promise.all([json(MQ+'reciters?language=eng'),json(MQ+'suwar?language=eng')]);
  d[0].reciters=d[0].reciters.map(r=>({...r,moshaf:r.moshaf.filter(m=>m.surah_list.split(',').length===114)})).filter(r=>r.moshaf.length);return d};
const card=(a,u,e,ref)=>`<div class="row verse"><p class="ar" lang="ar">${esc(a)}</p><p class="ur" lang="ur">${esc(u)}</p><p>${esc(e)}</p><span class="muted">${esc(ref)}</span> <button data-copy>Copy</button></div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b)navigator.clipboard?.writeText(b.parentElement.innerText.replace(/Copy$/,'').trim()).then(()=>b.textContent='Copied').catch(()=>{})});
$('th').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('buraq_theme',d?'dark':'light')}catch(e){}};
$('prev').onclick=()=>{if(queue&&queue.i>0)queue.go(queue.i-1)};
$('next').onclick=()=>{if(queue&&queue.i<queue.list.length-1)queue.go(queue.i+1)};
const MQ='https://mp3quran.net/api/v3/';
let queue=null,rep=false,data;
function play(url,title){au.src=url;au.playbackRate=get('speed',1);au.play().catch(()=>{});$('now').textContent=title;set('last',{url,title});
  if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title,artist:'Buraq Institute'});
  const day=new Date().toDateString(),s=get('streak',{n:0});if(s.d!==day){const y=new Date(Date.now()-864e5).toDateString();set('streak',{d:day,n:s.d===y?s.n+1:1})}}
au.onended=()=>{if(rep){au.play();return}if(queue&&queue.i<queue.list.length-1)queue.go(queue.i+1)};
au.ontimeupdate=()=>set('pos',au.currentTime);
$('rep').onclick=e=>{rep=!rep;e.target.textContent='Repeat: '+(rep?'on':'off')};
$('spd').onclick=e=>{const v=[1,1.25,1.5,.75],n=v[(v.indexOf(au.playbackRate)+1)%4];au.playbackRate=n;set('speed',n);e.target.textContent='Speed '+n+'x'};
const last=get('last');if(last){au.src=last.url;$('now').textContent='Continue: '+last.title;au.addEventListener('loadedmetadata',()=>au.currentTime=get('pos',0),{once:true})}

const pages={
async Listen(){M.innerHTML='<p>Loading reciters…</p>';try{
  data=data||await load();
  const [R,S]=[data[0].reciters,data[1].suwar];
  M.innerHTML=`<p>${R.length} reciters</p><input id="q" placeholder="Search reciter"><div id="list"></div>`;
  const draw=()=>{const fav=get('fav',[]),q=$('q').value.toLowerCase();
    $('list').innerHTML=R.filter(r=>r.name.toLowerCase().includes(q)).sort((a,b)=>fav.includes(b.id)-fav.includes(a.id)).map(r=>`<div class="row"><button data-r="${r.id}">${esc(r.name)}</button><button data-f="${r.id}" aria-label="Favourite">${fav.includes(r.id)?'<i class="fa-solid fa-star"></i>':'<i class="fa-regular fa-star"></i>'}</button></div>`).join('')};
  draw();$('q').oninput=draw;
  $('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.f){const id=+b.dataset.f,f=get('fav',[]);set('fav',f.includes(id)?f.filter(x=>x!==id):[...f,id]);return draw()}
    const r=R.find(x=>x.id==b.dataset.r),m=r.moshaf[0],have=m.surah_list.split(','),list=S.filter(s=>have.includes(String(s.id)));
    const go=i=>{queue={list,i,go};play(m.server+String(list[i].id).padStart(3,'0')+'.mp3',list[i].name+' — '+r.name)};
    M.innerHTML=`<button id="back">Back to reciters</button><h3>${esc(r.name)}</h3>`+list.map((s,i)=>`<div class="row"><button data-i="${i}">${s.id}. ${esc(s.name)}</button><a class="btn" href="${esc(m.server+String(s.id).padStart(3,'0'))}.mp3" download target="_blank">Download</a></div>`).join('');
    M.onclick=ev=>{if(ev.target.id==='back')return show('Listen');if(ev.target.dataset.i)go(+ev.target.dataset.i)}}
}catch(e){fail(M)}},
async Read(){try{data=data||await load();const S=data[1].suwar;
  M.innerHTML=`<select id="su" aria-label="Surah">${S.map(s=>`<option value="${s.id}">${s.id}. ${esc(s.name)}</option>`).join('')}</select><div id="out"></div>`;
  const open=async()=>{const n=$('su').value;set('read',n);$('out').innerHTML='<p>Loading…</p>';try{const d=(await json(`https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani,ur.junagarhi,en.sahih`)).data;
    $('out').innerHTML=d[0].ayahs.map((v,i)=>card(v.text,d[1].ayahs[i].text,d[2].ayahs[i].text,n+':'+v.numberInSurah)).join('')}catch(e){fail($('out'))}};
  $('su').value=get('read',1);$('su').onchange=open;open()}catch(e){fail(M)}},
Search(){M.innerHTML='<input id="q" placeholder="Search a word, e.g. patience"><button class="gold" id="go">Search Quran</button><div id="out"></div>';
  $('go').onclick=async()=>{const q=$('q').value.trim();if(!q)return;try{const j=await json(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/en.sahih`);
    $('out').innerHTML=j.data.matches.slice(0,50).map(m=>`<div class="row"><span>${esc(m.text)} <small>(${m.surah.number}:${m.numberInSurah})</small></span></div>`).join('')}catch(e){$('out').innerHTML='<p>No results. Try another word.</p>'}}},
Hadith(){M.innerHTML='<select id="bk"><option value="bukhari">Sahih al-Bukhari</option><option value="muslim">Sahih Muslim</option><option value="abudawud">Abu Dawud</option><option value="tirmidhi">Tirmidhi</option><option value="nasai">Nasai</option><option value="ibnmajah">Ibn Majah</option><option value="malik">Muwatta Malik</option><option value="nawawi">Arbaeen Nawawi</option><option value="qudsi">Hadith Qudsi</option><option value="dehlawi">Arbaeen Shah Waliullah</option></select><input id="no" type="number" min="1" value="1" aria-label="Hadith number"><button id="pv">Previous</button> <button class="gold" id="go">Show hadith</button> <button id="nx">Next</button><div id="out"></div>';
  $('pv').onclick=()=>{$('no').value=Math.max(1,$('no').value-1);$('go').click()};$('nx').onclick=()=>{$('no').value=+$('no').value+1;$('go').click()};
  $('go').onclick=async()=>{const u=l=>json(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${l}-${$('bk').value}/${+$('no').value}.json`);
    try{const [a,e,ur]=await Promise.all([u('ara'),u('eng').catch(()=>null),u('urd').catch(()=>null)]);$('out').innerHTML=`<p class="ar">${esc(a.hadiths[0].text)}</p><p class="ur">${esc(ur?.hadiths[0].text||'')}</p><p>${esc(e?.hadiths[0].text||'')}</p><button data-copy>Copy</button>`}catch(x){fail($('out'))}}},
async Duas(){try{const refs=['2:201','3:8','14:40','17:24','20:25','20:114','21:87','25:74'];
  const d=await Promise.all(refs.map(r=>json(`https://api.alquran.cloud/v1/ayah/${r}/editions/quran-uthmani,ur.junagarhi,en.sahih`)));
  M.innerHTML=d.map((x,i)=>`<article class="row dua-card" style="display:block"><p class="ar" lang="ar">${esc(x.data[0].text)}</p><p class="ur" lang="ur">${esc(x.data[1].text)}</p><p class="dua-english" lang="en">${esc(x.data[2].text)}</p><small>Quran ${refs[i]}</small></article>`).join('')}catch(e){fail(M)}},
async Names(){try{const d=(await json('https://api.aladhan.com/v1/asmaAlHusna')).data;M.innerHTML='<input id="nq" placeholder="Search a name or meaning">'+d.map(n=>`<div class="row"><span>${n.number}. ${esc(n.transliteration)}<br><small>${esc(n.en.meaning)}</small></span><b class="ar">${esc(n.name)}</b></div>`).join('');$('nq').oninput=()=>M.querySelectorAll('.row').forEach(r=>r.style.display=r.textContent.toLowerCase().includes($('nq').value.toLowerCase())?'':'none')}catch(e){fail(M)}},
Tasbeeh(){let n=get('tas',0),t=get('target',33);M.innerHTML=`<select id="t" aria-label="Target"><option>33</option><option>34</option><option>100</option><option>1000</option></select><progress id="pg"></progress><button class="big gold" id="c"></button><p class="center"><button id="z">Reset</button></p>`;
  const draw=()=>{$('c').textContent=n;$('pg').max=t;$('pg').value=n%t||(n?t:0)};$('t').value=t;draw();
  $('t').onchange=()=>{t=+$('t').value;set('target',t);draw()};$('c').onclick=()=>{set('tas',++n);draw();if(n%t===0)navigator.vibrate?.(200)};$('z').onclick=()=>{n=0;set('tas',0);draw()}},
Zakat(){M.innerHTML='<p>Enter amounts in your currency.</p>'+[['a','Cash and bank'],['b','Value of gold and silver'],['c','Business goods and money owed to you'],['d','Debts due now'],['n','Today’s nisab value']].map(x=>`<label>${x[1]}<input type="number" min="0" id="${x[0]}"></label>`).join('')+'<h3 id="out"></h3>';
  M.oninput=()=>{const v=i=>+$(i)?.value||0,t=v('a')+v('b')+v('c')-v('d');if($('out'))$('out').textContent=!v('n')?'Enter the nisab value.':t>=v('n')?`Zakat due: ${(t*.025).toFixed(0)}`:'Below nisab: no zakat due.'}}
};
function show(p){M.onclick=M.oninput=null;[...$('nav').children].forEach(b=>b.classList.toggle('on',b.textContent===p));pages[p]()}
