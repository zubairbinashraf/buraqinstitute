/* =========================================================
   BURAQ INSTITUTE - pages.js
   One page at a time: the 3-line menu (and every link/button) opens only the
   chosen page, e.g. "Our Teachers" shows only the Teachers section.
   - Page map lives in index.html (window.BURAQ_PAGE_OF)
   - Works with the browser Back/Forward buttons and with direct links (#teachers)
   - Also: breadcrumb, "what's next" strip, selected-teacher
     preview in the booking page, button ripple effect, new translations.
   ========================================================= */
(function () {
  'use strict';
  const MAP = window.BURAQ_PAGE_OF || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = id => document.getElementById(id);
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => (typeof store !== 'undefined' && store.load ? store.load('lang', 'en') : 'en');
  const tr = (k, fb) => { try { return (translations[lang()] || {})[k] || translations.en[k] || fb || ''; } catch (e) { return fb || ''; } };
  window.tr = tr;

  /* ---------- Page details: label key, icon, and the "next steps" shown at the bottom ---------- */
  const PAGE = {
    home:          { k: 'navHome',     fb: 'Home',          icon: 'fa-house',             next: [] },
    about:         { k: 'navAbout',    fb: 'About',         icon: 'fa-circle-info',       next: ['courses', 'teachers', 'booking'] },
    'quran-reader':{ k: 'navReader',   fb: 'Quran Reader',  icon: 'fa-book-quran',        next: ['courses', 'booking'] },
    lectures:      { k: 'navLectures', fb: 'Video Lectures',icon: 'fa-circle-play',       next: ['courses', 'booking'] },
    courses:       { k: 'navCourses',  fb: 'Courses',       icon: 'fa-graduation-cap',    next: ['teachers', 'plans', 'register'] },
    teachers:      { k: 'navTeachers', fb: 'Our Teachers',  icon: 'fa-chalkboard-user',   next: ['plans', 'booking'] },
    plans:         { k: 'navPlans',    fb: 'Plans',         icon: 'fa-tags',              next: ['register', 'booking'] },
    'noor-explore':{ k: 'grpExplore', fb: 'Explore', icon: 'fa-compass', next: ['courses', 'teachers', 'booking'] },
    noor:          { k: 'navNoor', fb: 'Buraq Noor', icon: 'fa-star-and-crescent', next: ['courses', 'booking'] },
    reviews:       { k: 'navReviews',  fb: 'Reviews',       icon: 'fa-comments',          next: ['booking', 'register'] },
    register:      { k: 'navRegister', fb: 'Register / Enroll', icon: 'fa-user-plus',     next: ['booking', 'contact'] },
    booking:       { k: 'navBooking',  fb: 'Live Classes',  icon: 'fa-video',             next: ['faq', 'contact'] },
    faq:           { k: 'navFaq',      fb: 'FAQ',           icon: 'fa-circle-question',   next: ['booking', 'contact'] },
    contact:       { k: 'navContact',  fb: 'Contact',       icon: 'fa-envelope',          next: ['booking', 'home'] }
  };

  let current = document.documentElement.getAttribute('data-view') || 'home';
  const styleTag = () => byId('pgStyle');

  function pageOf(id) {
    if (!id) return 'home';
    if (MAP[id]) return MAP[id];
    const el = byId(id), sec = el && el.closest && el.closest('[data-page]');
    return sec ? sec.dataset.page.split(' ')[0] : null;
  }

  /* ---------- UI that depends on the current page ---------- */
  function paintChrome() {
    const meta = PAGE[current] || PAGE.home;
    const label = tr(meta.k, meta.fb);
    // breadcrumb
    const crumbs = byId('crumbs');
    if (crumbs) { crumbs.hidden = current === 'home'; const n = byId('crumbNow'); if (n) n.textContent = label; }
    // title
    document.title = current === 'home'
      ? 'Buraq Institute | Global Quranic Education & Academy'
      : `${label} | Buraq Institute`;
    // drawer + bottom bar
    $$('#drawer .drawer-body a[href^="#"]').forEach(a => {
      const on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.dataset.page = current;
    paintNext();
  }

  function paintNext() {
    const box = byId('pageNext'); if (!box) return;
    const meta = PAGE[current] || PAGE.home;
    if (!meta.next.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `<div class="container">
      <p class="next-title">${tr('nextTitle', "What's next?")}</p>
      <div class="next-grid">${meta.next.map(k => { const m = PAGE[k];
        return `<a href="#${k}" class="next-card"><span class="next-ico"><i class="fa-solid ${m.icon}"></i></span><span class="next-name">${tr(m.k, m.fb)}</span><i class="fa-solid fa-arrow-right next-go"></i></a>`; }).join('')}</div>
    </div>`;
  }

  /* ---------- Show one page ---------- */
  function show(page, targetId, opts = {}) {
    if (!PAGE[page]) page = 'home';
    const changed = page !== current;
    if (changed) {
      current = page;
      styleTag().textContent = `[data-page]:not([data-page~="${page}"]){display:none !important}`;
      document.documentElement.setAttribute('data-view', page);
      paintChrome();
      if (!reduce()) {
        const secs = $$(`[data-page~="${page}"]`);
        secs.forEach(s => { s.classList.remove('pg-in'); void s.offsetWidth; s.classList.add('pg-in'); });
        setTimeout(() => secs.forEach(s => s.classList.remove('pg-in')), 650);
      }
    }
    if (opts.noScroll) return;
    const sub = targetId && targetId !== page ? byId(targetId) : null;
    if (sub) {
      requestAnimationFrame(() => orig.call(sub, { behavior: changed || reduce() ? 'auto' : 'smooth', block: 'start' }));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  /* go('#teachers'): opens the page, updates the address bar (Back button works) */
  function go(href) {
    const id = decodeURIComponent(String(href).replace(/^#/, ''));
    if (!id || id.startsWith('portal-')) return false;
    const page = pageOf(id);
    if (!page) return false;
    if (location.hash.slice(1) !== id) history.pushState({ id }, '', '#' + id);
    closeMenu();
    show(page, id);
    return true;
  }
  function closeMenu() { try { if (byId('drawer').classList.contains('open')) closeDrawer(); } catch (e) { /* ignore */ } }

  /* Anything that calls element.scrollIntoView() on a section of another page opens that page first */
  const orig = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (arg) {
    const sec = this.closest && this.closest('[data-page]');
    if (sec && !sec.dataset.page.split(' ').includes(current)) {
      const pg = sec.dataset.page.split(' ')[0];
      if (location.hash.slice(1) !== pg) history.pushState({ id: pg }, '', '#' + pg);
      show(pg, null, { noScroll: true });
    }
    return orig.call(this, arg);
  };

  window.BuraqPages = { go, show, get current() { return current; }, pageOf };

  /* Links and buttons that point to #something */
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href === '#' || href.startsWith('#portal-')) return;
    if (go(href)) e.preventDefault();
  });

  function route(opts = {}) {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('portal-')) return;
    const page = pageOf(h) || 'home';
    show(page, h, opts);
  }
  window.addEventListener('popstate', () => route());
  window.addEventListener('hashchange', () => route());

  /* ---------- Selected teacher preview (booking page) ---------- */
  function syncBookPick() {
    const sel = byId('teacherSelect'); if (!sel || !byId('bpName')) return;
    const m = $$('#teacherSource .teacher-mini').find(x => x.querySelector('h4').textContent.trim() === sel.value);
    if (!m) return;
    byId('bpName').textContent = sel.value;
    byId('bpAvatar').textContent = m.querySelector('.avatar').textContent;
    byId('bpAbout').textContent = m.querySelector('span').textContent;
  }

  /* ---------- Ripple on buttons (all except the two hero buttons, which keep their own look) ---------- */
  function initRipple() {
    document.addEventListener('pointerdown', e => {
      if (reduce()) return;
      const b = e.target.closest && e.target.closest('.btn, .rv-chip, .filter-btn, .next-card, .exp-tile');
      if (!b || b.closest('.hero-buttons') || b.disabled) return;
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height) * 1.6;
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.classList.add('has-ripple');
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    }, { passive: true });
  }

  /* ---------- Translations for the new parts ---------- */
  const T = {
    en: {
      expSub: 'EXPLORE', expTitle: 'Everything You Need, One Tap Away', expDesc: 'Choose where to go. Each page is short, clear and easy to use.',
      expCourses: 'Qaida to Hifz, Arabic, Hadith and English.', expTeachers: 'Male and female teachers. Pick the one you like.',
      expReader: 'Read and listen with many beloved reciters.', expPlans: 'Simple class plans for every family.',
      expReviews: 'What students and parents say.', expBooking: 'Book your free 1-on-1 trial class.',
      expRegister: 'Admission in one short form.', expAbout: 'Who we are and why families trust us.',
      learnMore: 'Learn more', nextTitle: "What's next?",
      tchAll: 'All', tchMale: 'Male', tchFemale: 'Female', tchBook: 'Book Free Trial', tchAppt: 'Appointment',
      bpLabel: 'Your selected teacher', bpBrowse: 'Browse all teachers',
      bk1: 'Free 1-on-1 trial and level assessment', bk2: 'No payment needed to book', bk3: 'Confirmation on WhatsApp or email',
      rvSearchPh: 'Search reviews', rvSortNew: 'Newest first', rvSortHigh: 'Highest rated', rvSortLow: 'Lowest rated',
      rvClear: 'Clear filters', rvMore: 'Show more reviews', rvAllCourses: 'All courses',
      rvShowing: 'Showing {a} of {b} reviews', rvNone: 'No reviews match your search.',
      rvCountries: 'countries', rvFive: 'five-star', rvAvg: 'average rating', rvReviews: 'reviews',
      rvSampleNote: 'Demo reviews. These are sample entries so you can preview the layout; they are not real customers.',
      rvSampleTag: 'Sample'
    },
    ur: {
      expSub: 'دریافت کریں', expTitle: 'آپ کی ہر ضرورت، بس ایک ٹیپ دور', expDesc: 'جہاں جانا چاہتے ہیں چنیں۔ ہر صفحہ مختصر، واضح اور آسان ہے۔',
      expCourses: 'قاعدہ سے حفظ تک، عربی، حدیث اور انگریزی۔', expTeachers: 'اساتذہ اور استانیاں۔ اپنی پسند کا استاد چنیں۔',
      expReader: 'محبوب قراء کے ساتھ پڑھیں اور سنیں۔', expPlans: 'ہر خاندان کے لیے آسان کلاس پلانز۔',
      expReviews: 'طلبہ اور والدین کیا کہتے ہیں۔', expBooking: 'اپنی مفت ون آن ون ٹرائل کلاس بُک کریں۔',
      expRegister: 'ایک مختصر فارم میں داخلہ۔', expAbout: 'ہم کون ہیں اور خاندان ہم پر کیوں اعتماد کرتے ہیں۔',
      learnMore: 'مزید جانیں', nextTitle: 'اگلا قدم؟',
      tchAll: 'سب', tchMale: 'اساتذہ', tchFemale: 'استانیاں', tchBook: 'مفت ٹرائل بُک کریں', tchAppt: 'اپائنٹمنٹ',
      bpLabel: 'آپ کا منتخب استاد', bpBrowse: 'تمام اساتذہ دیکھیں',
      bk1: 'مفت ون آن ون ٹرائل اور لیول کی جانچ', bk2: 'بُکنگ کے لیے کوئی ادائیگی نہیں', bk3: 'واٹس ایپ یا ای میل پر تصدیق',
      rvSearchPh: 'تاثرات تلاش کریں', rvSortNew: 'نئے پہلے', rvSortHigh: 'اعلیٰ ریٹنگ', rvSortLow: 'کم ریٹنگ',
      rvClear: 'فلٹر ہٹائیں', rvMore: 'مزید تاثرات دکھائیں', rvAllCourses: 'تمام کورسز',
      rvShowing: '{b} میں سے {a} تاثرات', rvNone: 'آپ کی تلاش سے کوئی تاثر نہیں ملا۔',
      rvCountries: 'ممالک', rvFive: 'فائیو اسٹار', rvAvg: 'اوسط ریٹنگ', rvReviews: 'تاثرات',
      rvSampleNote: 'یہ نمونے کے تاثرات ہیں تاکہ ڈیزائن دیکھا جا سکے؛ یہ حقیقی طلبہ نہیں ہیں۔',
      rvSampleTag: 'نمونہ'
    },
    ar: {
      expSub: 'استكشف', expTitle: 'كل ما تحتاجه بلمسة واحدة', expDesc: 'اختر وجهتك. كل صفحة قصيرة وواضحة وسهلة.',
      expCourses: 'من القاعدة إلى الحفظ، والعربية والحديث والإنجليزية.', expTeachers: 'معلمون ومعلمات. اختر من يناسبك.',
      expReader: 'اقرأ واستمع مع قرّاء محبوبين.', expPlans: 'خطط حصص بسيطة لكل أسرة.',
      expReviews: 'ماذا يقول الطلاب وأولياء الأمور.', expBooking: 'احجز حصتك التجريبية المجانية الفردية.',
      expRegister: 'التسجيل في نموذج واحد قصير.', expAbout: 'من نحن ولماذا تثق بنا الأسر.',
      learnMore: 'اعرف المزيد', nextTitle: 'ماذا بعد؟',
      tchAll: 'الكل', tchMale: 'معلمون', tchFemale: 'معلمات', tchBook: 'احجز حصة تجريبية', tchAppt: 'موعد',
      bpLabel: 'المعلم الذي اخترته', bpBrowse: 'تصفّح كل المعلمين',
      bk1: 'حصة فردية مجانية وتقييم للمستوى', bk2: 'لا حاجة للدفع عند الحجز', bk3: 'تأكيد عبر واتساب أو البريد',
      rvSearchPh: 'ابحث في الآراء', rvSortNew: 'الأحدث أولاً', rvSortHigh: 'الأعلى تقييماً', rvSortLow: 'الأدنى تقييماً',
      rvClear: 'مسح التصفية', rvMore: 'عرض المزيد من الآراء', rvAllCourses: 'كل الدورات',
      rvShowing: 'عرض {a} من {b} رأي', rvNone: 'لا توجد آراء تطابق بحثك.',
      rvCountries: 'دولة', rvFive: 'خمس نجوم', rvAvg: 'متوسط التقييم', rvReviews: 'رأي',
      rvSampleNote: 'آراء تجريبية لمعاينة التصميم فقط؛ وليست لعملاء حقيقيين.',
      rvSampleTag: 'عيّنة'
    }
  };
  ['en', 'ur', 'ar'].forEach(l => Object.assign(translations[l], T[l]));

  function paintLanguage() {
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = tr(el.dataset.i18nPh, el.placeholder); });
    paintChrome();
    document.dispatchEvent(new CustomEvent('buraq:lang'));
  }
  const _setLanguage = window.setLanguage;
  if (typeof _setLanguage === 'function') {
    window.setLanguage = function () { const r = _setLanguage.apply(this, arguments); paintLanguage(); return r; };
  }

  window.addEventListener('DOMContentLoaded', () => {
    paintChrome();
    paintLanguage();
    initRipple();
    $$('#drawerExplore > *').forEach((el, i) => el.style.setProperty('--i', i));
    const sel = byId('teacherSelect');
    if (sel) { sel.addEventListener('change', syncBookPick); syncBookPick(); }
    document.addEventListener('buraq:teacher', syncBookPick);
    // deep link to a sub-section (e.g. #why, #pathway)
    const h = decodeURIComponent(location.hash.slice(1));
    if (h && PAGE[h] === undefined && pageOf(h)) setTimeout(() => route(), 120);
  });
})();

/* Explore tiles open the matching Buraq Noor screen */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-noor]'); if (!b) return;
  const p = b.dataset.noor, w = document.querySelector('#noor iframe').contentWindow;
  try { sessionStorage.setItem('noorPage', p); } catch (x) {}
  window.BuraqPages.go('#noor');
  try { if (w.show) { w.show(p); sessionStorage.removeItem('noorPage'); } } catch (x) {}
});
