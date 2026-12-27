/* =========================================================
   BURAQ INSTITUTE - extras.js (round 4)
   Reviews, teachers, plans, how-it-works, daily ayah, prayer times,
   "teach with us" and the PWA service worker.
   Uses helpers from script.js: byId, esc, store, toast, SITE, sendRemote,
   COURSES, translations.
   ========================================================= */

/* ---------- Editable settings ---------- */
const EXTRAS = {
  // Reviews typed by visitors wait for your approval. They are stored in the visitor's own browser
  // and, if SITE.endpoint is set in script.js, they are also sent to you there.
  // Real reviews go into reviews.json (see reviews.js for the format).
  // demoReviews: how many SAMPLE reviews to generate for the layout preview (every one is tagged "Sample"). Set to 0 when you have real reviews.
  demoReviews: 2400,
  showSampleReviews: true,
  // Fees: put your real monthly fee in each plan's price (for example 'PKR 6,000' or '$25').
  // While price is '' the card says "Ask for fee".
  prayerDefault: { city: 'Lahore', country: 'Pakistan', method: 1, hanafi: false }
};

const PLANS = [
  { name: 'Starter', icon: 'fa-seedling', days: '3 days / week', length: '30 min class', price: '', pop: false,
    pts: ['1-on-1 live class', 'Free trial first', 'Student dashboard access', 'Progress reports'] },
  { name: 'Regular', icon: 'fa-book-open', days: '5 days / week', length: '30 min class', price: '', pop: true,
    pts: ['1-on-1 live class', 'Daily sabaq tracking', 'Attendance and grades', 'Teacher of your choice'] },
  { name: 'Intensive', icon: 'fa-mountain-sun', days: '6 days / week', length: '45 min class', price: '', pop: false,
    pts: ['Best for Hifz and Ijazah track', 'Sabaq, Sabqi and Manzil plan', 'Priority timings', 'Weekly progress review'] }
];

