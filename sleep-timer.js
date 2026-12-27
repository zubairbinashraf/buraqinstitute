/* =========================================================
   BURAQ INSTITUTE - sleep-timer.js
   Sleep timer for the Quran reader audio (#ayahAudio).

   - Time timers (5 min ... 3 h, or custom hours + minutes)
   - Stop at: end of this ayah / end of this surah / after N ayahs
   - Gentle volume fade-out before the audio stops (Off / 10s / 30s / 60s / 2 min)
   - Optional "count only while playing" (timer pauses together with the audio)
   - Extend (+5 / +15 min, +5 ayahs) and Cancel, live countdown ring, floating chip
   - Clock based (Date.now), so it stays accurate even if the phone throttles the page
   - Remembers your choices; EN / UR / AR text; light + dark mode
   Uses globals from script.js when present: AUDIO, ayahs, currentAyah, toast, audioStatus.
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const audio = document.getElementById('ayahAudio');
  const btn = document.getElementById('sleepBtn');
  if (!audio || !btn) return;

  /* ---------- text (EN / UR / AR) ---------- */
  const TXT = {
    en: {
      btn: 'Sleep Timer', title: 'Sleep Timer', sec1: 'Stop after', custom: 'Custom', hrs: 'hours', min: 'minutes', start: 'Start',
      sec2: 'Or stop at', endAyah: 'End of this ayah', endSurah: 'End of this surah', afterN: 'After', ayahsW: 'ayahs',
      sec3: 'Options', fade: 'Fade out volume', fadeSub: 'Volume lowers gently before the audio stops', off: 'Off',
      playOnly: 'Count only while playing', playOnlySub: 'The timer waits while the audio is paused',
      cancel: 'Cancel timer', ext5: '+5 min', ext15: '+15 min', ext5a: '+5 ayahs', close: 'Close',
      idle: 'No timer', tap: 'Tap to set', stopsIn: 'until audio stops', ayLeft: 'ayahs left', afterAyah: 'after this ayah', atSurah: 'at end of surah',
      done: 'Audio stopped by the sleep timer.', set: 'Sleep timer set', fading: 'Fading out...', waiting: 'timer paused (audio paused)',
      note: 'Tip: some phones (iPhone) do not allow volume fade, the audio then stops directly. For full-surah qaris, "after N ayahs" stops at the end of the surah.',
      s: 's', m: 'min', h: 'h', surahNote: 'Full-surah reciter: stops at the end of the surah.'
    },
    ur: {
      btn: 'سلیپ ٹائمر', title: 'سلیپ ٹائمر', sec1: 'اتنی دیر بعد بند کریں', custom: 'اپنی مرضی', hrs: 'گھنٹے', min: 'منٹ', start: 'شروع کریں',
      sec2: 'یا یہاں بند کریں', endAyah: 'اس آیت کے آخر پر', endSurah: 'اس سورت کے آخر پر', afterN: 'اتنی آیات کے بعد', ayahsW: 'آیات',
      sec3: 'آپشنز', fade: 'آواز آہستہ آہستہ کم کریں', fadeSub: 'آڈیو رکنے سے پہلے آواز نرمی سے کم ہوگی', off: 'بند',
      playOnly: 'صرف چلتے وقت گنیں', playOnlySub: 'آڈیو رکنے پر ٹائمر بھی رک جائے گا',
      cancel: 'ٹائمر ختم کریں', ext5: '+5 منٹ', ext15: '+15 منٹ', ext5a: '+5 آیات', close: 'بند کریں',
      idle: 'ٹائمر نہیں لگا', tap: 'لگانے کے لیے ٹیپ کریں', stopsIn: 'آڈیو بند ہونے میں', ayLeft: 'آیات باقی', afterAyah: 'اس آیت کے بعد', atSurah: 'سورت کے آخر پر',
      done: 'سلیپ ٹائمر نے آڈیو بند کر دی۔', set: 'سلیپ ٹائمر لگ گیا', fading: 'آواز کم ہو رہی ہے...', waiting: 'ٹائمر رکا ہوا ہے (آڈیو رکی ہے)',
      note: 'نوٹ: بعض فونز (آئی فون) میں آواز آہستہ کم نہیں ہوتی، آڈیو سیدھی بند ہو جاتی ہے۔ مکمل سورت والے قاری میں "اتنی آیات کے بعد" سورت کے آخر پر رکتا ہے۔',
      s: 'سیکنڈ', m: 'منٹ', h: 'گھنٹہ', surahNote: 'مکمل سورت والا قاری: سورت کے آخر پر رکے گا۔'
    },
    ar: {
      btn: 'مؤقّت النوم', title: 'مؤقّت النوم', sec1: 'إيقاف بعد', custom: 'مخصص', hrs: 'ساعات', min: 'دقائق', start: 'ابدأ',
      sec2: 'أو أوقف عند', endAyah: 'نهاية هذه الآية', endSurah: 'نهاية هذه السورة', afterN: 'بعد', ayahsW: 'آيات',
      sec3: 'خيارات', fade: 'خفض الصوت تدريجيًا', fadeSub: 'ينخفض الصوت بلطف قبل توقف التلاوة', off: 'إيقاف',
      playOnly: 'العدّ أثناء التشغيل فقط', playOnlySub: 'يتوقف المؤقّت عند إيقاف الصوت مؤقتًا',
      cancel: 'إلغاء المؤقّت', ext5: '+5 دقائق', ext15: '+15 دقيقة', ext5a: '+5 آيات', close: 'إغلاق',
      idle: 'لا يوجد مؤقّت', tap: 'اضغط للضبط', stopsIn: 'حتى يتوقف الصوت', ayLeft: 'آيات متبقية', afterAyah: 'بعد هذه الآية', atSurah: 'عند نهاية السورة',
      done: 'أوقف مؤقّت النوم التلاوة.', set: 'تم ضبط مؤقّت النوم', fading: 'جارٍ خفض الصوت...', waiting: 'المؤقّت متوقف (الصوت متوقف)',
      note: 'ملاحظة: بعض الهواتف (آيفون) لا تسمح بخفض الصوت تدريجيًا فيتوقف مباشرة. مع القرّاء الذين يتلون السورة كاملة يتوقف عند نهاية السورة.',
      s: 'ث', m: 'د', h: 'س', surahNote: 'قارئ السورة الكاملة: يتوقف عند نهاية السورة.'
    }
  };
  const lang = () => (TXT[document.documentElement.lang] ? document.documentElement.lang : 'en');
  const t = k => TXT[lang()][k] || TXT.en[k] || k;

  /* ---------- saved options ---------- */
  const KEY = 'buraq_sleep_v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ fade: opts.fade, playOnly: opts.playOnly, last: opts.last, n: opts.n, st: snapshot() })); } catch (e) {} };
  const saved = load();
  const opts = { fade: saved.fade != null ? saved.fade : 30, playOnly: !!saved.playOnly, last: saved.last || 30, n: saved.n || 10 };

  /* ---------- timer state ---------- */
  // mode: null | 'time' | 'ayah' | 'surah' | 'count'
  const S = { mode: null, remain: 0, total: 0, countLeft: 0, countTotal: 0, last: 0, baseVol: null, fading: false };
  function snapshot() { return S.mode ? { mode: S.mode, remain: S.remain, total: S.total, countLeft: S.countLeft, countTotal: S.countTotal, at: Date.now() } : null; }
  let tick = null;

  /* ---------- helpers ---------- */
  const say = msg => { try { if (typeof toast === 'function') return toast(msg); } catch (e) {} try { if (typeof audioStatus === 'function') audioStatus(msg); } catch (e) {} };
  const fmt = ms => {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    const p = n => String(n).padStart(2, '0');
    return h ? `${h}:${p(m)}:${p(x)}` : `${p(m)}:${p(x)}`;
  };
  const isSurahAudio = () => { try { return AUDIO.mode === 'surah'; } catch (e) { return false; } };
  const atLastAyahOfSurah = () => {
    try { const cur = ayahs[currentAyah], nxt = ayahs[currentAyah + 1]; return !nxt || (cur && nxt.sNum !== cur.sNum); } catch (e) { return true; }
  };
  const restoreVolume = () => { if (S.baseVol != null) { try { audio.volume = S.baseVol; } catch (e) {} } S.baseVol = null; S.fading = false; };

  /* ---------- panel (built once) ---------- */
  const backdrop = document.createElement('div'); backdrop.className = 'sl-backdrop';
  const panel = document.createElement('section');
  panel.className = 'sl-panel'; panel.id = 'slPanel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'slTitle');
  const PRESETS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180];
  const presetLabel = m => (m >= 60 ? (m / 60) + ' ' + t('h') : m + ' ' + t('m'));
  panel.innerHTML = `
    <div class="sl-head"><i class="fa-solid fa-moon" aria-hidden="true"></i><h3 id="slTitle" data-k="title"></h3><button type="button" class="sl-x" id="slClose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
    <div class="sl-body">
      <div class="sl-ring" aria-live="off">
        <svg viewBox="0 0 168 168" aria-hidden="true"><circle class="trk" cx="84" cy="84" r="76"></circle><circle class="bar" id="slBar" cx="84" cy="84" r="76" stroke-dasharray="477.5" stroke-dashoffset="477.5"></circle></svg>
        <div class="mid"><div class="big" id="slBig">--:--</div><div class="small" id="slSmall"></div></div>
      </div>
      <div class="sl-actions" id="slRun" hidden>
        <button type="button" class="sl-sub" id="slE1"></button>
        <button type="button" class="sl-sub" id="slE2"></button>
        <button type="button" class="sl-sub danger" id="slCancel"><i class="fa-solid fa-ban"></i> <span data-k="cancel"></span></button>
      </div>
      <div class="sl-sec"><h4 data-k="sec1"></h4>
        <div class="sl-chips" id="slPresets">${PRESETS.map(m => `<button type="button" class="sl-chip" data-min="${m}"></button>`).join('')}</div>
        <div class="sl-custom" style="margin-top:10px"><b data-k="custom" style="font-size:.88rem"></b>
          <input type="number" id="slH" min="0" max="12" value="0" inputmode="numeric" aria-label="hours"><span data-k="hrs"></span>
          <input type="number" id="slM" min="0" max="59" value="30" inputmode="numeric" aria-label="minutes"><span data-k="min"></span>
          <button type="button" class="sl-go" id="slStart" data-k="start"></button></div>
      </div>
      <div class="sl-sec"><h4 data-k="sec2"></h4>
        <div class="sl-chips">
          <button type="button" class="sl-chip" id="slAyah" data-k="endAyah"></button>
          <button type="button" class="sl-chip" id="slSurah" data-k="endSurah"></button>
        </div>
        <div class="sl-custom" style="margin-top:10px"><b data-k="afterN" style="font-size:.88rem"></b>
          <input type="number" id="slN" min="1" max="300" value="10" inputmode="numeric" aria-label="ayahs"><span data-k="ayahsW"></span>
          <button type="button" class="sl-go" id="slStartN" data-k="start"></button></div>
      </div>
      <div class="sl-sec"><h4 data-k="sec3"></h4>
        <div class="sl-row"><div><b data-k="fade"></b><small data-k="fadeSub"></small></div>
          <select id="slFade" aria-label="Fade"><option value="0"></option><option value="10">10 ${'s'}</option><option value="30">30 s</option><option value="60">60 s</option><option value="120">2 min</option></select></div>
        <div class="sl-row"><div><b data-k="playOnly"></b><small data-k="playOnlySub"></small></div>
          <label class="sl-switch"><input type="checkbox" id="slPlayOnly"><i></i></label></div>
      </div>
      <p class="sl-note" data-k="note"></p>
    </div>`;
  document.body.appendChild(backdrop); document.body.appendChild(panel);

  const chip = document.createElement('div');
  chip.className = 'sl-chipfloat'; chip.setAttribute('role', 'status');
  chip.innerHTML = '<i class="fa-solid fa-moon" aria-hidden="true"></i><span class="t" id="slChipT">--:--</span><button type="button" id="slChipPlus"></button>';
  document.body.appendChild(chip);

  const el = id => document.getElementById(id);
  const BAR = 2 * Math.PI * 76;

  function applyLang() {
    const L = lang();
    panel.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
    panel.querySelectorAll('[data-k]').forEach(n => { n.textContent = t(n.dataset.k); });
    // the cancel button keeps its icon
    el('slCancel').innerHTML = '<i class="fa-solid fa-ban"></i> <span>' + t('cancel') + '</span>';
    panel.querySelectorAll('#slPresets .sl-chip').forEach(b => { b.textContent = presetLabel(+b.dataset.min); });
    const f = el('slFade'); f.options[0].textContent = t('off');
    [...f.options].forEach((o, i) => { if (i) o.textContent = ({ 10: '10 ', 30: '30 ', 60: '60 ', 120: '2 ' }[o.value]) + (o.value === '120' ? t('m') : t('s')); });
    btn.querySelector('.sl-label').textContent = t('btn');
    el('slChipPlus').textContent = t('ext5');
    paint();
  }

  /* ---------- paint ---------- */
  function paint() {
    const on = !!S.mode;
    btn.classList.toggle('on', on);
    const left = el('sleepLeft');
    el('slRun').hidden = !on;
    panel.querySelectorAll('#slPresets .sl-chip').forEach(b => b.classList.toggle('sel', on && S.mode === 'time' && +b.dataset.min === Math.round(S.total / 60000)));
    el('slAyah').classList.toggle('sel', S.mode === 'ayah');
    el('slSurah').classList.toggle('sel', S.mode === 'surah');
    let big = '--:--', small = t('idle'), frac = 0, chipT = '';
    if (S.mode === 'time') {
      big = fmt(S.remain); frac = S.total ? S.remain / S.total : 0;
      small = S.fading ? t('fading') : (opts.playOnly && audio.paused ? t('waiting') : t('stopsIn')); chipT = fmt(S.remain);
      el('slE1').textContent = t('ext5'); el('slE2').textContent = t('ext15'); el('slE2').hidden = false;
    } else if (S.mode === 'count') {
      big = String(S.countLeft); frac = S.countTotal ? S.countLeft / S.countTotal : 0; small = isSurahAudio() ? t('atSurah') : t('ayLeft'); chipT = S.countLeft + ' ' + t('ayahsW');
      el('slE1').textContent = t('ext5a'); el('slE2').hidden = true;
    } else if (S.mode === 'ayah') {
      big = '1'; frac = 1; small = t('afterAyah'); chipT = t('afterAyah'); el('slE1').hidden = true; el('slE2').hidden = true;
    } else if (S.mode === 'surah') {
      big = '∞'; frac = 1; small = t('atSurah'); chipT = t('atSurah'); el('slE1').hidden = true; el('slE2').hidden = true;
    }
    if (S.mode === 'time' || S.mode === 'count') el('slE1').hidden = false;
    el('slBig').textContent = big; el('slSmall').textContent = small;
    el('slBar').style.strokeDashoffset = String(BAR * (1 - Math.max(0, Math.min(1, frac))));
    if (on) { left.hidden = false; left.textContent = chipT; } else { left.hidden = true; }
    const sub = el('sleepSub'); if (sub) sub.textContent = on ? small : t('tap');
    btn.style.setProperty('--p', (on ? Math.max(0, Math.min(1, frac)) * 100 : 0) + '%');
    chip.classList.toggle('show', on && !panel.classList.contains('open'));
    chip.classList.toggle('fading', !!S.fading);
    el('slChipT').textContent = chipT;
    el('slChipPlus').hidden = !(S.mode === 'time' || S.mode === 'count');
    el('slChipPlus').textContent = S.mode === 'count' ? t('ext5a') : t('ext5');
  }

  /* ---------- engine ---------- */
  function ensureTick() { if (!tick) { S.last = Date.now(); tick = setInterval(onTick, 250); } }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  function onTick() {
    const now = Date.now(), dt = now - S.last; S.last = now;
    if (S.mode !== 'time') { paint(); return; }
    if (!opts.playOnly || !audio.paused) S.remain -= dt;
    const fadeMs = opts.fade * 1000;
    if (fadeMs > 0 && S.remain <= fadeMs && !audio.paused) {
      if (S.baseVol == null) S.baseVol = audio.volume;
      S.fading = true;
      try { audio.volume = Math.max(0, S.baseVol * Math.max(0, S.remain) / fadeMs); } catch (e) {}
    } else if (S.fading && S.remain > fadeMs) { restoreVolume(); }
    if (S.remain <= 0) { finish(); return; }
    paint();
  }

  function finish() {
    try { AUDIO.internalPause = true; } catch (e) {}
    audio.pause();
    setTimeout(() => { try { AUDIO.internalPause = false; } catch (e) {} }, 50);
    try { AUDIO.wantPlay = false; } catch (e) {}
    restoreVolume();
    clear(false);
    say(t('done'));
    try { audioStatus(t('done')); } catch (e) {}
  }

  function clear(restore = true) {
    if (restore) restoreVolume();
    S.mode = null; S.remain = S.total = S.countLeft = S.countTotal = 0;
    stopTick(); save(); paint();
  }

  function startTime(min) {
    min = Math.round(min);
    if (!(min >= 1)) return;
    restoreVolume();
    S.mode = 'time'; S.total = S.remain = min * 60000; opts.last = min; ensureTick(); save(); paint();
    say(t('set') + ': ' + (min >= 60 ? Math.floor(min / 60) + ' ' + t('h') + (min % 60 ? ' ' + (min % 60) + ' ' + t('m') : '') : min + ' ' + t('m')));
  }
  function startMode(mode, n) {
    restoreVolume();
    S.mode = mode; S.remain = S.total = 0;
    if (mode === 'count') { S.countLeft = S.countTotal = n; opts.n = n; }
    ensureTick(); save(); paint();
    say(t('set'));
    try { if (isSurahAudio() && mode !== 'surah') audioStatus(t('surahNote')); } catch (e) {}
  }

  // Ayah / surah based stops: run before the page's own "ended" handler so the next ayah does not start.
  audio.addEventListener('ended', e => {
    if (!S.mode || S.mode === 'time') return;
    let stop = false;
    if (isSurahAudio()) stop = true;                       // full-surah file just finished
    else if (S.mode === 'ayah') stop = true;
    else if (S.mode === 'surah') stop = atLastAyahOfSurah();
    else if (S.mode === 'count') { S.countLeft--; stop = S.countLeft <= 0; }
    if (stop) {
      e.stopImmediatePropagation();
      try { AUDIO.wantPlay = false; } catch (er) {}
      clear(); say(t('done'));
      try { audioStatus(t('done')); } catch (er) {}
    } else paint();
  }, true);

  /* ---------- panel behaviour ---------- */
  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    el('slFade').value = String(opts.fade); el('slPlayOnly').checked = opts.playOnly; el('slN').value = opts.n;
    const m = opts.last || 30; el('slH').value = Math.floor(m / 60); el('slM').value = m % 60 || (m >= 60 ? 0 : m);
    applyLang();
    backdrop.classList.add('open'); panel.classList.add('open'); chip.classList.remove('show');
    setTimeout(() => el('slClose').focus(), 30);
  }
  function close() {
    backdrop.classList.remove('open'); panel.classList.remove('open'); paint();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  btn.addEventListener('click', open);
  backdrop.addEventListener('click', close);
  el('slClose').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });

  el('slPresets').addEventListener('click', e => { const b = e.target.closest('.sl-chip'); if (b) { startTime(+b.dataset.min); } });
  el('slStart').addEventListener('click', () => {
    const h = Math.max(0, Math.min(12, parseInt(el('slH').value, 10) || 0)), m = Math.max(0, Math.min(59, parseInt(el('slM').value, 10) || 0));
    startTime(h * 60 + m);
  });
  el('slAyah').addEventListener('click', () => startMode('ayah'));
  el('slSurah').addEventListener('click', () => startMode('surah'));
  el('slStartN').addEventListener('click', () => startMode('count', Math.max(1, Math.min(300, parseInt(el('slN').value, 10) || 10))));
  el('slFade').addEventListener('change', e => { opts.fade = +e.target.value; if (!opts.fade) restoreVolume(); save(); });
  el('slPlayOnly').addEventListener('change', e => { opts.playOnly = e.target.checked; save(); paint(); });
  el('slE1').addEventListener('click', () => extend(5));
  el('slE2').addEventListener('click', () => extend(15));
  el('slChipPlus').addEventListener('click', () => extend(5));
  el('slCancel').addEventListener('click', () => clear());
  function extend(n) {
    if (S.mode === 'time') { S.remain += n * 60000; S.total = Math.max(S.total, S.remain); if (S.remain > opts.fade * 1000) restoreVolume(); }
    else if (S.mode === 'count') { S.countLeft += n; S.countTotal = Math.max(S.countTotal, S.countLeft); }
    save(); paint();
  }

  // Page hidden / shown: the clock keeps the truth, so just catch up straight away.
  document.addEventListener('visibilitychange', () => { if (tick) onTick(); });
  // If the person plays something new (another surah/qari) while fading, bring the volume back.
  audio.addEventListener('play', () => { if (S.fading && S.remain > opts.fade * 1000) restoreVolume(); });
  // Language switch
  new MutationObserver(applyLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  // Restore a timer that was running before a reload
  (function restore() {
    const st = saved.st; if (!st || !st.mode) return;
    if (st.mode === 'time') {
      let rem = st.remain; if (!opts.playOnly) rem -= Date.now() - st.at;
      if (rem <= 1000) return;
      S.mode = 'time'; S.remain = rem; S.total = st.total;
    } else if (st.mode === 'count') { S.mode = 'count'; S.countLeft = st.countLeft; S.countTotal = st.countTotal; }
    else { S.mode = st.mode; }
    ensureTick();
  })();

  applyLang();
  window.BuraqSleepTimer = { open, close, cancel: () => clear(), state: () => ({ ...S }) };
})();
