/* =========================================================
   BURAQ INSTITUTE - script.js
   ========================================================= */

// 0. Site settings (yahan se contact aur social links badlein)
const SITE = {
  email: 'zubairashraf4100@gmail.com',
  phone: '+92 325 4823145',
  whatsapp: '923254823145',           // + aur space ke baghair
  address: 'Lahore, Pakistan • Global Online',
  // Forms (registration, complaints, appointments) are saved in THIS browser only.
  // Paste a Formspree / Google Apps Script / API URL here so they also reach you from any device.
  endpoint: '',
  // Demo accounts (DEMO-001 / DEMO-TCH). Set to false before going live.
  demo: false,
  // Paste your real social media links here (empty = the icon shows, but without a link)
  social: {
    facebook: '',
    instagram: 'https://www.instagram.com/buraqinstitute?evlk=MW41ZXM4b3QyN3kzMA==',
    youtube: '',
    tiktok: '',
    telegram: ''
  }
};

const SOCIALS = [
  { key: 'whatsapp',  label: 'WhatsApp',  icon: 'fa-brands fa-whatsapp',   url: () => `https://wa.me/${SITE.whatsapp}` },
  { key: 'email',     label: 'Email',     icon: 'fa-solid fa-envelope',    url: () => `mailto:${SITE.email}` },
  { key: 'facebook',  label: 'Facebook',  icon: 'fa-brands fa-facebook-f' },
  { key: 'instagram', label: 'Instagram', icon: 'fa-brands fa-instagram' },
  { key: 'youtube',   label: 'YouTube',   icon: 'fa-brands fa-youtube' },
  { key: 'tiktok',    label: 'TikTok',    icon: 'fa-brands fa-tiktok' },
  { key: 'telegram',  label: 'Telegram',  icon: 'fa-brands fa-telegram' }
];