/* ---------- Translations ---------- */
Object.assign(translations.en, {
  howSub: 'HOW IT WORKS', howTitle: 'Start Learning in 4 Simple Steps', howDesc: 'From your first free class to visible progress, everything is clear and organised.',
  how1T: 'Book a Free Trial', how1D: 'Choose a time that suits your timezone. No payment is needed.',
  how2T: 'Level Assessment', how2D: 'Your teacher listens to your recitation and finds the right starting point.',
  how3T: 'Get Your Teacher', how3D: 'Pick a male or female teacher and fix a regular class timing.',
  how4T: 'Track Your Progress', how4D: 'Daily sabaq, attendance and grades appear in your student dashboard.',
  tchSub: 'OUR TEACHERS', tchTitle: 'Meet Your Quran Teachers', tchDesc: 'Qualified male and female teachers who teach with patience, in Urdu, Arabic or English.',
  audSub: 'FOR EVERY LEARNER', audTitle: 'A Class That Fits Your Family', audCta: 'Enroll',
  aud1T: 'Kids', aud1D: 'Gentle, playful lessons from Noorani Qaida onward, with regular updates for parents.',
  aud2T: 'Adults', aud2D: 'Flexible timings around work and family. Start from zero or polish your Tajweed.',
  aud3T: 'Sisters', aud3D: 'Female teachers and a comfortable, respectful space for women and girls.',
  plnSub: 'CLASS PLANS', plnTitle: 'Choose a Plan That Suits You', plnDesc: 'Every plan starts with a free trial. Fees are shared with you before you enroll.',
  plnNote: 'No payment is taken in the trial class. Installments can be discussed with the administration.',
  revSub: 'REVIEWS', revTitle: 'What Students & Parents Say', revDesc: 'Honest feedback from families learning with Buraq Institute.',
  revAll: 'All', revParents: 'Parents', revStudents: 'Students', revAdults: 'Adults', revWrite: 'Write a Review',
  revName: 'Your Name', revCountry: 'Country', revRole: 'I am a', revCourse: 'Course', revRating: 'Your Rating', revText: 'Your Experience',
  revHint: 'Your review is checked by our team before it is shown to everyone.', revSubmit: 'Submit Review',
  todSub: 'EVERY DAY', todTitle: 'Ayah, Hadith & Prayer Times', todAyah: 'Ayah of the Day', todHadith: 'Hadith of the Day', todPrayer: 'Prayer Times',
  navTeachers: 'Our Teachers', navPlans: 'Plans', navReviews: 'Reviews',
  faq5Q: 'Which languages do the teachers teach in?', faq5A: 'Urdu, Arabic and English, depending on the teacher. You can choose when booking your trial.',
  faq6Q: 'Can I choose my class timing?', faq6A: 'Yes. Classes are scheduled in your own timezone and can be arranged for mornings, evenings or nights.',
  faq7Q: "How can parents follow their child's progress?", faq7A: 'Daily sabaq, attendance and grades are shown in the student dashboard, and teachers can share updates with parents.',
  faq8Q: 'Is there an Ijazah track?', faq8A: 'Yes. The Hifz programme includes an Ijazah track with a qualified teacher.',
  joinT1: 'Ready to begin?', joinD1: 'Book a free trial class and meet your teacher today.',
  joinT2: 'Teach with Buraq', joinD2: 'Are you a qualified Quran teacher? Send us your details and we will contact you.', joinCta2: 'Apply to Teach'
});
Object.assign(translations.ur, {
  howSub: 'طریقۂ کار', howTitle: 'صرف 4 آسان مراحل میں سیکھنا شروع کریں', howDesc: 'پہلی مفت کلاس سے لے کر واضح پیش رفت تک، سب کچھ منظم اور صاف ہے۔',
  how1T: 'مفت ٹرائل بُک کریں', how1D: 'اپنے ٹائم زون کے مطابق وقت چنیں۔ کوئی ادائیگی نہیں۔',
  how2T: 'لیول کی جانچ', how2D: 'استاد آپ کی تلاوت سن کر درست آغاز کا تعین کرتے ہیں۔',
  how3T: 'اپنا استاد چنیں', how3D: 'مرد یا خاتون استاد منتخب کریں اور کلاس کا باقاعدہ وقت طے کریں۔',
  how4T: 'پیش رفت دیکھیں', how4D: 'روزانہ سبق، حاضری اور گریڈز آپ کے اسٹوڈنٹ ڈیش بورڈ میں نظر آتے ہیں۔',
  tchSub: 'ہمارے اساتذہ', tchTitle: 'اپنے قرآن اساتذہ سے ملیں', tchDesc: 'تجربہ کار اساتذہ اور استانیاں جو صبر کے ساتھ اردو، عربی یا انگریزی میں پڑھاتے ہیں۔',
  audSub: 'ہر طالب علم کے لیے', audTitle: 'آپ کے خاندان کے مطابق کلاس', audCta: 'داخلہ لیں',
  aud1T: 'بچے', aud1D: 'نورانی قاعدہ سے شروع ہونے والے نرم اور دلچسپ اسباق، والدین کو باقاعدہ اطلاع کے ساتھ۔',
  aud2T: 'بڑے', aud2D: 'ملازمت اور گھر کے مطابق لچکدار اوقات۔ شروع سے سیکھیں یا تجوید بہتر کریں۔',
  aud3T: 'بہنیں', aud3D: 'خواتین اور بچیوں کے لیے استانیاں اور باوقار، پرسکون ماحول۔',
  plnSub: 'کلاس پلانز', plnTitle: 'اپنے لیے موزوں پلان چنیں', plnDesc: 'ہر پلان مفت ٹرائل سے شروع ہوتا ہے۔ داخلے سے پہلے فیس بتا دی جاتی ہے۔',
  plnNote: 'ٹرائل کلاس میں کوئی ادائیگی نہیں لی جاتی۔ اقساط کے بارے میں انتظامیہ سے بات کی جا سکتی ہے۔',
  revSub: 'تاثرات', revTitle: 'طلبہ اور والدین کیا کہتے ہیں', revDesc: 'براق انسٹیٹیوٹ میں پڑھنے والے خاندانوں کی رائے۔',
  revAll: 'سب', revParents: 'والدین', revStudents: 'طلبہ', revAdults: 'بڑے', revWrite: 'تاثر لکھیں',
  revName: 'آپ کا نام', revCountry: 'ملک', revRole: 'میں ہوں', revCourse: 'کورس', revRating: 'آپ کی ریٹنگ', revText: 'آپ کا تجربہ',
  revHint: 'آپ کا تاثر سب کو دکھانے سے پہلے ہماری ٹیم دیکھتی ہے۔', revSubmit: 'تاثر بھیجیں',
  todSub: 'ہر روز', todTitle: 'آج کی آیت، حدیث اور نماز کے اوقات', todAyah: 'آج کی آیت', todHadith: 'آج کی حدیث', todPrayer: 'نماز کے اوقات',
  navTeachers: 'ہمارے اساتذہ', navPlans: 'پلانز', navReviews: 'تاثرات',
  faq5Q: 'اساتذہ کس زبان میں پڑھاتے ہیں؟', faq5A: 'استاد کے مطابق اردو، عربی اور انگریزی۔ ٹرائل بُک کرتے وقت آپ چن سکتے ہیں۔',
  faq6Q: 'کیا میں کلاس کا وقت خود چن سکتا ہوں؟', faq6A: 'جی ہاں۔ کلاسز آپ کے ٹائم زون کے مطابق صبح، شام یا رات میں رکھی جا سکتی ہیں۔',
  faq7Q: 'والدین بچے کی پیش رفت کیسے دیکھیں؟', faq7A: 'روزانہ سبق، حاضری اور گریڈز اسٹوڈنٹ ڈیش بورڈ میں نظر آتے ہیں اور اساتذہ والدین کو اطلاع بھی دے سکتے ہیں۔',
  faq8Q: 'کیا اجازہ کا ٹریک موجود ہے؟', faq8A: 'جی ہاں۔ حفظ پروگرام میں مستند استاد کے ساتھ اجازہ کا ٹریک شامل ہے۔',
  joinT1: 'شروع کرنے کے لیے تیار؟', joinD1: 'آج ہی مفت ٹرائل کلاس بُک کریں اور اپنے استاد سے ملیں۔',
  joinT2: 'براق کے ساتھ پڑھائیں', joinD2: 'کیا آپ مستند قرآن استاد ہیں؟ اپنی تفصیل بھیجیں، ہم آپ سے رابطہ کریں گے۔', joinCta2: 'پڑھانے کے لیے درخواست'
});
Object.assign(translations.ar, {
  howSub: 'كيف نعمل', howTitle: 'ابدأ التعلّم في 4 خطوات بسيطة', howDesc: 'من حصتك التجريبية المجانية إلى تقدّم ظاهر، كل شيء واضح ومنظّم.',
  how1T: 'احجز حصة تجريبية مجانية', how1D: 'اختر وقتًا يناسب منطقتك الزمنية. لا حاجة لأي دفع.',
  how2T: 'تقييم المستوى', how2D: 'يستمع المعلم إلى تلاوتك ويحدد نقطة البداية المناسبة.',
  how3T: 'احصل على معلمك', how3D: 'اختر معلمًا أو معلمة وحدد موعدًا ثابتًا للحصص.',
  how4T: 'تابع تقدّمك', how4D: 'يظهر السبق والحضور والدرجات في لوحة الطالب.',
  tchSub: 'معلمونا', tchTitle: 'تعرّف على معلمي القرآن', tchDesc: 'معلمون ومعلمات مؤهلون يدرّسون بصبر بالأردية أو العربية أو الإنجليزية.',
  audSub: 'لكل متعلم', audTitle: 'حصة تناسب عائلتك', audCta: 'سجّل',
  aud1T: 'الأطفال', aud1D: 'دروس لطيفة وممتعة بدءًا من القاعدة النورانية مع تحديثات منتظمة للوالدين.',
  aud2T: 'الكبار', aud2D: 'مواعيد مرنة حسب العمل والأسرة. ابدأ من الصفر أو حسّن تجويدك.',
  aud3T: 'الأخوات', aud3D: 'معلمات وبيئة مريحة ومحترمة للنساء والفتيات.',
  plnSub: 'خطط الحصص', plnTitle: 'اختر الخطة المناسبة لك', plnDesc: 'تبدأ كل خطة بحصة تجريبية مجانية. نخبرك بالرسوم قبل التسجيل.',
  plnNote: 'لا يؤخذ أي مبلغ في الحصة التجريبية. يمكن مناقشة التقسيط مع الإدارة.',
  revSub: 'الآراء', revTitle: 'ماذا يقول الطلاب وأولياء الأمور', revDesc: 'آراء صادقة من عائلات تتعلم في معهد براق.',
  revAll: 'الكل', revParents: 'أولياء الأمور', revStudents: 'الطلاب', revAdults: 'الكبار', revWrite: 'اكتب رأيك',
  revName: 'اسمك', revCountry: 'الدولة', revRole: 'أنا', revCourse: 'الدورة', revRating: 'تقييمك', revText: 'تجربتك',
  revHint: 'يراجع فريقنا رأيك قبل عرضه للجميع.', revSubmit: 'إرسال الرأي',
  todSub: 'كل يوم', todTitle: 'آية اليوم وحديثه وأوقات الصلاة', todAyah: 'آية اليوم', todHadith: 'حديث اليوم', todPrayer: 'أوقات الصلاة',
  navTeachers: 'معلمونا', navPlans: 'الخطط', navReviews: 'الآراء',
  faq5Q: 'بأي لغة يدرّس المعلمون؟', faq5A: 'الأردية والعربية والإنجليزية حسب المعلم. يمكنك الاختيار عند حجز الحصة التجريبية.',
  faq6Q: 'هل يمكنني اختيار وقت الحصة؟', faq6A: 'نعم. تُجدول الحصص حسب منطقتك الزمنية صباحًا أو مساءً أو ليلًا.',
  faq7Q: 'كيف يتابع الوالدان تقدّم ابنهما؟', faq7A: 'يظهر السبق والحضور والدرجات في لوحة الطالب، ويمكن للمعلمين إطلاع الوالدين.',
  faq8Q: 'هل يوجد مسار للإجازة؟', faq8A: 'نعم. يتضمن برنامج الحفظ مسار إجازة مع معلم مؤهل.',
  joinT1: 'هل أنت مستعد للبدء؟', joinD1: 'احجز حصة تجريبية مجانية وتعرّف على معلمك اليوم.',
  joinT2: 'درّس مع براق', joinD2: 'هل أنت معلم قرآن مؤهل؟ أرسل بياناتك وسنتواصل معك.', joinCta2: 'قدّم لتدريس'
});

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stars = n => Array.from({ length: 5 }, (_, i) => `<i class="fa-solid fa-star${i < n ? '' : ' off'}"></i>`).join('');
const initialsOf = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'B';
const goToBooking = () => { if (window.BuraqPages) return window.BuraqPages.go('#booking'); const b = byId('booking'); if (b) b.scrollIntoView({ behavior: 'smooth' }); };

