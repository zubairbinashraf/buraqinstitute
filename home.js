const h12=t=>{const[h,m]=String(t).slice(0,5).split(':').map(Number);return `${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
pages.Home=()=>{turn++;const t0=turn,city=get('city','Lahore'),five=['Fajr','Dhuhr','Asr','Maghrib','Isha'],last=get('last'),su=get('read',1);
const tile=([p,i,d])=>`<button class="tile" data-go="${p}"><span><i class="ph-duotone ph-${i}"></i></span>${p}<small>${d}</small></button>`;
M.innerHTML=`<section class="sky"><i class="wm" aria-hidden="true">الصلاة نور</i><p class="ar" dir="rtl">الصَّلَاةُ نُورٌ</p><small class="hd">Salah is light. (Sahih Muslim 223)</small><small id="nl">Next prayer</small><h1 id="nx">--:--</h1><div id="cd"></div><ul id="five">${five.map(p=>`<li data-n="${p}">${p}<b>--:--</b></li>`).join('')}</ul><button id="city">${get('geo')?'My location':esc(city)}, change city</button></section>
<h3>Explore</h3><div class="tiles">${[['Quran', 'book-open-text', 'Read and understand'], ['Namaz', 'rug', 'Word by word'], ['Wudu', 'drop', 'Step by step'], ['Janaza', 'mosque', 'Method and duas'], ['Qaida', 'letters', 'Practice letters'], ['Tajweed', 'wave', 'Rules in Urdu'], ['Library', 'books', 'Quran and books'], ['Listen', 'headphones', 'Recitations'], ['Hadith', 'scroll', 'Six books'], ['Duas', 'hands-praying', 'From the Quran'], ['Tasbeeh', 'circles-three', 'Count your dhikr'], ['Names', 'star-and-crescent', 'Asma ul Husna'], ['Search', 'magnifying-glass', 'Find an ayah'], ['Tracker', 'calendar', 'Your salah'], ['Zakat', 'coins', 'Calculator'], ['Bookmarks', 'bookmark-simple', 'Saved ayat'], ['Qibla', 'compass', 'Direction'], ['Calendar', 'hijri', 'Hijri dates']].map(tile).join('')}</div>
<div class="two"><button class="go" data-go="Quran"><small>Continue reading</small><b>Surah ${esc(su)}</b><span>Open the Quran</span></button><button class="go" id="cont"><small>Continue listening</small><b>${esc(last?.title?.split(' — ')[0]||'Choose a reciter')}</b><span>${esc(last?.title?.split(' — ')[1]||'Complete Quran')}</span></button></div>
<section class="day"><h3>Ayah of the day</h3><div id="ay"><p>Loading…</p></div></section>
`;
$('cont').onclick=()=>{if(!last)return show('Listen');play(last.url,last.title)};
$('city').onclick=()=>{const c=prompt('City in Pakistan',city);if(c){set('city',c.trim());set('geo',null);set('manual',1);show('Home')}};
const day=new Date(),dd=[day.getDate(),day.getMonth()+1,day.getFullYear()].map(x=>String(x).padStart(2,'0')).join('-'),g=get('geo');
if(!g&&!get('manual')&&navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>{set('geo',[p.coords.latitude,p.coords.longitude]);if(t0===turn)show('Home')},()=>{});
json(`https://api.aladhan.com/v1/${g?`timings/${dd}?latitude=${g[0]}&longitude=${g[1]}`:`timingsByCity/${dd}?city=${encodeURIComponent(city)}&country=Pakistan`}&method=1&school=0`).then(j=>{const T=j.data.timings;if(t0!==turn)return;
  document.querySelectorAll('#five li').forEach(li=>li.querySelector('b').textContent=h12(T[li.dataset.n]));
  const tick=()=>{if(t0!==turn||!$('cd'))return clearInterval(id);if(new Date().toDateString()!==day.toDateString()){clearInterval(id);return show('Home')}const d=new Date(),now=d.getHours()*3600+d.getMinutes()*60+d.getSeconds(),sec=p=>{const[h,m]=T[p].split(':');return h*3600+m*60},n=five.find(p=>sec(p)>now)||'Fajr',left=(sec(n)-now+86400)%86400;
    $('nl').textContent='Next prayer: '+n;$('nx').textContent=h12(T[n]);$('cd').textContent='in '+Math.floor(left/3600)+'h '+Math.floor(left/60%60)+'m '+Math.floor(left%60)+'s';
    document.querySelectorAll('#five li').forEach(li=>li.classList.toggle('on',li.dataset.n===n))};
  const id=setInterval(tick,1000);tick()}).catch(()=>{if(t0===turn)$('cd').textContent='Prayer times need internet.'});
const n=(Math.floor(Date.now()/864e5)*17)%6236+1;
json(`https://api.alquran.cloud/v1/ayah/${n}/editions/quran-uthmani,ur.junagarhi,en.sahih`).then(j=>{if(t0!==turn)return;const[a,u,e]=j.data;$('ay').innerHTML=card(a.text,u.text,e.text,a.surah.englishName+' '+a.surah.number+':'+a.numberInSurah)}).catch(()=>{if(t0===turn)$('ay').innerHTML='<p>The ayah needs internet.</p>'});
};