// Helpers
const byId = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pkr = n => 'PKR ' + Number(n).toLocaleString('en-PK');
const fmtDate = iso => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const todayISO = () => { const n = new Date(); return new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

const t12s = v => String(v == null ? '' : v).replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b(?!\s*[AaPp][Mm])/g, (m, h, mi) => { h = +h; return ((h % 12) || 12) + ':' + mi + ' ' + (h >= 12 ? 'PM' : 'AM'); });
const store = {
  ns: '',
  k(key) { return 'buraq_' + (key === 'lang' ? '' : this.ns) + key; },
  load(key, fallback) {
    try { const raw = localStorage.getItem(this.k(key)); return raw === null ? fallback : JSON.parse(raw); }
    catch (e) { return fallback; }
  },
  save(key, value) {
    try { localStorage.setItem(this.k(key), JSON.stringify(value)); } catch (e) { /* ignore */ }
    if (this.ns) window.cloudPush?.(this.ns.slice(0, -1), key, value);
  },
  gload(key, fallback) {
    try { const raw = localStorage.getItem('buraq_g_' + key); return raw === null ? fallback : JSON.parse(raw); }
    catch (e) { return fallback; }
  },
  gsave(key, value) {
    try { localStorage.setItem('buraq_g_' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
};

let toastTimer;
function toast(msg) {
  const t = byId('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// Contact + social data ko page me bharna
function fillSiteData() {
  document.querySelectorAll('[data-site-email]').forEach(el => el.textContent = SITE.email);
  document.querySelectorAll('[data-site-phone]').forEach(el => el.textContent = SITE.phone);
  document.querySelectorAll('[data-site-address]').forEach(el => el.textContent = SITE.address);
  document.querySelectorAll('[data-site-mail]').forEach(el => el.href = `mailto:${SITE.email}`);
  document.querySelectorAll('[data-site-tel]').forEach(el => el.href = `tel:${SITE.phone.replace(/\s/g, '')}`);
  document.querySelectorAll('[data-site-wa]').forEach(el => el.href = `https://wa.me/${SITE.whatsapp}`);

  document.querySelectorAll('.social-links').forEach(box => {
    box.innerHTML = SOCIALS.map(s => {
      const url = s.url ? s.url() : SITE.social[s.key];
      const ext = url && url.startsWith('http');
      return `<a href="${url ? esc(url) : '#'}" class="social-btn ${s.key}${url ? '' : ' pending'}"
        aria-label="${s.label}" title="${s.label}"
        ${ext ? 'target="_blank" rel="noopener"' : ''}
        ${url ? '' : `data-pending="${s.label}"`}><i class="${s.icon}"></i></a>`;
    }).join('');
    box.querySelectorAll('[data-pending]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      toast(`${a.dataset.pending} link is not set yet.`);
    }));
  });
}

// 1. Languages
const translations = {
  en: {
    statStudents: "Active Students", statScholars: "Ijazah Scholars", statCountries: "Countries Served", statFlexible: "Flexible Timings",
    formHeading: "Book Live Session", lblName: "Student Full Name", lblEmail: "Email / WhatsApp", lblCourse: "Select Course", lblTeacher: "Preferred Teacher", confirmBookingBtn: "Confirm Trial Class",
    brandSub: "Quranic Sciences & Academy", navHome: "Home", navReader: "Quran Reader", navCourses: "Courses",
    navBooking: "Live Classes", navDashboard: "Student Portal", freeTrial: "Free Trial",
    navAbout: "About", navContact: "Contact", navDash: "Dashboard", navProfile: "Profile",
    navFees: "Pending Fee Voucher", navHistory: "Payment History", navAnnounce: "Announcements", navRequests: "Requests",
    menuTitle: "Menu", grpExplore: "Explore", grpStudent: "Student Area",
    heroBadge: "Certified Online & On-Campus Quran Academy",
    heroTitle: "Guiding Hearts Through the Light of the Quran",
    heroDesc: "Master Tajweed, Hifz-ul-Quran, and Classical Tafseer with certified scholars through personalized 1-on-1 live classes and interactive digital tools.",
    bookClassBtn: "Book 1-on-1 Live Class", openReaderBtn: "Launch Interactive Quran",
   
    aboutSub: "WHO WE ARE", aboutTitle: "Authentic Quranic Education, Made Accessible",
    aboutDesc: "Buraq Institute connects students worldwide with certified scholars for Tajweed, Hifz and Tafseer, combining classical teaching methods with modern learning tools.",
    ab1Title: "Certified Scholars", ab1Desc: "Ijazah-holding teachers, male and female.",
    ab2Title: "1-on-1 Live Classes", ab2Desc: "Personal attention at your own pace.",
    ab3Title: "Flexible Timings", ab3Desc: "Classes in your timezone, any day.",
    ab4Title: "Progress Tracking", ab4Desc: "Dashboard, fees and attendance in one place.",
    readerSub: "DIGITAL MUSHAF & AUDIO", readerTitle: "Interactive Quran Reader",
    readerDesc: "Read Arabic text with synchronized English & Urdu translations and studio-quality recitation.",
    selectSurah: "Select Surah:", coursesSub: "STRUCTURED CURRICULUM", coursesTitle: "Academic Programs & Courses",
    bookSub: "LIVE 1-ON-1 MENTORSHIP", bookTitle: "Schedule Your Free Evaluation & Trial Class",
    bookDesc: "Choose your preferred scholar, language of instruction, and timezone-friendly slot. Male and female teachers available.",
    dashSub: "LMS & ANALYTICS", dashTitle: "Student Portal",
    portalDesc: "Everything a student needs: progress, fees, notices and requests in one place.",
    portalNote: "Demo data: saved only in this browser.",
    dashDesc: "Track Hifz milestones, Tajweed accuracy, attendance, and upcoming live sessions.",
    profDesc: "Keep your personal and contact details up to date.",
    feesDesc: "Review and pay your outstanding fee vouchers.",
    histDesc: "All payments you have made, with receipts.",
    annDesc: "Latest news and notices from the institute.",
    reqDesc: "Send leave, timing or other requests to the administration.",
    sumFee: "Pending Fee", sumAnn: "Unread Notices", sumReq: "Open Requests", sumClass: "Next Class",
    faqSub: "FAQ", faqTitle: "Frequently Asked Questions",
    faq1Q: "How does the free trial class work?", faq1A: "Book a slot, meet your teacher online, and get a short assessment of your level. No payment needed.",
    faq2Q: "Which device do I need?", faq2A: "Any phone, tablet or computer with internet and a microphone.",
    faq3Q: "How do I pay my fee?", faq3A: "Open Student Portal, then Pending Fee Voucher. Print the voucher or submit your payment details there.",
    faq4Q: "Can children and women study here?", faq4A: "Yes. Male and female teachers are available for kids, adults and families.",
    contactSub: "GET IN TOUCH", contactTitle: "We'd Love to Hear From You",
    contactDesc: "Questions about admission, fees or timings? Message us anytime.",
    footerTagline: "Connecting hearts worldwide to the Book of Allah through authentic scholarship and modern technology.",
    ftQuick: "Quick Links", ftContact: "Contact Us", ftFollow: "Follow Us"
  },
  ur: {
    formHeading: "لائیو سیشن بک کریں", lblName: "طالب علم کا پورا نام", lblEmail: "ای میل / واٹس ایپ", lblCourse: "کورس منتخب کریں", lblTeacher: "پسندیدہ استاد", confirmBookingBtn: "ٹرائل کلاس کی تصدیق کریں",
    brandSub: "قرآنی علوم و اکیڈمی", navHome: "ہوم", navReader: "قرآن ریڈر", navCourses: "کورسز",
    navBooking: "لائیو کلاسز", navDashboard: "سٹوڈنٹ پورٹل", freeTrial: "فری ٹرائل",
    navAbout: "ہمارے بارے میں", navContact: "رابطہ", navDash: "ڈیش بورڈ", navProfile: "پروفائل",
    navFees: "بقایا فیس واؤچر", navHistory: "ادائیگیوں کی تاریخ", navAnnounce: "اعلانات", navRequests: "درخواستیں",
    menuTitle: "مینو", grpExplore: "دریافت کریں", grpStudent: "طلباء کا حصہ",
    heroBadge: "مستند آن لائن قرآن اکیڈمی", heroTitle: "مستند قرآنی علم سے اپنے دل کو منور کریں",
    heroDesc: "مستند اساتذہ کے ساتھ انفرادی لائیو کلاسز اور جدید ڈیجیٹل ٹولز کے ذریعے تجوید، حفظِ قرآن اور تفسیر سیکھیں۔",
    bookClassBtn: "لائیو کلاس بک کریں", openReaderBtn: "قرآن ریڈر کھولیں",
    statStudents: "طلباء و طالبات", statScholars: "مستند قراء و علماء", statCountries: "ممالک میں خدمات", statFlexible: "لچکدار اوقات",
    aboutSub: "ہمارا تعارف", aboutTitle: "مستند قرآنی تعلیم، سب کے لیے آسان",
    aboutDesc: "براق انسٹیٹیوٹ دنیا بھر کے طلباء کو تجوید، حفظ اور تفسیر کے لیے مستند اساتذہ سے جوڑتا ہے، جہاں روایتی طریقۂ تدریس جدید ٹولز کے ساتھ شامل ہے۔",
    ab1Title: "مستند اساتذہ", ab1Desc: "اجازہ یافتہ اساتذہ، مرد و خواتین۔",
    ab2Title: "انفرادی لائیو کلاسز", ab2Desc: "آپ کی رفتار کے مطابق ذاتی توجہ۔",
    ab3Title: "لچکدار اوقات", ab3Desc: "آپ کے ٹائم زون میں، کسی بھی دن کلاس۔",
    ab4Title: "پیش رفت کا ریکارڈ", ab4Desc: "ڈیش بورڈ، فیس اور حاضری ایک جگہ۔",
    readerSub: "ڈیجیٹل مصحف اور تلاوت", readerTitle: "انٹرایکٹو قرآن ریڈر",
    readerDesc: "عربی متن کے ساتھ انگریزی اور اردو ترجمہ اور خوبصورت تلاوت سنیں۔",
    selectSurah: "سورۃ منتخب کریں:", coursesSub: "منظم نصاب", coursesTitle: "تعلیمی پروگرامز اور کورسز",
    bookSub: "انفرادی رہنمائی", bookTitle: "اپنی مفت ٹرائل کلاس شیڈول کریں",
    bookDesc: "اپنی پسند کے استاد، زبان اور وقت کا انتخاب کریں۔ مرد اور خواتین اساتذہ دستیاب ہیں۔",
    dashSub: "تعلیمی کارکردگی", dashTitle: "سٹوڈنٹ پورٹل",
    portalDesc: "طالب علم کی ضرورت کی ہر چیز: پیش رفت، فیس، اعلانات اور درخواستیں ایک ہی جگہ۔",
    portalNote: "ڈیمو ڈیٹا: صرف اسی براؤزر میں محفوظ ہے۔",
    dashDesc: "حفظ کے مراحل، تجوید کی درستگی، حاضری اور آنے والی کلاسز کا ریکارڈ دیکھیں۔",
    profDesc: "اپنی ذاتی اور رابطے کی معلومات اپ ڈیٹ رکھیں۔",
    feesDesc: "اپنے بقایا فیس واؤچرز دیکھیں اور ادائیگی کریں۔",
    histDesc: "آپ کی تمام ادائیگیاں اور رسیدیں۔",
    annDesc: "انسٹیٹیوٹ کی تازہ خبریں اور نوٹسز۔",
    reqDesc: "رخصت، اوقات یا دیگر درخواستیں انتظامیہ کو بھیجیں۔",
    sumFee: "بقایا فیس", sumAnn: "غیر پڑھے اعلانات", sumReq: "زیر التواء درخواستیں", sumClass: "اگلی کلاس",
    faqSub: "عمومی سوالات", faqTitle: "اکثر پوچھے جانے والے سوالات",
    faq1Q: "فری ٹرائل کلاس کیسے ہوتی ہے؟", faq1A: "وقت بک کریں، آن لائن استاد سے ملیں اور اپنے لیول کا مختصر جائزہ لیں۔ کسی ادائیگی کی ضرورت نہیں۔",
    faq2Q: "مجھے کون سا ڈیوائس چاہیے؟", faq2A: "انٹرنیٹ اور مائیکروفون والا کوئی بھی موبائل، ٹیبلٹ یا کمپیوٹر۔",
    faq3Q: "فیس کیسے ادا کروں؟", faq3A: "سٹوڈنٹ پورٹل میں بقایا فیس واؤچر کھولیں، واؤچر پرنٹ کریں یا وہیں ادائیگی کی تفصیل جمع کروائیں۔",
    faq4Q: "کیا بچے اور خواتین بھی پڑھ سکتی ہیں؟", faq4A: "جی ہاں، بچوں، بڑوں اور فیملیز کے لیے مرد و خواتین اساتذہ دستیاب ہیں۔",
    contactSub: "رابطہ کریں", contactTitle: "ہم آپ کی بات سننا چاہتے ہیں",
    contactDesc: "داخلے، فیس یا اوقات کے بارے میں سوال ہے؟ کسی بھی وقت پیغام کریں۔",
    footerTagline: "اللہ کی کتاب سے دلوں کو جوڑنا، مستند علم اور جدید ٹیکنالوجی کے ذریعے۔",
    ftQuick: "فوری لنکس", ftContact: "ہم سے رابطہ", ftFollow: "ہمیں فالو کریں"
  },
  ar: {
    formHeading: "احجز جلسة مباشرة", lblName: "الاسم الكامل للطالب", lblEmail: "البريد الإلكتروني / واتساب", lblCourse: "اختر الدورة", lblTeacher: "المعلم المفضل", confirmBookingBtn: "تأكيد الحصة التجريبية",
    brandSub: "أكاديمية العلوم القرآنية", navHome: "الرئيسية", navReader: "المصحف التفاعلي", navCourses: "الدورات",
    navBooking: "حجز الدروس", navDashboard: "بوابة الطالب", freeTrial: "حصة مجانية",
    navAbout: "من نحن", navContact: "اتصل بنا", navDash: "لوحة التحكم", navProfile: "الملف الشخصي",
    navFees: "قسيمة الرسوم المستحقة", navHistory: "سجل المدفوعات", navAnnounce: "الإعلانات", navRequests: "الطلبات",
    menuTitle: "القائمة", grpExplore: "استكشف", grpStudent: "منطقة الطالب",
    heroBadge: "أكاديمية معتمدة لتعليم القرآن الكريم", heroTitle: "نوّر قلبك بالعلم القرآني الأصيل",
    heroDesc: "أتقن التجويد وحفظ القرآن والتفسير مع نخبة من العلماء المجازين عبر دروس مباشرة فردية وأدوات رقمية متطورة.",
    bookClassBtn: "احجز حصة مباشرة", openReaderBtn: "افتح المصحف التفاعلي",
    statStudents: "طالب وطالبة", statScholars: "معلم مجاز", statCountries: "دولة حول العالم", statFlexible: "أوقات مرنة",
    aboutSub: "من نحن", aboutTitle: "تعليم قرآني أصيل في متناول الجميع",
    aboutDesc: "يربط معهد براق الطلاب حول العالم بمعلمين معتمدين لتعلم التجويد والحفظ والتفسير، جامعًا بين المنهج التقليدي وأدوات التعلم الحديثة.",
    ab1Title: "معلمون معتمدون", ab1Desc: "معلمون ومعلمات حاصلون على الإجازة.",
    ab2Title: "دروس مباشرة فردية", ab2Desc: "اهتمام شخصي وفق وتيرتك.",
    ab3Title: "أوقات مرنة", ab3Desc: "دروس بتوقيتك في أي يوم.",
    ab4Title: "متابعة التقدم", ab4Desc: "لوحة متابعة وحضور ورسوم في مكان واحد.",
    readerSub: "المصحف الرقمي والتلاوة", readerTitle: "قارئ القرآن التفاعلي",
    readerDesc: "اقرأ النص العربي مع الترجمة الإنجليزية والأردية واستمع إلى التلاوة العذبة.",
    selectSurah: "اختر السورة:", coursesSub: "منهج دراسي متكامل", coursesTitle: "البرامج والدورات التعليمية",
    bookSub: "تعليم مباشر فردي", bookTitle: "احجز حصتك التجريبية المجانية الآن",
    bookDesc: "اختر المعلم المناسب ولغة التدريس والوقت الملائم لك. يتوفر معلمون ومعلمات.",
    dashSub: "متابعة الأداء", dashTitle: "بوابة الطالب",
    portalDesc: "كل ما يحتاجه الطالب: التقدم والرسوم والإعلانات والطلبات في مكان واحد.",
    portalNote: "بيانات تجريبية: محفوظة في هذا المتصفح فقط.",
    dashDesc: "تابع إنجازات الحفظ ودقة التجويد والحضور وجدول الحصص القادمة.",
    profDesc: "حافظ على تحديث بياناتك الشخصية وبيانات التواصل.",
    feesDesc: "اطّلع على قسائم الرسوم المستحقة وسدّدها.",
    histDesc: "جميع مدفوعاتك مع الإيصالات.",
    annDesc: "آخر أخبار وإشعارات المعهد.",
    reqDesc: "أرسل طلبات الإجازة أو تغيير الموعد وغيرها إلى الإدارة.",
    sumFee: "الرسوم المستحقة", sumAnn: "إعلانات غير مقروءة", sumReq: "طلبات مفتوحة", sumClass: "الحصة القادمة",
    faqSub: "الأسئلة الشائعة", faqTitle: "الأسئلة المتكررة",
    faq1Q: "كيف تتم الحصة التجريبية المجانية؟", faq1A: "احجز موعدًا والتقِ بمعلمك عبر الإنترنت واحصل على تقييم موجز لمستواك دون أي دفع.",
    faq2Q: "ما الأجهزة المطلوبة؟", faq2A: "أي هاتف أو جهاز لوحي أو حاسوب مع اتصال بالإنترنت وميكروفون.",
    faq3Q: "كيف أدفع الرسوم؟", faq3A: "افتح بوابة الطالب ثم قسيمة الرسوم المستحقة، واطبع القسيمة أو أرسل تفاصيل الدفع هناك.",
    faq4Q: "هل يمكن للأطفال والنساء الدراسة؟", faq4A: "نعم، يتوفر معلمون ومعلمات للأطفال والكبار والعائلات.",
    contactSub: "تواصل معنا", contactTitle: "يسعدنا سماعك",
    contactDesc: "أسئلة عن القبول أو الرسوم أو المواعيد؟ راسلنا في أي وقت.",
    footerTagline: "نصل القلوب حول العالم بكتاب الله بعلم أصيل وتقنية حديثة.",
    ftQuick: "روابط سريعة", ftContact: "اتصل بنا", ftFollow: "تابعنا"
  }
};

Object.assign(translations.en, { navFaq: 'FAQ', navDark: 'Dark Mode', navLight: 'Light Mode' });
Object.assign(translations.ur, { navFaq: 'عمومی سوالات', navDark: 'ڈارک موڈ', navLight: 'لائٹ موڈ' });
Object.assign(translations.ar, { navFaq: 'الأسئلة الشائعة', navDark: 'الوضع الداكن', navLight: 'الوضع الفاتح' });

Object.assign(translations.en, { navRegister: 'Register / Enroll', navLectures: 'Video Lectures', navTeacher: 'Teacher Portal', regSub: 'ADMISSION', regTitle: 'New Student Registration',
  regDesc: 'Fill in this short form to enroll. Our team will contact you on WhatsApp or email to confirm your class timing and share your portal access.' });
Object.assign(translations.ur, { navRegister: 'رجسٹریشن / داخلہ', navLectures: 'ویڈیو لیکچرز', navTeacher: 'ٹیچر پورٹل', regSub: 'داخلہ', regTitle: 'نئے طالب علم کی رجسٹریشن',
  regDesc: 'داخلے کے لیے یہ مختصر فارم پُر کریں۔ ہماری ٹیم واٹس ایپ یا ای میل پر رابطہ کر کے کلاس کا وقت طے کرے گی اور پورٹل کی رسائی دے گی۔' });
Object.assign(translations.ar, { navRegister: 'التسجيل', navLectures: 'المحاضرات المرئية', navTeacher: 'بوابة المعلم', regSub: 'القبول', regTitle: 'تسجيل طالب جديد',
  regDesc: 'املأ هذا النموذج القصير للتسجيل. سيتواصل فريقنا معك عبر واتساب أو البريد لتأكيد موعد الحصة ومنحك الدخول إلى البوابة.' });


/* ---------- New sections: translations ---------- */
Object.assign(translations.en, {
  navWhy: "Why Buraq",
  ts1T: "Free Trial Class", ts1D: "No payment needed", ts2T: "Male & Female Teachers", ts2D: "Kids, adults & families",
  ts3T: "Flexible Timings", ts3D: "In your own timezone", ts4T: "1-on-1 Live Classes", ts4D: "Personal attention",
  whySub: "WHY BURAQ", whyTitle: "A Better Way to Learn the Quran",
  whyDesc: "Classical teaching, modern tools and caring teachers, built around every student.",
  w1T: "Ijazah-Holding Teachers", w1D: "Learn from qualified teachers with a strong foundation in Tajweed, Hifz and Tafseer.",
  w2T: "Live 1-on-1 Sessions", w2D: "Every minute of class is yours: correction, revision and new lessons at your pace.",
  w3T: "Visible Progress", w3D: "Daily sabaq, attendance, grades and Juz tracking in your own student dashboard.",
  w4T: "Listen to Great Qaris", w4D: "Read along with the interactive Mushaf and choose from many beloved reciters.",
  w5T: "Study From Anywhere", w5D: "Any phone, tablet or computer. Classes are scheduled in your timezone.",
  w6T: "Safe & Respectful", w6D: "Male and female teachers, a calm learning space and clear communication with parents.",
  pathSub: "YOUR JOURNEY", pathTitle: "A Clear Path from Alif to Hifz",
  pathDesc: "Start wherever you are. Your teacher will place you at the right step and move you forward.",
  p1T: "Noorani Qaida", p1D: "Letters, sounds and joining, the right foundation.",
  p2T: "Nazra", p2D: "Fluent reading of the Quran with confidence.",
  p3T: "Tajweed", p3D: "Makharij, Sifaat and rules for beautiful recitation.",
  p4T: "Tarjuma & Tafseer", p4D: "Understand the meaning of what you recite.",
  p5T: "Hifz", p5D: "Memorise with a structured Sabaq, Sabqi and Manzil plan.",
  pathCta: "Start With a Free Trial",
  moreSub: "BEYOND THE QURAN TRACK", moreTitle: "Deepen Your Knowledge",
  moreDesc: "Arabic, Hadith and English programs that complete your Islamic education."
});
Object.assign(translations.ur, {
  navWhy: "بوراق کیوں",
  ts1T: "مفت ٹرائل کلاس", ts1D: "کسی ادائیگی کی ضرورت نہیں", ts2T: "اساتذہ اور استانیاں", ts2D: "بچوں، بڑوں اور خاندانوں کے لیے",
  ts3T: "لچکدار اوقات", ts3D: "آپ کے اپنے ٹائم زون میں", ts4T: "ون آن ون لائیو کلاسز", ts4D: "ذاتی توجہ",
  whySub: "بوراق کیوں", whyTitle: "قرآن سیکھنے کا بہتر طریقہ",
  whyDesc: "روایتی تدریس، جدید سہولیات اور مہربان اساتذہ، ہر طالب علم کے مطابق۔",
  w1T: "اجازہ یافتہ اساتذہ", w1D: "تجوید، حفظ اور تفسیر میں مضبوط بنیاد رکھنے والے قابل اساتذہ سے سیکھیں۔",
  w2T: "لائیو ون آن ون سیشنز", w2D: "کلاس کا ہر منٹ آپ کا ہے: تصحیح، دہرائی اور نیا سبق آپ کی رفتار سے۔",
  w3T: "نظر آنے والی پیش رفت", w3D: "روزانہ سبق، حاضری، گریڈ اور پارہ ٹریکنگ آپ کے اپنے ڈیش بورڈ میں۔",
  w4T: "عظیم قراء کی تلاوت سنیں", w4D: "انٹرایکٹو مصحف کے ساتھ پڑھیں اور پسندیدہ قراء میں سے انتخاب کریں۔",
  w5T: "کہیں سے بھی پڑھیں", w5D: "کوئی بھی موبائل، ٹیبلٹ یا کمپیوٹر۔ کلاسز آپ کے ٹائم زون میں۔",
  w6T: "محفوظ اور باوقار ماحول", w6D: "اساتذہ اور استانیاں، پرسکون ماحول اور والدین سے واضح رابطہ۔",
  pathSub: "آپ کا سفر", pathTitle: "الف سے حفظ تک واضح راستہ",
  pathDesc: "جہاں سے چاہیں شروع کریں۔ آپ کے استاد آپ کو درست مرحلے پر رکھ کر آگے بڑھائیں گے۔",
  p1T: "نورانی قاعدہ", p1D: "حروف، آوازیں اور ملانا، درست بنیاد۔",
  p2T: "ناظرہ", p2D: "اعتماد کے ساتھ روانی سے قرآن پڑھنا۔",
  p3T: "تجوید", p3D: "مخارج، صفات اور خوبصورت تلاوت کے قواعد۔",
  p4T: "ترجمہ و تفسیر", p4D: "جو پڑھیں اس کا مطلب سمجھیں۔",
  p5T: "حفظ", p5D: "سبق، سبقی اور منزل کے منظم منصوبے کے ساتھ حفظ۔",
  pathCta: "مفت ٹرائل سے شروع کریں",
  moreSub: "قرآنی سفر سے آگے", moreTitle: "اپنے علم کو گہرا کریں",
  moreDesc: "عربی، حدیث اور انگریزی کے پروگرام جو آپ کی دینی تعلیم کو مکمل کرتے ہیں۔"
});
Object.assign(translations.ar, {
  navWhy: "لماذا براق",
  ts1T: "حصة تجريبية مجانية", ts1D: "بدون أي رسوم", ts2T: "معلمون ومعلمات", ts2D: "للأطفال والكبار والعائلات",
  ts3T: "مواعيد مرنة", ts3D: "حسب توقيتك", ts4T: "حصص مباشرة فردية", ts4D: "اهتمام شخصي",
  whySub: "لماذا براق", whyTitle: "طريقة أفضل لتعلّم القرآن",
  whyDesc: "تعليم أصيل وأدوات حديثة ومعلمون حريصون، مصمم حول كل طالب.",
  w1T: "معلمون حاصلون على الإجازة", w1D: "تعلّم على يد معلمين مؤهلين لهم أساس قوي في التجويد والحفظ والتفسير.",
  w2T: "حصص مباشرة فردية", w2D: "كل دقيقة في الحصة لك: تصحيح ومراجعة ودرس جديد بوتيرتك.",
  w3T: "تقدّم واضح", w3D: "السبق اليومي والحضور والدرجات ومتابعة الأجزاء في لوحة الطالب الخاصة بك.",
  w4T: "استمع لأشهر القرّاء", w4D: "اقرأ مع المصحف التفاعلي واختر من بين قرّاء كثيرين.",
  w5T: "ادرس من أي مكان", w5D: "أي هاتف أو جهاز لوحي أو حاسوب. الحصص حسب منطقتك الزمنية.",
  w6T: "بيئة آمنة ومحترمة", w6D: "معلمون ومعلمات، وجو هادئ للتعلم، وتواصل واضح مع أولياء الأمور.",
  pathSub: "رحلتك", pathTitle: "طريق واضح من الألف إلى الحفظ",
  pathDesc: "ابدأ من حيث أنت. سيضعك معلمك في الخطوة المناسبة ويتقدم بك.",
  p1T: "القاعدة النورانية", p1D: "الحروف والأصوات والوصل، الأساس الصحيح.",
  p2T: "النظرة", p2D: "قراءة القرآن بطلاقة وثقة.",
  p3T: "التجويد", p3D: "المخارج والصفات وأحكام التلاوة الجميلة.",
  p4T: "الترجمة والتفسير", p4D: "افهم معنى ما تتلوه.",
  p5T: "الحفظ", p5D: "احفظ بخطة منظمة: سبق وسبقي ومنزل.",
  pathCta: "ابدأ بحصة تجريبية مجانية",
  moreSub: "ما بعد مسار القرآن", moreTitle: "عمّق معرفتك",
  moreDesc: "برامج في العربية والحديث والإنجليزية تُكمل تعليمك الإسلامي."
});

/* ---------- Teachers: show / hide the extra qaris, footer year ---------- */
window.addEventListener('DOMContentLoaded', () => {
  const btn = byId('teacherToggle'), more = byId('teacherMore');
  if (btn && more) {
    btn.addEventListener('click', () => {
      const open = more.hidden;
      more.hidden = !open;
      btn.setAttribute('aria-expanded', open);
      btn.classList.toggle('open', open);
      btn.querySelector('.tt-label').textContent = open ? 'Show fewer qaris' : 'View all qaris';
    });
  }
  const yr = byId('yr'); if (yr) yr.textContent = new Date().getFullYear();
});

const LANG_NAMES = { en: 'English', ur: 'اردو', ar: 'العربية' };

function setLanguage(lang, persist = true) {
  if (!translations[lang]) lang = 'en';
  document.body.classList.remove('lang-ur', 'lang-ar');
  if (lang !== 'en') document.body.classList.add('lang-' + lang);
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const text = translations[lang][el.dataset.i18n] ?? translations.en[el.dataset.i18n];
    if (text) el.textContent = text;
  });

  byId('langLabel').textContent = LANG_NAMES[lang];
  document.querySelectorAll('#langMenu button').forEach(b => {
    const on = b.dataset.lang === lang;
    b.classList.toggle('active', on);
    b.setAttribute('aria-checked', on);
  });
  if (persist) store.save('lang', lang);
}

function initLanguageMenu() {
  const dd = byId('langDd'), toggle = byId('langToggle');
  const close = () => { dd.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', e => {
    e.stopPropagation();
    const open = dd.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  document.querySelectorAll('#langMenu button').forEach(b =>
    b.addEventListener('click', () => { setLanguage(b.dataset.lang); close(); }));
  document.addEventListener('click', e => { if (!dd.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

// Side drawer (3-line menu)
function openDrawer() {
  byId('drawer').classList.add('open');
  byId('drawer').setAttribute('aria-hidden', 'false');
  byId('drawerBackdrop').classList.add('show');
  byId('menuToggle').classList.add('open');
  byId('menuToggle').setAttribute('aria-expanded', 'true');
  document.body.classList.add('no-scroll');
}
function closeDrawer() {
  byId('drawer').classList.remove('open');
  byId('drawer').setAttribute('aria-hidden', 'true');
  byId('drawerBackdrop').classList.remove('show');
  byId('menuToggle').classList.remove('open');
  byId('menuToggle').setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
}

function goTo(href) {
  if (href.startsWith('#portal-')) {
    if (location.hash === href) routeFromHash(); else location.hash = href;
    return;
  }
  if (window.BuraqPages) return window.BuraqPages.go(href);
  history.pushState(null, '', href);
  const el = document.querySelector(href);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function initDrawer() {
  byId('menuToggle').addEventListener('click', () =>
    byId('drawer').classList.contains('open') ? closeDrawer() : openDrawer());
  byId('drawerBackdrop').addEventListener('click', closeDrawer);
  byId('drawerClose').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
  byId('drawer').querySelectorAll('a[href^="#"]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      closeDrawer();
      goTo(a.getAttribute('href'));
    }));
}

// 2. Quran Reader: 114 Surah, 30 Juz, Search, Mushaf mode
const API = 'https://api.alquran.cloud/v1/';
let surahList = [], ayahs = [], currentAyah = 0, requestId = 0, view = ['surah', 1];

const normalize = s => s.toLowerCase()
  .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
  .replace(/ٱ/g, 'ا')
  .replace(/[^a-z0-9\u0621-\u064A]/g, '');

async function getData(path) {
  const res = await fetch(API + path);
  if (!res.ok) throw new Error('API error');
  return (await res.json()).data;
}

function addReaderControls() {
  const controls = document.querySelector('.reader-controls');
  const box = document.createElement('div');
  box.className = 'control-group';
  box.innerHTML = `
    <input type="search" id="quranSearch" placeholder="Search: yasin, 36, juz 5">
    <select id="juzSelect"><option value="">Select Juz</option></select>
    <select id="mushafLayoutSelect">
      <option value="standard">Standard Reader</option>
      <option value="16-line">16-Line Style</option>
      <option value="9-line">9-Line Style</option>
    </select>`;
  controls.insertBefore(box, controls.querySelector('.toggles'));

  const juz = byId('juzSelect');
  for (let i = 1; i <= 30; i++) juz.add(new Option('Juz ' + i, i));
  juz.onchange = () => { if (juz.value) openJuz(Number(juz.value)); };
  byId('mushafLayoutSelect').onchange = applyLayout;

  const search = byId('quranSearch');
  search.oninput = () => {
    const q = normalize(search.value);
    fillSurahs(surahList.filter(s => /^\d+$/.test(q)
      ? String(s.number) === q
      : normalize(s.englishName).includes(q) || normalize(s.name).includes(q)));
  };
  search.onkeydown = e => {
    if (e.key !== 'Enter' || !search.value.trim()) return;
    const m = search.value.trim().match(/^(?:juz|para)\s*(\d+)$/i);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= 30) { juz.value = n; openJuz(n); }
      return;
    }
    const first = byId('surahSelect').options[1];
    if (first) { byId('surahSelect').value = first.value; loadSurah(first.value); }
  };
}

function fillSurahs(list) {
  byId('surahSelect').innerHTML = '<option value="">Select Surah</option>' + list.map(s =>
    `<option value="${s.number}">${s.number}. ${s.englishName} (${s.name})</option>`).join('');
}

function loadSurah(number) {
  if (!number) return;
  byId('juzSelect').value = '';
  showAyahs('surah', Number(number));
}

function openJuz(number) {
  byId('surahSelect').value = '';
  showAyahs('juz', number);
}

async function showAyahs(type, number) {
  const id = ++requestId;
  view = [type, number];
  const box = byId('ayahContainer');
  box.innerHTML = '<div class="loader">Loading...</div>';
  byId('ayahAudio').pause();
  byId('bismillahBanner').style.display =
    (type === 'surah' && number !== 1 && number !== 9) ? 'block' : 'none';

  try {
    const [ar, en, ur] = await Promise.all(
      ['quran-uthmani', 'en.sahih', 'ur.jalandhry'].map(ed => getData(`${type}/${number}/${ed}`)));
    if (id !== requestId) return;
    ayahs = ar.ayahs;
    ayahs.forEach(a => { a.sNum = a.surah ? a.surah.number : number; });

    box.innerHTML = ayahs.map((a, i) => {
      let text = a.text.replace('\uFEFF', '');
      // The banner already shows the Bismillah, so do not repeat it from the first ayah
      if (type === 'surah' && a.numberInSurah === 1 && number !== 1 && number !== 9) {
        text = text.split(' ').slice(4).join(' ');
      }
      const label = type === 'juz' ? `${a.surah.englishName} : ${a.numberInSurah}` : `Ayah ${a.numberInSurah}`;
      return `
        <div class="ayah-item">
          <div class="ayah-top">
            <span class="ayah-num">${label}</span>
            <button type="button" class="play-ayah-btn" onclick="playAyah(${i})"><i class="fa-solid fa-play"></i> Listen</button>
          </div>
          <div class="arabic-text">${text} <span class="mushaf-ayah-badge" onclick="playAyah(${i})">${a.numberInSurah}</span></div>
          <div class="trans-en">${en.ayahs[i].text}</div>
          <div class="trans-ur">${ur.ayahs[i].text}</div>
        </div>`;
    }).join('');

    box.scrollTop = 0;
    setAudio(0);
    toggleTranslations();
    applyLayout();
  } catch (err) {
    if (id === requestId) box.innerHTML = '<p style="color:red;">Could not load. Please check your internet connection.</p>';
  }
}

/* ---------- Reciters & audio engine ----------
   ayah: list of per-ayah sources tried in order  ['cdn', edition] = islamic.network, ['ea', folder] = everyayah.com
   mq:   mp3quran.net full-surah recitation (looked up live from the mp3quran API, used when a
         reciter has no verse-by-verse files, or as a last backup)
   If a source fails, the next one is tried automatically, so a missing file never ends in silence. */
const EA_BASE = 'https://everyayah.com/data/';
const RECITERS = [
  { id: 'ar.alafasy', name: 'Sheikh Mishary Alafasy', ayah: [['cdn', 'ar.alafasy'], ['ea', 'Alafasy_128kbps']] },
  { id: 'ar.abdurrahmaansudais', name: 'Sheikh Abdur Rahman Al-Sudais', ayah: [['cdn', 'ar.abdurrahmaansudais'], ['ea', 'Abdurrahmaan_As-Sudais_192kbps']], mq: ['sudais'] },
  { id: 'ar.mahermuaiqly', name: 'Sheikh Maher Al-Muaiqly', ayah: [['cdn', 'ar.mahermuaiqly'], ['ea', 'MaherAlMuaiqly128kbps']], mq: ['maher', 'muaiq'] },
  { id: 'ar.husary', name: 'Sheikh Mahmoud Khalil Al-Husary', ayah: [['cdn', 'ar.husary'], ['ea', 'Husary_128kbps']], mq: ['husar'] },
  { id: 'ar.minshawi', name: 'Sheikh Mohamed Siddiq Al-Minshawi', ayah: [['cdn', 'ar.minshawi'], ['ea', 'Minshawy_Murattal_128kbps']], mq: ['minshaw'] },
  { id: 'ar.shaatree', name: 'Sheikh Abu Bakr Ash-Shaatree', ayah: [['cdn', 'ar.shaatree'], ['ea', 'Abu_Bakr_Ash-Shaatree_128kbps']], mq: ['shatri', 'shaatree', 'shatree'] },
  { id: 'ar.hudhaify', name: 'Sheikh Ali Al-Hudhaify', ayah: [['cdn', 'ar.hudhaify'], ['ea', 'Hudhaify_128kbps']], mq: ['hudhaif', 'thubaity'] },
  { id: 'ar.saoodshuraym', name: 'Sheikh Saud Ash-Shuraim', ayah: [['cdn', 'ar.saoodshuraym'], ['ea', 'Saood_ash-Shuraym_128kbps']], mq: ['shuraim', 'shuraym'] },
  { id: 'ar.ahmedajamy', name: 'Sheikh Ahmed Al-Ajamy', ayah: [['cdn', 'ar.ahmedajamy'], ['ea', 'ahmed_ibn_ali_al_ajamy_128kbps']], mq: ['ajm', 'ajamy', 'ajmy'] },
  { id: 'ar.muhammadayyoub', name: 'Sheikh Muhammad Ayyub', ayah: [['cdn', 'ar.muhammadayyoub'], ['ea', 'Muhammad_Ayyoub_128kbps']], mq: ['ayyub', 'ayyoub', 'ayub'] },
  // ----- requested qaris -----
  { id: 'abdulbasit', name: 'Qari Abdul Basit Abdus-Samad', ayah: [['ea', 'Abdul_Basit_Murattal_192kbps'], ['cdn', 'ar.abdulbasitmurattal'], ['ea', 'Abdul_Basit_Murattal_64kbps']], mq: ['abdulbasit', 'abdul basit', 'abdelbasit', 'abdulbaset'] },
  { id: 'ghamdi', name: 'Sheikh Saad Al-Ghamdi', ayah: [['ea', 'Ghamadi_40kbps']], mq: ['ghamdi', 'ghamadi', 'gamdi'], mqAnd: ['saad', "sa'd", 'saud'] },
  { id: 'dosary', name: 'Sheikh Yasser Al-Dosary', ayah: [['ea', 'Yasser_Ad-Dussary_128kbps']], mq: ['dosari', 'dosary', 'dussary', 'dossary', 'dausari'], mqAnd: ['yasser', 'yaser'] },
  { id: 'qatami', name: 'Sheikh Nasser Al-Qattami', ayah: [['ea', 'Nasser_Alqatami_128kbps']], mq: ['qatami', 'qattami', 'katami'], mqAnd: ['nasser', 'nasir', 'naser'] },
  { id: 'ossi', name: 'Sheikh Abdur Rahman Al-Ossi', mq: ['ossi', 'oosi', 'osi', 'awsi', 'ausi'], mqAnd: ['abd'], surahOnly: true },
  { id: 'luhaidan', name: 'Sheikh Muhammad Al-Luhaidan', mq: ['luhaid', 'luhayd', 'lhid', 'lahid', 'lohaid', 'luhid', 'lhdan'], surahOnly: true },
  { id: 'darweez', name: 'Sheikh Omar Al-Darweez', mq: ['darwee', 'derwee', 'darwi', 'derwi', 'dirwi', 'darwe', 'derwe', 'dreez', 'darvi'], mqAnd: ['omar', 'umar'], surahOnly: true },
  { id: 'kurdi', name: 'Sheikh Raad bin Muhammad Al-Kurdi', mq: ['kurdi', 'kordi', 'kurd'], mqAnd: ['raad', 'rad', 'raed'], surahOnly: true }
];
const DEFAULT_RECITER = 'ar.alafasy';
const AUDIO = { mode: 'ayah', token: 0, idx: 0, list: [], reciter: null, wantPlay: false, internalPause: false, warned: {} };
const pad3 = n => String(n).padStart(3, '0');
const getReciter = id => RECITERS.find(r => r.id === (id || window.RECITER)) || RECITERS[0];
const audioStatus = msg => { const el = byId('audioStatus'); if (el) el.textContent = msg; };

function ayahUrl(src, a) {
  if (src[0] === 'cdn') return `https://cdn.islamic.network/quran/audio/128/${src[1]}/${a.number}.mp3`;
  return `${EA_BASE}${src[1]}/${pad3(a.sNum)}${pad3(a.numberInSurah)}.mp3`;
}

/* mp3quran.net lookup (full-surah files). Result per reciter is cached in the browser for a week. */
const MQ_NOT_HAFS = /warsh|qalo|qaloon|dur[iy]|doori|soosi|shu.?bah|bazzi|qunbul|khalaf|khallad|ibn ?wardan|ibn ?jammaz/i;
const MQ = { all: null, maps: {} };
function mqNorm(s) { return String(s || '').toLowerCase().replace(/[^a-z\u0600-\u06ff' ]/g, ' ').replace(/\s+/g, ' ').trim(); }
function mqLoadAll() {
  if (!MQ.all) {
    MQ.all = fetch('https://www.mp3quran.net/api/v3/reciters?language=eng')
      .then(r => { if (!r.ok) throw new Error('mp3quran ' + r.status); return r.json(); })
      .then(j => j.reciters || [])
      .catch(e => { MQ.all = null; throw e; });
  }
  return MQ.all;
}
async function mqMap(rec) {
  if (MQ.maps[rec.id]) return MQ.maps[rec.id];
  try {
    const c = JSON.parse(localStorage.getItem('buraq_mq_' + rec.id) || 'null');
    if (c && Date.now() - c.t < 6048e5 && c.map && Object.keys(c.map).length) return (MQ.maps[rec.id] = c.map);
  } catch (e) {}
  const list = await mqLoadAll();
  const keys = rec.mq || [], must = rec.mqAnd || [];
  const hits = list.filter(r => {
    const n = mqNorm(r.name);
    return keys.some(k => n.includes(k)) && (!must.length || must.some(k => n.includes(k)));
  });
  const map = {};
  const moshafs = [];
  hits.forEach(r => (r.moshaf || []).forEach(m => { if (!MQ_NOT_HAFS.test(m.name || '')) moshafs.push(m); }));
  // murattal first, then the biggest recordings, so every surah that exists anywhere gets a server
  moshafs.sort((a, b) => (/murattal/i.test(b.name) - /murattal/i.test(a.name)) || ((b.surah_total || 0) - (a.surah_total || 0)));
  moshafs.forEach(m => {
    const server = String(m.server || '').replace(/\/?$/, '/');
    String(m.surah_list || '').split(',').forEach(n => { n = parseInt(n, 10); if (n >= 1 && n <= 114 && !map[n]) map[n] = server; });
  });
  if (Object.keys(map).length) {
    MQ.maps[rec.id] = map;
    try { localStorage.setItem('buraq_mq_' + rec.id, JSON.stringify({ t: Date.now(), map })); } catch (e) {}
  }
  return map;
}
async function surahUrl(rec, surah) {
  try {
    const map = await mqMap(rec);
    return map[surah] ? `${map[surah]}${pad3(surah)}.mp3` : null;
  } catch (e) { return null; }
}

function warnOnce(key, msg) { if (!AUDIO.warned[key]) { AUDIO.warned[key] = 1; if (typeof toast === 'function') toast(msg); } }

async function setAudio(i) {
  if (!ayahs[i]) return false;
  currentAyah = i;
  const audio = byId('ayahAudio'), a = ayahs[i], r = getReciter(), tok = ++AUDIO.token;
  AUDIO.reciter = r;
  AUDIO.idx = 0;
  AUDIO.list = (r.ayah || []).map(s => ayahUrl(s, a));
  AUDIO.mode = AUDIO.list.length ? 'ayah' : 'surah';
  if (AUDIO.mode === 'ayah') {
    AUDIO.internalPause = true; audio.pause(); setTimeout(() => { AUDIO.internalPause = false; }, 0);
    audio.dataset.sn = ''; audio.dataset.rec = '';
    audio.src = AUDIO.list[0];
    audio.load();
    audioStatus(`Ready to play ayah ${a.numberInSurah || i + 1}`);
    return true;
  }
  return useSurahAudio(tok);
}

async function useSurahAudio(tok, notice) {
  const audio = byId('ayahAudio'), a = ayahs[currentAyah], r = AUDIO.reciter;
  if (!a) return false;
  // same surah of the same reciter is already loaded: keep it (never restart it by accident)
  if (audio.dataset.rec === r.id && audio.dataset.sn === String(a.sNum) && audio.src) { AUDIO.mode = 'surah'; return true; }
  audioStatus(`Loading ${r.name}...`);
  const url = await surahUrl(r, a.sNum);
  if (tok !== AUDIO.token) return false;
  if (!url) return fallbackReciter(tok, `${r.name} has no recording of this surah available`);
  AUDIO.mode = 'surah';
  AUDIO.internalPause = true; audio.pause(); setTimeout(() => { AUDIO.internalPause = false; }, 0);
  audio.dataset.sn = String(a.sNum); audio.dataset.rec = r.id;
  audio.src = url;
  audio.load();
  audioStatus(notice || `${r.name}: full surah recitation (plays the whole surah, ayah highlight is not available for this qari).`);
  return true;
}

function fallbackReciter(tok, why) {
  const audio = byId('ayahAudio'), a = ayahs[currentAyah], def = getReciter(DEFAULT_RECITER);
  if (!a || AUDIO.reciter === def) { audioStatus('Audio could not be loaded. Please check your internet connection and try again.'); return false; }
  warnOnce((AUDIO.reciter && AUDIO.reciter.id) + ':' + a.sNum, `${why}. Playing ${def.name} instead.`);
  AUDIO.reciter = def; AUDIO.mode = 'ayah'; AUDIO.idx = 0;
  AUDIO.list = def.ayah.map(s => ayahUrl(s, a));
  audio.dataset.sn = ''; audio.dataset.rec = '';
  audio.src = AUDIO.list[0]; audio.load();
  audioStatus(`${why}. Playing ${def.name} instead.`);
  return true;
}

async function playAyah(i) {
  if (!ayahs[i]) return;
  const audio = byId('ayahAudio');
  AUDIO.wantPlay = true;
  const ok = await setAudio(i);
  if (!ok) return;
  audio.play().then(() => {
    if (AUDIO.mode === 'ayah') audioStatus('Now playing Quran recitation.');
  }).catch(() => audioStatus('Tap the play button on the audio player to start the recitation.'));
}

async function onAudioError() {
  const audio = byId('ayahAudio'), tok = AUDIO.token;
  if (!audio.getAttribute('src') || !ayahs.length) return;
  const resume = () => { if (AUDIO.wantPlay) audio.play().catch(() => {}); };
  if (AUDIO.mode === 'ayah') {
    if (++AUDIO.idx < AUDIO.list.length) {                 // next verse-by-verse source
      audioStatus('Trying another audio source...');
      audio.src = AUDIO.list[AUDIO.idx]; audio.load(); resume(); return;
    }
    const r = AUDIO.reciter;
    if (r && r.mq) {                                        // verse files missing: full surah of the same qari
      const ok = await useSurahAudio(tok, `${r.name}: ayah-by-ayah audio unavailable, playing the full surah.`);
      if (ok && tok === AUDIO.token) resume();
      return;
    }
    if (fallbackReciter(tok, `${r ? r.name : 'This qari'} audio is unavailable right now`)) resume();
    return;
  }
  if (fallbackReciter(tok, `${AUDIO.reciter ? AUDIO.reciter.name : 'This qari'} audio is unavailable right now`)) resume();
}

function onAudioEnded() {
  if (AUDIO.mode === 'surah') {
    const cur = ayahs[currentAyah];
    const next = ayahs.findIndex((a, k) => k > currentAyah && cur && a.sNum !== cur.sNum);
    if (next > -1) playAyah(next); else AUDIO.wantPlay = false;
    return;
  }
  if (currentAyah + 1 < ayahs.length) playAyah(currentAyah + 1); else AUDIO.wantPlay = false;
}

function initReciters() {
  const sel = byId('reciterSelect'), audio = byId('ayahAudio');
  const opt = r => `<option value="${r.id}">${r.name}</option>`;
  sel.innerHTML =
    `<optgroup label="Verse by verse (ayah highlight)">${RECITERS.filter(r => !r.surahOnly).map(opt).join('')}</optgroup>` +
    `<optgroup label="Full surah recitation">${RECITERS.filter(r => r.surahOnly).map(opt).join('')}</optgroup>`;
  let saved = null; try { saved = localStorage.getItem('buraq_reciter'); } catch (e) {}
  sel.value = RECITERS.some(r => r.id === saved) ? saved : DEFAULT_RECITER;
  window.RECITER = sel.value;
  sel.addEventListener('change', () => {
    window.RECITER = sel.value;
    try { localStorage.setItem('buraq_reciter', sel.value); } catch (e) {}
    const playing = !audio.paused;
    AUDIO.wantPlay = playing;
    if (ayahs.length) setAudio(currentAyah).then(ok => { if (ok && playing) audio.play().catch(() => {}); });
    const r = getReciter();
    if (r.surahOnly) audioStatus(`${r.name}: full surah recitation (plays the whole surah, ayah highlight is not available for this qari).`);
  });
  audio.addEventListener('error', onAudioError);
  audio.addEventListener('ended', onAudioEnded);
  audio.addEventListener('pause', () => { if (!AUDIO.internalPause && !audio.ended) AUDIO.wantPlay = false; });
  audio.addEventListener('play', () => { AUDIO.wantPlay = true; });
}

function toggleTranslations() {
  const en = byId('toggleEn').checked, ur = byId('toggleUr').checked;
  document.querySelectorAll('.trans-en').forEach(el => el.style.display = en ? 'block' : 'none');
  document.querySelectorAll('.trans-ur').forEach(el => el.style.display = ur ? 'block' : 'none');
}

function applyLayout() {
  const mode = byId('mushafLayoutSelect').value;
  const box = byId('ayahContainer');
  box.classList.remove('mushaf-16-line', 'mushaf-9-line');
  if (mode !== 'standard') box.classList.add('mushaf-' + mode);
  box.querySelectorAll('.mushaf-ayah-badge').forEach(b => b.style.display = mode === 'standard' ? 'none' : '');
}

// 3. Courses
function filterCourses(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.course-card').forEach(card => {
    card.style.display = (category === 'all' || card.dataset.category === category) ? 'block' : 'none';
  });
}

function preselectCourse(name) {
  byId('courseSelect').value = name;
  if (byId('rgCourse')) byId('rgCourse').value = name;
}

// 4. Booking
function handleBooking(e) {
  e.preventDefault();
  const d = byId('classDate').value, tm = byId('classTime').value;
  if (!d || !tm || new Date(`${d}T${tm}`) <= new Date()) return toast('Please choose a future date and time.');
  const name = byId('studentName').value;
  const course = byId('courseSelect').value;
  const teacher = byId('teacherSelect').value;
  const when = new Date(`${byId('classDate').value}T${byId('classTime').value}`)
    .toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  const safe = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  saveRequest('trial class', `Name: ${name}\nContact: ${byId('studentContact').value}\nCourse: ${course}\nTeacher: ${teacher}\nWhen: ${when}`);
  const box = byId('bookingConfirmation');
  box.classList.remove('hidden');
  box.innerHTML = `<strong>JazakAllah Khair, ${safe(name)}!</strong><br>
    Your trial request for <b>${course}</b> with <b>${teacher}</b> on <b>${when}</b> is ready.<br>
    <a class="btn btn-sm btn-gold" target="_blank" rel="noopener" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Trial class request%0AName: ${name}%0ACourse: ${course}%0ATeacher: ${teacher}%0ATime: ${when}`.replace(/%0A/g,'\n'))}"><i class="fa-brands fa-whatsapp"></i> Confirm on WhatsApp</a>`;

  e.target.reset();
}

// 5. Juz Tracker
const completedJuz = new Set(store.load('juz', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 29, 30]));

/* =========================================================
   STUDENT PORTAL
   ========================================================= */
const DEFAULT_PROFILE = { name: '', father: '', email: '', phone: '', city: '', dob: '', course: '', teacher: '', studentId: '', joined: '' };
const DEFAULT_VOUCHERS = [], DEFAULT_PAYMENTS = [];
const ANNOUNCEMENTS = [];
const TASKS = [];

let profile = { ...DEFAULT_PROFILE, ...store.load('profile', {}) };
let vouchers = store.load('vouchers', DEFAULT_VOUCHERS);
let payments = store.load('payments', DEFAULT_PAYMENTS);
let readAnn = new Set(store.load('readAnn', [])); setTimeout(async () => {
    if (await window.cloudPull?.(acc.id)) {
      const paid = new Set((payments = store.load('payments', [])).filter(p => p.status !== 'Rejected').map(p => p.voucherId));
      vouchers = store.load('vouchers', []).filter(v => !paid.has(v.id)); requests = store.load('requests', []);
    } else {
      const paid = new Set(payments.filter(p => p.status !== 'Rejected').map(p => p.voucherId));
      vouchers = vouchers.filter(v => !paid.has(v.id));
    }
    renderFees(); renderHistory(); renderRequests(); updateBadges();
    window.syncReceiptStatus?.();
  }, 500);
let requests = store.load('requests', []);
let tasksDone = new Set(store.load('tasksDone', []));
let annFilter = 'all';
let currentView = 'dashboard';
let payingId = null;

const initials = name => (name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || 'S').toUpperCase();

function showView(view) {
  if (!byId('view-' + view)) view = 'dashboard';
  currentView = view;
  document.querySelectorAll('.portal-view').forEach(v => v.hidden = v.id !== 'view-' + view);
  document.querySelectorAll('.ptab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
  if (view === 'weekly') renderWeekly();
  if (view === 'class-timetable') renderStudentClassTimetable();
  if (view === 'complaints') renderStudentComplaints();
  // Canvas charts must be sized only after the dashboard view becomes visible.
  if (view === 'dashboard' && session && session.id) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!byId('portal')?.hidden) renderStudentProgressChart((getReports()[session.id] || []).slice());
    }));
  }
}

