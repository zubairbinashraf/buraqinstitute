let turn=0;
const mount=async(work,draw)=>{const t=turn;M.innerHTML='<p>Loading…</p>';try{const d=await work();if(t===turn)draw(d)}catch(e){if(t===turn)fail(M)}};
const ini=n=>n.split(/\s+/).slice(0,2).map(w=>w[0]).join('');

/* player, sleep timer, generated background sounds */
const full=o=>{$('player').classList.toggle('open',o);$('full2').hidden=!o};
$('open').onclick=()=>full(true);$('close').onclick=()=>full(false);
au.addEventListener('timeupdate',()=>{if(au.paused)return;const m=get('mins',{}),day=new Date().toDateString(),now=Date.now();if(m.at&&now-m.at<2000)m.ms=(m.d===day?m.ms:0)+now-m.at;m.d=day;m.at=now;set('mins',m)});

/* home */
pages.Home=()=>{const m=get('mins',{}),s=get('streak',{n:0});
  M.innerHTML=`<div class="hero">Assalamu Alaikum<b id="nx">Prayer times</b><span id="all">Loading…</span></div>
  <div class="stats"><div><i class="ph-duotone ph-headphones"></i> ${m.d===new Date().toDateString()?Math.round((m.ms||0)/6e4):0}<br><small>minutes today</small></div><div><i class="ph-duotone ph-bookmark-simple"></i> ${get('marks',[]).length}<br><small>bookmarks</small></div></div>
  <div class="tiles">${[['Quran','<i class="ph-duotone ph-book-open-text"></i>'],['Listen','<i class="ph-duotone ph-headphones"></i>'],['Hadith','<i class="ph-duotone ph-scroll"></i>'],['Duas','<i class="ph-duotone ph-hands-praying"></i>'],['Tasbeeh','<i class="ph-duotone ph-circles-three"></i>'],['Names','<i class="ph-duotone ph-star-and-crescent"></i>'],['Search','<i class="ph-duotone ph-magnifying-glass"></i>'],['Tracker','<i class="ph-duotone ph-check-circle"></i>'],['Zakat','<i class="ph-duotone ph-coins"></i>'],['Bookmarks','<i class="ph-duotone ph-bookmark-simple"></i>']].map(x=>`<button class="tile" data-go="${x[0]}"><span>${x[1]}</span>${x[0]}</button>`).join('')}</div>`;
  const city=get('city','Lahore');json(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Pakistan&method=1`).then(j=>{if(!$('nx'))return;const t=j.data.timings,now=new Date().toTimeString().slice(0,5),five=['Fajr','Dhuhr','Asr','Maghrib','Isha'],n=five.find(p=>t[p]>now)||'Fajr';
    $('nx').textContent=`${n} ${t[n]}`;$('all').innerHTML=five.map(p=>`${p} ${esc(t[p])}`).join(' | ')+`<br><button id="city">${esc(city)} (change)</button>`;
    $('city').onclick=()=>{const c=prompt('City in Pakistan',city);if(c){set('city',c.trim());show('Home')}}}).catch(()=>{if($('all'))$('all').textContent='Prayer times need internet.'})};

/* reciters as circles */
const listRows=pages.Listen;
pages.Listen=async()=>{const t=turn;await listRows();if(t!==turn||!$('q'))return;const R=data[0].reciters,fav=get('fav',[]);
  const pick=(title,l)=>l.length?`<h3>${title}</h3><div class="circles">${l.map(r=>`<button data-r="${r.id}"><i>${esc(ini(r.name))}</i>${esc(r.name)}</button>`).join('')}</div>`:'';
  $('list').insertAdjacentHTML('beforebegin','<div id="top">'+pick('Your favourites',R.filter(r=>fav.includes(r.id)))+pick('Popular reciters',R.filter(r=>/afas|sudais|muaiqly|dosar|ghamdi|basit|husary|minsh/i.test(r.name)).slice(0,12))+'<h3>All reciters</h3></div>');
  $('top').onclick=e=>{const b=e.target.closest('[data-r]');if(b)$('list').querySelector(`[data-r="${b.dataset.r}"]`)?.click()}};

/* Quran reader */
const TR={'ur.jalandhry':'Urdu: Jalandhry','ur.junagarhi':'Urdu: Junagarhi','ur.maududi':'Urdu: Maududi','en.sahih':'English','hi.hindi':'Hindi'};
pages.Quran=()=>mount(async()=>data=data||await load(),()=>{const S=data[1].suwar;let mode='Surah';
  const draw=()=>{const f=get('favS',[]);M.innerHTML=`<div class="tabs">${['Surah','Para','Favourite'].map(x=>`<button data-m="${x}" class="${x===mode?'on':''}">${x}</button>`).join('')}</div>`+(mode==='Para'?Array.from({length:30},(_,i)=>`<div class="row"><button data-j="${i+1}">Para ${i+1}</button></div>`).join(''):S.filter(s=>mode==='Surah'||f.includes(s.id)).map(s=>`<div class="row"><button data-s="${s.id}">${s.id}. ${esc(s.name)}</button><button data-h="${s.id}" aria-label="Favourite">${f.includes(s.id)?'<i class="fa-solid fa-heart"></i>':'<i class="fa-regular fa-heart"></i>'}</button></div>`).join('')||'<p>Tap the heart on a surah to add it here.</p>')};
  draw();M.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.m){mode=d.m;draw()}if(d.h){const f=get('favS',[]),n=+d.h;set('favS',f.includes(n)?f.filter(x=>x!==n):[...f,n]);draw()}if(d.s)read('surah',d.s);if(d.j)read('juz',d.j)}});
function read(kind,n){turn++;M.onclick=null;const ed=get('tr2',HASH?'hashmi':'ur.junagarhi')==='hashmi'&&!HASH?'ur.junagarhi':get('tr2',HASH?'hashmi':'ur.junagarhi'),u=e=>json(`https://api.alquran.cloud/v1/${kind}/${n}/${e==='hashmi'?'ur.junagarhi':e}`);
  mount(()=>Promise.all([u('quran-uthmani'),u(ed)]),([a,b])=>{
    const V=a.data.ayahs.map((v,i)=>({g:v.number,k:(v.surah?.number||+n)+':'+v.numberInSurah,a:v.text,t:b.data.ayahs[i].text}));
    if(ed==='hashmi')V.forEach(v=>v.t=HASH[v.k]||v.t);
    M.innerHTML=`<select id="tr" aria-label="Translation">${Object.entries(TR).map(([k,l])=>`<option value="${k}" ${k===ed?'selected':''}>${l}</option>`).join('')}</select>`+V.map((v,i)=>`<div class="row verse"><p class="ar">${esc(v.a)}</p><p class="${ed[0]==='u'||ed==='hashmi'?'ur':''}">${esc(v.t)}</p><small class="muted">${v.k}</small><div class="acts" data-i="${i}">${['Play','Words','Tafseer','Bookmark','Note','Image'].map(x=>`<button>${x}</button>`).join('')}</div><div></div></div>`).join('');
    $('tr').onchange=e=>{set('tr2',e.target.value);read(kind,n)};
    const go=i=>{queue={list:V,i,go};play(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${V[i].g}.mp3`,'Ayah '+V[i].k+' — Alafasy')};
    M.onclick=async e=>{const b=e.target.closest('.acts button');if(!b)return;const i=+b.parentElement.dataset.i,v=V[i],out=b.parentElement.nextElementSibling,x=b.textContent;
      if(x==='Play')go(i);
      if(x==='Bookmark'){set('marks',[...get('marks',[]).filter(m=>m.k!==v.k),v]);b.textContent='Saved ✓'}
      if(x==='Note'){const notes=get('notes',{}),t=prompt('Your note for '+v.k,notes[v.k]||'');if(t!==null){notes[v.k]=t;set('notes',notes);out.textContent=t}}
      if(x==='Image')image(v);
      try{if(x==='Words'){const j=await json(`https://api.quran.com/api/v4/verses/by_key/${v.k}?words=true&language=ur&word_fields=text_uthmani`);out.innerHTML='<div class="words">'+j.verse.words.filter(w=>w.char_type_name==='word').map(w=>`<div><div class="ar">${esc(w.text_uthmani)}</div><small class="ur" lang="ur" dir="rtl">${esc(w.translation?.text)}</small></div>`).join('')+'</div><p><a class="btn" target="_blank" rel="noopener" href="https://www.farhathashmi.com/word-for-word-translation-text/">Dr Farhat Hashmi: word for word (official website)</a></p>'}
        if(x==='Tafseer'){out.textContent='Loading…';const j=await json(`https://api.quran.com/api/v4/tafsirs/160/by_ayah/${v.k}`);out.className='ur';out.textContent=new DOMParser().parseFromString(j.tafsir.text,'text/html').body.textContent||'No tafseer found for this ayah.'}}catch(err){fail(out)}}})}
function image(v){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=1080;const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#2b1b12');g.addColorStop(1,'#6f5238');x.fillStyle=g;x.fillRect(0,0,1080,1080);x.textAlign='center';x.direction='rtl';
  let y=170,size=48;const wrap=(text,font,color,lh)=>{x.font=font;x.fillStyle=color;let line='';for(const w of text.split(' ')){if(x.measureText(line+w).width>920){x.fillText(line,540,y);y+=lh;line=''}line+=w+' '}x.fillText(line,540,y);y+=lh};
  if((v.a+v.t).length>600){alert('This ayah is too long for one image. Use a shorter one.');return}
  wrap(v.a,size+'px Amiri','#fff',size*2);y+=30;wrap(v.t,'34px "Noto Nastaliq Urdu"','#ecd06a',80);x.direction='ltr';x.font='28px Inter';x.fillText('Quran '+v.k+' | Buraq Institute',540,1040);
  const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='ayah-'+v.k.replace(':','-')+'.png';a.click()}
pages.Bookmarks=()=>{const m=get('marks',[]),n=get('notes',{});M.innerHTML='<h2>Bookmarks</h2>'+(m.map(v=>`<div class="row verse"><p class="ar">${esc(v.a)}</p><p class="ur">${esc(v.t)}</p><small>${esc(v.k)} ${esc(n[v.k]||'')}</small></div>`).join('')||'<p>Open the Quran and tap Bookmark on any ayah.</p>')};
pages.Tracker=()=>{const day=new Date().toDateString(),all=get('salah',{}),done=all[day]||[];M.innerHTML='<h2>Salah tracker: today</h2>'+['Fajr','Dhuhr','Asr','Maghrib','Isha'].map(p=>`<div class="row"><button data-p="${p}">${done.includes(p)?'<i class="ph-duotone ph-check-circle"></i>':'<i class="fa-regular fa-circle"></i>'} ${p}</button></div>`).join('')+`<p>${done.length} of 5 marked</p>`;
  M.onclick=e=>{const p=e.target.dataset.p;if(!p)return;all[day]=done.includes(p)?done.filter(x=>x!==p):[...done,p];set('salah',all);show('Tracker')}};
delete pages.Read;
show=p=>{turn++;M.onclick=M.oninput=null;full(false);[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.p===p));scrollTo(0,0);pages[p]()};
[['Home','<i class="ph-duotone ph-house"></i>'],['Quran','<i class="ph-duotone ph-book-open-text"></i>'],['Listen','<i class="ph-duotone ph-headphones"></i>'],['Hadith','<i class="ph-duotone ph-scroll"></i>'],['Duas','<i class="ph-duotone ph-hands-praying"></i>'],['Namaz','<i class="ph-duotone ph-rug"></i>'],['Qaida','<i class="ph-duotone ph-letters"></i>'],['Library','<i class="ph-duotone ph-books"></i>'],['Tasbeeh','<i class="ph-duotone ph-circles-three"></i>']].forEach(([p,i])=>{const b=document.createElement('button');b.dataset.p=p;b.innerHTML=`<span>${i}</span>${p}`;b.onclick=()=>show(p);$('nav').appendChild(b)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-go]');if(t)show(t.dataset.go)});

/* v6 player */
const clock=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
const icon=n=>`<i class="ph-duotone ph-${n}"></i>`;
au.addEventListener('play',()=>{$('player').classList.add('show');$('pp').innerHTML=icon('pause')});
au.addEventListener('pause',()=>$('pp').innerHTML=icon('play'));
au.addEventListener('timeupdate',()=>{$('cur').textContent=clock(au.currentTime);$('dur').textContent=clock(au.duration);$('seek').value=au.duration?au.currentTime/au.duration*1000:0});
$('seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
$('pp').onclick=()=>au.paused?au.play():au.pause();
$('rep').onclick=()=>{rep=!rep;$('rep').classList.toggle('on',rep)};
$('spd').onclick=()=>{const v=[1,1.25,1.5,.75],n=v[(v.indexOf(au.playbackRate)+1)%4];au.playbackRate=n;set('speed',n);$('spd').textContent=n+'x'};
$('x').onclick=()=>{au.pause();au.removeAttribute('src');au.load();queue=null;full(false);$('player').classList.remove('show');set('last',null)};
au.addEventListener('play',()=>{const [a,b]=String(get('last',{}).title||'').split(' — ');$('t1').textContent=a||'';$('t2').textContent=b||'Buraq Noor'});
$('vol').oninput=e=>au.volume=e.target.value;

/* licensed Hashmi translation, used by default when data/ur-hashmi.json is present */
let HASH=null;fetch('data/ur-hashmi.json').then(r=>r.ok?r.json():null).then(d=>{if(d){HASH=d;TR.hashmi='Urdu: Dr Hashmi'}}).catch(()=>{});
/* ayah image */
image=async v=>{await Promise.all([document.fonts.load('60px Amiri',v.a),document.fonts.load('36px "Noto Nastaliq Urdu"',v.t)]).catch(()=>{});
  const W=1080,c=document.createElement('canvas'),x=c.getContext('2d'),ur=/[\u0600-\u06FF]/.test(v.t);
  const af=`58px Amiri`,tf=ur?'34px "Noto Nastaliq Urdu"':'36px Inter';
  const lines=(t,f)=>{x.font=f;const out=[];let l='';for(const w of t.split(' ')){if(l&&x.measureText(l+' '+w).width>840){out.push(l);l=w}else l=l?l+' '+w:w}out.push(l);return out};
  const A=lines(v.a,af),T=lines(v.t,tf),body=A.length*118+120+T.length*(ur?86:56),H=Math.max(1350,body+520);c.width=W;c.height=H;
  x.fillStyle='#fbf8f3';x.fillRect(0,0,W,H);x.strokeStyle='#5b3b26';x.lineWidth=3;x.strokeRect(36,36,W-72,H-72);x.lineWidth=1;x.strokeRect(52,52,W-104,H-104);
  x.fillStyle='#5b3b26';x.beginPath();x.moveTo(390,230);x.lineTo(390,170);x.quadraticCurveTo(400,100,540,76);x.quadraticCurveTo(680,100,690,170);x.lineTo(690,230);x.fill();
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fbf8f3';x.font='600 26px Inter';x.fillText('AL-QURAN',540,150);x.font='700 34px Inter';x.fillText(v.k,540,194);
  let y=270+(H-520-body)/2+59;x.direction='rtl';x.fillStyle='#2b1b12';x.font=af;A.forEach(l=>{x.fillText(l,540,y);y+=118});
  x.fillStyle='#8a6a49';x.fillRect(340,y,160,2);x.fillRect(580,y,160,2);x.save();x.translate(540,y);x.rotate(Math.PI/4);x.fillRect(-11,-11,22,22);x.restore();y+=100;
  x.direction=ur?'rtl':'ltr';x.fillStyle='#4a3021';x.font=tf;T.forEach(l=>{x.fillText(l,540,y);y+=ur?86:56});
  x.direction='ltr';x.fillStyle='#5b3b26';x.fillRect(52,H-170,W-104,118);x.fillStyle='#fbf8f3';x.font='700 32px Inter';x.fillText('BURAQ INSTITUTE',540,H-125);x.font='22px Inter';x.fillText('Buraq Noor',540,H-85);
  const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='ayah-'+v.k.replace(':','-')+'.png';a.click()};

/* phones: 4 options + More */
(function(){const n=$('nav'),b=document.createElement('button');b.id='navMore';b.type='button';b.innerHTML='<span aria-hidden="true">•••</span>More';b.onclick=()=>n.classList.toggle('all');n.appendChild(b);n.addEventListener('click',e=>{const x=e.target.closest('button');if(x&&x!==b)n.classList.remove('all')})})();