/* ---------- Teachers (single source: the list inside #teacherSource) ---------- */
let tchFilter = 'all';
function renderTeachers() {
  const grid = byId('tchGrid'); if (!grid) return;
  const minis = $$('#teacherSource .teacher-mini');
  const T = (k, fb) => (window.tr ? window.tr(k, fb) : fb);
  const cards = minis.map((m, i) => {
    const name = m.querySelector('h4').textContent.trim();
    const raw = m.querySelector('span').textContent.trim();
    const lm = raw.match(/\(([A-Za-z/]+)\)\s*$/);
    const langs = lm ? lm[1].split('/') : [];
    const about = raw.replace(/\s*\([A-Za-z/]+\)\s*$/, '');
    const female = /ustazah|ustaza|madam|miss/i.test(name);
    return `<article class="tch-card" data-g="${female ? 'female' : 'male'}">
      <div class="tch-avatar">${esc(initialsOf(name.replace(/^(Hafiz|Qari|Ustazah|Muhammad)\s+/i, '')))}<span class="tch-badge" title="Ijazah"><i class="fa-solid fa-award"></i></span></div>
      <h3>${esc(name)}</h3>
      <p class="tch-about">${esc(about)}</p>
      <div class="tch-tags">${female ? '<span><i class="fa-solid fa-venus"></i> Female teacher</span>' : '<span><i class="fa-solid fa-mars"></i> Male teacher</span>'}${langs.map(l => `<span>${esc({ UR: 'Urdu', AR: 'Arabic', EN: 'English' }[l] || l)}</span>`).join('')}</div>
      <div class="tch-actions">
        <button type="button" class="btn btn-sm btn-primary tch-book" data-teacher="${esc(name)}"><i class="fa-solid fa-calendar-check"></i> <span data-i18n="tchBook">${T('tchBook', 'Book Free Trial')}</span></button>
        <button type="button" class="btn btn-sm btn-ghost tch-appt" data-appt="${i}" aria-label="Appointment with ${esc(name)}"><i class="fa-regular fa-clock"></i> <span data-i18n="tchAppt">${T('tchAppt', 'Appointment')}</span></button>
      </div>
    </article>`;
  });
  grid.innerHTML = cards.join('');
  const applyFilter = () => $$('#tchGrid .tch-card').forEach(c => { c.hidden = tchFilter !== 'all' && c.dataset.g !== tchFilter; });
  applyFilter();
  const f = byId('tchFilters');
  if (f) f.addEventListener('click', e => {
    const b = e.target.closest('.rv-chip'); if (!b) return;
    tchFilter = b.dataset.f; $$('#tchFilters .rv-chip').forEach(x => x.classList.toggle('active', x === b)); applyFilter();
  });
  grid.addEventListener('click', e => {
    const ap = e.target.closest('[data-appt]');
    if (ap) { const m = minis[+ap.dataset.appt]; if (m) m.click(); return; }
    const b = e.target.closest('[data-teacher]'); if (!b) return;
    const sel = byId('teacherSelect');
    if (sel) { [...sel.options].forEach(o => { if (o.value === b.dataset.teacher) sel.value = o.value; }); sel.dispatchEvent(new Event('change')); }
    minis.forEach(c => c.classList.toggle('selected', c.querySelector('h4').textContent.trim() === b.dataset.teacher));
    if (window.BuraqPages) { window.BuraqPages.go('#booking'); } else goToBooking();
  });
}