function updateBadges() {
  const unread = ANNOUNCEMENTS.filter(a => !readAnn.has(a.id)).length;
  const open = requests.filter(r => r.status === 'Pending').length;
  const map = { fees: vouchers.length, ann: unread, req: open };
  document.querySelectorAll('[data-badge]').forEach(el => {
    const n = map[el.dataset.badge] || 0;
    el.textContent = n;
    el.hidden = n === 0;
  });
  byId('sumFee').textContent = pkr(vouchers.reduce((s, v) => s + v.amount, 0));
  byId('sumAnn').textContent = unread;
  byId('sumReq').textContent = open;
}

function initProfile() {
  renderProfile();
  byId('profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const map = { pfName: 'name', pfFather: 'father', pfEmail: 'email', pfPhone: 'phone', pfCity: 'city',
      pfDob: 'dob' };
    Object.entries(map).forEach(([id, key]) => profile[key] = byId(id).value.trim());
    store.save('profile', profile);
    renderProfile();
    toast('Profile save ho gaya.');
  });
}

// Fees
function renderFees() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const total = vouchers.reduce((s, v) => s + v.amount, 0);
  byId('feeTotal').textContent = pkr(total);
  byId('feeCount').textContent = vouchers.length;

  byId('feeList').innerHTML = vouchers.length ? vouchers.map(v => {
    const overdue = new Date(v.due + 'T00:00:00') < today;
    return `
      <article class="fee-card${overdue ? ' overdue' : ''}">
        <div class="fee-main">
          <span class="fee-no">${esc(v.id)}</span>
          <h4>${esc(v.title)}</h4>
          <p class="muted">Due: ${fmtDate(v.due)}</p>
        </div>
        <div class="fee-amount">${pkr(v.amount)}</div>
        <span class="pill ${overdue ? 'pill-red' : 'pill-amber'}">${overdue ? 'Overdue' : 'Unpaid'}</span>
        <div class="fee-actions">
          <button type="button" class="btn btn-sm btn-ghost" data-act="view" data-id="${esc(v.id)}"><i class="fa-solid fa-eye"></i> Voucher</button>
          <button type="button" class="btn btn-sm btn-primary" data-act="pay" data-id="${esc(v.id)}"><i class="fa-solid fa-credit-card"></i> Pay</button>
        </div>
      </article>`;
  }).join('') : `<div class="empty"><i class="fa-solid fa-circle-check"></i><p>All vouchers are cleared. JazakAllah Khair!</p></div>`;
}

// Payment history
function renderHistory() {
  const verified = payments.filter(p => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
  byId('paidTotal').textContent = pkr(verified);
  byId('reviewCount').textContent = payments.filter(p => p.status !== 'Paid').length;
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date));
  byId('historyBody').innerHTML = sorted.length ? sorted.map(p => `
    <tr>
      <td data-label="Date">${fmtDate(p.date)}</td>
      <td data-label="Receipt">${esc(p.receipt)}</td>
      <td data-label="For">${esc(p.title)}</td>
      <td data-label="Method">${esc(p.method)}</td>
      <td data-label="Amount"><strong>${pkr(p.amount)}</strong></td>
      <td data-label="Status"><span class="pill ${p.status === 'Paid' ? 'pill-green' : 'pill-amber'}">${esc(p.status)}</span></td>
      <td><button type="button" class="btn btn-sm btn-ghost" data-receipt="${esc(p.receipt)}"><i class="fa-solid fa-receipt"></i></button></td>
    </tr>`).join('') : '<tr><td colspan="7" class="empty-cell">No payments yet.</td></tr>';
}

// Voucher / receipt dialog
function docRows(rows) {
  return `<table class="doc-table">${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</table>`;
}
function showDoc(kind, d) {
  const isReceipt = kind === 'receipt';
  const rows = isReceipt
    ? [['Receipt No.', esc(d.receipt)], ['Voucher No.', esc(d.voucherId)], ['Student', esc(profile.name)], ['Student ID', esc(profile.studentId)],
       ['For', esc(d.title)], ['Method', esc(d.method)], ['Reference', esc(d.txn)], ['Date', fmtDate(d.date)],
       ['Amount', `<strong>${pkr(d.amount)}</strong>`], ['Status', esc(d.status)]]
    : [['Voucher No.', esc(d.id)], ['Student', esc(profile.name)], ['Student ID', esc(profile.studentId)], ['Course', esc(profile.course)],
       ['For', esc(d.title)], ['Due Date', fmtDate(d.due)], ['Amount Payable', `<strong>${pkr(d.amount)}</strong>`]];
  byId('docBody').innerHTML = `
    <div class="doc">
      <div class="doc-head">
        <div class="doc-logo"><i class="fa-solid fa-book-quran"></i></div>
        <div><h3>BURAQ INSTITUTE</h3><small>Quranic Sciences &amp; Academy</small></div>
        <div class="doc-tag">${isReceipt ? 'PAYMENT RECEIPT' : 'FEE VOUCHER'}</div>
      </div>
      ${docRows(rows)}
      ${isReceipt && d.proof ? `<img src="${d.proof}" alt="Payment receipt" style="max-width:100%;margin-top:12px">` : ''}
      <p class="doc-note">${isReceipt
        ? 'This is a system generated receipt. Please keep it for your records.'
        : `Pay through JazzCash, Easypaisa, bank transfer or at the office, then submit the reference ID in the portal. Easypaisa/JazzCash: 03254823145, Allied Bank IBAN: PK53ABPA0011617570270017 (Muhammad Zubair).`}</p>
    </div>`;
  const dlg = byId('docDialog');
  if (!dlg.open) dlg.showModal();
}

/* Send the receipt to the office on WhatsApp; keep a small copy of images with the payment */
function sendReceipt(file, text) {
  const wa = () => { const u = 'https://wa.me/923254823145?text=' + encodeURIComponent(text + '\n(Receipt attach karein)'); if (!window.open(u, '_blank')) location.href = u; };
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text }).catch(wa);
  else wa();
}
/* Upload to the office database; fall back to WhatsApp if it is not set up or fails */
async function deliverReceipt(file, info, text) {
  if (window.uploadReceipt && sessionStorage.getItem('buraq_tok')) {
    try { await uploadReceipt(file, info); return toast('Receipt office ko mil gayi.'); } catch (e) { console.warn(e); }
  }
  toast('Receipt WhatsApp par bhej dein.');
  sendReceipt(file, text);
}
function keepImage(file, p) {
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    p.proof = c.toDataURL('image/jpeg', .7);
    store.save('payments', payments); URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(file);
}

function initFees() {
  byId('payDialog').addEventListener('click', e => { const n = e.target.dataset.acc; if (n) navigator.clipboard?.writeText(n).then(() => toast('Number copy ho gaya.')); });
  byId('payMethod').addEventListener('change', e => { byId('payFile').required = e.target.value !== 'Cash at Office'; });
  byId('feeList').addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const v = vouchers.find(x => x.id === btn.dataset.id);
    if (!v) return;
    if (btn.dataset.act === 'view') return showDoc('voucher', v);
    payingId = v.id;
    byId('payInfo').textContent = `${v.title} - ${pkr(v.amount)}`;
    byId('payForm').reset(); byId('payFile').required = true;
    byId('payDialog').showModal();
  });

  byId('payClose').onclick = () => byId('payDialog').close();
  byId('payForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = vouchers.find(x => x.id === payingId);
    if (!v) return;
    const file = byId('payFile').files[0];
    if (file && file.size > 5e6) return toast('Receipt 5 MB se choti honi chahiye.');
    if (file) deliverReceipt(file, { student_code: profile.studentId, student_name: profile.name, title: v.title, amount: v.amount, method: byId('payMethod').value, txn: byId('payTxn').value.trim() }, `Assalamu Alaikum, fee payment receipt.\nStudent: ${profile.name} (${profile.studentId})\nFor: ${v.title} - ${pkr(v.amount)}\nMethod: ${byId('payMethod').value}\nRef: ${byId('payTxn').value.trim()}`);
    payments.push({
      file: file ? file.name : '',
      receipt: 'R-' + String(Date.now()).slice(-6), voucherId: v.id, title: v.title, amount: v.amount,
      method: byId('payMethod').value, txn: byId('payTxn').value.trim(), date: todayISO(), status: 'Under Review'
    });
    vouchers = vouchers.filter(x => x.id !== v.id);
    store.save('payments', payments);
    store.save('vouchers', vouchers);
    if (file && file.type.startsWith('image/')) keepImage(file, payments[payments.length - 1]);
    byId('payDialog').close();
    renderFees(); renderHistory(); updateBadges();
    toast(file ? 'Receipt bheji ja rahi hai…' : 'Payment note ho gayi. Office verification ke baad Paid hogi.');
  });

  byId('historyBody').addEventListener('click', e => {
    const btn = e.target.closest('button[data-receipt]');
    if (!btn) return;
    const p = payments.find(x => x.receipt === btn.dataset.receipt);
    if (p) showDoc('receipt', p);
  });

  byId('docClose').onclick = () => byId('docDialog').close();
  byId('docPrint').onclick = () => window.print();
}

// Announcements
function renderAnnouncements() {
  const list = ANNOUNCEMENTS
    .filter(a => annFilter === 'all' || a.cat === annFilter)
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date.localeCompare(a.date));
  byId('annList').innerHTML = list.length ? list.map(a => `
    <article class="ann-card${readAnn.has(a.id) ? '' : ' unread'}" data-id="${a.id}" tabindex="0">
      <div class="ann-meta">
        <span class="pill cat-${a.cat.toLowerCase()}">${a.cat}</span>
        ${a.pinned ? '<span class="pin"><i class="fa-solid fa-thumbtack"></i> Pinned</span>' : ''}
        <small>${fmtDate(a.date)}</small>
      </div>
      <h4>${esc(a.title)}</h4>
      <p>${esc(a.body)}</p>
    </article>`).join('') : '<div class="empty"><p>No announcements in this category.</p></div>';
}

function initAnnouncements() {
  const markRead = id => { readAnn.add(id); store.save('readAnn', [...readAnn]); renderAnnouncements(); updateBadges(); };
  byId('annList').addEventListener('click', e => {
    const card = e.target.closest('.ann-card');
    if (card) markRead(card.dataset.id);
  });
  byId('annList').addEventListener('keydown', e => {
    const card = e.target.closest('.ann-card');
    if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); markRead(card.dataset.id); }
  });
  byId('annFilters').addEventListener('click', e => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    annFilter = btn.dataset.cat;
    byId('annFilters').querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
    renderAnnouncements();
  });
  byId('markAllRead').onclick = () => {
    ANNOUNCEMENTS.forEach(a => readAnn.add(a.id));
    store.save('readAnn', [...readAnn]);
    renderAnnouncements(); updateBadges();
  };
}

// Requests
function renderRequests() {
  byId('reqList').innerHTML = requests.length ? [...requests].reverse().map(r => `
    <li>
      <div>
        <strong>${esc(r.subject)}</strong>
        <span>${esc(r.type)} • ${fmtDate(r.date)} • ${esc(r.id)}</span>
        <p>${esc(r.details)}</p>
      </div>
      <div class="req-side">
        <span class="pill ${r.status === 'Pending' ? 'pill-amber' : 'pill-gray'}">${r.status}</span>
        ${r.status === 'Pending' ? `<button type="button" class="link-btn" data-cancel="${esc(r.id)}">Cancel</button>` : ''}
      </div>
    </li>`).join('') : '<li class="empty-li">You have not sent any request yet.</li>';
}

function initRequests() {
  byId('requestForm').addEventListener('submit', e => {
    e.preventDefault();
    requests.push({
      id: 'RQ-' + String(Date.now()).slice(-5), type: byId('rqType').value,
      subject: byId('rqSubject').value.trim(), details: byId('rqDetails').value.trim(),
      date: todayISO(), status: 'Pending'
    });
    store.save('requests', requests);
    e.target.reset();
    renderRequests(); updateBadges();
    toast('Request bhej di gayi.');
  });
  byId('reqList').addEventListener('click', e => {
    const btn = e.target.closest('[data-cancel]');
    if (!btn) return;
    const r = requests.find(x => x.id === btn.dataset.cancel);
    if (r) { r.status = 'Cancelled'; store.save('requests', requests); renderRequests(); updateBadges(); }
  });
}

function renderTasks() {
  byId('taskList').innerHTML = TASKS.map(t => `
    <li>
      <label class="${tasksDone.has(t.id) ? 'done' : ''}">
        <input type="checkbox" data-task="${t.id}" ${tasksDone.has(t.id) ? 'checked' : ''}>
        <span>${esc(t.text)}</span>
      </label>
    </li>`).join('');
}

function initDashboardExtras() {
  renderWeek(); renderTasks();
  byId('taskList').addEventListener('change', e => {
    const box = e.target.closest('[data-task]');
    if (!box) return;
    box.checked ? tasksDone.add(box.dataset.task) : tasksDone.delete(box.dataset.task);
    store.save('tasksDone', [...tasksDone]);
    renderTasks();
  });
  document.querySelectorAll('.summary-card[data-go]').forEach(c =>
    c.addEventListener('click', () => { showView(c.dataset.go); history.replaceState(null, '', '#portal-' + c.dataset.go); }));
}

function initPortal() {
  document.querySelectorAll('.ptab').forEach(tab => tab.addEventListener('click', () => {
    showView(tab.dataset.view);
    history.replaceState(null, '', '#portal-' + tab.dataset.view);
  }));
  initProfile(); initFees(); initAnnouncements(); initRequests(); initDashboardExtras();
  renderFees(); renderHistory(); renderAnnouncements(); renderRequests(); updateBadges();
  window.addEventListener('hashchange', routeFromHash);
}

// Contact form
function initContact() {
  byId('contactForm').querySelectorAll('[data-send]').forEach(btn => btn.addEventListener('click', () => {
    const form = byId('contactForm');
    if (!form.reportValidity()) return;
    const text = `Name: ${byId('ctName').value}\nContact: ${byId('ctContact').value}\n\n${byId('ctMsg').value}`;
    if (btn.dataset.send === 'wa') {
      window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    } else {
      location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Message from website')}&body=${encodeURIComponent(text)}`;
    }
  }));
}

// Floating buttons
function initFabs() {
  const top = byId('toTop');
  const onScroll = () => top.classList.toggle('show', window.scrollY > 600);
  window.addEventListener('scroll', onScroll, { passive: true });
  top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  onScroll();
}

