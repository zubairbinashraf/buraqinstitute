/* Courses: search, sort, favourites, shortlist, details and course finder */
(function () {
  const $ = id => document.getElementById(id), grid = $('coursesGrid'); if (!grid) return;
  const ic = n => `<i class="fa-solid ${n}" aria-hidden="true"></i>`;
  let cat = 'all', saved = []; const picked = new Set();
  try { saved = JSON.parse(localStorage.getItem('buraq_saved_courses')) || []; } catch (e) {}
  grid.insertAdjacentHTML('beforebegin', `<div class="cp-bar"><label class="cp-search">${ic('fa-magnifying-glass')}<input id="cpQ" type="search" placeholder="Search courses" aria-label="Search courses"></label><select id="cpSort" aria-label="Sort courses"><option value="">Recommended order</option><option value="short">Shortest first</option><option value="az">Name A to Z</option><option value="saved">Saved first</option></select></div><p id="cpNone" hidden>No course matches your search.</p>`);
  grid.insertAdjacentHTML('afterend', `<div class="cp-find"><div><b>Not sure where to start?</b><span>Answer two questions to get a suggestion.</span></div><button type="button" class="btn btn-gold" id="cpFind">${ic('fa-compass')} Course Finder</button></div><button type="button" class="btn btn-primary cp-cmp" id="cpCmp" hidden></button><dialog id="cpDlg" class="cp-dlg"></dialog>`);
  const cards = () => [...grid.querySelectorAll('.course-card')], info = card => COURSES.find(c => c.n === card.dataset.name);
  const dlg = $('cpDlg'), open = html => { dlg.innerHTML = `<button type="button" class="cp-x" aria-label="Close">${ic('fa-xmark')}</button>${html}`; if (!dlg.open) dlg.showModal(); };
  const enroll = c => `<a href="#register" class="btn btn-primary" data-enroll="${c.n}">Book Free Trial</a>`;
  function apply() {
    const q = $('cpQ').value.trim().toLowerCase(), s = $('cpSort').value, months = c => parseInt(c.t, 10) || 99;
    let shown = 0;
    cards().forEach(card => {
      const c = info(card), ok = (cat === 'all' || c.cat === cat) && (c.n + ' ' + c.d).toLowerCase().includes(q);
      card.hidden = !ok; if (ok) shown++;
      const i = COURSES.indexOf(c);
      card.style.order = s === 'short' ? months(c) : s === 'saved' ? (saved.includes(c.n) ? 0 : 1) : s === 'az' ? [...COURSES].map(x => x.n).sort().indexOf(c.n) : i;
      const h = card.querySelector('.cp-heart'), on = saved.includes(c.n);
      h.setAttribute('aria-pressed', on); h.innerHTML = `<i class="${on ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
    });
    $('cpNone').hidden = shown > 0;
    $('cpCmp').hidden = picked.size < 2; $('cpCmp').innerHTML = `${ic('fa-list-check')} View shortlist (${picked.size})`;
  }
  window.filterCourses = (category, btn) => { cat = category; document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn)); apply(); };
  $('cpQ').oninput = $('cpSort').onchange = apply;
  grid.addEventListener('click', e => {
    const card = e.target.closest('.course-card'); if (!card) return; const c = info(card);
    if (e.target.closest('.cp-heart')) { saved = saved.includes(c.n) ? saved.filter(n => n !== c.n) : [...saved, c.n]; try { localStorage.setItem('buraq_saved_courses', JSON.stringify(saved)); } catch (x) {} apply(); }
    else if (e.target.closest('.cp-more')) open(`<img src="images/${c.img}" alt=""><h3>${c.n}</h3><p>${c.d}</p><p>${ic('fa-signal')} ${c.badge}<br>${ic('fa-clock')} ${c.t}<br>${ic('fa-video')} 1-on-1 live classes</p>${enroll(c)}`);
  });
  grid.addEventListener('change', e => {
    if (!e.target.matches('.cp-pick')) return; const n = e.target.closest('.course-card').dataset.name;
    if (e.target.checked && picked.size === 3) { e.target.checked = false; return; }
    e.target.checked ? picked.add(n) : picked.delete(n); apply();
  });
  $('cpCmp').onclick = () => { const l = COURSES.filter(c => picked.has(c.n)); open(`<h3>Your course shortlist</h3><p>Review the courses you selected and choose one for a free trial.</p><div class="cp-shortlist">${l.map(c => `<article class="cp-shortlist-item"><strong>${c.n}</strong><p>${c.d}</p><small>${c.badge} · ${c.t}</small><div>${enroll(c)} <button type="button" class="cp-remove" data-remove="${c.n}">Remove</button></div></article>`).join('')}</div>`); };
  const ask = (q, opts) => open(`<h3>${q}</h3>${opts.map(([t, v]) => `<button type="button" class="btn btn-outline btn-block" data-v="${v}">${t}</button>`).join('')}`);
  let step = 0;
  $('cpFind').onclick = () => { step = 1; ask('What would you like to learn?', [['Read the Quran', 'read'], ['Memorise the Quran', 'Hifz ul Quran'], ['Understand its meaning', 'Tarjuma']]); };
  const result = n => { const c = COURSES.find(x => x.n === n); step = 0; if (c) open(`<p>We suggest</p><h3>${c.n}</h3><p>${c.d}</p>${enroll(c)}`); };
  dlg.addEventListener('click', e => {
    if (e.target === dlg || e.target.closest('.cp-x')) return dlg.close();
    const en = e.target.closest('[data-enroll]'); if (en) { preselectCourse(en.dataset.enroll); return dlg.close(); }
    const remove = e.target.closest('[data-remove]')?.dataset.remove; if (remove) { picked.delete(remove); const card = cards().find(x => x.dataset.name === remove); const cb = card?.querySelector('.cp-pick'); if (cb) cb.checked = false; apply(); if (picked.size) $('cpCmp').click(); else dlg.close(); return; }
    const v = e.target.closest('[data-v]')?.dataset.v; if (!v) return;
    if (step === 1 && v === 'read') { step = 2; return ask('How well can the student read now?', [['Does not know the letters yet', 'Noorani Qaida'], ['Reads slowly', 'Nazra with Tajweed'], ['Reads fluently, wants to improve', 'Tajweed']]); }
    result(v);
  });
  apply();
})();
