/* player options */
(function(){
const box=$('full2');const chips=(id,items)=>`<div class="chips" id="${id}">${items.map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('')}</div>`;
box.insertAdjacentHTML('afterbegin',`<p>Playback</p>${chips('play2',[['back','Back 10s'],['fwd','Forward 10s'],['auto','Auto next'],['shuf','Shuffle'],['a','Set A'],['b','Set B'],['share','Share'],['dl','Download']])}
<p>Sleep timer <b id="left"></b></p>${chips('sl',[[0,'Off'],[5,'5 min'],[15,'15 min'],[30,'30 min'],[60,'60 min'],['end','End of surah']])}
<p>Playlist</p><div id="ql"></div>`);
let auto=true,shuf=false,A=null,B=null,until=0,atEnd=false;
const mark=(v,on)=>box.querySelector(`[data-v="${v}"]`).classList.toggle('on',on);mark('auto',true);
const next=()=>{if(!queue)return;const n=shuf?Math.random()*queue.list.length|0:queue.i+1;if(n<queue.list.length)queue.go(n)};
au.onended=()=>{if(atEnd){atEnd=false;$('left').textContent='';mark('end',false);return}if(rep){au.play();return}if(auto||shuf)next()};
$('next').onclick=next;
$('play2').onclick=e=>{const v=e.target.dataset.v;if(!v)return;
  if(v==='back')au.currentTime=Math.max(0,au.currentTime-10);if(v==='fwd')au.currentTime+=10;
  if(v==='auto')mark(v,auto=!auto);if(v==='shuf')mark(v,shuf=!shuf);
  if(v==='a'){A=au.currentTime;B=null;mark('a',true);mark('b',false)}
  if(v==='b'){if(B!=null){A=B=null;mark('a',false);mark('b',false)}else if(A!=null&&au.currentTime>A){B=au.currentTime;mark('b',true)}}
  if(v==='share'){const d={title:$('t1').textContent,url:au.src};navigator.share?navigator.share(d).catch(()=>{}):navigator.clipboard?.writeText(au.src).then(()=>e.target.textContent='Link copied')}
  if(v==='dl'&&au.src)window.open(au.src,'_blank')};
au.addEventListener('timeupdate',()=>{if(B!=null&&au.currentTime>=B)au.currentTime=A});
au.addEventListener('loadstart',()=>{A=B=null;mark('a',false);mark('b',false)});
$('sl').onclick=e=>{const v=e.target.dataset.v;if(v==null)return;[...$('sl').children].forEach(b=>b.classList.toggle('on',b===e.target&&v!=='0'));atEnd=v==='end';until=+v?Date.now()+v*6e4:0;$('left').textContent=atEnd?'stops after this surah':''};
setInterval(()=>{if(!until)return;const s=Math.round((until-Date.now())/1000);if(s>0){$('left').textContent=`stops in ${clock(s)}`;return}until=0;au.pause();$('left').textContent='';[...$('sl').children].forEach(b=>b.classList.remove('on'))},1000);
au.addEventListener('play',()=>{$('ql').innerHTML=queue?queue.list.map((s,i)=>`<button data-i="${i}" class="${i===queue.i?'on':''}">${esc(s.name||'Ayah '+s.k)}</button>`).join(''):'<small>Choose a surah to see the playlist.</small>'});
$('ql').onclick=e=>{const i=e.target.dataset.i;if(i!=null&&queue)queue.go(+i)};
/* colour choice */
const paint=c=>{document.documentElement.dataset.c=c;set('colour',c)};paint(get('colour','brown'));
box.insertAdjacentHTML('beforeend',`<p>Colour</p>${chips('col',[['brown','Brown'],['gold','Website gold'],['night','Night']])}`);
$('col').onclick=e=>{if(e.target.dataset.v)paint(e.target.dataset.v)};
})();
/* tap the bar to open */
(function(){document.querySelector('.disc').innerHTML='<span class="eq"><i></i><i></i><i></i><i></i><i></i></span>';
au.addEventListener('play',()=>$('player').classList.add('playing'));au.addEventListener('pause',()=>$('player').classList.remove('playing'));
$('player').addEventListener('click',e=>{if(!$('player').classList.contains('open')&&!e.target.closest('button,input,a,select'))full(true)})})();