// 6. Hero counters
function animateHeroStats() {
  document.querySelectorAll('.hero-stats .stat-item h3').forEach(stat => {
    const m = stat.textContent.trim().match(/^(\d[\d,]*)(.*)$/);
    if (!m) return;
    const target = parseInt(m[1].replace(/,/g, ''), 10);
    const start = performance.now();
    (function step(now) {
      const p = Math.max(0, Math.min((now - start) / 1400, 1));
      stat.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target).toLocaleString() + m[2];
      if (p < 1) requestAnimationFrame(step);
    })(start);
  });
}

// Start
window.addEventListener('DOMContentLoaded', async () => {
  fillSiteData();            // contact/social data first (needed for the drawer links)
  initLanguageMenu();
  initDrawer();
  setLanguage(store.load('lang', 'en'), false);

  addReaderControls();
  renderJuzGrid();
  updateHifzStats();
  initPortal();
  initContact();
  initFabs();

  byId('classDate').min = todayISO();
  showAyahs('surah', 1);

  if (location.hash.startsWith('#portal-')) setTimeout(routeFromHash, 300);

  try {
    surahList = await getData('surah');
    fillSurahs(surahList);
    byId('surahSelect').value = view[0] === 'surah' ? view[1] : '';
  } catch (e) {
    console.error('Surah list failed to load', e);
  }
});
window.addEventListener('load', animateHeroStats);

// Active menu link (drawer): handled by pages.js (page based)

// Scroll animation
window.addEventListener('load', () => {
  if (!('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll(
    '.section-header, .reader-card, .course-card, .about-card, .teacher-mini, .booking-form-card, .contact-card, .faq-item, .portal-shell, .footer-grid > div'
  );
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      observer.unobserve(el);
      setTimeout(() => {
        el.classList.add('show');
        // animation ke baad class hata dein taake hover effect theek chale
        setTimeout(() => el.classList.remove('reveal', 'show'), 800);
      }, i * 120);
    });
  }, { rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
});

// Teacher card click
document.querySelectorAll('.teacher-mini').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.teacher-mini').forEach(c => c.classList.toggle('selected', c === card));
  });
});

// Special Appointment
// The WhatsApp number now comes from SITE.whatsapp (top of this file)
const WHATSAPP_NUMBER = SITE.whatsapp;

window.addEventListener('DOMContentLoaded', () => {
  const dialog = document.createElement('dialog');
  dialog.className = 'appt';
  dialog.dir = 'ltr';
  dialog.innerHTML = `
    <button type="button" class="appt-close" aria-label="Close">&times;</button>
    <h3 id="apTeacher"></h3>
    <p class="muted" id="apAbout"></p>
    <div class="appt-step" id="apStepName"></div>
    <form id="apForm">
      <fieldset class="appt-page">
        <p>Request a special one-on-one appointment with this teacher.</p>
      </fieldset>
      <fieldset class="appt-page">
        <div class="form-group"><label for="apName">Student Name</label><input id="apName" required autocomplete="name"></div>
        <div class="form-group"><label for="apContact">WhatsApp / Email</label><input id="apContact" required autocomplete="off" enterkeyhint="next"></div>
      </fieldset>
      <fieldset class="appt-page">
        <div class="form-group"><label for="apDate">Date</label><input type="date" id="apDate" required></div>
        <div class="form-group"><label for="apTime">Time</label><input type="time" id="apTime" required></div>
      </fieldset>
      <fieldset class="appt-page">
        <div class="form-group"><label>Purpose</label>
          <select id="apPurpose">
            <option>Tajweed Assessment</option><option>Hifz Revision</option>
            <option>Tafseer Guidance</option><option>Other</option>
          </select></div>
        <div class="form-group"><label>Message (optional)</label><textarea id="apNote" rows="3"></textarea></div>
      </fieldset>
      <fieldset class="appt-page"><div class="appt-summary" id="apSummary"></div></fieldset>
      <fieldset class="appt-page">
        <p id="apDone"></p>
        <a class="btn btn-gold btn-block" id="apSend" target="_blank" rel="noopener">Send on WhatsApp</a>
      </fieldset>
      <p class="appt-error" id="apError"></p>
      <div class="appt-actions">
        <button type="button" class="btn appt-back" id="apBack">Back</button>
        <button type="submit" class="btn btn-primary" id="apNext">Next</button>
      </div>
    </form>`;
  document.body.appendChild(dialog);

  const $ = id => dialog.querySelector('#' + id);
  const pages = dialog.querySelectorAll('.appt-page');
  const names = ['Special Appointment', 'Step 1 of 4: Your Details', 'Step 2 of 4: Date & Time',
    'Step 3 of 4: Purpose', 'Step 4 of 4: Review', 'Request Ready'];
  let step = 0, teacher = '', card = null;

  pages.forEach(p => p.style.border = '0');

  function show(n) {
    step = n;
    pages.forEach((p, i) => {
      p.hidden = i !== n;
      p.disabled = i !== n; // chhupe hue steps validate na hon
    });
    $('apStepName').textContent = names[n];
    $('apError').textContent = '';
    $('apBack').hidden = n === 0 || n === 5;
    $('apNext').textContent = n === 0 ? 'Book Special Appointment' : n === 4 ? 'Confirm Request' : n === 5 ? 'Close' : 'Next';
  }

  const details = () => {
    const when = new Date(`${$('apDate').value}T${$('apTime').value}`)
      .toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    return `Teacher: ${teacher}\nStudent: ${$('apName').value}\nContact: ${$('apContact').value}\n` +
      `When: ${when}\nPurpose: ${$('apPurpose').value}\nMessage: ${$('apNote').value || '-'}`;
  };

  function finish() {
    saveRequest('special appointment', details());
    const send = $('apSend');
    send.hidden = !WHATSAPP_NUMBER;
    if (WHATSAPP_NUMBER) {
      send.href = `https://wa.me/${WHATSAPP_NUMBER}?text=` +
        encodeURIComponent('Special Appointment Request\n' + details());
      $('apDone').textContent = 'Your request is ready. Tap the button below and send it on WhatsApp. The appointment is confirmed after the institute replies.';
    } else {
      $('apDone').textContent = 'This is a demo: the request has not been sent. Please contact the institute directly.';
    }
  }

  $('apForm').onsubmit = e => {
    e.preventDefault();
    if (step === 5) return dialog.close();
    if (step === 2 && new Date(`${$('apDate').value}T${$('apTime').value}`) <= new Date()) {
      $('apError').textContent = 'Please choose a future date and time.';
      return;
    }
    if (step === 3) $('apSummary').textContent = details();
    if (step === 4) finish();
    show(step + 1);
  };
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    const f = [...pages[step].querySelectorAll('input,select,textarea')], i = f.indexOf(e.target);
    if (i > -1 && i < f.length - 1) { e.preventDefault(); f[i + 1].focus(); }
  });
  $('apBack').onclick = () => show(step - 1);
  dialog.querySelector('.appt-close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => card && card.classList.remove('selected'));

  document.querySelectorAll('.teacher-mini').forEach(el => {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    const open = () => {
      card = el;
      el.classList.add('selected');
      teacher = el.querySelector('h4').textContent.trim();
      $('apTeacher').textContent = teacher;
      $('apAbout').textContent = el.querySelector('span').textContent;
      $('apForm').reset();
      const now = new Date();
      $('apDate').min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      show(0);
      dialog.showModal();
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });
});



/* =========================================================
   7. COURSES (single list -> cards, booking and profile menus)
   ========================================================= */
const COURSES = [
  { n: 'Noorani Qaida', cat: 'qaida', icon: 'fa-font', img: 'qaida.jpeg', t: '3 Months', badge: 'Beginner', d: 'Arabic letters, harakat and basic reading rules. Perfect for kids and new learners.' },
  { n: 'Nazra with Tajweed', cat: 'qaida', icon: 'fa-font', img: 'nazra.jpeg', t: '6 Months', badge: 'Foundation', d: 'Fluent Quran reading with correct Makharij and essential Tajweed rules.' },
  { n: 'Tajweed', cat: 'tajweed', icon: 'fa-font', img: 'tajweed.jpeg', t: '6 Months', badge: 'Intermediate', d: 'Makharij, Sifaat, Noon/Meem Sakinah, Madd and Waqf with certified Qaris.' },
  { n: 'Tarjuma', cat: 'tarjuma', icon: 'fa-font', img: 'tarjuma.jpeg', t: '12 Months', badge: 'Understanding', d: 'Word-by-word and full translation of the Quran in Urdu or English.' },
  { n: 'Hifz ul Quran', cat: 'hifz', icon: 'fa-font', img: 'hifz.jpeg', t: 'Flexible / 2 Years', badge: 'Most Popular', pop: 1, d: 'Sabaq, Sabqi and Manzil plan with daily tracking and an Ijazah track.' },
  { n: 'Arabic Grammar', cat: 'arabic', icon: 'fa-font', img: 'grammer.jpeg', t: '6 Months', badge: 'Nahw & Sarf', d: 'Nahw and Sarf essentials to understand the Quran and classical texts.' },
  { n: 'Arabic Language', cat: 'arabic', icon: 'fa-font', img: 'language.jpeg', t: '8 Months', badge: 'Conversation', d: 'Spoken and written Arabic, from the alphabet to confident conversation.' },
  { n: 'Usool-e-Hadith', cat: 'tarjuma', icon: 'fa-font', img: 'usool.jpeg', t: '6 Months', badge: 'Hadith Method', d: 'Learn methodology of Hadith: terms, narrators, grading and study Sunnah.' },
  { n: 'Spoken English', cat: 'english', icon: 'fa-font', img: 'english.jpeg', t: '4 Months', badge: 'Communication', d: 'Build confident everyday English: speaking, listening, vocabulary and pronunciation.' },
  { n: 'Hadiths', cat: 'tarjuma', icon: 'fa-font', img: 'hadith.jpeg', t: '6 Months', badge: 'Sunnah', d: 'Selected Hadith with Arabic text, translation and clear explanation.' }
];

function renderCourses() {
  byId('coursesGrid').innerHTML = COURSES.map(c => `
    <article class="course-card cp" data-category="${c.cat}" data-name="${c.n}">
      <div class="cp-pic"><img src="images/${c.img}" alt="" loading="lazy"><span class="cp-level">${c.badge}</span><button type="button" class="cp-heart" aria-label="Save ${c.n}"></button><h3>${c.n}</h3></div>
      <div class="cp-body">
        <p>${c.d}</p>
        <ul class="course-meta"><li><i class="fa-regular fa-clock"></i> ${c.t}</li><li><i class="fa-solid fa-video"></i> 1-on-1 Live</li></ul>
        <div class="cp-act"><a href="#register" class="btn btn-primary" data-enroll="${c.n}">Free Trial</a><button type="button" class="cp-more"><i class="fa-solid fa-circle-info"></i> Details</button><label class="cp-shortlist-label"><input type="checkbox" class="cp-pick"> Add to shortlist</label></div>
      </div>
    </article>`).join('');
  const opts = COURSES.map(c => `<option value="${c.n}">${c.n}</option>`).join('');
  byId('courseSelect').innerHTML = opts;
  byId('rgCourse').innerHTML = opts;
  byId('coursesGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-enroll]');
    if (b) preselectCourse(b.dataset.enroll);
  });
  renderMoreCourses();
}

/* Courses that are NOT part of the Alif-to-Hifz path (shown in their own section below it) */
function renderMoreCourses() {
  const grid = byId('moreGrid');
  if (!grid) return;
  const PATH = ['Noorani Qaida', 'Nazra with Tajweed', 'Tajweed', 'Tarjuma', 'Hifz ul Quran'];
  const icons = { arabic: 'fa-language', tarjuma: 'fa-scroll', english: 'fa-comments' };
  grid.innerHTML = COURSES.filter(c => !PATH.includes(c.n)).map(c => `
    <article class="more-card" data-category="${c.cat}">
      <div class="more-media"><img src="images/${c.img}" alt="${c.n}" loading="lazy" decoding="async"></div>
      <div class="more-body">
        <span class="more-badge"><i class="fa-solid ${icons[c.cat] || 'fa-book'}"></i> ${c.badge}</span>
        <h3>${c.n}</h3>
        <p>${c.d}</p>
        <div class="more-foot">
          <span class="more-time"><i class="fa-regular fa-clock"></i> ${c.t}</span>
          <a href="#register" class="more-link" data-enroll="${c.n}">Enroll Now <i class="fa-solid fa-arrow-right"></i></a>
        </div>
      </div>
    </article>`).join('');
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-enroll]');
    if (b) preselectCourse(b.dataset.enroll);
  });
}

/* =========================================================
   8. ACCOUNTS, CAPTCHA LOGIN, SESSION
   NOTE: data lives in this browser (localStorage) through the DB adapter.
   For real multi-device accounts swap DB.get/DB.set for a backend (Firebase/Supabase).
   ========================================================= */
const DB = { get: (k, f) => store.gload(k, f), set: (k, v) => store.gsave(k, v) };
const getAccounts = () => DB.get('accounts', []);
const getReports = () => DB.get('reports', {});
const sstore = sid => ({
  load: (k, f) => { try { const r = localStorage.getItem('buraq_' + sid + '_' + k); return r === null ? f : JSON.parse(r); } catch (e) { return f; } },
  save: (k, v) => { try { localStorage.setItem('buraq_' + sid + '_' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } window.cloudPush?.(sid, k, v); }
});

async function sha(str) {
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const ch of str) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
  return 'f' + h;
}
const hashPw = (pw, salt) => sha(salt + ':' + pw);
const randStr = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');

let session = null;
let captchaCode = '';
let lockUntil = 0, failCount = 0;

function setSession(s) {
  session = s;
  try { s ? sessionStorage.setItem('buraq_session', JSON.stringify(s)) : sessionStorage.removeItem('buraq_session'); } catch (e) { /* ignore */ }
  byId('drawerPublic').hidden = !!s;
  byId('drawerStudent').hidden = !(s && s.role === 'student');
  byId('drawerAdmin').hidden = !(s && s.role === 'admin');
  byId('drawerTeacher').hidden = !(s && s.role === 'teacher');
  if (typeof renderLectures === 'function') renderLectures();
}

function drawCaptcha() {
  const cv = byId('lgCanvas'), c = cv.getContext('2d');
  captchaCode = Array.from({ length: 5 }, () => Math.floor(Math.random() * 10)).join('');
  const g = c.createLinearGradient(0, 0, cv.width, cv.height);
  g.addColorStop(0, '#f3e8da'); g.addColorStop(1, '#e4d0b8');
  c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < 6; i++) {
    c.strokeStyle = `rgba(90,60,35,${0.25 + Math.random() * 0.3})`; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(Math.random() * cv.width, Math.random() * cv.height);
    c.bezierCurveTo(Math.random() * cv.width, 0, Math.random() * cv.width, cv.height, Math.random() * cv.width, Math.random() * cv.height); c.stroke();
  }
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(70,45,25,.35)'; c.fillRect(Math.random() * cv.width, Math.random() * cv.height, 2, 2); }
  [...captchaCode].forEach((d, i) => {
    c.save(); c.translate(22 + i * 28, 32 + Math.random() * 8); c.rotate((Math.random() - 0.5) * 0.7);
    c.font = `bold ${26 + Math.random() * 8}px Georgia, serif`; c.fillStyle = ['#2b1b12', '#6f4a2a', '#8a5a2b'][i % 3];
    c.fillText(d, 0, 0); c.restore();
  });
  byId('lgCap').value = '';
}

function buildLogin() {
  const d = document.createElement('dialog');
  d.className = 'auth'; d.id = 'loginDialog'; d.dir = 'ltr';
  d.innerHTML = `
    <button type="button" class="appt-close" aria-label="Close" data-close>&times;</button>
    <div class="auth-head"><span class="logo-icon"><i class="fa-solid fa-user-graduate"></i></span>
      <h3 id="lgTitle">Student Portal</h3><p>Sign in with the ID and password sent to you by Buraq Institute.</p></div>
    <form id="loginForm" autocomplete="off">
      <div class="form-group"><label for="lgId" id="lgIdLabel">Student ID</label><input id="lgId" required autocomplete="username" placeholder="e.g. BI-2026-0142"></div>
      <div class="form-group"><label for="lgPw">Password</label>
        <div class="pw-wrap"><input id="lgPw" type="password" required autocomplete="current-password"><button type="button" class="pw-eye" id="pwEye" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div></div>
      <div class="form-group"><label for="lgCap">Type the numbers shown</label>
        <div class="cap-row"><canvas id="lgCanvas" width="160" height="56"></canvas>
          <button type="button" class="btn btn-sm btn-outline" id="capRefresh" aria-label="New captcha"><i class="fa-solid fa-rotate"></i></button>
          <input id="lgCap" inputmode="numeric" maxlength="5" required placeholder="00000"></div></div>
      <p class="auth-err" id="lgErr" role="alert"></p>
      <button class="btn btn-gold btn-block" type="submit"><i class="fa-solid fa-lock"></i> Sign in</button>
      <p class="auth-note" id="authNote">No ID yet? <a href="#register" data-goto-register>Register for admission</a> and we will send you access.</p>
    </form>`;
  document.body.appendChild(d);
  d.querySelector('[data-close]').onclick = () => d.close();
  byId('capRefresh').onclick = drawCaptcha;
  byId('pwEye').onclick = () => { const p = byId('lgPw'); p.type = p.type === 'password' ? 'text' : 'password'; };
  byId('loginForm').addEventListener('submit', submitLogin);
  d.querySelector('[data-goto-register]').onclick = e => { e.preventDefault(); d.close(); goTo('#register'); };
  fillSiteData();
}

function enterPortal() { ({ admin: openAdmin, teacher: openTeacher, student: openPortal })[session.role](); }

function openLogin(role) {
  role = role || 'student';
  if (session && session.role === role) return enterPortal();
  if (session && session.role !== role) setSession(null);
  const d = byId('loginDialog');
  const T = role === 'teacher', A = role === 'admin';
  byId('lgTitle').textContent = A ? 'Admin Login' : T ? 'Teacher Portal' : 'Student Portal';
  byId('lgIdLabel').textContent = A ? 'Admin ID' : T ? 'Teacher ID' : 'Student ID';
  byId('lgId').placeholder = A ? 'Enter admin' : T ? 'e.g. TCH-001' : 'e.g. BI-2026-0142';
  window._loginRole = role || 'student';
  if (window.supaEnabled && window.supaEnabled() && role !== 'student') {
    byId('lgIdLabel').textContent = A ? 'Admin email' : 'Teacher ID or email';
    byId('lgId').placeholder = A ? 'admin@example.com' : 'e.g. TCH-001';
  }
  byId('authNote').innerHTML = A
    ? 'First-time setup: enter <b>admin</b> as ID and create a password of at least 8 characters. Keep it private.'
    : 'No ID yet? <a href="#register" data-goto-register>Register for admission</a> and we will send you access.';
  const registerLink = byId('authNote').querySelector('[data-goto-register]');
  if (registerLink) registerLink.onclick = e => { e.preventDefault(); d.close(); goTo('#register'); };
  byId('lgErr').textContent = ''; byId('loginForm').reset(); drawCaptcha();
  
  d.showModal(); byId('lgId').focus();
}

async function submitLogin(e) {
  e.preventDefault();
  const err = byId('lgErr');
  const fail = msg => { failCount++; if (failCount >= 5) { lockUntil = Date.now() + 30000; failCount = 0; msg = 'Too many attempts. Try again in 30 seconds.'; } err.textContent = msg; drawCaptcha(); };
  if (Date.now() < lockUntil) { err.textContent = `Too many attempts. Wait ${Math.ceil((lockUntil - Date.now()) / 1000)}s.`; return; }
  if (byId('lgCap').value.trim() !== captchaCode) return fail('Captcha is incorrect.');
  const id = byId('lgId').value.trim(), pw = byId('lgPw').value;
let loginEmail = id;
const sb = window.supabaseClient || window.sb;
const role = window._loginRole || 'student';

// Pass the original ID to the auth bridge. It converts the ID to its
// internal login email itself, while retaining the original ID for profile repair.

  if (window.supaEnabled && window.supaEnabled()) {      // real server login
    let u; try { u = await window.supaLogin(id, pw); } catch (er) { return fail(er.message); }
    failCount = 0;
    // local portal data is still per-browser (Phase 3 moves it to Supabase): make sure a local record exists
    if (u.role === 'student' && !getAccounts().some(a => a.id === u.id)) { const l = getAccounts(); l.push({ id: u.id, name: u.name, email: u.email, salt: '', hash: '!', course: '', teacherId: '', teacher: '', joined: todayISO(), juz: [] }); DB.set('accounts', l); }
    if (u.role === 'teacher' && !getTeachers().some(t => t.id === u.id)) { const l = getTeachers(); l.push({ id: u.id, name: u.name, email: u.email, salt: '', hash: '!', course: '', teacherId: '', teacher: '', joined: todayISO(), juz: [] }); DB.set('teachers', l); }
    byId('loginDialog').close(); setSession({ role: u.role, id: u.role === 'admin' ? 'admin' : u.id }); if (u.role === 'admin' && window.openAdminCenter) window.openAdminCenter(); else enterPortal(); return;
  }

  if (id.toLowerCase() === 'admin') {
    let admin = DB.get('admin', null);
    if (!admin) {
      if (pw.length < 8) return fail('First time setup: choose an admin password of 8+ characters.');
      const salt = randStr(10); admin = { salt, hash: await hashPw(pw, salt) }; DB.set('admin', admin);
      toast('Admin password created.');
    } else if (admin.hash !== await hashPw(pw, admin.salt)) return fail('Incorrect ID or password.');
    failCount = 0; byId('loginDialog').close(); setSession({ role: 'admin', id: 'admin' }); openAdmin(); return;
  }
  const tch = getTeachers().find(t => t.id.toLowerCase() === id.toLowerCase());
  if (tch) {
    if (tch.hash !== await hashPw(pw, tch.salt)) return fail('Incorrect ID or password.');
    failCount = 0; byId('loginDialog').close(); setSession({ role: 'teacher', id: tch.id }); openTeacher(); return;
  }
  const acc = getAccounts().find(a => a.id.toLowerCase() === id.toLowerCase());
  if (!acc || acc.hash !== await hashPw(pw, acc.salt)) return fail('Incorrect ID or password.');
  failCount = 0; byId('loginDialog').close(); setSession({ role: 'student', id: acc.id }); openPortal();
}

function logout() {
  setSession(null); store.ns = '';
  if (recState) recState.rec.stop();
  byId('portal').hidden = true; byId('adminApp').hidden = true; byId('teacherApp').hidden = true;
  document.body.classList.remove('no-scroll'); closeDrawer(); toast('You have been signed out.');
}

/* ---------- Student portal (read-only reports) ---------- */
const GRADE_PTS = { 'A+': 100, 'A': 90, 'B': 80, 'C': 70, 'D': 60 };

function currentAccount() { return getAccounts().find(a => a.id === (session && session.id)); }

