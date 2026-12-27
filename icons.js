/* Buraq Noor icons: solid gold illustrations */
(function(){
const g='fill="#6f4e37"', d='stroke="#f4eee5" stroke-width="2" fill="none" stroke-linecap="round"', l='stroke="#6f4e37" stroke-width="3.5" fill="none" stroke-linecap="round"';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="ng" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".55" stop-color="#e0b64a"/><stop offset="1" stop-color="#a9791f"/></linearGradient></svg>');
const I={
mosque:`<path ${g} d="M24 4c2 6 14 9 14 19H10c0-10 12-13 14-19zM10 26h28v18H29V35a5 5 0 0 0-10 0v9h-9z"/>`,
drop:`<path ${g} d="M24 3C17 15 10 23 10 31a14 14 0 0 0 28 0c0-8-7-16-14-28z"/><path ${d} d="M17 32q1 6 7 8"/>`,
rug:`<rect ${g} x="11" y="6" width="26" height="36" rx="3"/><path ${d} d="M16 38V21q1-7 8-10 7 3 8 10v17z"/><path ${l} d="M14 2v4M24 2v4M34 2v4M14 42v4M24 42v4M34 42v4"/>`,
books:`<path ${g} d="M6 8h9v34H6zM18 4h10v38H18zM30 13l8-2 8 30-8 2z"/>`,
compass:`<circle cx="24" cy="24" r="20" fill="#6f4e37"/><path d="m33 15-6 13-12 5 6-13z" fill="#f4eee5"/>`,
hijri:`<path fill="#6f4e37" d="M7 10h34v33H7z"/><path d="M7 18h34M27 23a8 8 0 1 0 5 12 7 7 0 0 1-5-12z" stroke="#f4eee5" stroke-width="3" fill="none"/>`,
letters:`<path ${g} d="M23 14C17 9 9 9 3 11v30c7-2 14-1 20 3zM25 14c6-5 14-5 20-3v30c-7-2-14-1-20 3z"/><path ${d} style="stroke-width:3" d="M34 18v16M8 25q1 8 7 7t5-7M14 37h.1"/>`,
wave:`<path ${l} style="stroke-width:5" d="M6 20v8M15 12v24M24 5v38M33 14v20M42 20v8"/>`,
calendar:`<rect ${g} x="5" y="9" width="38" height="35" rx="6"/><path ${l} d="M15 4v9M33 4v9"/><path ${d} style="stroke-width:5" d="m15 28 6 6 12-12"/>`,
house:`<path ${g} d="M24 5 4 22h5v20h11V31a4 4 0 0 1 8 0v11h11V22h5z"/>`,
'book-open-text':`<path ${g} d="M23 13C17 8 9 8 4 10v23c6-2 13-1 19 3zM25 13c6-5 14-5 19-3v23c-6-2-13-1-19 3z"/><path ${d} d="M9 16q5-1 10 2M9 22q5-1 10 2M29 18q5-3 10-2M29 24q5-3 10-2"/><path ${l} d="m14 44 20-8M34 44l-20-8"/>`,
headphones:`<path ${l} d="M8 31v-7a16 16 0 0 1 32 0v7"/><rect ${g} x="4" y="27" width="12" height="17" rx="6"/><rect ${g} x="32" y="27" width="12" height="17" rx="6"/>`,
scroll:`<rect ${g} x="9" y="5" width="30" height="38" rx="5"/><path ${d} d="M15 5v38"/><path ${g} stroke="#f4eee5" stroke-width="1.5" d="m27 14 2.5 5 5.500 1-4 4 1 5.500-5-3-5 3 1-5.500-4-4 5.500-1z"/><path ${d} d="M21 35h12"/>`,
'hands-praying':`<path ${g} d="M22 14c-3 0-4 3-5 8l-3 9-8 8 7 7 9-9c2-2 2-4 2-7V16c0-1-1-2-2-2zM26 14c3 0 4 3 5 8l3 9 8 8-7 7-9-9c-2-2-2-4-2-7V16c0-1 1-2 2-2z"/><path ${l} d="M24 2v5M13 6l3 4M35 6l-3 4"/>`,
'circles-three':`<circle cx="24" cy="19" r="14" stroke="#6f4e37" stroke-width="7" stroke-linecap="round" stroke-dasharray=".1 8.8" fill="none"/><circle ${g} cx="24" cy="34" r="4.5"/><path ${l} d="M24 38v4M20 46l4-5 4 5"/>`,
'star-and-crescent':`<path ${g} d="M28 4a20 20 0 1 0 14 33A17 17 0 0 1 28 4z"/><path ${g} d="m35 13 2.500 6 6.500 1-5 4 1.500 6-5.500-3.500-5.500 3.500 1.500-6-5-4 6.500-1z"/>`,
'magnifying-glass':`<circle cx="20" cy="20" r="13" ${l} style="stroke-width:6"/><path ${l} style="stroke-width:8" d="m31 31 11 11"/>`,
'check-circle':`<path ${g} d="M7 44V24C8 14 19 12 24 3c5 9 16 11 17 21v20z"/><path d="m15 28 7 7 12-13" stroke="#f4eee5" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
coins:`<g ${g} stroke="#f4eee5" stroke-width="1.5"><path d="M5 30v10c0 7 24 7 24 0V30"/><ellipse cx="17" cy="30" rx="12" ry="5"/><circle cx="31" cy="18" r="13"/></g><circle cx="31" cy="18" r="7" ${d}/>`,
'bookmark-simple':`<path ${g} d="M11 8a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v37L24 35 11 45z"/><path d="m24 11 3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6-4.500-4 6-1z" fill="#f4eee5"/>`};
const paint=()=>document.querySelectorAll('.tile i[class*="ph-"],nav i[class*="ph-"]').forEach(el=>{
  const k=[...el.classList].map(c=>c.slice(3)).find(c=>I[c]);if(!k)return;
  el.outerHTML=`<svg class="ni" viewBox="0 0 48 48" aria-hidden="true">${I[k]}</svg>`});
new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});paint();
})();
/* player and download icons */
(function(){
const P={play:'<path fill="currentColor" d="M8 5v14l11-7z"/>',pause:'<path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>','skip-back':'<path fill="currentColor" d="M18 6v12l-9-6zM6 6h2v12H6z"/>','skip-forward':'<path fill="currentColor" d="M6 6v12l9-6zM16 6h2v12h-2z"/>',repeat:'<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>','arrows-out-simple':'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>','caret-down':'<path d="m6 9 6 6 6-6"/>',waveform:'<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>',headphones:'<path d="M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H5a1 1 0 0 1-1-1zM20 15h-3v5h2a1 1 0 0 0 1-1z"/>',download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'};
const svg=k=>`<svg class="pi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;
const paint=()=>{document.querySelectorAll('#player i[class*="ph-"]').forEach(el=>{const k=[...el.classList].map(c=>c.slice(3)).find(c=>P[c]);if(k)el.outerHTML=svg(k)});
  document.querySelectorAll('a[download]').forEach(a=>{if(a.closest('.row')&&!a.firstElementChild){a.setAttribute('aria-label','Download');a.innerHTML=svg('download')}})};
new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});paint();
})();
