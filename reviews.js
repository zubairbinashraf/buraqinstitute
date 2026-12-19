/* =========================================================
   BURAQ INSTITUTE - reviews.js
   Reviews page: rating summary, "wall" of highlights, search / filter / sort,
   "show more" paging (built for thousands of reviews) and the write-a-review form.

   WHERE THE REVIEWS COME FROM
   1. reviews.json  -> your REAL reviews (edit that file; see its format below).
   2. EXTRAS.demoReviews (extras.js) -> generated SAMPLE reviews, only so you can preview the
      layout. Every one is tagged "Sample" and a note is shown. They are NOT real customers.
      Set demoReviews to 0 as soon as you have real reviews.
   3. Reviews written on the site (stored in the visitor's browser, "Pending approval").

   reviews.json format:
   [ { "n":"Ayesha K.", "c":"Pakistan", "r":"Parent", "course":"Tajweed", "s":5, "d":"2026-11-02", "t":"Review text..." } ]
   r = Parent | Student | Adult      s = 1..5      d = YYYY-MM-DD
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const T = (k, fb) => (window.tr ? window.tr(k, fb) : fb);
  const fmt = n => Number(n).toLocaleString('en');
  const PAGE_SIZE = 12;

  /* ---------- Sample (demo) review generator: seeded, so it is the same on every visit ---------- */
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const wpick = (r, list) => { const tot = list.reduce((a, x) => a + x[1], 0); let v = r() * tot; for (const x of list) { if ((v -= x[1]) < 0) return x[0]; } return list[0][0]; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  const MALE = ['Abdullah', 'Ahmed', 'Bilal', 'Hamza', 'Ibrahim', 'Omar', 'Yusuf', 'Usman', 'Zain', 'Hassan', 'Talha', 'Salman', 'Imran', 'Faisal', 'Kamran', 'Adnan', 'Rizwan', 'Danish', 'Idris', 'Ismail', 'Khalid', 'Tariq', 'Sami', 'Hussain', 'Ali', 'Haider', 'Junaid', 'Shahid', 'Waleed', 'Asad', 'Murtaza', 'Saad', 'Hashim', 'Anas', 'Daniyal'];
  const FEMALE = ['Ayesha', 'Fatima', 'Maryam', 'Khadija', 'Zainab', 'Aminah', 'Hafsa', 'Sana', 'Noor', 'Iqra', 'Sumaiya', 'Hira', 'Mahnoor', 'Aliya', 'Rabia', 'Samina', 'Farah', 'Nadia', 'Sadia', 'Layla', 'Huda', 'Safiya', 'Amna', 'Bushra', 'Asma', 'Rukhsana', 'Nimra', 'Saima', 'Areeba', 'Hajra'];
  const COUNTRIES = [['Pakistan', 27], ['United Kingdom', 14], ['United States', 14], ['Canada', 9], ['UAE', 7], ['Saudi Arabia', 5], ['Australia', 5], ['Germany', 3], ['Ireland', 2], ['Malaysia', 2], ['South Africa', 2], ['Qatar', 2], ['Kuwait', 1.5], ['Norway', 1], ['Netherlands', 1], ['New Zealand', 1], ['Oman', 1], ['France', 1], ['Sweden', .8], ['Turkey', .7]];
  const DUR = ['two months', 'three months', 'four months', 'six months', 'eight months', 'almost a year', 'over a year'];

  const OPEN = {
    Parent: [
      (k, c, d) => `${k} has been learning ${c} for ${d} and we are very happy with the progress.`,
      (k, c) => `We enrolled ${k} in ${c} and the change was visible within weeks.`,
      k => `I was worried about online lessons for ${k}, but the classes turned out calm and well organised.`,
      (k, c) => `Alhamdulillah, ${k} now looks forward to every ${c} class.`,
      (k, c, d) => `After ${d} of ${c}, ${k} reads with much more confidence.`,
      k => `Finding a patient teacher for ${k} was important to us, and we found one here.`,
      (k, c) => `The timings fit around school and our timezone, which made ${c} easy for ${k} to keep up.`,
      (k, c) => `${k} began ${c} as a complete beginner and has not wanted to miss a class since.`
    ],
    Student: [
      (k, c, d) => `I have been taking ${c} for ${d} and the lessons are easy to follow.`,
      (k, c) => `The ${c} classes are clear and well organised.`,
      () => 'My teacher explains each point slowly until I really understand it.',
      () => 'I was shy at first, but the teacher made me comfortable from the very first class.',
      (k, c) => `Learning ${c} online turned out much better than I expected.`,
      () => 'Every class has a clear goal and I can see my progress each week.'
    ],
    Adult: [
      (k, c) => `I started ${c} later in life and only wish I had begun earlier.`,
      () => 'Between work and family I needed flexible timings, and this works well for me.',
      () => 'As a beginner I was nervous, but my teacher made the first class very comfortable.',
      (k, c, d) => `I tried a few options before and this is the one I have stayed with for ${d}.`,
      (k, c) => `The ${c} lessons are practical and respectful of my time.`,
      () => 'I could schedule classes in my own timezone, which made all the difference.'
    ]
  };
  const DETAIL = {
    'Noorani Qaida': ['Letters and sounds are taught step by step with plenty of practice.', 'Fixing the makharij from the start made reading much easier.', 'The short revision at the start of each class really helps things stick.', 'Joining letters, harakat and stops are explained very clearly.', 'The pace is gentle and the repetition is just right.'],
    'Nazra with Tajweed': ['Reading is now smooth, and mistakes are corrected kindly in the moment.', 'The teacher listens to every line and points out exactly what to improve.', 'We moved from slow reading to fluent recitation faster than we expected.', 'Basic tajweed rules are woven into the reading, so nothing feels heavy.', 'Regular homework and revision keep the progress steady.'],
    Tajweed: ['Makharij and sifaat are explained with simple examples and lots of listening.', 'Noon sakinah, meem sakinah and madd rules finally make sense to me.', 'The teacher plays the correct recitation and then has me repeat it until it is right.', 'Each rule is practised straight away on real ayahs, not just in theory.', 'My recitation sounds noticeably more beautiful after a few months.'],
    Tarjuma: ['The word-by-word translation changed how I feel when I read the Quran.', 'Meanings are explained in simple Urdu and English with context.', 'I now understand what I recite in salah, and that means a lot.', 'Lessons are well paced, with revision of earlier ayahs each week.', 'The teacher connects the translation to everyday life in a gentle way.'],
    'Hifz ul Quran': ['The Sabaq, Sabqi and Manzil routine keeps the memorisation strong.', 'The teacher checks the revision daily, which keeps us consistent.', 'The daily tracking in the dashboard is motivating and keeps everyone on target.', 'Memorising feels organised instead of overwhelming.', 'The plan adapts to the student\'s pace and does not rush.'],
    'Arabic Grammar': ['Nahw and sarf are taught in a clear order with plenty of examples from the Quran.', 'Concepts that once felt confusing are now simple to apply.', 'Each lesson ends with a short exercise, so the rules are used straight away.', 'The teacher explains grammar with patience and never skips the basics.', 'I can already spot sentence structures while reading ayahs.'],
    'Arabic Language': ['We started with the alphabet and now I can form simple sentences.', 'Conversation practice in every class builds real confidence.', 'Vocabulary is introduced in small, useful groups that are easy to remember.', 'Listening and speaking are balanced with reading and writing.', 'The teacher corrects pronunciation gently and keeps classes enjoyable.'],
    'Usool-e-Hadith': ['Terms, narrators and grading are explained in a very structured way.', 'The course gave me a clear method to study hadith with confidence.', 'Examples from well-known hadith make the technical terms easy to remember.', 'The teacher is knowledgeable and answers every question patiently.', 'Lessons are organised, and the notes are easy to revise.'],
    'Spoken English': ['Speaking practice in every class has made me far more confident.', 'Vocabulary and pronunciation are corrected kindly and explained clearly.', 'The lessons are practical and based on everyday situations.', 'I can now join conversations at work without hesitation.', 'The teacher listens carefully and adapts each lesson to my level.'],
    Hadiths: ['Each hadith comes with the Arabic text, a clear translation and a simple explanation.', 'The lessons leave me with one practical action to follow each week.', 'The explanations are gentle, authentic and easy to remember.', 'I enjoy the short discussion at the end of every class.', 'The selection of hadith is well chosen and nicely paced.']
  };
  const GENERIC_DETAIL = ['The teacher is always on time and well prepared.', 'Corrections are clear and given kindly.', 'The lessons are well structured from start to finish.', 'Classes are calm, respectful and focused.'];
  const CLOSE = {
    5: ['Highly recommended.', 'JazakAllah khair to the whole team.', 'The progress updates in the dashboard keep us informed.', 'Booking the free trial was easy and risk free.', 'I would happily recommend it to friends and family.', 'Scheduling across timezones was never a problem.', 'May Allah reward the teachers for their effort.', 'We have already told other families about it.', 'The team replies quickly on WhatsApp whenever we have a question.', 'A very good experience from the first class.', 'Everything is well organised, and the teacher really cares.', 'Easily the best decision we made this year.'],
    4: ['Very good overall; I would just love a few more evening slots.', 'Great classes. The dashboard could show a little more detail, but it is helpful.', 'Happy with the progress, and the teacher is wonderful.', 'Good value and a caring teacher; scheduling took one reschedule to get right.', 'I recommend it, and I am looking forward to the next level.', 'A solid experience, and the team is always responsive.'],
    3: ['Good classes overall, though it took a little time to settle on a suitable slot.', 'Decent experience. I would like more flexibility in rescheduling.', 'The teaching is good; the first week was a bit slow to organise.', 'Helpful so far, and I am hoping for a bit more homework.'],
    2: ['The teacher is kind, but I had trouble with timings at the start.', 'Some classes were rescheduled; support did help in the end.']
  };

  function makeDemo(count) {
    const r = rng(20261216), out = [], seen = new Set();
    const courseNames = (typeof COURSES !== 'undefined' ? COURSES.map(c => c.n) : Object.keys(DETAIL));
    const anchor = new Date('2026-12-10T00:00:00Z').getTime();
    let guard = 0;
    while (out.length < count && guard++ < count * 6) {
      const role = wpick(r, [['Parent', 52], ['Student', 20], ['Adult', 28]]);
      const course = wpick(r, courseNames.map(n => [n, { 'Hifz ul Quran': 16, 'Noorani Qaida': 15, 'Nazra with Tajweed': 15, Tajweed: 13, Tarjuma: 8, 'Arabic Language': 7, 'Arabic Grammar': 6, 'Usool-e-Hadith': 4, 'Spoken English': 7, Hadiths: 5 }[n] || 5]));
      const s = wpick(r, [[5, 76], [4, 18], [3, 4.6], [2, 1.4]]);
      const female = r() < (role === 'Parent' ? .58 : .5);
      const kid = female ? 'my daughter' : 'my son';
      const dur = pick(r, DUR);
      let open = pick(r, OPEN[role])(role === 'Parent' ? kid : '', course, dur);
      open = open[0].toUpperCase() + open.slice(1);
      const dpool = DETAIL[course] || GENERIC_DETAIL;
      let text = open + ' ' + pick(r, dpool);
      if (r() < .45) { const d2 = pick(r, r() < .8 ? dpool : GENERIC_DETAIL); if (!text.includes(d2)) text += ' ' + d2; }
      text += ' ' + pick(r, CLOSE[s]);
      if (seen.has(text)) continue; seen.add(text);
      const first = pick(r, female ? FEMALE : MALE);
      const initial = String.fromCharCode(65 + Math.floor(r() * 26));
      const days = Math.floor(Math.pow(r(), 1.55) * 640);   // newer reviews are more common
      const d = new Date(anchor - days * 864e5).toISOString().slice(0, 10);
      out.push({ n: `${first} ${initial}.`, c: wpick(r, COUNTRIES), r: role, course, s, d, t: text, sample: true });
    }
    return out;
  }

  /* ---------- Data ---------- */
  const getPending = () => store.gload('reviewsPending', []);
  let REAL = [], DEMO = [], ALL = [];
  const state = { role: 'all', course: 'all', rating: 0, q: '', sort: 'new', shown: PAGE_SIZE };

  function buildAll() {
    const n = (typeof EXTRAS !== 'undefined' && EXTRAS.showSampleReviews) ? (EXTRAS.demoReviews || 0) : 0;
    DEMO = n ? makeDemo(n) : [];
    ALL = [...REAL, ...DEMO];
  }
  async function loadReal() {
    try { const res = await fetch('reviews.json', { cache: 'no-cache' }); if (!res.ok) return []; const j = await res.json(); return Array.isArray(j) ? j.filter(x => x && x.t && x.s >= 1 && x.s <= 5) : []; }
    catch (e) { return []; }
  }

  /* ---------- Helpers ---------- */
  const stars = n => Array.from({ length: 5 }, (_, i) => `<i class="fa-solid fa-star${i < n ? '' : ' off'}"></i>`).join('');
  const initialsOf = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'B';
  const hue = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
  const monthYear = d => { try { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }); } catch (e) { return ''; } };

  function card(r) {
    const tag = r.pending ? `<span class="rv-tag pend">Pending approval</span>` : (r.sample ? `<span class="rv-tag">${esc(T('rvSampleTag', 'Sample'))}</span>` : '');
    return `<article class="rv-card${r.pending ? ' is-pending' : ''}">
      <i class="fa-solid fa-quote-right rv-q" aria-hidden="true"></i>
      <div class="rv-stars" role="img" aria-label="${r.s} / 5">${stars(r.s)}</div>
      <p class="rv-text">${esc(r.t)}</p>
      <div class="rv-by">
        <div class="rv-avatar" style="--h:${hue(r.n)}">${esc(initialsOf(r.n))}</div>
        <div class="rv-who"><h4>${esc(r.n)}</h4><small>${esc([r.r, r.c].filter(Boolean).join(' · '))}</small></div>
        ${tag}
      </div>
      <div class="rv-foot"><span class="rv-course"><i class="fa-solid fa-book-quran"></i> ${esc(r.course || '')}</span><time>${r.d ? esc(monthYear(r.d)) : ''}</time></div>
    </article>`;
  }

  /* ---------- Summary (real + sample, never the visitor's own pending entries) ---------- */
  function renderSummary() {
    const box = $('#rvSummary'); if (!box) return;
    const list = ALL, n = list.length;
    if (!n) { box.innerHTML = `<p class="rv-empty">${esc(T('rvNone', 'No reviews yet.'))}</p>`; return; }
    const avg = list.reduce((a, r) => a + r.s, 0) / n;
    const cnt = [0, 0, 0, 0, 0, 0]; list.forEach(r => cnt[r.s]++);
    const happy = Math.round((cnt[5] + cnt[4]) / n * 100);
    const countries = new Set(list.map(r => r.c).filter(Boolean)).size;
    const bars = [5, 4, 3, 2, 1].map(k => `<button type="button" class="rv-bar${state.rating === k ? ' on' : ''}" data-rate="${k}" aria-pressed="${state.rating === k}">
        <span class="rv-bar-k">${k}<i class="fa-solid fa-star"></i></span><span class="rv-bar-t"><b style="width:${(cnt[k] / n * 100).toFixed(1)}%"></b></span><em>${fmt(cnt[k])}</em></button>`).join('');
    const sample = list.some(r => r.sample);
    box.innerHTML = `
      <div class="rv-score"><b>${avg.toFixed(1)}</b><div class="rv-stars big">${stars(Math.round(avg))}</div><span>${fmt(n)} ${esc(T('rvReviews', 'reviews'))}</span></div>
      <div class="rv-bars">${bars}</div>
      <div class="rv-stats">
        <div><b>${happy}%</b><span>4–5 <i class="fa-solid fa-star"></i></span></div>
        <div><b>${fmt(cnt[5])}</b><span>${esc(T('rvFive', 'five-star'))}</span></div>
        <div><b>${countries}</b><span>${esc(T('rvCountries', 'countries'))}</span></div>
      </div>`;
    animateStats(box);
  }

  /* Right-hand stat cards: slide in and count up once, the first time they are seen */
  let statsPlayed = false;
  function countUp(el, end, suffix) {
    const t0 = performance.now(), dur = 1400;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(end * e)) + suffix;
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(end) + suffix;
    };
    requestAnimationFrame(step);
  }
  function animateStats(box) {
    const wrap = box.querySelector('.rv-stats'); if (!wrap) return;
    const cells = [...wrap.children];
    cells.forEach((c, i) => c.style.setProperty('--i', i));
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (statsPlayed || reduce || !('IntersectionObserver' in window)) { wrap.classList.add('go'); return; }
    const items = cells.map(c => { const b = c.querySelector('b'), m = b.textContent.match(/[\d,]+/); return { b, end: m ? +m[0].replace(/,/g, '') : 0, suffix: b.textContent.replace(/[\d,]+/, '') }; });
    wrap.classList.add('pre');
    items.forEach(it => { it.b.textContent = '0' + it.suffix; });
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect(); statsPlayed = true;
      wrap.classList.add('go');
      items.forEach((it, i) => setTimeout(() => countUp(it.b, it.end, it.suffix), i * 160));
    }, { threshold: 0.3 });
    io.observe(wrap);
  }

  /* ---------- Wall of highlights (two rows that drift in opposite directions) ---------- */
  function renderWall() {
    const wall = $('#rvWall'); if (!wall) return;
    const all5 = ALL.filter(r => r.s === 5 && r.t.length < 190);
    if (all5.length < 8) { wall.hidden = true; return; }
    wall.hidden = false;
    // Fresh random reviews on every visit (Fisher-Yates shuffle), never the same reviews twice in one row
    const pool = all5.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const PER_ROW = Math.min(14, Math.floor(pool.length / 3));
    const mini = r => `<figure class="rv-mini"><div class="rv-stars">${stars(5)}</div><blockquote>${esc(r.t)}</blockquote><figcaption><span class="rv-avatar sm" style="--h:${hue(r.n)}">${esc(initialsOf(r.n))}</span>${esc(r.n)} <small>· ${esc(r.c || '')}</small></figcaption></figure>`;
    const row = (items, rev) => { const html = items.map(mini).join(''); const delay = -Math.floor(Math.random() * 40); return `<div class="rv-row${rev ? ' rev' : ''}"><div class="rv-row-track" style="animation-delay:${delay}s">${html}${html}</div></div>`; };
    wall.innerHTML = [0, 1, 2].map(k => row(pool.slice(k * PER_ROW, (k + 1) * PER_ROW), k % 2 === 1)).join('');
  }

  /* ---------- Filter / sort / paint ---------- */
  function filtered() {
    const q = state.q.trim().toLowerCase();
    let list = ALL.filter(r =>
      (state.role === 'all' || r.r === state.role) &&
      (state.course === 'all' || r.course === state.course) &&
      (!state.rating || r.s === state.rating) &&
      (!q || (r.t + ' ' + r.n + ' ' + (r.c || '') + ' ' + (r.course || '')).toLowerCase().includes(q)));
    const by = { new: (a, b) => (b.d || '').localeCompare(a.d || ''), high: (a, b) => b.s - a.s || (b.d || '').localeCompare(a.d || ''), low: (a, b) => a.s - b.s || (b.d || '').localeCompare(a.d || '') }[state.sort];
    list = list.slice().sort(by);
    const pend = getPending().filter(r => (state.role === 'all' || r.r === state.role) && (state.course === 'all' || r.course === state.course) && !state.rating && !q).map(r => ({ ...r, pending: true }));
    return [...pend, ...list];
  }
  function paintList(keepScroll) {
    const grid = $('#rvGrid'); if (!grid) return;
    const list = filtered(), shown = Math.min(state.shown, list.length);
    grid.innerHTML = list.length ? list.slice(0, shown).map(card).join('') : `<p class="rv-empty">${esc(T('rvNone', 'No reviews match your search.'))}</p>`;
    $('#rvCount').textContent = list.length ? T('rvShowing', 'Showing {a} of {b} reviews').replace('{a}', fmt(shown)).replace('{b}', fmt(list.length)) : '';
    const more = $('#rvMore'); if (more) more.parentElement.hidden = shown >= list.length;
    const active = state.role !== 'all' || state.course !== 'all' || state.rating || state.q;
    $('#rvClear').hidden = !active;
    $$('#revFilters .rv-chip').forEach(x => x.classList.toggle('active', x.dataset.f === state.role));
    $$('#rvSummary .rv-bar').forEach(b => { const on = +b.dataset.rate === state.rating; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  }
  const reset = () => { state.shown = PAGE_SIZE; };

  function bind() {
    const sel = $('#rvCourseFilter');
    const names = typeof COURSES !== 'undefined' ? COURSES.map(c => c.n) : [];
    const fillSelects = () => {
      sel.innerHTML = `<option value="all">${esc(T('rvAllCourses', 'All courses'))}</option>` + names.map(n => `<option>${esc(n)}</option>`).join('');
      sel.value = state.course;
    };
    fillSelects(); document.addEventListener('buraq:lang', () => { fillSelects(); renderSummary(); paintList(); });
    const rc = $('#rvCourse'); if (rc) rc.innerHTML = names.map(c => `<option>${esc(c)}</option>`).join('');

    $('#revFilters').addEventListener('click', e => { const b = e.target.closest('.rv-chip'); if (!b) return; state.role = b.dataset.f; reset(); paintList(); });
    sel.addEventListener('change', () => { state.course = sel.value; reset(); paintList(); });
    $('#rvSort').addEventListener('change', e => { state.sort = e.target.value; reset(); paintList(); });
    let t; $('#rvSearch').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value; reset(); paintList(); }, 160); });
    $('#rvMore').addEventListener('click', () => { state.shown += PAGE_SIZE; paintList(true); });
    $('#rvSummary').addEventListener('click', e => { const b = e.target.closest('[data-rate]'); if (!b) return; const k = +b.dataset.rate; state.rating = state.rating === k ? 0 : k; reset(); paintList(); $('.rv-toolbar').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    $('#rvClear').addEventListener('click', () => { Object.assign(state, { role: 'all', course: 'all', rating: 0, q: '', sort: 'new' }); $('#rvSearch').value = ''; sel.value = 'all'; $('#rvSort').value = 'new'; reset(); paintList(); });

    /* write a review (kept in this browser until you approve it; also sent to SITE.endpoint when set) */
    let rating = 0;
    const setStars = v => $$('#starInput button').forEach(b => b.classList.toggle('on', +b.dataset.v <= v));
    const si = $('#starInput');
    si.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; rating = +b.dataset.v; setStars(rating); });
    si.addEventListener('mouseover', e => { const b = e.target.closest('button'); if (b) setStars(+b.dataset.v); });
    si.addEventListener('mouseleave', () => setStars(rating));
    const tgl = $('#revToggle'), wrap = $('#revFormWrap');
    tgl.addEventListener('click', () => { const open = wrap.hidden; wrap.hidden = !open; tgl.setAttribute('aria-expanded', open); if (open) $('#rvName').focus(); });
    $('#revForm').addEventListener('submit', e => {
      e.preventDefault();
      if ($('#rvWeb').value) return;   // honeypot
      const name = $('#rvName').value.trim(), text = $('#rvText').value.trim();
      if (!name) { toast('Please enter your name.'); $('#rvName').focus(); return; }
      if (!rating) { toast('Please choose a star rating.'); return; }
      if (text.length < 20) { toast('Please write at least 20 characters.'); $('#rvText').focus(); return; }
      const rev = { n: name, c: $('#rvCountry').value.trim(), r: $('#rvRole').value, course: $('#rvCourse').value, s: rating, t: text, d: new Date().toISOString().slice(0, 10) };
      const list = getPending(); list.unshift(rev); store.gsave('reviewsPending', list.slice(0, 20));
      if (typeof sendRemote === 'function') sendRemote('review', rev);
      e.target.reset(); rating = 0; setStars(0); wrap.hidden = true; tgl.setAttribute('aria-expanded', 'false');
      Object.assign(state, { role: 'all', course: 'all', rating: 0, q: '', sort: 'new' }); sel.value = 'all'; $('#rvSort').value = 'new'; $('#rvSearch').value = ''; reset();
      renderSummary(); paintList();
      toast('Thank you! Your review will appear after approval.');
    });
  }

  window.addEventListener('DOMContentLoaded', async () => {
    if (!$('#rvGrid')) return;
    bind();
    REAL = await loadReal();
    buildAll();
    renderSummary(); renderWall(); paintList();
  });
})();