function loadStudent(acc) {
  store.ns = acc.id + '_';
  const tch = getTeachers().find(t => t.id === acc.teacherId);
  profile = { name: acc.name, father: acc.father || '', email: acc.email || '', phone: acc.phone || '', city: acc.city || '', dob: acc.dob || '', course: acc.course || '', teacher: tch ? tch.name : (acc.teacher || ''),
    ...store.load('profile', {}), studentId: acc.id, joined: acc.joined };
  vouchers = store.load('vouchers', []); payments = store.load('payments', []);
  if (window.myReceipts && sessionStorage.getItem('buraq_tok')) myReceipts().then(rows => {
    payments.forEach(p => { const r = rows.find(x => x.txn === p.txn && x.title === p.title); if (r) p.status = r.status; });
    store.save('payments', payments); renderHistory();
  }).catch(() => {});
  readAnn = new Set(store.load('readAnn', [])); requests = store.load('requests', []); tasksDone = new Set(store.load('tasksDone', []));
  ANNOUNCEMENTS.splice(0, ANNOUNCEMENTS.length, ...DB.get('announcements', []));
  completedJuz.clear(); (acc.juz || []).forEach(n => completedJuz.add(n));
  const rep = (getReports()[acc.id] || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  TASKS.splice(0, TASKS.length, ...(rep[0] ? [['Sabaq', rep[0].sabaq], ['Sabqi', rep[0].sabqi], ['Manzil', rep[0].manzil]]
    .filter(x => x[1]).map((x, i) => ({ id: 'r' + rep[0].date + i, text: `${x[0]}: ${x[1]}` })) : []));
  const schedule = DB.get('classSchedule', []).filter(x => !x.studentId || x.studentId === acc.id).sort((a,b) => (a.dayOrder||0)-(b.dayOrder||0));
  byId('scheduleList').innerHTML = schedule.length ? schedule.map(x => `<li><b>${esc(x.day)}</b> · ${esc(t12s(x.time))}<br><small>${esc(x.course || acc.course || 'Class')} · ${esc(x.teacher || profile.teacher || 'Teacher')}</small>${x.link ? ` <a href="${esc(x.link)}" target="_blank" rel="noopener">Join class</a>` : ''}</li>`).join('') : '<li class="empty-li">No weekly classes scheduled yet. Your teacher or admin will update this timetable.</li>';
  if (window.BuraqSchedule) window.BuraqSchedule.upcoming().then(rows=>{ if(session&&session.id===acc.id&&byId('scheduleList')) {byId('scheduleList').innerHTML=window.BuraqSchedule.renderList(rows,'student');if(byId('sumNext'))byId('sumNext').textContent=rows.length?new Date(rows[0].starts_at).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit',hour12:true}):'Not scheduled';} }).catch(err=>{ if(byId('scheduleList')) byId('scheduleList').innerHTML='<li class="empty-li">Schedule temporarily unavailable. '+esc(err.message)+'</li>'; });
  if(window.BuraqSchedule?.loadStudentReports)window.BuraqSchedule.loadStudentReports().then(rows=>{if(!rows||!rows.length||!session||session.id!==acc.id)return;const all=getReports(),existing=all[acc.id]||[],byDate=new Map(existing.map(r=>[r.date,r]));rows.forEach(r=>byDate.set(r.date,{...(byDate.get(r.date)||{}),...r}));all[acc.id]=[...byDate.values()].sort((a,b)=>b.date.localeCompare(a.date));DB.set('reports',all);if(!byId('portal').hidden)renderAssessment();}).catch(()=>{});
}

let analyticsRangeDays = 7;
if (!window.__buraqAnalyticsResizeBound) {
  window.__buraqAnalyticsResizeBound = true;
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      if (session && session.role === 'student' && !byId('portal')?.hidden && currentView === 'dashboard')
        renderStudentProgressChart((getReports()[session.id] || []).slice());
    });
  }, { passive: true });
}
function renderStudentProgressChart(rep) {
  const canvas = byId('studentProgressChart'); if (!canvas) return;
  const rangeButtons = document.querySelectorAll('[data-analytics-range]');
  rangeButtons.forEach(btn => { if (btn.dataset.boundAnalytics) return; btn.dataset.boundAnalytics='1'; btn.addEventListener('click',()=>{analyticsRangeDays=Number(btn.dataset.analyticsRange)||7;rangeButtons.forEach(b=>b.classList.toggle('active',b===btn));renderStudentProgressChart(rep);}); });
  const now = new Date(); const cutoff = new Date(now); cutoff.setDate(cutoff.getDate()-(analyticsRangeDays-1)); cutoff.setHours(0,0,0,0);
  const rows = rep.filter(r=>{const d=new Date((r.date||'')+'T00:00:00');return !Number.isNaN(d.getTime())&&d>=cutoff;}).sort((a,b)=>a.date.localeCompare(b.date));
  const grades={'A+':100,'A':90,'B+':85,'B':80,'C+':75,'C':70,'D':60};
  const marked=rows.filter(r=>['present','late','absent'].includes(r.attendance));
  const present=rows.filter(r=>r.attendance==='present').length,late=rows.filter(r=>r.attendance==='late').length,absent=rows.filter(r=>r.attendance==='absent').length,leave=rows.filter(r=>r.attendance==='leave').length;
  const gradeRows=rows.filter(r=>grades[r.grade]); const avg=gradeRows.length?Math.round(gradeRows.reduce((a,r)=>a+grades[r.grade],0)/gradeRows.length):null;
  const att=marked.length?Math.round((present+late*.7)/marked.length*100):null;
  const set=(id,value)=>{const el=byId(id);if(el)el.textContent=value;};
  set('analyticsAvgGrade',avg===null?'—':avg+'%');set('analyticsAttendance',att===null?'—':att+'%');set('analyticsReportCount',String(rows.length));
  set('analyticsPresent',present);set('analyticsLate',late);set('analyticsAbsent',absent);set('analyticsLeave',leave);
  const fill=byId('analyticsAttendanceFill');if(fill)fill.style.width=(att||0)+'%';
  const hifz=rows.filter(r=>(r.lessonType||'').toLowerCase()==='hifz').length;
  const nazra=rows.filter(r=>(r.lessonType||'').toLowerCase()==='nazra').length;
  const other=Math.max(0,rows.length-hifz-nazra);
  set('analyticsHifzCount',hifz);set('analyticsNazraCount',nazra);set('analyticsOtherCount',other);set('analyticsLessonTotal',`${rows.length} reports in the selected ${analyticsRangeDays}-day period`);
  const latest=rep.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
  const latestEl=byId('analyticsLatestReport');if(latestEl)latestEl.innerHTML=latest?`<strong>${esc(latest.sabaq||latest.surahName||'Learning update')}</strong><br><span>${esc(latest.remarks||'Your teacher has shared a learning update.')}</span><br><small>${esc(fmtDate(latest.date))} · ${esc(latest.grade||'Progress update')}</small>`:'<span class="analytics-empty">Your teacher\'s latest report will appear here.</span>';
  const juz=completedJuz.size||0,goalPct=Math.round(juz/30*100);set('analyticsGoalPercent',goalPct+'%');set('analyticsJuzCount',`${juz} / 30 Juz`);set('analyticsJuzRemaining',`${Math.max(0,30-juz)} Juz remaining`);
  const ring=byId('analyticsGoalRing');if(ring)ring.style.background=`conic-gradient(#b58a3b 0deg ${goalPct*3.6}deg,#eee6d8 ${goalPct*3.6}deg 360deg)`;
  const monthStart=new Date(now.getFullYear(),now.getMonth(),1);const monthRows=rep.filter(r=>new Date((r.date||'')+'T00:00:00')>=monthStart);set('analyticsMonthReports',monthRows.length);
  const segments=byId('analyticsTargetSegments');if(segments)Array.from(segments.children).forEach((el,i)=>el.classList.toggle('filled',monthRows.length>=(i+1)*4));
  set('analyticsTargetCaption',monthRows.length>=24?'Excellent consistency this month. Keep it up!':`${Math.max(0,24-monthRows.length)} more reports to reach the 24-report monthly goal.`);
  const weekCutoff=new Date(now);weekCutoff.setDate(weekCutoff.getDate()-6);weekCutoff.setHours(0,0,0,0);const activeDays=new Set(rows.filter(r=>new Date((r.date||'')+'T00:00:00')>=weekCutoff).map(r=>r.date));set('analyticsActiveDays',`${activeDays.size} / 7`);

  const drawLine=progress=>{
    const w=Math.max(260,canvas.clientWidth||520),h=190,dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.height=h+'px';
    const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const pad={l:34,r:12,t:12,b:30},cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;const ink=getComputedStyle(document.body).color||'#463629';
    ctx.font='10px system-ui';ctx.lineWidth=1;ctx.strokeStyle='rgba(145,122,88,.18)';ctx.fillStyle=ink;
    [0,25,50,75,100].forEach(v=>{const y=pad.t+ch*(1-v/100);ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke();ctx.fillText(v+'',4,y+3);});
    const plot=rows.slice(-Math.min(analyticsRangeDays,10));
    const series=[{color:'#b58a3b',fill:'rgba(181,138,59,.10)',get:r=>grades[r.grade]??null},{color:'#39856c',fill:'rgba(57,133,108,.08)',get:r=>r.attendance==='present'?100:r.attendance==='late'?70:r.attendance==='absent'?0:null}];
    series.forEach(ser=>{const pts=plot.map((r,i)=>({x:pad.l+(plot.length<2?cw/2:i*cw/(plot.length-1)),v:ser.get(r)})).filter(p=>p.v!==null);if(!pts.length)return;
      ctx.save();ctx.beginPath();pts.forEach((p,i)=>{const y=pad.t+ch*(1-(p.v*progress)/100);i?ctx.lineTo(p.x,y):ctx.moveTo(p.x,y);});ctx.strokeStyle=ser.color;ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=ser.color;ctx.shadowBlur=progress>.95?5:0;ctx.stroke();ctx.restore();
      pts.forEach(p=>{const y=pad.t+ch*(1-(p.v*progress)/100);ctx.beginPath();ctx.arc(p.x,y,3.5,0,Math.PI*2);ctx.fillStyle=ser.color;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=getComputedStyle(document.body).backgroundColor||'#fff';ctx.stroke();});
    });
    plot.forEach((r,i)=>{const x=pad.l+(plot.length<2?cw/2:i*cw/(plot.length-1));ctx.fillStyle=ink;ctx.textAlign='center';ctx.fillText(new Date(r.date+'T00:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short'}),x,h-8);});ctx.textAlign='start';
  };
  const trendBox=canvas.closest('.analytics-chart-box');
  if(trendBox){let empty=trendBox.querySelector('.analytics-empty-state');if(!rows.length){if(!empty){empty=document.createElement('div');empty.className='analytics-empty-state';empty.textContent='Charts are ready. Assessment and attendance reports will appear here when shared.';trendBox.appendChild(empty);}}else if(empty)empty.remove();}
  const activity=byId('weeklyActivityChart');if(activity){const w=Math.max(250,activity.clientWidth||360),h=180,dpr=Math.min(2,window.devicePixelRatio||1);activity.width=w*dpr;activity.height=h*dpr;activity.style.height=h+'px';const c=activity.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const iso=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);return {d,iso,n:rows.filter(r=>r.date===iso).length};});const max=Math.max(3,...days.map(x=>x.n));const base=h-28,top=12,slot=(w-34)/7,bw=Math.min(22,slot*.52);c.font='10px system-ui';days.forEach((x,i)=>{const bh=(base-top)*(x.n/max);const xx=17+i*slot+(slot-bw)/2;c.fillStyle='#eee5d7';c.beginPath();c.roundRect(xx,top,bw,base-top,6);c.fill();if(x.n){c.fillStyle='#b58a3b';c.beginPath();c.roundRect(xx,base-bh,bw,bh,6);c.fill();}c.fillStyle=getComputedStyle(document.body).color||'#463629';c.textAlign='center';c.fillText(x.d.toLocaleDateString(undefined,{weekday:'short'}),xx+bw/2,h-8);});c.textAlign='start';}
  let started=0;const animate=now=>{if(!started)started=now;const t=Math.min(1,(now-started)/650),ease=1-Math.pow(1-t,3);drawLine(ease);if(t<1)requestAnimationFrame(animate);};requestAnimationFrame(animate);
}

function renderAssessment() {
  const rep = (getReports()[session.id] || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  const present = rep.filter(r => r.attendance === 'present').length;
  const marked = rep.filter(r => r.attendance !== 'leave');
  const avg = rep.filter(r => GRADE_PTS[r.grade]).reduce((s, r, _, a) => s + GRADE_PTS[r.grade] / a.length, 0);
  const attPct = marked.length ? Math.round(present / marked.length * 100) : 0;

  byId('asmStats').innerHTML = `<div><small>Reports</small><strong>${rep.length}</strong></div><div><small>Attendance</small><strong>${marked.length ? attPct + '%' : '-'}</strong></div><div><small>Average</small><strong>${rep.length && avg ? Math.round(avg) + '%' : '-'}</strong></div>`;
  byId('asmBody').innerHTML = rep.length ? rep.map(r => `<tr><td>${fmtDate(r.date)}</td><td>${esc(r.sabaq || '-')} ${r.photo ? `<br><a href="${r.photo}" target="_blank" rel="noopener"><img src="${r.photo}" alt="Lesson report attachment" style="width:90px;height:66px;object-fit:cover;border-radius:9px;margin-top:6px"></a>` : ''}</td><td>${esc(r.sabqi || '-')}</td><td>${esc(r.manzil || '-')}</td>
    <td><span class="pill att-${r.attendance}">${esc(r.attendance)}</span></td><td><b>${esc(r.grade || '-')}</b></td><td>${esc(r.remarks || '')}</td></tr>`).join('')
    : '<tr><td colspan="7" class="empty">Your teacher has not shared any report yet.</td></tr>';

  byId('kpiGrade').textContent = rep.length && avg ? Math.round(avg) + '%' : '-';
  byId('kpiGradeBar').style.width = (avg || 0) + '%';
  byId('kpiGradeTxt').textContent = rep.length ? `Based on ${rep.length} daily reports` : 'No assessment yet';
  byId('kpiAtt').textContent = marked.length ? `${present} / ${marked.length}` : '-';
  byId('kpiAttBar').style.width = attPct + '%';
  byId('kpiAttTxt').textContent = marked.length ? `${attPct}% attendance` : 'No classes recorded';
  byId('kpiSabaq').textContent = rep[0] && rep[0].sabaq ? rep[0].sabaq : '-';
  byId('kpiSabaqTxt').textContent = rep[0] ? `Shared on ${fmtDate(rep[0].date)}` : 'Not assigned';
  renderStudentProgressChart(rep);
}

function renderWeek() {
  const rep = getReports()[session ? session.id : ''] || [];
  const icons = { present: 'fa-check', absent: 'fa-xmark', off: 'fa-minus', leave: 'fa-minus' };
  byId('weekRow').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const iso = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const r = rep.find(x => x.date === iso); const s = r ? r.attendance : 'off';
    return `<div class="day ${s === 'leave' ? 'off' : s}"><span>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</span><i class="fa-solid ${icons[s]}"></i><small>${s === 'off' ? '-' : s}</small></div>`;
  }).join('');
}

function renderJuzGrid() {
  const grid = byId('juzGrid'); grid.innerHTML = '';
  for (let i = 1; i <= 30; i++) {
    const box = document.createElement('div');
    box.className = 'juz-box' + (completedJuz.has(i) ? ' completed' : '');
    box.innerHTML = `Juz<br>${i}`; box.tabIndex = 0; box.setAttribute('role', 'button');
    const toggle = () => {
      completedJuz.has(i) ? completedJuz.delete(i) : completedJuz.add(i);
      const list = getAccounts(), acc = list.find(a => a.id === session.id);
      if (acc) { acc.juz = [...completedJuz].sort((a, b) => a - b); DB.set('accounts', list); }
      renderJuzGrid(); updateHifzStats();
    };
    box.onclick = toggle; box.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
    grid.appendChild(box);
  }
}
function updateHifzStats() {
  const n = completedJuz.size, p = Math.round(n / 30 * 100);
  byId('hifzPercent').textContent = p + '%'; byId('hifzBar').style.width = p + '%'; byId('juzText').textContent = `${n} / 30 Juz Memorized`;
}

function renderProfile() {
  const map = { pfName: 'name', pfFather: 'father', pfEmail: 'email', pfPhone: 'phone', pfCity: 'city', pfDob: 'dob', pfCourse: 'course', pfTeacher: 'teacher', pfId: 'studentId', pfJoined: 'joined' };
  Object.entries(map).forEach(([id, key]) => byId(id).value = profile[key] || '');
  const acc = session && session.role === 'student' ? currentAccount() : null;
  const photo = acc && acc.photo;
  ['sideAvatar', 'profAvatar'].forEach(id => { const el = byId(id); el.innerHTML = photo ? `<img src="${photo}" alt="">` : esc(initials(profile.name)); });
  byId('sideName').textContent = profile.name; byId('sideId').textContent = profile.studentId;
  byId('profTitle').textContent = profile.name; byId('profId').textContent = profile.studentId;
}

function initPhoto() {
  byId('photoInput').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
      const m = Math.min(img.width, img.height); cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, s, s);
      const list = getAccounts(), acc = list.find(a => a.id === session.id);
      if (acc) { acc.photo = cv.toDataURL('image/jpeg', 0.82); DB.set('accounts', list); renderProfile(); toast('Photo updated.'); }
      URL.revokeObjectURL(url);
    };
    img.src = url; e.target.value = '';
  });
  byId('profileForm').addEventListener('submit', () => {   // keep the account name in sync
    const list = getAccounts(), acc = list.find(a => a.id === session.id);
    if (acc) { acc.name = profile.name; acc.email = profile.email; DB.set('accounts', list); }
  });
}

function openPortal() {
  const acc = currentAccount(); if (!acc) return logout();
  loadStudent(acc); renderProfile(); renderFees(); renderHistory(); renderAnnouncements(); renderRequests();
  renderTasks(); renderJuzGrid(); updateHifzStats(); updateBadges(); renderAssessment(); renderWeek();
  byId('sumNext').textContent = 'Not scheduled';
  if (window.BuraqSchedule && window.BuraqSchedule.upcoming) window.BuraqSchedule.upcoming().then(r => { const n = r && r[0]; const el = byId('sumNext'); if (n && el) { const d = new Date(n.starts_at); el.textContent = d.toLocaleDateString(undefined, { weekday: 'short' }) + ' ' + d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}); } }).catch(() => {});
  byId('portal').hidden = false; document.body.classList.add('no-scroll'); showView(currentView);
}

function routeFromHash() {
  const h = location.hash.slice(1);
  if (!h.startsWith('portal-')) return;
  if (!session || session.role !== 'student') return openLogin();
  if (byId('portal').hidden) openPortal();
  showView(h.slice(7));
}

/* ---------- Admin panel ---------- */
function buildAdmin() {
  const el = document.createElement('div');
  el.id = 'adminApp'; el.className = 'portal-app admin-app'; el.hidden = true;
  el.innerHTML = `
    <div class="portal-topbar"><strong><i class="fa-solid fa-screwdriver-wrench"></i> Buraq Admin Panel</strong>
      <div><button class="btn btn-sm btn-outline" id="adminClose">Close</button> <button class="btn btn-sm btn-gold" data-logout>Logout</button></div></div>
    <div class="container admin-body">
      <div class="section-header"><span class="sub-heading">ADMIN PANEL</span><h2>Administration</h2><p>Students, registrations, reports, fees, notices and teachers in one place.</p></div>
      <nav class="admin-tabs" id="adminTabs">
        <button class="active" data-t="students"><i class="fa-solid fa-users"></i> Students</button>
        <button data-t="registrations"><i class="fa-solid fa-clipboard-user"></i> Registrations <b class="nav-badge" id="regBadge" hidden></b></button>
        <button data-t="reports"><i class="fa-solid fa-clipboard-list"></i> Daily Report</button>
        <button data-t="schedule"><i class="fa-solid fa-calendar-week"></i> Class Schedule <b class="nav-badge" id="schBadge" hidden></b></button>
        <button data-t="fees"><i class="fa-solid fa-file-invoice-dollar"></i> Fees</button>
        <button data-t="notices"><i class="fa-solid fa-bullhorn"></i> Notices</button>
        <button data-t="teachers"><i class="fa-solid fa-chalkboard-user"></i> Teachers</button>
        <button data-t="inbox"><i class="fa-solid fa-inbox"></i> Inbox</button>
        <button data-t="lectures"><i class="fa-solid fa-video"></i> Lectures</button>
        <button data-t="settings"><i class="fa-solid fa-gear"></i> Settings</button>
      </nav>
      <div id="adminView"></div>
    </div>`;
  document.body.appendChild(el);
  byId('adminClose').onclick = () => { el.hidden = true; document.body.classList.remove('no-scroll'); };
  byId('adminTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) adminTab(b.dataset.t); });
}
function openAdmin() { byId('adminApp').hidden = false; document.body.classList.add('no-scroll'); closeDrawer(); adminTab(adminCur); refreshSchedBadge(); }
let adminCur = 'students', adminSid = '';
const stuOptions = () => getAccounts().map(a => `<option value="${esc(a.id)}" ${a.id === adminSid ? 'selected' : ''}>${esc(a.name)} (${esc(a.id)})</option>`).join('');
const courseOpts = () => COURSES.map(c => `<option>${c.n}</option>`).join('');
const parseJuz = t => { const s = new Set(); String(t).split(',').forEach(p => { const m = p.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/); if (m) for (let i = +m[1]; i <= +(m[2] || m[1]); i++) if (i >= 1 && i <= 30) s.add(i); }); return [...s].sort((a, b) => a - b); };