/* ---------- Audience cards ---------- */
function initAudience() {
  $$('.aud-link').forEach(a => a.addEventListener('click', () => {
    const t = byId('rgTpref'); if (t && a.dataset.pref === 'Female teacher') t.value = 'Female teacher';
  }));
}

/* ---------- Plans ---------- */
function renderPlans() {
  const grid = byId('planGrid'); if (!grid) return;
  grid.innerHTML = PLANS.map(p => `
    <article class="plan-card${p.pop ? ' pop' : ''}">
      ${p.pop ? '<span class="plan-flag"><i class="fa-solid fa-fire"></i> Most chosen</span>' : ''}
      <div class="plan-ico"><i class="fa-solid ${p.icon}"></i></div>
      <h3>${esc(p.name)}</h3>
      <p class="plan-meta">${esc(p.days)} &middot; ${esc(p.length)}</p>
      <p class="plan-price">${p.price ? esc(p.price) + '<small> / month</small>' : '<span class="ask">Ask for fee</span>'}</p>
      <ul>${p.pts.map(x => `<li><i class="fa-solid fa-circle-check"></i> ${esc(x)}</li>`).join('')}</ul>
      <a href="#booking" class="btn ${p.pop ? 'btn-gold' : 'btn-primary'} btn-block"><i class="fa-solid fa-calendar-check"></i> Start Free Trial</a>
    </article>`).join('');
}

