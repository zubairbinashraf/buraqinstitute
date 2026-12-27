/* Menu and tile names follow the website language */
(function(){
const T={Home:['ہوم','الرئيسية'],Quran:['قرآن','القرآن'],Listen:['سنیں','استماع'],Hadith:['حدیث','الحديث'],Duas:['دعائیں','الأدعية'],Namaz:['نماز','الصلاة'],Janaza:['نمازِ جنازہ','صلاة الجنازة'],Wudu:['وضو','الوضوء'],Library:['کتب خانہ','المكتبة'],Qaida:['قاعدہ','القاعدة'],Tajweed:['تجوید','التجويد'],Tasbeeh:['تسبیح','التسبيح'],Names:['اسمائے حسنیٰ','الأسماء الحسنى'],Search:['تلاش','بحث'],Tracker:['نماز ریکارڈ','متابعة الصلاة'],Zakat:['زکوٰۃ','الزكاة'],Bookmarks:['محفوظات','المحفوظات'],Explore:['مزید دیکھیں','استكشف'],'Ayah of the day':['آج کی آیت','آية اليوم']};
const lang=()=>{try{return parent.document.documentElement.lang||''}catch(e){return''}};
const paint=()=>{const i=['ur','ar'].indexOf(lang().slice(0,2));
  document.querySelectorAll('nav button,.tile,h3').forEach(el=>el.childNodes.forEach(n=>{if(n.nodeType!==3)return;const k=n.en||n.textContent.trim();if(!T[k])return;n.en=k;const v=i<0?k:T[k][i];if(n.textContent!==v)n.textContent=v}))};
new MutationObserver(paint).observe(document.body,{childList:true,subtree:true});
try{new MutationObserver(paint).observe(parent.document.documentElement,{attributes:true,attributeFilter:['lang']})}catch(e){}paint();
})();