function adminReports(v) {
  const accs = getAccounts();
  if (!adminSid && accs[0]) adminSid = accs[0].id;
  const reps = (getReports()[adminSid] || []).slice().sort((a, b) => b.date.localeCompare(a.date));
  v.innerHTML = !accs.length ? '<div class="dash-panel empty">Create a student first.</div>' : `
    <div class="admin-grid"><form class="dash-panel" id="repForm"><h3><i class="fa-solid fa-pen"></i> Share daily report</h3>
      <div class="form-group"><label>Student</label><select id="rpStu">${stuOptions()}</select></div>
      <div class="form-row"><div class="form-group"><label>Date</label><input type="date" id="rpDate" value="${todayISO()}" required></div>
        <div class="form-group"><label>Attendance</label><select id="rpAtt"><option value="present">Present</option><option value="absent">Absent</option><option value="leave">Leave</option></select></div></div>
      <div class="form-group"><label>Sabaq (new lesson)</label><input id="rpSabaq" placeholder="e.g. Surah Al-Mulk 1-5"></div>
      <div class="form-group"><label>Sabqi (recent revision)</label><input id="rpSabqi"></div>
      <div class="form-group"><label>Manzil (old revision)</label><input id="rpManzil"></div>
      <div class="form-row"><div class="form-group"><label>Grade</label><select id="rpGrade"><option>A+</option><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
        <div class="form-group"><label>Remarks</label><input id="rpRem" maxlength="200"></div></div>
      <button class="btn btn-primary btn-block" type="submit">Save report</button></form>
      <div class="dash-panel"><h3>Reports of this student</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Sabaq</th><th>Att.</th><th>Grade</th><th></th></tr></thead><tbody>
      ${reps.length ? reps.map(r => `<tr><td>${fmtDate(r.date)}</td><td>${esc(r.sabaq || '-')}</td><td>${esc(r.attendance)}</td><td>${esc(r.grade)}</td>
        <td class="act"><button class="btn btn-sm btn-outline" data-edit="${r.date}">Edit</button> <button class="btn btn-sm btn-outline danger" data-rdel="${r.date}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="empty">No reports yet.</td></tr>'}
      </tbody></table></div></div></div>`;
  if (!accs.length) return;
  byId('rpStu').onchange = e => { adminSid = e.target.value; adminReports(v); };
  byId('repForm').addEventListener('submit', e => {
    e.preventDefault();
    const all = getReports(), list = all[adminSid] || [], date = byId('rpDate').value;
    const rec = { date, attendance: byId('rpAtt').value, sabaq: byId('rpSabaq').value.trim(), sabqi: byId('rpSabqi').value.trim(),
      manzil: byId('rpManzil').value.trim(), grade: byId('rpGrade').value, remarks: byId('rpRem').value.trim() };
    const i = list.findIndex(r => r.date === date); i >= 0 ? list[i] = rec : list.push(rec);
    all[adminSid] = list; DB.set('reports', all); toast('Report saved.'); adminReports(v);
    window.BuraqSchedule?.saveProgressReport(adminSid, rec).then(() => toast('Report synced to the cloud.')).catch(() => toast('Saved on this device only. It could not sync to the cloud.'));
  });
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const all = getReports(), list = all[adminSid] || [];
    if (b.dataset.rdel && confirm('Delete this report?')) { all[adminSid] = list.filter(r => r.date !== b.dataset.rdel); DB.set('reports', all); adminReports(v); }
    if (b.dataset.edit) { const r = list.find(x => x.date === b.dataset.edit);
      byId('rpDate').value = r.date; byId('rpAtt').value = r.attendance; byId('rpSabaq').value = r.sabaq; byId('rpSabqi').value = r.sabqi;
      byId('rpManzil').value = r.manzil; byId('rpGrade').value = r.grade; byId('rpRem').value = r.remarks; byId('rpDate').scrollIntoView({ block: 'center' }); }
  };
}

function adminFees(v) {
  const accs = getAccounts(); if (!adminSid && accs[0]) adminSid = accs[0].id;
  if (adminSid) window.cloudPull?.(adminSid).then(changed => { if (changed) adminFees(v); });
  const vs = adminSid ? sstore(adminSid).load('vouchers', []) : [];
  v.innerHTML = !accs.length ? '<div class="dash-panel empty">Create a student first.</div>' : `
    <div class="admin-grid"><form class="dash-panel" id="feeForm"><h3><i class="fa-solid fa-file-invoice-dollar"></i> Issue fee voucher</h3>
      <div class="form-group"><label>Student</label><select id="fStu">${stuOptions()}</select></div>
      <div class="form-group"><label>Title</label><input id="fTitle" required placeholder="Monthly Fee - December 2026"></div>
      <div class="form-row"><div class="form-group"><label>Amount (PKR)</label><input id="fAmt" type="number" min="1" required></div>
        <div class="form-group"><label>Due date</label><input id="fDue" type="date" required></div></div>
      <button class="btn btn-primary btn-block" type="submit">Issue voucher</button></form>
      <div class="dash-panel"><h3>Pending vouchers</h3><ul class="plain-list">${vs.length ? vs.map(x => `<li>${esc(x.title)} - ${pkr(x.amount)} <small>due ${fmtDate(x.due)}</small> <button class="btn btn-sm btn-outline danger" data-vdel="${esc(x.id)}">Remove</button></li>`).join('') : '<li class="empty">None.</li>'}</ul></div></div>`;
  if (!accs.length) return;
  byId('fStu').onchange = e => { adminSid = e.target.value; adminFees(v); };
  byId('feeForm').addEventListener('submit', e => {
    e.preventDefault(); const st = sstore(adminSid), l = st.load('vouchers', []);
    l.push({ id: 'V-' + Date.now(), title: byId('fTitle').value.trim(), amount: +byId('fAmt').value, due: byId('fDue').value }); st.save('vouchers', l); toast('Voucher issued.'); adminFees(v);
  });
  v.onclick = e => { const b = e.target.closest('[data-vdel]'); if (!b) return; const st = sstore(adminSid); st.save('vouchers', st.load('vouchers', []).filter(x => x.id !== b.dataset.vdel)); adminFees(v); };
}

function adminNotices(v) {
  const list = DB.get('announcements', []);
  v.innerHTML = `<div class="admin-grid"><form class="dash-panel" id="annForm"><h3><i class="fa-solid fa-bullhorn"></i> Post announcement</h3>
    <div class="form-row"><div class="form-group"><label>Category</label><select id="anCat"><option>Class</option><option>Fee</option><option>Exam</option><option>Event</option></select></div>
      <div class="form-group"><label>Pin on top</label><select id="anPin"><option value="">No</option><option value="1">Yes</option></select></div></div>
    <div class="form-group"><label>Title</label><input id="anTitle" required maxlength="80"></div>
    <div class="form-group"><label>Message</label><textarea id="anBody" rows="4" required maxlength="500"></textarea></div>
    <button class="btn btn-primary btn-block" type="submit">Publish to all students</button></form>
    <div class="dash-panel"><h3>Published</h3><ul class="plain-list">${list.length ? list.map(a => `<li><b>${esc(a.title)}</b> <small>${esc(a.cat)} - ${fmtDate(a.date)}</small> <button class="btn btn-sm btn-outline danger" data-adel="${a.id}">Remove</button></li>`).join('') : '<li class="empty">None.</li>'}</ul></div></div>`;
  byId('annForm').addEventListener('submit', e => { e.preventDefault();
    list.unshift({ id: 'a' + Date.now(), cat: byId('anCat').value, pinned: !!byId('anPin').value, date: todayISO(), title: byId('anTitle').value.trim(), body: byId('anBody').value.trim() });
    DB.set('announcements', list); toast('Announcement published.'); adminNotices(v); });
  v.onclick = e => { const b = e.target.closest('[data-adel]'); if (!b) return; DB.set('announcements', list.filter(a => a.id !== b.dataset.adel)); adminNotices(v); };
}

function adminSettings(v) {
  v.innerHTML = `<div class="admin-grid"><form class="dash-panel" id="pwForm"><h3><i class="fa-solid fa-key"></i> Change admin password</h3>
    <div class="form-group"><label>New password (8+ characters)</label><input id="apw" type="password" minlength="8" required></div>
    <button class="btn btn-primary btn-block" type="submit">Update</button></form>
    <div class="dash-panel"><h3><i class="fa-solid fa-database"></i> Backup</h3>
      <p class="muted">All students, reports and fees are stored in this browser. Export a backup regularly. Audio recordings are stored separately and are not part of the backup.</p>
      <button class="btn btn-primary" id="bkExport">Export backup</button>
      <label class="btn btn-outline">Import backup<input type="file" id="bkImport" accept="application/json" hidden></label></div>
    <div class="dash-panel"><h3><i class="fa-solid fa-calendar-week"></i> Weekly Class Timetable</h3>
      <form id="classScheduleForm"><div class="form-row"><div class="form-group"><label>Student</label><select id="scStudent"><option value="">All students</option>${getAccounts().map(a=>`<option value="${esc(a.id)}">${esc(a.name)} (${esc(a.id)})</option>`).join('')}</select></div>
      <div class="form-group"><label>Day</label><select id="scDay"><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option><option>Saturday</option><option>Sunday</option></select></div></div>
      <div class="form-row"><div class="form-group"><label>Start time</label><input id="scTime" type="time" required></div><div class="form-group"><label>Duration (minutes)</label><input id="scDuration" type="number" min="15" max="180" value="30"></div></div>
      <div class="form-row"><div class="form-group"><label>Course</label><select id="scCourse">${courseOpts()}</select></div><div class="form-group"><label>Teacher</label><select id="scTeacher"><option value="">Select teacher</option>${getTeachers().map(t=>`<option>${esc(t.name)}</option>`).join('')}</select></div></div>
      <div class="form-group"><label>Meeting link (optional)</label><input id="scLink" type="url" placeholder="https://..."></div><button class="btn btn-primary" type="submit">Add class to timetable</button></form>
      <div id="classScheduleRows"></div></div></div>`;
  byId('pwForm').addEventListener('submit', async e => { e.preventDefault(); const salt = randStr(10); DB.set('admin', { salt, hash: await hashPw(byId('apw').value, salt) }); e.target.reset(); toast('Admin password updated.'); });
  const renderScheduleRows = () => {
    const rows = DB.get('classSchedule', []);
    const box = byId('classScheduleRows'); if (!box) return;
    box.innerHTML = rows.map((x,i)=>`<p class="row-sep"><b>${esc(x.day)} · ${esc(t12s(x.time))}</b> — ${esc(x.course)} · ${esc(x.teacher || 'Teacher')} ${x.studentId ? '('+esc(x.studentId)+')' : '(All students)'} <button type="button" class="btn btn-sm btn-outline danger" data-sched-del="${i}">Remove</button></p>`).join('') || '<p class="empty">No classes added yet.</p>';
  };
  byId('classScheduleForm').onsubmit = e => {
    e.preventDefault(); const rows=DB.get('classSchedule', []);
    const day=byId('scDay').value, time=byId('scTime').value, studentId=byId('scStudent').value;
    rows.push({day,time,studentId,duration:+byId('scDuration').value||30,course:byId('scCourse').value,teacher:byId('scTeacher').value,link:byId('scLink').value.trim(),dayOrder:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].indexOf(day)});
    DB.set('classSchedule',rows); renderScheduleRows(); e.target.reset(); toast('Class added to timetable.');
  };
  byId('classScheduleRows').onclick = e => { const b=e.target.closest('[data-sched-del]'); if(!b)return; const rows=DB.get('classSchedule',[]); rows.splice(+b.dataset.schedDel,1); DB.set('classSchedule',rows); renderScheduleRows(); };
  renderScheduleRows();
  byId('bkExport').onclick = () => {
    const dump = {}; Object.keys(localStorage).filter(k => k.startsWith('buraq_') && k !== 'buraq_g_admin').forEach(k => dump[k] = localStorage.getItem(k));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(dump)], { type: 'application/json' })); a.download = 'buraq-backup-' + todayISO() + '.json'; a.click();
  };
  byId('bkImport').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { Object.entries(JSON.parse(t)).forEach(([k, val]) => k.startsWith('buraq_') && k !== 'buraq_g_admin' && localStorage.setItem(k, val)); toast('Backup restored.'); } catch (x) { toast('Invalid backup file.'); } }); };
}

/* =========================================================
   9. ABOUT CARDS -> next steps
   ========================================================= */
function buildInfo() {
  const d = document.createElement('dialog'); d.className = 'auth info'; d.id = 'infoDialog'; d.dir = 'ltr';
  d.innerHTML = '<button type="button" class="appt-close" aria-label="Close" data-close>&times;</button><div id="infoBody"></div>';
  document.body.appendChild(d); d.querySelector('[data-close]').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}
const steps = a => `<ol class="steps">${a.map(s => `<li>${s}</li>`).join('')}</ol>`;
function openAbout(key) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const teachers = [...document.querySelectorAll('.teacher-mini')].map((t, i) => `<li><div class="avatar">${esc(t.querySelector('.avatar').textContent)}</div><div><b>${esc(t.querySelector('h4').textContent)}</b><small>${esc(t.querySelector('span').textContent)}</small></div><button class="btn btn-sm btn-primary" data-teacher="${i}">Book appointment</button></li>`).join('');
  const slots = [['Morning', '07:00am', 'fa-sun'], ['Noon', '12:00pm', 'fa-cloud-sun'], ['Evening', '05:00pm', 'fa-moon'], ['Night', '08:00pm', 'fa-star']];
  const C = {
    scholars: ['Certified Scholars', 'Every teacher holds an Ijazah and is trained to teach online. Male and female teachers are available.',
      `<ul class="teacher-pick">${teachers}</ul>` + steps(['Pick a scholar above', 'Share your preferred date and time', 'Confirm on WhatsApp and attend your free trial'])],
    live: ['1-on-1 Live Classes', 'Your teacher gives you full attention, at your own pace, on any phone or computer.',
      steps(['Choose your course', 'Select a teacher and a time that suits you', 'Attend a free trial and assessment', 'Receive your Student ID by email and start learning']) + '<button class="btn btn-gold btn-block" data-act="booking"><i class="fa-solid fa-calendar-check"></i> Book free trial</button>'],
    timing: ['Flexible Timings', `Classes run in your own time zone (${esc(tz)}). Pick a slot and we will pre-fill the booking form.`,
      `<div class="slot-grid">${slots.map(s => `<button class="slot" data-slot="${s[1]}"><i class="fa-solid ${s[2]}"></i><b>${s[0]}</b><small>${s[1]}</small></button>`).join('')}</div>` + steps(['Tap a time slot', 'Choose a date in the booking form', 'Your teacher confirms the slot'])],
    progress: ['Progress Tracking', 'Your teacher shares a daily report. You see it, but only your teacher can edit it.',
      '<ul class="plain-list"><li><i class="fa-solid fa-book"></i> Daily Sabaq, Sabqi and Manzil</li><li><i class="fa-solid fa-calendar-check"></i> Attendance and grades</li><li><i class="fa-solid fa-file-invoice-dollar"></i> Fee vouchers and announcements</li></ul>' + steps(['Receive your Student ID and password by email', 'Sign in with the captcha', 'Open Assessment to see every report']) + '<button class="btn btn-gold btn-block" data-act="login"><i class="fa-solid fa-lock"></i> Student Portal login</button>']
  }[key];
  byId('infoBody').innerHTML = `<div class="auth-head"><h3>${C[0]}</h3><p>${C[1]}</p></div>${C[2]}`;
  byId('infoDialog').showModal();
}

function initAbout() {
  document.querySelectorAll('[data-about]').forEach(c => {
    c.addEventListener('click', () => openAbout(c.dataset.about));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAbout(c.dataset.about); } });
  });
  byId('infoBody').addEventListener('click', e => {
    const d = byId('infoDialog'), b = e.target.closest('button'); if (!b) return;
    if (b.dataset.teacher !== undefined) { d.close(); document.querySelectorAll('.teacher-mini')[+b.dataset.teacher].click(); }
    if (b.dataset.act === 'booking') { d.close(); byId('booking').scrollIntoView({ behavior: 'smooth' }); }
    if (b.dataset.act === 'login') { d.close(); openLogin(); }
    if (b.dataset.slot) { byId('classTime').value = b.dataset.slot; d.close(); byId('booking').scrollIntoView({ behavior: 'smooth' }); toast('Time set. Now choose a date.'); }
  });
}

/* =========================================================
   10. READER: playing ayah highlight
   ========================================================= */
function markAyah(state) {
  document.querySelectorAll('.ayah-item.is-playing, .ayah-item.is-paused').forEach(el => { el.classList.remove('is-playing', 'is-paused'); el.querySelector('.eq')?.remove(); });
  if (AUDIO.mode === 'surah') return;   // full-surah audio has no ayah timing, so nothing to highlight
  const el = document.querySelectorAll('.ayah-item')[currentAyah];
  if (!el || !state) return;
  el.classList.add(state === 'play' ? 'is-playing' : 'is-paused');
  if (state === 'play') {
    scrollToAyah(el);
    el.querySelector('.ayah-top').insertAdjacentHTML('beforeend', '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
  }
}
function initReaderFx() {
  const a = byId('ayahAudio');
  a.addEventListener('play', () => markAyah('play'));
  a.addEventListener('pause', () => { if (!a.ended) markAyah('pause'); });
  a.addEventListener('ended', () => { if (currentAyah >= ayahs.length - 1) markAyah(null); });
}

/* ---------- 11. Boot for the new features ---------- */
window.addEventListener('DOMContentLoaded', () => {
  renderCourses(); buildLogin(); buildAdmin(); buildInfo(); initAbout(); initPhoto(); initReaderFx();
  initTeacher(); initWeekly(); initLectures(); initRegistration();
  document.addEventListener('click', e => {
    const ol = e.target.closest('[data-open-login]');
    if (ol) { e.preventDefault(); closeDrawer(); openLogin(ol.dataset.role); }
    const ot = e.target.closest('[data-open-teacher]');
    if (ot) { e.preventDefault(); openTeacher(ot.dataset.tab); }
    if (e.target.closest('[data-open-admin]')) { e.preventDefault(); openAdmin(); }
    if (e.target.closest('[data-logout]')) { e.preventDefault(); logout(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('#drawer a[role="button"]')) { e.preventDefault(); e.target.click(); }
  });
  byId('portalClose').onclick = () => { byId('portal').hidden = true; document.body.classList.remove('no-scroll'); };
  try {
    const s = JSON.parse(sessionStorage.getItem('buraq_session') || 'null');
    if (s && ['student', 'teacher', 'admin'].includes(s.role)) { setSession(s); enterPortal(); }
    else setSession(null);
  } catch (e) { setSession(null); }
  const bar = byId('scrollProgress');
  window.addEventListener('scroll', () => { const h = document.documentElement; bar.style.transform = `scaleX(${h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)})`; }, { passive: true });
});
/* DEMO ACCOUNTS (testing only). Set SITE.demo = false before going live.
   Student: DEMO-001 / Demo@1234     Teacher: DEMO-TCH / Teach@1234 */
window.addEventListener('DOMContentLoaded', async () => {
  if (!SITE.demo) return;
  if (!getTeachers().some(t => t.id === 'DEMO-TCH')) {
    const salt = randStr(10), ts = getTeachers();
    ts.push({ id: 'DEMO-TCH', name: 'Demo Teacher', salt, hash: await hashPw('Teach@1234', salt) }); DB.set('teachers', ts);
  }
  const list = getAccounts(), demo = list.find(a => a.id === 'DEMO-001');
  if (demo) { if (!demo.teacherId) { Object.assign(demo, { teacherId: 'DEMO-TCH', teacher: 'Demo Teacher' }); DB.set('accounts', list); } return; }
  const salt = randStr(10);
  list.push({ id: 'DEMO-001', name: 'Demo Student', email: 'demo@example.com', salt, hash: await hashPw('Demo@1234', salt),
    course: 'Hifz', teacherId: 'DEMO-TCH', teacher: 'Demo Teacher', joined: todayISO(), juz: [1, 2, 3, 29, 30] });
  DB.set('accounts', list);
  const reports = getReports();
  reports['DEMO-001'] = [{ date: todayISO(), attendance: 'present', sabaq: 'Surah Al-Mulk, Ayah 1-5',
    sabqi: 'Surah Al-Waqiah', manzil: 'Juz 30', grade: 'A', remarks: 'Mashallah, good progress.' }];
  DB.set('reports', reports);
});


/* ---------- Dark theme and reciter choice ---------- */
window.addEventListener('DOMContentLoaded', () => {
  const body = document.body, btn = byId('themeToggle');
  const apply = on => {
    body.classList.toggle('dark', on);
    btn.setAttribute('aria-pressed', on);
    btn.querySelector('i').className = on ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    const t = translations[document.documentElement.lang] || translations.en;
    byId('themeLabel').textContent = t[on ? 'navLight' : 'navDark'];
    document.querySelector('meta[name="theme-color"]').content = on ? '#14100d' : '#2b1b12';
  };
  let dark = false; try { dark = localStorage.getItem('buraq_theme') === 'dark'; } catch (e) {}
  apply(dark);
  btn.addEventListener('click', () => { dark = !dark; try { localStorage.setItem('buraq_theme', dark ? 'dark' : 'light'); } catch (e) {} apply(dark); });
  document.querySelectorAll('#langMenu button').forEach(b => b.addEventListener('click', () => setTimeout(() => apply(dark), 0)));

  initReciters();
});

/* =========================================================
   12. SHARED HELPERS
   ========================================================= */
const stamp = () => new Date().toLocaleString();
const getTeachers = () => DB.get('teachers', []);
const getComplaints = () => DB.get('complaints', []);
const getLectures = () => DB.get('lectures', []);
const getAppts = () => DB.get('appts', []);
const getRegs = () => DB.get('registrations', []);
const waNum = n => { n = String(n).replace(/\D/g, ''); return n.startsWith('0') ? '92' + n.slice(1) : n; };
const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ageFrom = dob => { const d = new Date(dob + 'T00:00:00'), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; };
const idTaken = id => { id = String(id).toLowerCase(); return id === 'admin' || getAccounts().some(a => a.id.toLowerCase() === id) || getTeachers().some(t => t.id.toLowerCase() === id); };
function nextStudentId() {
  const y = new Date().getFullYear();
  let n = getAccounts().reduce((m, a) => Math.max(m, +String(a.id).split('-').pop() || 0), 0) + 1, id;
  do { id = `BI-${y}-${String(n++).padStart(4, '0')}`; } while (idTaken(id));
  return id;
}
const teacherRef = id => { const t = getTeachers().find(x => x.id === id); return t ? { teacherId: t.id, teacher: t.name } : { teacherId: '', teacher: '' }; };

// Optional: set SITE.endpoint (Formspree / Google Apps Script / your API) so forms reach you from ANY device.
function sendRemote(type, data) {
  const sb = window.BURAQ_SUPABASE;
  // 1) Supabase (supabase-config.js): form reaches the admin from any device
  if (sb && sb.url && sb.anonKey) {
    fetch(sb.url.replace(/\/$/, '') + '/rest/v1/inquiries', { method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: sb.anonKey, Prefer: 'return=minimal' },
      body: JSON.stringify({ type: String(type).slice(0, 40), payload: data }) }).catch(() => {});
  }
  // 2) Optional extra endpoint (Formspree / Apps Script)
  if (!SITE.endpoint) return;
  fetch(SITE.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ type, ...data }) }).catch(() => {});
}
function saveRequest(type, text) {
  const l = getAppts();
  if (l.length && l[l.length - 1].text === text) return;     // double click / Back-Confirm protection
  l.push({ type, text, at: stamp() }); DB.set('appts', l); sendRemote(type, { text });
}

/* ---------- Audio storage (IndexedDB: much bigger than localStorage) ---------- */
const AudioDB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('IndexedDB not supported'));
    const r = indexedDB.open('buraq_audio', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('clips', { keyPath: 'id' }).createIndex('sid', 'sid'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const run = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('clips', mode), req = fn(t.objectStore('clips'));
      t.oncomplete = () => res(req && req.result); t.onerror = t.onabort = () => rej(t.error);
    });
  };
  return {
    add: c => run('readwrite', s => s.put(c)),
    bySid: sid => run('readonly', s => s.index('sid').getAll(sid)),
    del: id => run('readwrite', s => s.delete(id)),
    purge: async sid => { for (const c of await AudioDB.bySid(sid)) await AudioDB.del(c.id); }
  };
})();
let clipUrls = [];
const clipUrl = c => { const u = URL.createObjectURL(c.blob); clipUrls.push(u); return u; };
const freeClipUrls = () => { clipUrls.forEach(u => URL.revokeObjectURL(u)); clipUrls = []; };
const safeClips = sid => AudioDB.bySid(sid).then(l => l || []).catch(() => []);

/* =========================================================
   13. QURAN READER: auto-scroll to the playing ayah
   (scrolls ONLY the Quran box, never the whole page)
   ========================================================= */
function scrollToAyah(el) {
  const toggle = byId('toggleScroll');
  if (toggle && !toggle.checked) return;
  const box = byId('ayahContainer');
  if (!box || !el || box.scrollHeight <= box.clientHeight) return;
  const r = el.getClientRects()[0] || el.getBoundingClientRect(), off = r.top - box.getBoundingClientRect().top;
  if (off >= 0 && off < box.clientHeight * 0.25) return;          // already near the top
  box.scrollTo({ top: Math.max(0, box.scrollTop + off - 12), behavior: reduceMotion() ? 'auto' : 'smooth' });
}

/* =========================================================
   14. NEW REGISTRATION (enrollment)
   ========================================================= */
let lastReg = 0;
function regMessage(r) {
  return `New Admission Registration (${r.id})\nName: ${r.name}\nGuardian: ${r.guardian || '-'}\nDOB: ${r.dob} (${ageFrom(r.dob)} yrs)\nGender: ${r.gender}\n` +
    `WhatsApp: ${r.phone}\nEmail: ${r.email || '-'}\nCountry / City: ${r.country || '-'}\nCourse: ${r.course}\nLevel: ${r.level}\n` +
    `Preferred time: ${r.slot}\nTeacher: ${r.tpref}\nNotes: ${r.note || '-'}`;
}
function initRegistration() {
  const f = byId('regForm'); if (!f) return;
  byId('rgDob').max = todayISO();
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (byId('rgWeb').value) return;                                   // honeypot: bots fill hidden fields
    if (Date.now() - lastReg < 20000) return toast('Please wait a few seconds before submitting again.');
    const val = id => byId(id).value.trim(), phone = val('rgPhone'), dob = val('rgDob'), age = ageFrom(dob);
    if (phone.replace(/\D/g, '').length < 10) return toast('Please enter a valid WhatsApp number with country code.');
    if (!(age >= 3 && age <= 100)) return toast('Please check the date of birth.');
    if (age < 18 && !val('rgGuardian')) return toast('Father / guardian name is required for students under 18.');
    const list = getRegs();
    if (list.some(r => r.status === 'new' && r.phone === phone && r.name.toLowerCase() === val('rgName').toLowerCase() && r.course === val('rgCourse')))
      return toast('This registration already exists. We will contact you soon.');
    const r = { id: 'REG-' + String(Date.now()).slice(-6), at: stamp(), status: 'new', name: val('rgName'), guardian: val('rgGuardian'), dob, gender: val('rgGender'),
      email: val('rgEmail'), phone, country: val('rgCountry'), course: val('rgCourse'), level: val('rgLevel'), slot: val('rgSlot'), tpref: val('rgTpref'), note: val('rgNote') };
    list.push(r); DB.set('registrations', list); sendRemote('registration', r); lastReg = Date.now();
    const msg = regMessage(r), box = byId('regConfirm');
    box.classList.remove('hidden');
    box.innerHTML = `<strong>JazakAllah Khair, ${esc(r.name)}!</strong><br>Your registration <b>${esc(r.id)}</b> is ready. To complete it, send it to the institute with one of the buttons below. Admission is confirmed after the institute replies.<br>
      <a class="btn btn-sm btn-gold" target="_blank" rel="noopener" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}"><i class="fa-brands fa-whatsapp"></i> Send on WhatsApp</a>
      <a class="btn btn-sm btn-primary" href="mailto:${SITE.email}?subject=${encodeURIComponent('Admission registration ' + r.id)}&body=${encodeURIComponent(msg)}"><i class="fa-solid fa-envelope"></i> Send by Email</a>`;
    box.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    f.reset();
  });
}

/* =========================================================
   15. COMPLAINTS (student + teacher)
   ========================================================= */
function compPanel(box, role, uid, name) {
  const mine = getComplaints().filter(c => c.uid === uid && c.role === role).reverse();
  box.innerHTML = `<div class="dash-panel"><h3><i class="fa-solid fa-triangle-exclamation"></i> Complaints</h3>
    <form id="cpF"><div class="form-group"><label for="cpT">Your complaint</label><textarea id="cpT" rows="3" maxlength="1000" required></textarea></div><button class="btn btn-primary" type="submit">Submit</button></form>
    ${mine.map(c => `<div class="row-sep"><small>${esc(c.at)} - <span class="pill ${c.status === 'resolved' ? 'pill-green' : 'pill-amber'}">${esc(c.status)}</span></small><br>${esc(c.text)}${c.reply ? `<br><b>Admin:</b> ${esc(c.reply)}` : ''}</div>`).join('')}</div>`;
  box.querySelector('#cpF').onsubmit = e => {
    e.preventDefault();
    const text = box.querySelector('#cpT').value.trim(); if (!text) return;
    const l = getComplaints(), c = { n: Date.now(), uid, role, name, text, at: stamp(), status: 'open', reply: '' };
    l.push(c); DB.set('complaints', l); sendRemote('complaint', c); toast('Complaint submitted.'); compPanel(box, role, uid, name);
  };
}
function renderStudentComplaints() { const a = currentAccount(); if (a) compPanel(byId('view-complaints'), 'student', a.id, a.name); }

/* =========================================================
   16. VIDEO LECTURES (visible to all, playing needs login)
   ========================================================= */
const ytId = u => { const m = String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/); return m && m[1]; };
const canWatch = () => !!session && ['student', 'teacher', 'admin'].includes(session.role);
function renderLectures() {
  const sec = byId('lectures'); if (!sec) return;
  const ls = getLectures(), ok = canWatch();
  sec.innerHTML = !ls.length ? `<div class="container"><div class="section-header"><span class="sub-heading">VIDEO LECTURES</span><h2>Video Lectures</h2><p>New lectures will appear here soon. Meanwhile, explore our courses or book a free trial.</p></div><div class="empty-state"><i class="fa-solid fa-circle-play"></i><div><a href="#courses" class="btn btn-primary"><i class="fa-solid fa-graduation-cap"></i> Courses</a> <a href="#booking" class="btn btn-gold"><i class="fa-solid fa-calendar-check"></i> Free Trial</a></div></div></div>` : `<div class="container"><div class="section-header"><h2>Video Lectures</h2><p>Everyone can see the lectures. Please sign in to watch them.</p></div>
    <div class="courses-grid">${ls.map((l, i) => `<div class="lec-card" role="button" tabindex="0" data-lec="${i}"><img src="https://img.youtube.com/vi/${esc(l.vid)}/hqdefault.jpg" alt="" loading="lazy"><h3>${esc(l.title)}</h3><small>${ok ? '<i class="fa-solid fa-play"></i> Play' : '<i class="fa-solid fa-lock"></i> Sign in to watch'}</small></div>`).join('')}</div><div id="lecPlayer"></div></div>`;
}
function initLectures() {
  const sec = byId('lectures');
  const play = c => {
    if (!canWatch()) { toast('Please sign in to watch lectures.'); return openLogin('student'); }
    const l = getLectures()[+c.dataset.lec]; if (!l) return;
    const p = byId('lecPlayer');
    p.innerHTML = `<div class="lec-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(l.vid)}?rel=0" title="${esc(l.title)}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    p.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
  };
  sec.addEventListener('click', e => { const c = e.target.closest('[data-lec]'); if (c) play(c); });
  sec.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const c = e.target.closest('[data-lec]'); if (c) { e.preventDefault(); play(c); } });
  renderLectures();
}