/* ---------- Ayah of the day (Arabic + Urdu + English) and Hadith of the day ---------- */
// One entry per day, in turn. Add or remove entries freely.
const AYAH_REFS = ['2:152', '2:153', '2:186', '3:139', '13:28', '94:5', '94:6', '65:2', '65:3', '39:53', '20:114', '16:90', '49:13',
  '29:69', '14:7', '40:60', '2:201', '93:5', '55:13', '2:286', '2:45', '3:200', '25:74', '2:216', '93:3'];

// Hadith texts: please have a scholar re-check the wording and references once before you go live.
const HADITHS = [
  { ar: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', en: 'Actions are judged only by intentions, and every person will have what they intended.', ur: 'اعمال کا دارومدار نیتوں پر ہے، اور ہر شخص کو وہی ملے گا جس کی اس نے نیت کی۔', ref: 'Sahih al-Bukhari 1 · Sahih Muslim 1907' },
  { ar: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ', en: 'The best of you are those who learn the Quran and teach it.', ur: 'تم میں سب سے بہتر وہ ہے جو قرآن سیکھے اور سکھائے۔', ref: 'Sahih al-Bukhari 5027' },
  { ar: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', en: 'None of you truly believes until he loves for his brother what he loves for himself.', ur: 'تم میں سے کوئی اس وقت تک مومن نہیں ہو سکتا جب تک اپنے بھائی کے لیے وہی پسند نہ کرے جو اپنے لیے پسند کرتا ہے۔', ref: 'Sahih al-Bukhari 13 · Sahih Muslim 45' },
  { ar: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', en: 'Whoever believes in Allah and the Last Day should speak good or stay silent.', ur: 'جو اللہ اور آخرت کے دن پر ایمان رکھتا ہے وہ اچھی بات کہے یا خاموش رہے۔', ref: 'Sahih al-Bukhari 6018 · Sahih Muslim 47' },
  { ar: 'الْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ', en: 'A good word is charity.', ur: 'اچھی بات صدقہ ہے۔', ref: 'Sahih al-Bukhari 2989 · Sahih Muslim 1009' },
  { ar: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ', en: 'Your smile in the face of your brother is charity.', ur: 'اپنے بھائی کے سامنے تمہارا مسکرانا تمہارے لیے صدقہ ہے۔', ref: 'Jami at-Tirmidhi 1956' },
  { ar: 'الطُّهُورُ شَطْرُ الْإِيمَانِ', en: 'Cleanliness is half of faith.', ur: 'پاکیزگی نصف ایمان ہے۔', ref: 'Sahih Muslim 223' },
  { ar: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ', en: 'Whoever follows a path in search of knowledge, Allah makes easy for him a path to Paradise.', ur: 'جو شخص علم کی تلاش میں کسی راستے پر چلتا ہے، اللہ اس کے لیے جنت کا راستہ آسان کر دیتا ہے۔', ref: 'Sahih Muslim 2699' },
  { ar: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ، إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ', en: 'The strong person is not the one who wrestles others down, but the one who controls himself in anger.', ur: 'طاقتور وہ نہیں جو پہلوانی میں دوسروں کو پچھاڑ دے، بلکہ طاقتور وہ ہے جو غصے کے وقت خود پر قابو رکھے۔', ref: 'Sahih al-Bukhari 6114 · Sahih Muslim 2609' },
  { ar: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', en: 'A Muslim is one from whose tongue and hand other Muslims are safe.', ur: 'مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے مسلمان محفوظ رہیں۔', ref: 'Sahih al-Bukhari 10 · Sahih Muslim 41' },
  { ar: 'مَنْ لَا يَرْحَمْ لَا يُرْحَمْ', en: 'He who shows no mercy will not be shown mercy.', ur: 'جو رحم نہیں کرتا اس پر رحم نہیں کیا جاتا۔', ref: 'Sahih al-Bukhari 6013 · Sahih Muslim 2318' },
  { ar: 'الدِّينُ النَّصِيحَةُ', en: 'The religion is sincere well-wishing.', ur: 'دین خیر خواہی کا نام ہے۔', ref: 'Sahih Muslim 55' },
  { ar: 'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ', en: 'The most beloved deeds to Allah are the most consistent ones, even if they are small.', ur: 'اللہ کو سب سے پسندیدہ عمل وہ ہے جو ہمیشہ کیا جائے، چاہے تھوڑا ہو۔', ref: 'Sahih al-Bukhari 6464 · Sahih Muslim 783' },
  { ar: 'مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ', en: 'Whoever guides to good will have a reward like the one who does it.', ur: 'جو شخص نیکی کی طرف رہنمائی کرے اسے اس نیکی کرنے والے کے برابر اجر ملتا ہے۔', ref: 'Sahih Muslim 1893' },
  { ar: 'بَلِّغُوا عَنِّي وَلَوْ آيَةً', en: 'Convey from me, even if it is only one verse.', ur: 'میری طرف سے پہنچاؤ، چاہے ایک ہی آیت ہو۔', ref: 'Sahih al-Bukhari 3461' },
  { ar: 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ، وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا، وَخَالِقِ النَّاسَ بِخُلُقٍ حَسَنٍ', en: 'Fear Allah wherever you are, follow a bad deed with a good one to erase it, and treat people with good character.', ur: 'تم جہاں بھی ہو اللہ سے ڈرو، برائی کے بعد نیکی کرو وہ اسے مٹا دے گی، اور لوگوں کے ساتھ اچھے اخلاق سے پیش آؤ۔', ref: 'Jami at-Tirmidhi 1987' }
];

// Local calendar day number: the same ayah and hadith all day, a new one at midnight.
const dayNumber = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

async function loadAyah() {
  const ar = byId('ayahAr'); if (!ar) return;
  const day = dayNumber(), ref = AYAH_REFS[day % AYAH_REFS.length];
  const show = o => { ar.textContent = o.ar; byId('ayahUr').textContent = o.ur; byId('ayahTr').textContent = o.en; byId('ayahRef').textContent = o.ref; };
  const cached = store.load('ayahDay', null);
  if (cached && cached.day === day && cached.id === ref) { show(cached); return; }
  try {
    const res = await fetch(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,ur.jalandhry,en.sahih`);
    if (!res.ok) throw new Error('bad');
    const [a, u, e] = (await res.json()).data;
    const o = { day, id: ref, ar: a.text, ur: u.text, en: e.text, ref: `Surah ${a.surah.englishName} (${a.surah.number}:${a.numberInSurah})` };
    store.save('ayahDay', o); show(o);
  } catch (err) {
    if (cached) { show(cached); return; }   // offline: show the last ayah that loaded
    ar.textContent = ''; byId('ayahUr').textContent = '';
    byId('ayahTr').textContent = 'The ayah could not be loaded. Please check your internet connection.';
    byId('ayahRef').textContent = '';
  }
}
function loadHadith() {
  if (!byId('hadithCard')) return;
  const h = HADITHS[dayNumber() % HADITHS.length];
  byId('hadithAr').textContent = h.ar; byId('hadithUr').textContent = h.ur; byId('hadithEn').textContent = h.en; byId('hadithRef').textContent = h.ref;
}
function initAyah() {
  if (!byId('ayahCard')) return;
  loadAyah(); loadHadith();
}

/* ---------- Prayer times (AlAdhan API) ---------- */
let prayerTimer = null;
async function loadPrayer(city, country) {
  const list = byId('prayerList'), note = byId('prayerNote'); if (!list) return;
  const d = EXTRAS.prayerDefault;
  list.innerHTML = '<li class="muted">Loading…</li>'; note.textContent = '';
  try {
    const g = city === 'geo' ? country : null, n0 = new Date(), dd = [n0.getDate(), n0.getMonth() + 1, n0.getFullYear()].map(x => String(x).padStart(2, '0')).join('-');
    const url = `https://api.aladhan.com/v1/${g ? `timings/${dd}?latitude=${g[0]}&longitude=${g[1]}` : `timingsByCity/${dd}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}`}&method=${d.method}&school=${d.hanafi ? 1 : 0}`;
    const res = await fetch(url); if (!res.ok) throw new Error('bad');
    const { data } = await res.json();
    const T = data.timings, names = [['Fajr', 'Fajr'], ['Sunrise', 'Sunrise'], ['Dhuhr', 'Dhuhr'], ['Asr', 'Asr'], ['Maghrib', 'Maghrib'], ['Isha', 'Isha']];
    const clean = s => String(s).slice(0, 5);
    const to12 = s => { const [h, m] = clean(s).split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };
    list.innerHTML = names.map(([k, label]) => `<li data-t="${clean(T[k])}"><span>${label}</span><b>${to12(T[k])}</b></li>`).join('');
    const h = data.date.hijri; byId('hijriDate').textContent = `${h.day} ${h.month.en} ${h.year} AH`;
    note.textContent = `${g ? 'My location' : city + ', ' + country} · University of Islamic Sciences, Karachi${d.hanafi ? ' · Hanafi Asr' : ''}`;
    store.save('prayerCity', { city, country });
    markNext();
    clearInterval(prayerTimer); prayerTimer = setInterval(() => { if (new Date().toDateString() !== n0.toDateString()) loadPrayer(city, country); else markNext(); }, 60000);
  } catch (e) {
    list.innerHTML = '<li class="muted">Could not load prayer times. Check the city name and your connection.</li>';
  }
}
function markNext() {
  const items = $$('#prayerList li[data-t]'); if (!items.length) return;
  const now = new Date(), cur = now.getHours() * 60 + now.getMinutes();
  let next = items.find(li => { const [h, m] = li.dataset.t.split(':').map(Number); return h * 60 + m > cur && !/Sunrise/.test(li.textContent); });
  if (!next) next = items[0];
  items.forEach(li => li.classList.toggle('next', li === next));
}
function initPrayer() {
  const form = byId('prayerForm'); if (!form) return;
  const saved = store.load('prayerCity', null);
  const city = saved ? saved.city : EXTRAS.prayerDefault.city, country = saved ? saved.country : EXTRAS.prayerDefault.country;
  byId('pCity').value = city === 'geo' ? '' : city; byId('pCountry').value = city === 'geo' ? 'Pakistan' : country;
  const byCity = () => loadPrayer(city, country);
  if (saved && saved.city !== 'geo' && (saved.city !== 'Lahore' || !navigator.geolocation)) byCity();
  else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(p => loadPrayer('geo', [p.coords.latitude, p.coords.longitude]), byCity, { timeout: 8000 });
  else byCity();
  form.addEventListener('submit', e => { e.preventDefault(); const c = byId('pCity').value.trim(), k = byId('pCountry').value.trim(); if (c && k) loadPrayer(c, k); });
}

/* ---------- Teach with us ---------- */
function initJoin() {
  const a = byId('teachWithUs'); if (!a) return;
  const msg = 'Assalamu alaikum. I would like to apply as a teacher at Buraq Institute.\nName:\nQualification / Ijazah:\nExperience:\nSubjects:';
  a.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/* ---------- Reveal animation for the new cards ---------- */
function initExtrasReveal() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target); en.target.classList.add('in');
  }), { rootMargin: '0px 0px -50px 0px' });
  $$('.how-card, .tch-card, .aud-card, .plan-card, .ayah-card, .hadith-card, .prayer-card, .join-card, .exp-tile, .why-card, .start-card').forEach((el, i) => {
    el.classList.add('x-reveal'); el.style.setProperty('--d', (i % 4) * 90 + 'ms'); io.observe(el);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderTeachers(); initAudience(); renderPlans(); initAyah(); initPrayer(); initJoin(); initExtrasReveal();
  // re-apply the saved language to the new data-i18n elements (script.js already does it, this is a safety net)
  try { if (typeof setLanguage === 'function') setLanguage(store.load('lang', 'en'), false); } catch (e) { /* ignore */ }
});

/* PWA: installable + offline fallback (only on https or localhost) */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    const had = !!navigator.serviceWorker.controller; let reloaded = false;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    /* a new version took over: reload once so the installed app shows it immediately */
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
  });
}
