/* Payment methods: fill this list, e.g. {name:'JazzCash', title:'Account title', number:'...'} */
const BURAQ_PAYMENTS = [];
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plans=document.getElementById('plans');
if(plans&&BURAQ_PAYMENTS.length)plans.insertAdjacentHTML('beforeend','<div class="container pay"><h3>Fee payment</h3>'+BURAQ_PAYMENTS.map(p=>`<p><b>${esc(p.name)}</b>: ${esc(p.title)}, ${esc(p.number)}</p>`).join('')+'</div>');
/* Namaz reminders while the site is open */
const list=document.getElementById('prayerList');if(!list||!('Notification' in window))return;
const b=document.createElement('button');b.type='button';b.className='btn btn-sm remind';list.after(b);
const on=()=>localStorage.getItem('buraq_remind')==='1'&&Notification.permission==='granted';
const label=()=>b.textContent=on()?'Namaz reminders: on':'Turn on Namaz reminders';label();
b.onclick=async()=>{if(on())localStorage.setItem('buraq_remind','0');else if(await Notification.requestPermission()==='granted')localStorage.setItem('buraq_remind','1');label()};
const done=new Set();setInterval(()=>{if(!on())return;const d=new Date(),now=d.toTimeString().slice(0,5);
  list.querySelectorAll('li[data-t]').forEach(li=>{const name=li.querySelector('span')?.textContent,key=d.toDateString()+name;if(li.dataset.t!==now||/Sunrise/.test(name)||done.has(key))return;done.add(key);
    const o={body:name+' ka waqt ho gaya hai',icon:'images/icon-192.png'};navigator.serviceWorker?.getRegistration().then(r=>r?r.showNotification('Buraq Institute',o):new Notification('Buraq Institute',o)).catch(()=>{})})},20000);
})();