/* =========================================================
   17. STUDENT: Weekly Sabaq (Week 1-4) + audio upload / record
   ========================================================= */
const weekOf = d => Math.min(4, Math.ceil(+d.slice(8, 10) / 7));
const WEEK_LABEL = ['1-7', '8-14', '15-21', '22-end'];
let wkMonth = '', recState = null;
const shiftMonth = (m, d) => { const [y, mo] = m.split('-').map(Number), t = new Date(y, mo - 1 + d, 1); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`; };

async function renderStudentClassTimetable(){
  const acc=currentAccount(),v=byId('view-class-timetable');if(!acc||!v)return;
  v.innerHTML='<div class="view-head"><span class="sub-heading">LIVE CLASS PLANNER</span><h3><i class="fa-solid fa-calendar-days"></i> Weekly Class Timetable</h3><p>Your complete schedule for the coming 7 days, including teacher, course and exact class timings.</p></div><div class="timetable-summary"><div><small>Coming week</small><strong id="ttWeekRange">Loading…</strong></div><div><small>Scheduled classes</small><strong id="ttCount">—</strong></div><div><small>Next class</small><strong id="ttNext">—</strong></div></div><div id="studentWeekGrid" class="timetable-loading">Loading your timetable…</div>';
  try{const rows=window.BuraqSchedule?await window.BuraqSchedule.upcoming():[];if(currentView!=='class-timetable'||!session||session.id!==acc.id)return;const start=new Date(),end=new Date();end.setDate(end.getDate()+7);const fmt=d=>d.toLocaleDateString(undefined,{day:'numeric',month:'short'});byId('ttWeekRange').textContent=fmt(start)+' – '+fmt(end);byId('ttCount').textContent=String(rows.length);byId('ttNext').textContent=rows.length?new Date(rows[0].starts_at).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit',hour12:true}):'Not scheduled';byId('studentWeekGrid').innerHTML=window.BuraqSchedule.renderWeekGrid(rows,'student');}
  catch(e){const box=byId('studentWeekGrid');if(box)box.innerHTML='<p class="empty-li">Timetable could not load: '+esc(e.message)+'</p>'; }
}

async function renderWeekly() {
  const acc = currentAccount(), v = byId('view-weekly'); if (!acc) return;
  wkMonth = wkMonth || todayISO().slice(0, 7);
  const month = wkMonth, recs = (getReports()[acc.id] || []).filter(r => r.date.startsWith(month)), clips = await safeClips(acc.id);
  if (currentView !== 'weekly' || !session || session.id !== acc.id || month !== wkMonth) return;
  freeClipUrls();
  const label = new Date(month + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  v.innerHTML = `<div class="view-head"><h3><i class="fa-solid fa-calendar-week"></i> Weekly Sabaq</h3><p>Your teacher's Sabaq, Sabqi and Manzil grouped by week. Record or upload your recitation for any day.</p></div>
    <div class="month-nav"><button type="button" class="btn btn-sm btn-outline" data-mv="-1" aria-label="Previous month"><i class="fa-solid fa-chevron-left"></i></button><strong>${label}</strong><button type="button" class="btn btn-sm btn-outline" data-mv="1" aria-label="Next month"><i class="fa-solid fa-chevron-right"></i></button></div>` +
    [1, 2, 3, 4].map(w => {
      const rs = recs.filter(r => weekOf(r.date) === w).sort((a, b) => a.date.localeCompare(b.date));
      return `<div class="dash-panel"><h3>Week ${w} <small class="muted">(${WEEK_LABEL[w - 1]})</small></h3>${rs.map(r => `<div class="row-sep"><b>${fmtDate(r.date)}</b> - Sabaq: ${esc(r.sabaq || '-')} | Sabqi: ${esc(r.sabqi || '-')} | Manzil: ${esc(r.manzil || '-')}
        ${r.remarks ? `<br><small>${esc(r.remarks)}</small>` : ''}
        <div class="audio-row">${clips.filter(c => c.date === r.date).map(c => `<span class="clip"><audio controls preload="none" src="${clipUrl(c)}"></audio><button type="button" class="link-btn" data-cdel="${esc(c.id)}">Delete</button></span>`).join('')}
        <label class="btn btn-sm btn-outline"><i class="fa-solid fa-upload"></i> Upload<input type="file" accept="audio/*" hidden data-up="${esc(r.date)}"></label>
        <button type="button" class="btn btn-sm btn-outline rec-btn" data-rec="${esc(r.date)}"><i class="fa-solid fa-microphone"></i> Record</button></div></div>`).join('') || '<p class="empty-li">No Sabaq has been shared for this week yet.</p>'}</div>`;
    }).join('');
}
async function saveClip(date, blob) {
  const acc = currentAccount(); if (!acc) return;
  if (blob.type && !blob.type.startsWith('audio/')) return toast('Please choose an audio file.');
  if (blob.size > 8e6) return toast('Audio must be smaller than 8 MB.');
  try { await AudioDB.add({ id: acc.id + '_' + Date.now(), sid: acc.id, date, blob, at: Date.now() }); toast('Audio saved.'); }
  catch (e) { toast('Could not save audio on this device.'); }
  renderWeekly();
}
async function toggleRecording(btn) {
  if (recState) { recState.rec.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Recording is not supported here. Please upload a file instead.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [], rec = new MediaRecorder(stream), date = btn.dataset.rec;
    rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => { clearTimeout(recState && recState.timer); stream.getTracks().forEach(t => t.stop()); recState = null; saveClip(date, new Blob(chunks, { type: rec.mimeType || 'audio/webm' })); };
    recState = { rec, timer: setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 180000) };
    rec.start(); btn.classList.add('recording'); btn.innerHTML = '<i class="fa-solid fa-stop"></i> Stop';
  } catch (e) { toast('Microphone permission is needed to record.'); }
}
function initWeekly() {
  const v = byId('view-weekly');
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mv) { wkMonth = shiftMonth(wkMonth || todayISO().slice(0, 7), +b.dataset.mv); renderWeekly(); }
    if (b.dataset.rec) toggleRecording(b);
    if (b.dataset.cdel && confirm('Delete this recording?')) AudioDB.del(b.dataset.cdel).then(renderWeekly).catch(() => toast('Could not delete.'));
  });
  v.addEventListener('change', e => { const i = e.target.closest('[data-up]'); if (!i) return; const f = i.files[0]; i.value = ''; if (f) saveClip(i.dataset.up, f); });
}

/* =========================================================
   18. TEACHER PORTAL (daily sabaq, student audio, complaints)
   ========================================================= */
const ATT = ['Present', 'Absent', 'Leave'];
let tTab = 'daily', tSid = '';
const myStudents = () => getAccounts().filter(a => session && a.teacherId === session.id);
const stuSelect = mine => `<div class="form-group"><label for="tStu">Student</label><select id="tStu">${mine.map(a => `<option value="${esc(a.id)}" ${a.id === tSid ? 'selected' : ''}>${esc(a.name)} (${esc(a.id)})</option>`).join('')}</select></div>`;

function openTeacher(tab) {
  if (!session || session.role !== 'teacher') return openLogin('teacher');
  byId('teacherApp').hidden = false; document.body.classList.add('no-scroll'); closeDrawer(); teacherTab(tab || tTab);
}
async function teacherTab(t) {
  if (!session || session.role !== 'teacher') return;
  tTab = t;
  document.querySelectorAll('#teacherTabs button').forEach(b => b.classList.toggle('active', b.dataset.t === t));
  const b = byId('tBody'), mine = myStudents();
  b.onclick = null;
  if (t === 'lms') { return window.BuraqLMS?.open('teacher'); }
  if (t === 'schedule') { return teacherSchedule(b); }
  if (t === 'overview') { return window.BQOverview(b, mine, getReports()); }
  if (t === 'profile') { return window.BQProfile(b, session); }
  if (t === 'complaints') { const me = getTeachers().find(x => x.id === session.id); return compPanel(b, 'teacher', session.id, me ? me.name : session.id); }
  if(window.BuraqSchedule?.assignedStudents){try{const remote=await window.BuraqSchedule.assignedStudents();if(remote.length){const all=getAccounts();remote.forEach(r=>{const i=all.findIndex(a=>a.id===r.id);if(i>=0)all[i]={...all[i],...r};else all.push({...r,salt:'',hash:'!',joined:todayISO(),juz:[]});});DB.set('accounts',all);mine=myStudents();}}catch(err){console.warn('Could not sync teacher student list:',err);}}
  if (!mine.length) { b.innerHTML = '<div class="dash-panel"><p class="empty">The admin has not assigned any student to you yet.</p></div>'; return; }
  if (!mine.some(a => a.id === tSid)) tSid = mine[0].id;
  (t === 'audio' ? teacherAudio : teacherDaily)(b, mine);
}
async function teacherSchedule(b){
  const studs=myStudents();
  b.innerHTML='<div class="dash-panel"><div class="view-head"><span class="sub-heading">TEACHING CALENDAR</span><h3><i class="fa-solid fa-calendar-week"></i> Weekly Class Schedule</h3><p>Your published classes for the coming 7 days. Send a time request below; once Admin approves it, it appears here and in the student\'s timetable.</p></div><div id="teacherScheduleList">Loading your timetable…</div></div>'+
  '<div class="dash-panel schedule-request-panel"><h3><i class="fa-solid fa-clock"></i> Request a class time</h3><form id="teacherTimeRequest"><div class="form-row"><div class="form-group"><label>Student</label><select id="trStudent">'+(studs.length?studs.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.name)+' ('+esc(a.id)+')</option>').join(''):'<option value="">No students assigned yet</option>')+'</select></div><div class="form-group"><label>Preferred day</label><select id="trDay">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map(d=>'<option>'+d+'</option>').join('')+'</select></div></div><div class="form-row"><div class="form-group"><label>Start time</label><input id="trStart" type="time" value="17:00" required></div><div class="form-group"><label>End time</label><input id="trEnd" type="time" value="17:30" required></div></div><div class="form-group"><label>Note (optional)</label><input id="trNote" maxlength="180" placeholder="Reason or preferred timing"></div><button class="btn btn-primary" type="submit">Send request to Admin</button><p class="muted small">Admin reviews every request. When approved, the class is published weekly for the student automatically.</p></form><p id="teacherTimeMsg" role="status"></p></div>'+
  '<div class="dash-panel"><h3><i class="fa-solid fa-list-check"></i> My requests</h3><div id="teacherMyRequests"><div class="sr-loading"><span class="pp-spin"></span> Loading…</div></div></div>';
  const live=()=>tTab==='schedule'&&!byId('teacherApp').hidden;
  const loadMine=async()=>{const el=byId('teacherMyRequests');if(!el)return;try{const r=await window.BuraqSchedule.myRequests();if(live())el.innerHTML=window.BuraqSchedule.myRequestsHtml(r);}catch(e){el.innerHTML='<p class="sr-empty">'+esc(e.message)+'</p>';}};
  const f=byId('teacherTimeRequest');
  f.onsubmit=async e=>{e.preventDefault();const a=byId('trStart').value,z=byId('trEnd').value,msg=byId('teacherTimeMsg'),btn=f.querySelector('button[type=submit]');
    if(!byId('trStudent').value){msg.textContent='Select a student first.';return;}
    if(!a||!z||z<=a){msg.textContent='End time must be later than start time.';return;}
    msg.textContent='Sending request…';btn.disabled=true;
    try{await window.BuraqSchedule.sendRequest(byId('trStudent').value,byId('trDay').value,a,z,byId('trNote').value);msg.textContent='Request sent. Admin will review it shortly.';byId('trNote').value='';toast('Request sent to Admin.');loadMine();}catch(err){msg.textContent=err.message;}
    btn.disabled=false;};
  loadMine();
  try{const rows=window.BuraqSchedule?await window.BuraqSchedule.upcoming():[];if(live()){byId('teacherScheduleList').innerHTML=window.BuraqSchedule.renderWeekGrid(rows,'teacher');}}
  catch(e){const el=byId('teacherScheduleList');if(el)el.innerHTML='<p class="empty">'+esc(e.message)+'</p>';}
}

let BURAQ_SURAH_CACHE = null;
async function buraqGetSurahs(){
  if(BURAQ_SURAH_CACHE) return BURAQ_SURAH_CACHE;
  const r=await fetch('https://api.alquran.cloud/v1/surah');
  if(!r.ok) throw new Error('Could not load the Surah list. Please check the internet connection.');
  const j=await r.json(); if(!j||j.code!==200||!Array.isArray(j.data)) throw new Error('The Quran Surah list is temporarily unavailable.');
  BURAQ_SURAH_CACHE=j.data.map(x=>({number:x.number,name:x.englishName,arabic:x.name,ayahs:x.numberOfAyahs})); return BURAQ_SURAH_CACHE;
}
function buraqAyahOptions(id,count,selected){
  const el=byId(id); if(!el)return; const n=Math.max(1,Number(count)||1); el.innerHTML=Array.from({length:n},(_,i)=>'<option value="'+(i+1)+'" '+((Number(selected)||1)===i+1?'selected':'')+'>'+(i+1)+'</option>').join('');
}
function buraqImageData(file){return new Promise((resolve,reject)=>{if(!file)return resolve('');if(!file.type.startsWith('image/'))return reject(new Error('Please select an image file.'));const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const max=960,scale=Math.min(1,max/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*scale);cv.height=Math.round(img.height*scale);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);const data=cv.toDataURL('image/jpeg',.68);if(data.length>420000)return reject(new Error('Image is too large after compression. Please choose a smaller photo.'));resolve(data);};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('This image could not be opened.'));};img.src=url;});}
async function teacherDaily(b, mine) {
  const sid = tSid;
  if(window.BuraqSchedule?.loadTeacherReports){try{const remote=await window.BuraqSchedule.loadTeacherReports(sid);if(remote.length){const all=getReports(),byDate=new Map((all[sid]||[]).map(r=>[r.date,r]));remote.forEach(r=>byDate.set(r.date,{...(byDate.get(r.date)||{}),...r}));all[sid]=[...byDate.values()].sort((a,b)=>b.date.localeCompare(a.date));DB.set('reports',all);}}catch(err){console.warn('Could not load cloud student reports:',err);}}
  const recs = (getReports()[sid] || []).slice().sort((x, y) => y.date.localeCompare(x.date)), clips = await safeClips(sid);
  if (tTab !== 'daily' || tSid !== sid || byId('teacherApp').hidden) return;
  let surahs=[]; try{surahs=await buraqGetSurahs();}catch(e){}
  if (tTab !== 'daily' || tSid !== sid || byId('teacherApp').hidden) return;
  const surahOptions='<option value="">Select Surah</option>'+surahs.map(x=>'<option value="'+x.number+'">'+x.number+'. '+esc(x.name)+' ('+x.ayahs+' Ayahs)</option>').join('');
  const photoCell=r=>r.photo?'<br><img src="'+r.photo+'" alt="Student lesson attachment" style="width:84px;height:64px;object-fit:cover;border-radius:9px;margin-top:6px;border:1px solid var(--line)">':'';
  b.innerHTML = `<div class="admin-grid">
    <form class="dash-panel" id="tForm"><h3><i class="fa-solid fa-book-open"></i> Student Learning Report</h3><p class="muted">Record Hifz Sabaq or Nazra progress with exact Surah and Ayah range.</p>${stuSelect(mine)}
      <div class="form-group"><label for="tDate">Report date</label><input type="date" id="tDate" value="${todayISO()}" required></div>
      <div class="form-group"><label for="tLessonType">Lesson type</label><select id="tLessonType"><option value="hifz">Hifz / Sabaq</option><option value="nazra">Nazra</option></select></div>
      <section id="tHifzFields" class="lesson-detail-box"><h4>Hifz Sabaq</h4><div class="form-group"><label for="tHifzSurah">Surah</label><select id="tHifzSurah">${surahOptions}</select></div><div class="form-row"><div class="form-group"><label for="tHifzFrom">From Ayah</label><select id="tHifzFrom"><option>1</option></select></div><div class="form-group"><label for="tHifzTo">To Ayah</label><select id="tHifzTo"><option>1</option></select></div></div></section>
      <section id="tNazraFields" class="lesson-detail-box" hidden><h4>Nazra Reading</h4><div class="form-group"><label for="tNazraPara">Para / Juz number</label><select id="tNazraPara">${Array.from({length:30},(_,i)=>'<option value="'+(i+1)+'">Para '+(i+1)+'</option>').join('')}</select></div><div class="form-group"><label for="tNazraSurah">Surah</label><select id="tNazraSurah">${surahOptions}</select></div><div class="form-row"><div class="form-group"><label for="tNazraFrom">From Ayah</label><select id="tNazraFrom"><option>1</option></select></div><div class="form-group"><label for="tNazraTo">To Ayah</label><select id="tNazraTo"><option>1</option></select></div></div></section>
      <div class="form-row"><div class="form-group"><label for="tSabqi">Sabqi (optional)</label><input id="tSabqi" placeholder="Previous memorisation"></div><div class="form-group"><label for="tManzil">Manzil (optional)</label><input id="tManzil" placeholder="Revision portion"></div></div>
      <div class="form-row"><div class="form-group"><label for="tAtt">Attendance</label><select id="tAtt">${ATT.map(x => `<option value="${x.toLowerCase()}">${x}</option>`).join('')}</select></div><div class="form-group"><label for="tGrade">Performance grade</label><select id="tGrade"><option value="">-</option>${Object.keys(GRADE_PTS).map(g => `<option>${g}</option>`).join('')}</select></div></div>
      <div class="form-group"><label for="tRem">Teacher remarks</label><input id="tRem" maxlength="200" placeholder="Feedback for the student"></div>
      <div class="form-group"><label for="tReportPhoto">Attach report photo (optional)</label><input id="tReportPhoto" type="file" accept="image/*"><small class="muted">Image is compressed before saving. It is stored in this browser's report data.</small><div id="tPhotoPreview"></div></div>
      <button class="btn btn-primary btn-block" type="submit">Save Student Report</button><p id="tReportMsg" class="muted" role="status"></p></form>
    <div class="dash-panel"><h3><i class="fa-solid fa-clock-rotate-left"></i> Report History</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Lesson / Progress</th><th>Audio</th><th>Actions</th></tr></thead><tbody>
    ${recs.map(r => `<tr><td>${fmtDate(r.date)}</td><td><b>${esc(r.sabaq || '-')}</b><br><small>${esc(r.sabqi || '')} ${esc(r.manzil || '')}</small><br><small><span class="pill att-${esc(r.attendance)}">${esc(r.attendance || '')}</span> ${esc(r.grade || '')} ${esc(r.remarks || '')}</small>${photoCell(r)}</td><td>${clips.filter(c => c.date === r.date).length || '-'}</td><td class="act"><button type="button" class="btn btn-sm btn-outline" data-te="${esc(r.date)}">Edit</button> <button type="button" class="btn btn-sm btn-outline danger" data-dr="${esc(r.date)}">Delete</button></td></tr>`).join('') || '<tr><td colspan="4" class="empty">No reports yet.</td></tr>'}
    </tbody></table></div></div></div>`;
  const surahById=id=>surahs.find(x=>x.number===Number(byId(id)?.value));
  const bindSurah=(selectId,fromId,toId)=>{const sel=byId(selectId),refresh=()=>{const q=surahById(selectId),n=q?q.ayahs:1;buraqAyahOptions(fromId,n);buraqAyahOptions(toId,n,Math.min(n,5));};sel.onchange=refresh;refresh();};
  bindSurah('tHifzSurah','tHifzFrom','tHifzTo');bindSurah('tNazraSurah','tNazraFrom','tNazraTo');
  byId('tLessonType').onchange=()=>{const nazra=byId('tLessonType').value==='nazra';byId('tHifzFields').hidden=nazra;byId('tNazraFields').hidden=!nazra;};
  let selectedPhoto='';
  byId('tReportPhoto').onchange=async e=>{const msg=byId('tReportMsg');msg.textContent='Preparing image…';try{selectedPhoto=await buraqImageData(e.target.files[0]);byId('tPhotoPreview').innerHTML=selectedPhoto?'<img src="'+selectedPhoto+'" alt="Report preview" style="max-width:160px;max-height:120px;border-radius:10px;margin-top:8px">':'';msg.textContent='Image ready.';}catch(err){selectedPhoto='';msg.textContent=err.message;}};
  const fill = r => {
    byId('tLessonType').value=r?.lessonType||'hifz';byId('tLessonType').onchange();
    if(r?.surahNumber&&surahs.length){const prefix=r.lessonType==='nazra'?'tNazra':'tHifz';byId(prefix+'Surah').value=String(r.surahNumber);const q=surahById(prefix+'Surah');if(q){buraqAyahOptions(prefix+'From',q.ayahs,r.ayahFrom);buraqAyahOptions(prefix+'To',q.ayahs,r.ayahTo);}}
    if(r?.paraNumber)byId('tNazraPara').value=String(r.paraNumber);
    byId('tSabqi').value = r ? r.sabqi || '' : ''; byId('tManzil').value = r ? r.manzil || '' : '';
    byId('tAtt').value = r ? r.attendance || 'present' : 'present'; byId('tGrade').value = r ? r.grade || '' : ''; byId('tRem').value = r ? r.remarks || '' : '';selectedPhoto=r?.photo||'';byId('tPhotoPreview').innerHTML=selectedPhoto?'<img src="'+selectedPhoto+'" alt="Saved report photo" style="max-width:160px;max-height:120px;border-radius:10px;margin-top:8px">':'';
  };
  byId('tStu').onchange = e => { tSid = e.target.value; teacherTab('daily'); };
  byId('tDate').onchange = e => fill(recs.find(r => r.date === e.target.value));
  byId('tForm').onsubmit = async e => {
    e.preventDefault();
    const date=byId('tDate').value, type=byId('tLessonType').value, prefix=type==='nazra'?'tNazra':'tHifz', q=surahById(prefix+'Surah');
    if(!q){byId('tReportMsg').textContent='Please select a Surah.';return;}
    const from=Number(byId(prefix+'From').value),to=Number(byId(prefix+'To').value);if(!from||!to||to<from){byId('tReportMsg').textContent='Please select a valid Ayah range.';return;}
    const detail=(type==='nazra'?'Nazra':'Hifz Sabaq')+' · '+q.name+' · Ayah '+from+'–'+to+(type==='nazra'?' · Para '+byId('tNazraPara').value:'');
    const all=getReports(),l=(all[sid]||[]).filter(r=>r.date!==date);l.push({date,lessonType:type,surahNumber:q.number,surahName:q.name,ayahFrom:from,ayahTo:to,paraNumber:type==='nazra'?Number(byId('tNazraPara').value):null,sabaq:detail,sabqi:byId('tSabqi').value.trim(),manzil:byId('tManzil').value.trim(),attendance:byId('tAtt').value,grade:byId('tGrade').value,remarks:byId('tRem').value.trim(),photo:selectedPhoto,by:session.id});all[sid]=l;try{DB.set('reports',all);if(window.BuraqSchedule?.saveProgressReport){try{await window.BuraqSchedule.saveProgressReport(sid,l[l.length-1]);toast('Report saved and synced to the student portal.');}catch(syncErr){toast('Report saved on this device. Cloud sync failed: '+syncErr.message);}}else toast('Student report saved.');teacherTab('daily');}catch(err){byId('tReportMsg').textContent='Could not save report. Browser storage may be full; remove a large image and try again.';}
  };
  b.onclick = e => {const x=e.target.closest('button');if(!x)return;if(x.dataset.te){const r=recs.find(y=>y.date===x.dataset.te);byId('tDate').value=r.date;fill(r);byId('tSabaq')?.focus();}if(x.dataset.dr&&confirm('Delete this entry?')){const all=getReports();all[sid]=(all[sid]||[]).filter(r=>r.date!==x.dataset.dr);DB.set('reports',all);teacherTab('daily');}};
}

async function teacherAudio(b, mine) {
  const sid = tSid, clips = (await safeClips(sid)).sort((x, y) => y.date.localeCompare(x.date) || y.at - x.at), recs = getReports()[sid] || [];
  if (tTab !== 'audio' || tSid !== sid || byId('teacherApp').hidden) return;
  freeClipUrls();
  b.innerHTML = `<div class="dash-panel"><h3><i class="fa-solid fa-microphone"></i> Student audio</h3>${stuSelect(mine)}
    ${clips.map(c => { const r = recs.find(x => x.date === c.date); return `<div class="row-sep"><b>${fmtDate(c.date)}</b> <small>${r ? esc(r.sabaq || '') : ''}</small><br><audio controls preload="none" src="${clipUrl(c)}"></audio></div>`; }).join('') || '<p class="empty-li">This student has not uploaded any audio yet.</p>'}</div>`;
  byId('tStu').onchange = e => { tSid = e.target.value; teacherTab('audio'); };
}
function initTeacher() {
  byId('tClose').onclick = () => { byId('teacherApp').hidden = true; document.body.classList.remove('no-scroll'); };
  byId('teacherTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) teacherTab(b.dataset.t); });
}

/* =========================================================
   19. ADMIN: students, registrations, teachers, inbox, lectures
   ========================================================= */
async function addStudent(o) {
  const list = getAccounts(), id = (o.id || nextStudentId()).trim(), pw = o.pw || randStr(8);
  if (!id || idTaken(id)) return null;
  const salt = randStr(10);
  list.push({ id, name: o.name, email: o.email || '', salt, hash: await hashPw(pw, salt), course: o.course || '', ...teacherRef(o.teacherId), joined: todayISO(), juz: [], ...(o.extra || {}) });
  DB.set('accounts', list); return { id, pw };
}
function credBox(id, pw, name, email, phone) {
  const msg = `Assalamu Alaikum ${name},\nYour Buraq Institute login details:\nID: ${id}\nPassword: ${pw}\nPlease keep these details private.`;
  return `<div class="cred-box"><b>Account created.</b> ID <code>${esc(id)}</code> / Password <code>${esc(pw)}</code><br>
    ${phone ? `<a class="btn btn-sm btn-gold" target="_blank" rel="noopener" href="https://wa.me/${waNum(phone)}?text=${encodeURIComponent(msg)}"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a> ` : ''}
    ${email ? `<a class="btn btn-sm btn-primary" href="mailto:${esc(email)}?subject=${encodeURIComponent('Your Buraq portal access')}&body=${encodeURIComponent(msg)}"><i class="fa-solid fa-envelope"></i> Email</a>` : ''}</div>`;
}
function purgeStudent(id) {
  const rep = getReports(); delete rep[id]; DB.set('reports', rep);
  Object.keys(localStorage).filter(k => k.startsWith('buraq_' + id + '_')).forEach(k => localStorage.removeItem(k));
  AudioDB.purge(id).catch(() => {});
}
function refreshRegBadge() {
  const n = getRegs().filter(r => r.status === 'new').length, b = byId('regBadge');
  if (b) { b.textContent = n; b.hidden = !n; }
}

function adminTab(t) {
  adminCur = t;
  if (t === 'lms') { window.BuraqLMS?.open('admin'); return; }
  document.querySelectorAll('#adminTabs button').forEach(b => b.classList.toggle('active', b.dataset.t === t));
  const v = byId('adminView'); v.onclick = v.onchange = null;
  ({ students: adminStudents, registrations: adminRegs, reports: adminReports, schedule: adminScheduleShortcut, fees: adminFees, notices: adminNotices,
     teachers: adminTeachers, inbox: adminInbox, lectures: adminLectures, settings: adminSettings })[t](v);
  refreshRegBadge();
}


function adminScheduleShortcut(v){
  v.innerHTML='<div class="dash-panel sr-panel"><div class="view-head"><span class="sub-heading">TIMETABLE MANAGEMENT</span><h3><i class="fa-solid fa-calendar-week"></i> Class Schedule</h3><p>Review teacher time requests, approve them into the live timetable and manage published classes.</p></div><div class="sr-toolbar"><button type="button" class="btn btn-primary" id="openSupabaseSchedule"><i class="fa-solid fa-plus"></i> Create weekly class</button></div><div id="adminSchedBox"></div></div>';
  const b=byId('openSupabaseSchedule');if(b)b.onclick=()=>{if(window.openAdminCenter)window.openAdminCenter('sch');else toast('Please sign in to Admin Center again.');};
  if(window.BuraqSchedule&&window.BuraqSchedule.mountAdmin)window.BuraqSchedule.mountAdmin(byId('adminSchedBox'),{onCount:setSchedBadge,onChange:refreshSchedBadge});
}
function setSchedBadge(n){const b=byId('schBadge');if(b){b.textContent=n;b.hidden=!n;}}
function refreshSchedBadge(){if(window.BuraqSchedule&&window.BuraqSchedule.pendingCount&&sessionStorage.getItem('buraq_tok'))window.BuraqSchedule.pendingCount().then(setSchedBadge).catch(()=>{});}

function adminStudents(v) {
  const accs = getAccounts(), ts = getTeachers();
  v.innerHTML = `<div class="admin-grid">
    <form class="dash-panel" id="newStu"><h3><i class="fa-solid fa-user-plus"></i> Create student access</h3>
      <div class="form-group"><label>Full name</label><input id="nsName" required></div>
      <div class="form-group"><label>Email (optional)</label><input id="nsEmail" type="email"></div>
      <div class="form-row"><div class="form-group"><label>Student ID</label><input id="nsId" required value="${nextStudentId()}"></div>
        <div class="form-group"><label>Password</label><input id="nsPw" required minlength="6" value="${randStr(8)}"></div></div>
      <div class="form-row"><div class="form-group"><label>Course</label><select id="nsCourse">${courseOpts()}</select></div>
        <div class="form-group"><label>Teacher</label><select id="nsTeacher"><option value="">Assign later</option>${ts.map(t => `<option value="${esc(t.id)}">${esc(t.name)} (${esc(t.id)})</option>`).join('')}</select></div></div>
      <button class="btn btn-primary btn-block" type="submit">Create account</button><div id="nsResult"></div></form>
    <div class="dash-panel"><h3><i class="fa-solid fa-users"></i> Students (${accs.length})</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>ID</th><th>Teacher</th><th>Juz</th><th></th></tr></thead><tbody>
      ${accs.length ? accs.map(a => `<tr><td>${esc(a.name)}<br><small>${esc(a.email || '')}</small></td><td>${esc(a.id)}</td><td>${esc(a.teacher || '-')}</td><td>${(a.juz || []).length}/30</td>
        <td class="act"><button class="btn btn-sm btn-outline" data-juz="${esc(a.id)}">Juz</button> <button class="btn btn-sm btn-outline" data-pw="${esc(a.id)}">Reset pw</button> <button class="btn btn-sm btn-outline danger" data-del="${esc(a.id)}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="empty">No students yet.</td></tr>'}
      </tbody></table></div></div></div>`;
  byId('newStu').onsubmit = async e => {
    e.preventDefault();
    const name = byId('nsName').value.trim(), email = byId('nsEmail').value.trim();
    const id = byId('nsId').value.trim(), pw = byId('nsPw').value, course = byId('nsCourse').value;
    if (idTaken(id)) return toast('This ID already exists.');
    if (window.supaEnabled && window.supaEnabled()) {
      try { await window.supaCreateAccount('student', id, pw, name, '', course); }
      catch (err) { return toast(err.message || 'Could not create Supabase student account.'); }
    }
    const r = await addStudent({ id, pw, name, email, course, teacherId: byId('nsTeacher').value });
    if (!r) return toast('This ID already exists.');
    adminStudents(v); byId('nsResult').innerHTML = credBox(r.id, r.pw, name, email, '');
  };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    const list = getAccounts();
    if (b.dataset.del && confirm('Delete this student and all their data (reports, audio)?')) { DB.set('accounts', list.filter(a => a.id !== b.dataset.del)); purgeStudent(b.dataset.del); adminStudents(v); }
    if (b.dataset.pw) { const a = list.find(x => x.id === b.dataset.pw), np = randStr(8); a.salt = randStr(10); a.hash = await hashPw(np, a.salt); DB.set('accounts', list); prompt('New password (copy and send to the student):', np); }
    if (b.dataset.juz) { const a = list.find(x => x.id === b.dataset.juz), t = prompt('Juz memorized (e.g. 1-10, 29, 30):', (a.juz || []).join(', ')); if (t !== null) { a.juz = parseJuz(t); DB.set('accounts', list); adminStudents(v); } }
  };
}

function adminRegs(v) {
  const rs = getRegs().slice().reverse();
  v.innerHTML = `<div class="dash-panel"><h3><i class="fa-solid fa-clipboard-user"></i> Registrations (${rs.length})</h3><div id="regRes"></div>
    ${rs.map(r => `<div class="row-sep"><b>${esc(r.name)}</b> <small>${esc(r.id)} - ${esc(r.at)}</small> <span class="pill ${r.status === 'new' ? 'pill-amber' : r.status === 'approved' ? 'pill-green' : 'pill-gray'}">${esc(r.status)}</span><br>
      <small>${esc(r.gender)}, ${r.dob ? ageFrom(r.dob) : '-'} yrs${r.guardian ? ' - Guardian: ' + esc(r.guardian) : ''} - ${esc(r.country || '-')}</small><br>
      <b>${esc(r.course)}</b> - ${esc(r.level)} - ${esc(r.slot)} - Teacher: ${esc(r.tpref)}<br>
      <small>${esc(r.phone)}${r.email ? ' - ' + esc(r.email) : ''}</small>${r.note ? `<br><small>"${esc(r.note)}"</small>` : ''}
      <div class="act">${r.status === 'new' ? `<button class="btn btn-sm btn-primary" data-ok="${esc(r.id)}">Approve &amp; create account</button> <button class="btn btn-sm btn-outline" data-no="${esc(r.id)}">Reject</button> ` : ''}
        <a class="btn btn-sm btn-outline" target="_blank" rel="noopener" href="https://wa.me/${waNum(r.phone)}" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
        <button class="btn btn-sm btn-outline danger" data-rd="${esc(r.id)}">Delete</button></div></div>`).join('') || '<p class="empty">No registrations yet.</p>'}</div>`;
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    const list = getRegs(), r = list.find(x => x.id === (b.dataset.ok || b.dataset.no || b.dataset.rd)); if (!r) return;
    if (b.dataset.no) { r.status = 'rejected'; DB.set('registrations', list); adminTab('registrations'); }
    if (b.dataset.rd && confirm('Delete this registration?')) { DB.set('registrations', list.filter(x => x !== r)); adminTab('registrations'); }
    if (b.dataset.ok) {
      const res = await addStudent({ name: r.name, email: r.email, course: r.course, extra: { father: r.guardian, phone: r.phone, dob: r.dob, city: r.country } });
      if (!res) return toast('Could not create the account.');
      r.status = 'approved'; r.studentId = res.id; DB.set('registrations', list); adminTab('registrations');
      byId('regRes').innerHTML = credBox(res.id, res.pw, r.name, r.email, r.phone);
    }
  };
}

function adminTeachers(v) {
  const ts = getTeachers(), st = getAccounts();
  const opt = id => '<option value="">- none -</option>' + ts.map(t => `<option value="${esc(t.id)}" ${t.id === id ? 'selected' : ''}>${esc(t.name)} (${esc(t.id)})</option>`).join('');
  v.innerHTML = `<div class="admin-grid">
    <form class="dash-panel" id="newTch"><h3><i class="fa-solid fa-user-plus"></i> Create teacher access</h3>
      <div class="form-group"><label>Teacher name</label><input id="ntName" required></div>
      <div class="form-row"><div class="form-group"><label>Teacher ID</label><input id="ntId" required value="TCH-${String(ts.length + 1).padStart(3, '0')}"></div>
        <div class="form-group"><label>Password</label><input id="ntPw" required minlength="6" value="${randStr(8)}"></div></div>
      <div class="form-group"><label>Course / Subject</label><select id="ntCourse"><option value="">Select a course</option>${courseOpts()}</select></div>
      <button class="btn btn-primary btn-block" type="submit">Create teacher</button><div id="ntRes"></div>
      <h4 class="mt">Teachers (${ts.length})</h4>
      ${ts.map(t => `<p>${esc(t.name)} - <code>${esc(t.id)}</code> (${st.filter(a => a.teacherId === t.id).length} students) <button type="button" class="btn btn-sm btn-outline" data-tpw="${esc(t.id)}">Reset pw</button> <button type="button" class="btn btn-sm btn-outline danger" data-dt="${esc(t.id)}">Delete</button></p>`).join('') || '<p class="empty-li">No teachers yet.</p>'}</form>
    <div class="dash-panel"><h3><i class="fa-solid fa-link"></i> Assign students to teacher</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Student</th><th>Teacher</th></tr></thead><tbody>
      ${st.map(a => `<tr><td>${esc(a.name)}<br><small>${esc(a.id)}</small></td><td><select data-as="${esc(a.id)}">${opt(a.teacherId)}</select></td></tr>`).join('') || '<tr><td colspan="2" class="empty">No students yet.</td></tr>'}
      </tbody></table></div></div></div>`;
  byId('newTch').onsubmit = async e => {
    e.preventDefault();
    const id = byId('ntId').value.trim(), pw = byId('ntPw').value, name = byId('ntName').value.trim();
    if (!id || idTaken(id)) return toast('This ID already exists.');
    const course = byId('ntCourse').value;
    if (window.supaEnabled && window.supaEnabled()) {
      try { await window.supaCreateAccount('teacher', id, pw, name, '', course); }
      catch (err) { return toast(err.message || 'Could not create Supabase teacher account.'); }
    }
    const salt = randStr(10); ts.push({ id, name, course, salt, hash: await hashPw(pw, salt) });
    DB.set('teachers', ts); adminTeachers(v);
    byId('ntRes').innerHTML = `<div class="cred-box"><b>Created.</b> ID <code>${esc(id)}</code> / Password <code>${esc(pw)}</code><br>${window.supaEnabled && window.supaEnabled() ? 'Cloud login is active.' : 'Local browser account only.'}</div>`;
  };
  v.onchange = e => {
    const s = e.target.closest('[data-as]'); if (!s) return;
    const l = getAccounts(), a = l.find(x => x.id === s.dataset.as); if (!a) return;
    Object.assign(a, teacherRef(s.value)); DB.set('accounts', l); toast('Saved.');
  };
  v.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.dt && confirm('Delete this teacher?')) {
      DB.set('teachers', getTeachers().filter(t => t.id !== b.dataset.dt));
      DB.set('accounts', getAccounts().map(a => a.teacherId === b.dataset.dt ? { ...a, teacherId: '', teacher: '' } : a)); adminTeachers(v);
    }
    if (b.dataset.tpw) { const l = getTeachers(), t = l.find(x => x.id === b.dataset.tpw), np = randStr(8); t.salt = randStr(10); t.hash = await hashPw(np, t.salt); DB.set('teachers', l); prompt('New password (copy and send to the teacher):', np); }
  };
}

function adminInbox(v) {
  const cs = getComplaints().slice().reverse(), as = getAppts().map((a, i) => ({ ...a, i })).reverse();
  v.innerHTML = `<div class="dash-panel"><h3>Complaints (${cs.length})</h3>${cs.map(c => `<div class="row-sep"><b>${esc(c.name)}</b> (${esc(c.role)}) <small>${esc(c.at)} - ${esc(c.status)}</small><br>${esc(c.text)}<br>
      <input data-r="${c.n}" placeholder="Reply" value="${esc(c.reply)}"> <button class="btn btn-sm btn-primary" data-s="${c.n}">Reply &amp; resolve</button> <button class="btn btn-sm btn-outline danger" data-cd="${c.n}">Delete</button></div>`).join('') || '<p class="empty-li">None.</p>'}</div>
    <div class="dash-panel"><h3>Appointment requests (${as.length})</h3>${as.map(a => `<div class="row-sep"><small>${esc(a.at)} - ${esc(a.type)}</small><br>${esc(a.text).replace(/\n/g, '<br>')}<br><button class="btn btn-sm btn-outline danger" data-ad="${a.i}">Delete</button></div>`).join('') || '<p class="empty-li">None.</p>'}</div>`;
  v.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) { const l = getComplaints(), c = l.find(x => String(x.n) === b.dataset.s); c.reply = v.querySelector(`[data-r="${b.dataset.s}"]`).value.trim(); c.status = 'resolved'; DB.set('complaints', l); adminInbox(v); }
    if (b.dataset.cd && confirm('Delete this complaint?')) { DB.set('complaints', getComplaints().filter(x => String(x.n) !== b.dataset.cd)); adminInbox(v); }
    if (b.dataset.ad !== undefined && confirm('Delete this request?')) { const l = getAppts(); l.splice(+b.dataset.ad, 1); DB.set('appts', l); adminInbox(v); }
  };
}

function adminLectures(v) {
  const ls = getLectures();
  v.innerHTML = `<div class="admin-grid"><form class="dash-panel" id="lecF"><h3><i class="fa-solid fa-video"></i> Add YouTube lecture</h3>
    <div class="form-group"><label>Title</label><input id="lcT" required maxlength="100"></div><div class="form-group"><label>YouTube link</label><input id="lcU" required placeholder="https://youtu.be/..."></div>
    <button class="btn btn-primary btn-block" type="submit">Add</button></form>
    <div class="dash-panel"><h3>Lectures (${ls.length})</h3>${ls.map((l, i) => `<p>${esc(l.title)} <button class="btn btn-sm btn-outline danger" data-dl="${i}">Delete</button></p>`).join('') || '<p class="empty-li">None.</p>'}</div></div>`;
  byId('lecF').onsubmit = e => {
    e.preventDefault(); const vid = ytId(byId('lcU').value);
    if (!vid) return toast('This YouTube link is not valid.');
    ls.push({ title: byId('lcT').value.trim(), vid }); DB.set('lectures', ls); renderLectures(); adminLectures(v);
  };
  v.onclick = e => { const b = e.target.closest('[data-dl]'); if (!b) return; ls.splice(+b.dataset.dl, 1); DB.set('lectures', ls); renderLectures(); adminLectures(v); };
  
}


/* ---------- Footer: keep every column on the 50px grid on phones ---------- */
function snapFooter() {
  const cols = document.querySelectorAll('.footer .footer-grid > div');
  cols.forEach(d => { d.style.paddingBottom = ''; });
  if (window.innerWidth > 768) return;
  cols.forEach(d => { const r = d.offsetHeight % 50; if (r) d.style.paddingBottom = (50 - r) + 'px'; });
}
window.addEventListener('load', snapFooter);
window.addEventListener('resize', snapFooter);
document.addEventListener('DOMContentLoaded', () => { snapFooter(); setTimeout(snapFooter, 600); if (document.fonts) document.fonts.ready.then(snapFooter); });
