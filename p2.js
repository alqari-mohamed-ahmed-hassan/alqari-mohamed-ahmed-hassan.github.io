/* p2.js — player upgrades for the alqari site (v1)
   Adds: mini player, MediaSession (lock screen / bluetooth / car), resume at the second,
   share at the second, sleep timer, A-B repeat, speed, Uthmani text, khatma, accessibility. */
(function () {
  'use strict';
  if (window.__p2) return;
  window.__p2 = 1;

  var LS = window.localStorage;
  var A = (typeof GA !== 'undefined') ? GA : null;
  if (!A) return;

  function G(id) { return document.getElementById(id); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(s) { s = Math.floor(s || 0); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? h + ':' + pad2(m) + ':' + pad2(x) : m + ':' + pad2(x); }
  function AR(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function ls(k, d) { try { var v = LS.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function ss(k, v) { try { LS.setItem(k, v); } catch (e) {} }
  function js(k, d) { try { var v = JSON.parse(ls(k, 'null')); return v == null ? d : v; } catch (e) { return d; } }
  function E(s) {
    if (typeof esc === 'function') { try { return esc(s); } catch (e) {} }
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function say(m, keep) { if (typeof toast === 'function') { try { toast(m, keep); return; } catch (e) {} } }
  function redraw() { if (typeof draw === 'function') { try { draw(); } catch (e) {} } }
  function name() { return (typeof NAME === 'string') ? NAME : 'القارئ محمد أحمد حسن'; }

  /* ---------- current item ---------- */
  function item() {
    try {
      if (typeof GK === 'undefined' || GK == null) return null;
      var arr = (D && D.sections && D.sections[GK]) || [];
      var x = arr[GI];
      if (!x || !x.url) return null;
      return { k: GK, i: GI, x: x };
    } catch (e) { return null; }
  }
  var cur = null;

  /* ---------- positions (resume) ---------- */
  var POSK = 'p2pos';
  function posAll() { return js(POSK, {}); }
  function posKey(it) { return it.k + '|' + it.x.url; }
  function posGet(it) { return posAll()[posKey(it)] || null; }
  function posDel(it) { var all = posAll(); delete all[posKey(it)]; try { LS.setItem(POSK, JSON.stringify(all)); } catch (e) {} }
  function posSet(it, t, d) {
    if (!it || !(t > 3)) return;
    var all = posAll();
    all[posKey(it)] = { t: Math.round(t), d: Math.round(d || 0), ts: Date.now() };
    var keys = Object.keys(all);
    if (keys.length > 90) {
      keys.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); });
      for (var i = 0; i < keys.length - 90; i++) delete all[keys[i]];
    }
    try { LS.setItem(POSK, JSON.stringify(all)); } catch (e) {}
  }

  /* ---------- URL time (?t=) ---------- */
  function urlT() {
    try {
      var v = new URLSearchParams(location.search).get('t');
      if (v == null) return null;
      var n = parseInt(v, 10);
      return (isFinite(n) && n >= 0) ? n : null;
    } catch (e) { return null; }
  }
  function clearUrlT() {
    try {
      var u = new URL(location.href); u.searchParams.delete('t');
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
    } catch (e) {}
  }

  /* ---------- speed ---------- */
  var SPD = [1, 1.25, 1.5, 0.75, 2];
  function spd() { var v = parseFloat(ls('p2spd', '1')); return isFinite(v) && v > 0 ? v : 1; }
  function applySpeed() { try { A.playbackRate = spd(); A.preservesPitch = true; A.mozPreservesPitch = true; A.webkitPreservesPitch = true; } catch (e) {} }

  /* ---------- sleep timer ---------- */
  var slp = { at: 0, mode: '', tick: null };
  function sleepClear() {
    slp.at = 0; slp.mode = '';
    if (slp.tick) { clearInterval(slp.tick); slp.tick = null; }
    var b = G('pl2sl'); if (b) { b.classList.remove('on'); b.textContent = '⏱'; b.title = 'مؤقت النوم'; }
  }
  function sleepSet(min) {
    sleepClear();
    if (!min) { say('المؤقت اتلغى'); return; }
    if (min === 'end') {
      slp.mode = 'end';
      var b0 = G('pl2sl'); if (b0) { b0.classList.add('on'); b0.textContent = '⏱ نهاية'; }
      say('هيوقف بعد نهاية التلاوة الحالية');
      return;
    }
    slp.mode = 'min'; slp.at = Date.now() + min * 60000;
    var b = G('pl2sl'); if (b) { b.classList.add('on'); }
    slp.tick = setInterval(function () {
      var left = Math.max(0, Math.round((slp.at - Date.now()) / 1000));
      var bb = G('pl2sl');
      if (bb) { bb.textContent = '⏱ ' + fmt(left); bb.title = 'فاضل ' + fmt(left); }
      if (left <= 0) { sleepClear(); try { A.pause(); } catch (e) {} say('المؤقت خلص — وقفت التلاوة'); }
    }, 1000);
    say('هتوقف بعد ' + min + ' دقيقة');
  }

  /* ---------- A-B repeat ---------- */
  var ab = { a: null, b: null, count: 0, done: 0, lock: 0 };
  function abPaint() {
    var b = G('pl2ab');
    if (!b) return;
    if (ab.a == null) { b.classList.remove('on'); b.textContent = 'أ‑ب'; b.title = 'تكرار مقطع'; }
    else if (ab.b == null) { b.classList.add('on'); b.textContent = 'أ ' + fmt(ab.a); b.title = 'دوس عند آخر المقطع'; }
    else {
      b.classList.add('on');
      b.textContent = fmt(ab.a) + '‑' + fmt(ab.b) + ' ×' + (ab.count ? ab.count : '∞');
      b.title = 'تكرار شغال — دوس تغيّري العدد';
    }
  }
  function abReset(msg) {
    ab.a = null; ab.b = null; ab.count = 0; ab.done = 0; ab.lock = 0;
    abPaint();
    if (msg) say(msg);
  }
  function abSheet() {
    var h = '<p class="p2hint">المقطع من ' + fmt(ab.a) + ' لـ ' + fmt(ab.b) + ' — يتكرر كام مرة؟</p>' +
      '<div class="p2row">' +
      [2, 3, 5, 10].map(function (n) { return '<button class="bw" onclick="p2AbCount(' + n + ')">' + n + ' مرات</button>'; }).join('') +
      '</div><div class="p2row">' +
      '<button class="bw" onclick="p2AbCount(0)">بلا نهاية</button>' +
      '<button class="bw" onclick="p2AbClear()">إلغاء التكرار</button>' +
      '</div><p class="p2hint">دوس «أ‑ب» في المشغل في أي وقت تغيّر العدد أو تلغي.</p>';
    sheet('تكرار المقطع', h);
  }
  window.p2AbCount = function (n) {
    ab.count = n || 0; ab.done = 0;
    closeSheet(); abPaint();
    say(n ? ('هيتكرر ' + n + ' مرات') : 'هيتكرر بلا نهاية');
  };
  window.p2AbClear = function () { closeSheet(); abReset('تكرار المقطع اتلغى'); };
  function abTap() {
    if (ab.a == null) {
      ab.a = Math.floor(A.currentTime || 0);
      say('أ = ' + fmt(ab.a) + '. شغّل لحد آخر المقطع وبعدها اضغط أ‑ب تاني');
      abPaint();
      return;
    }
    if (ab.b == null) {
      if ((A.currentTime || 0) <= ab.a + 2) { say('لازم تكون بعد نقطة البداية بثانيتين على الأقل'); return; }
      ab.b = Math.floor(A.currentTime || 0);
      ab.count = 0; ab.done = 0;
      ab.lock = 1; setTimeout(function () { ab.lock = 0; }, 600);
      try { A.currentTime = ab.a; } catch (e) {}
      abPaint();
      abSheet();
      return;
    }
    abSheet();
  }

  /* ---------- MediaSession ---------- */
  function abs(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
  function art(x) {
    var a = [];
    var t = x.th || '';
    if (t) a.push({ src: abs(t), sizes: '512x512', type: /\.png$/i.test(t) ? 'image/png' : 'image/jpeg' });
    a.push({ src: abs('icon-512.png'), sizes: '512x512', type: 'image/png' });
    a.push({ src: abs('icon.svg'), sizes: 'any', type: 'image/svg+xml' });
    return a;
  }
  function msMeta(x) {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: x.title || name(),
        artist: name(),
        album: 'القرآن الكريم',
        artwork: art(x)
      });
    } catch (e) {}
  }
  function msPos() {
    if (!('mediaSession' in navigator) || !navigator.mediaSession.setPositionState) return;
    try {
      var d = A.duration;
      if (!isFinite(d) || d <= 0) return;
      navigator.mediaSession.setPositionState({
        duration: d,
        playbackRate: A.playbackRate || 1,
        position: Math.min(Math.max(0, A.currentTime || 0), d)
      });
    } catch (e) {}
  }
  function msState() {
    if (!('mediaSession' in navigator)) return;
    try { navigator.mediaSession.playbackState = A.paused ? 'paused' : 'playing'; } catch (e) {}
  }
  function neighbor(step) {
    try {
      var arr = (D.sections[cur.k] || []);
      if (!arr.length) return null;
      var idx = (typeof ord === 'function') ? ord(cur.k, arr) : arr.map(function (_, i) { return i; });
      var p = idx.indexOf(cur.i);
      if (p < 0) return null;
      var n = idx[(p + step + idx.length) % idx.length];
      return { i: n, x: arr[n] };
    } catch (e) { return null; }
  }
  function jump(step) {
    var nx = neighbor(step);
    if (!nx) return;
    try { gpPlay(cur.k, nx.i); } catch (e) {}
  }
  function msHandlers() {
    if (!('mediaSession' in navigator)) return;
    var ms = navigator.mediaSession;
    var h = function (a, f) { try { ms.setActionHandler(a, f); } catch (e) {} };
    h('play', function () { A.play().catch(function () {}); });
    h('pause', function () { try { A.pause(); } catch (e) {} });
    h('stop', function () { try { if (typeof gpStop === 'function') gpStop(); } catch (e) {} });
    h('seekbackward', function (d) { A.currentTime = Math.max(0, (A.currentTime || 0) - ((d && d.seekOffset) || 15)); });
    h('seekforward', function (d) { A.currentTime = Math.min(A.duration || 1e9, (A.currentTime || 0) + ((d && d.seekOffset) || 15)); });
    h('seekto', function (d) { if (d && d.seekTime != null) A.currentTime = d.seekTime; if (d && d.fastSeek && A.fastSeek) try { A.fastSeek(d.seekTime); } catch (e) {} });
    h('nexttrack', function () { jump(1); });
    h('previoustrack', function () { jump(-1); });
  }

  /* ---------- bar ---------- */
  var dragging = false;
  function bbtn(id, txt, label, cls) {
    return '<button id="' + id + '" type="button" class="pl2b ' + (cls || '') + '" aria-label="' + label + '">' + txt + '</button>';
  }
  function buildBar() {
    var b = G('pl2');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'pl2'; b.className = 'pl2';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'مشغل التلاوة');
    b.innerHTML =
      '<div class="pl2h"><span class="pl2t" id="pl2t">—</span><span class="pl2tm" id="pl2tm">0:00 / 0:00</span>' +
      '<button id="pl2x" type="button" class="pl2x" aria-label="إغلاق المشغل">✕</button></div>' +
      '<input id="pl2s" class="pl2s" type="range" min="0" max="1000" step="1" value="0" aria-label="موضع التشغيل">' +
      '<div class="pl2r">' +
      bbtn('pl2b15', '↺', 'رجوع ١٥ ثانية') +
      bbtn('pl2pp', '⏸', 'تشغيل أو إيقاف') +
      bbtn('pl2f15', '↻', 'تقديم ١٥ ثانية') +
      bbtn('pl2sp', '1×', 'سرعة التلاوة', 'wide') +
      bbtn('pl2ab', 'أ‑ب', 'تكرار مقطع', 'wide') +
      bbtn('pl2sl', '⏱', 'مؤقت النوم') +
      bbtn('pl2tx', '📖', 'نص السورة') +
      bbtn('pl2sh', '↗', 'مشاركة من نفس اللحظة') +
      '</div>' +
      '<button id="pl2rs" type="button" class="pl2rs" hidden>ابدأي من الأول</button>';
    document.body.appendChild(b);

    G('pl2x').addEventListener('click', function () { try { gpStop(); } catch (e) {} });
    G('pl2pp').addEventListener('click', function () { if (A.paused) A.play().catch(function () {}); else A.pause(); });
    G('pl2b15').addEventListener('click', function () { A.currentTime = Math.max(0, (A.currentTime || 0) - 15); });
    G('pl2f15').addEventListener('click', function () { A.currentTime = Math.min(A.duration || 1e9, (A.currentTime || 0) + 15); });
    G('pl2sp').addEventListener('click', function () {
      var i = SPD.indexOf(spd()); var n = SPD[(i + 1) % SPD.length];
      ss('p2spd', String(n)); applySpeed(); paintSpeed(); say('سرعة التلاوة ' + n + '×');
    });
    G('pl2ab').addEventListener('click', abTap);
    G('pl2sl').addEventListener('click', sleepSheet);
    G('pl2tx').addEventListener('click', openText);
    G('pl2sh').addEventListener('click', shareAt);
    G('pl2rs').addEventListener('click', function () { A.currentTime = 0; G('pl2rs').hidden = true; say('بدأنا من الأول'); });
    var s = G('pl2s');
    s.addEventListener('input', function () { dragging = true; var d = A.duration || 0; if (d) { var t = d * (+s.value / 1000); var tm = G('pl2tm'); if (tm) tm.textContent = fmt(t) + ' / ' + fmt(d); } });
    s.addEventListener('change', function () { dragging = false; var d = A.duration || 0; if (d) { A.currentTime = d * (+s.value / 1000); } });
    return b;
  }
  function paintSpeed() { var b = G('pl2sp'); if (b) { b.textContent = spd() + '×'; b.title = 'سرعة التلاوة'; } }
  function paintPP() {
    var b = G('pl2pp'); if (!b) return;
    b.textContent = A.paused ? '▶' : '⏸';
    b.setAttribute('aria-label', A.paused ? 'تشغيل' : 'إيقاف مؤقت');
  }
  function paintTime() {
    var tm = G('pl2tm'), s = G('pl2s');
    var d = A.duration, c = A.currentTime || 0;
    if (tm) tm.textContent = fmt(c) + ' / ' + (isFinite(d) ? fmt(d) : '—');
    if (s && !dragging && isFinite(d) && d > 0) s.value = String(Math.round(c / d * 1000));
  }
  function showBar(it) {
    buildBar();
    document.body.classList.add('p2on');
    var t = G('pl2t'); if (t) { t.textContent = (it && it.x && it.x.title) || name(); t.title = t.textContent; }
    var tx = G('pl2tx'); if (tx) tx.style.opacity = surahOf((it && it.x && it.x.title) || '') ? '1' : '.35';
    paintSpeed(); paintPP(); paintTime();
  }
  function hideBar() {
    document.body.classList.remove('p2on');
    var rs = G('pl2rs'); if (rs) rs.hidden = true;
  }

  /* ---------- resume on load ---------- */
  var restoredFor = '';
  function restore() {
    if (!cur) return;
    var key = posKey(cur);
    if (restoredFor === key) return;
    var d = A.duration;
    if (!isFinite(d) || d <= 0) return;
    restoredFor = key;
    var q = urlT();
    var target = 0, fromLink = false;
    if (q != null && q > 0 && q < d - 2) { target = q; fromLink = true; }
    else {
      var p = posGet(cur);
      if (p && p.t > 5 && p.t < d - 5) target = p.t;
    }
    window.__p2restore = { t: target, fromLink: fromLink, at: Date.now(), d: Math.round(d) };
    if (target > 0) {
      try { A.currentTime = target; } catch (e) {}
      if (!fromLink) {
        var rs = G('pl2rs'); if (rs) { rs.hidden = false; clearTimeout(rs._t); rs._t = setTimeout(function () { rs.hidden = true; }, 9000); }
        say('كمّلنا من ' + fmt(target));
      } else {
        say('بنبدأ من ' + fmt(target));
        clearUrlT();
      }
    }
  }

  /* ---------- share ---------- */
  function shareAt() {
    if (!cur) return;
    var t = Math.floor(A.currentTime || 0);
    var u = new URL(location.origin + location.pathname);
    if (t > 3) u.search = '?t=' + t;
    u.hash = cur.k + '/' + cur.i;
    var title = cur.x.title || name();
    var txt = t > 3 ? ('اسمع من ' + fmt(t)) : '';
    if (typeof shGo === 'function') { try { shGo(title, txt, u.href); return; } catch (e) {} }
    try { navigator.clipboard.writeText(u.href).then(function () { say('تم نسخ الرابط'); }); } catch (e) {}
  }

  /* ---------- sheets ---------- */
  function closeSheet() { var o = G('p2ov'); if (o) o.remove(); }
  function sheet(title, html, white) {
    closeSheet();
    var o = document.createElement('div');
    o.id = 'p2ov'; o.className = 'p2ov';
    o.innerHTML = '<div class="p2mb' + (white ? ' p2w' : '') + '" role="dialog" aria-modal="true" aria-label="' + E(title) + '">' +
      '<div class="p2mh"><h3>' + E(title) + '</h3><button type="button" class="p2mx" aria-label="إغلاق">✕</button></div>' +
      '<div class="p2mc">' + html + '</div></div>';
    o.addEventListener('click', function (e) { if (e.target === o) closeSheet(); });
    o.querySelector('.p2mx').addEventListener('click', closeSheet);
    document.body.appendChild(o);
    return o;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  function sleepSheet() {
    var h = '<p class="p2hint">التلاوة هتوقف لوحدها بعد المدة اللي تختاريها.</p><div class="p2row">' +
      [10, 20, 30, 45, 60].map(function (m) { return '<button class="bw" onclick="p2Sleep(' + m + ')">' + m + ' دقيقة</button>'; }).join('') +
      '</div><div class="p2row"><button class="bw" onclick="p2Sleep(\'end\')">نهاية التلاوة</button>' +
      '<button class="bw" onclick="p2Sleep(0)">إلغاء المؤقت</button></div>';
    sheet('مؤقت النوم', h);
  }

  /* ---------- Quran text ---------- */
  var QP = null, QT = null;
  function quran() {
    if (QT) return Promise.resolve(QT);
    if (QP) return QP;
    QP = fetch('quran.json?v=1').then(function (r) { if (!r.ok) throw new Error('x'); return r.json(); })
      .then(function (j) { QT = j.s; return QT; })
      .catch(function (e) { QP = null; throw e; });
    return QP;
  }
  var DIA = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
  function norm(s) {
    return String(s || '')
      .replace(DIA, '')
      .replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/\s+/g, ' ').trim();
  }
  function rangeOf(title) {
    var t = String(title || '').replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    var m = /من\s*الآي[ةه]\s*(\d+)\s*إلى\s*(?:نهاية|آخر|اخر)/.exec(t);
    if (m) return { from: +m[1] };
    m = /من\s*الآي[ةه]\s*(\d+)\s*إلى\s*الآي[ةه]\s*(\d+)/.exec(t);
    if (m) return { from: +m[1], to: +m[2] };
    m = /\((\d+)\s*[-–]\s*(\d+)\)/.exec(t);
    if (m) return { from: +m[1], to: +m[2] };
    return {};
  }
  function surahOf(title) {
    var t = norm(title);
    if (!t) return null;
    if (/جزء عم/.test(t)) return { n: 78, juz: true, from: 1, to: 0 };
    var names = (typeof MUSHAF !== 'undefined' && MUSHAF.length) ? MUSHAF : [];
    var i = t.indexOf('سوره');
    if (i < 0) return null;
    var rest = t.slice(i + 4).replace(/^\s+/, '');
    if (!rest) return null;
    var best = null;
    for (var n = 1; n <= names.length; n++) {
      var nm = norm(names[n - 1]);
      if (!nm) continue;
      if (rest.indexOf(nm) === 0 && (!best || nm.length > best.len)) best = { n: n, len: nm.length };
    }
    if (!best) return null;
    var r = rangeOf(title);
    return { n: best.n, from: r.from || 1, to: r.to || 0 };
  }
  function textHTML(n, from, to, big) {
    var arr = (QT && QT[n - 1]) || [];
    var a = Math.max(1, from || 1), b = (to && to <= arr.length) ? to : arr.length;
    var h = '';
    if (n !== 1 && n !== 9) h += '<div class="p2bis">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
    h += '<div class="p2q' + (big ? ' big' : '') + '">';
    for (var i = a; i <= b; i++) h += '<span class="p2ay">' + E(arr[i - 1]) + '<b class="p2an">' + AR(i) + '</b></span> ';
    h += '</div>';
    return h;
  }
  function openText() {
    var it = cur || item();
    if (!it) { say('اختاري تلاوة الأول'); return; }
    var m = surahOf(it.x.title);
    if (!m) { say('مفيش نص متاح للتلاوة دي'); return; }
    sheet('نص السورة', '<p class="p2hint">جاري تحميل النص…</p>', true);
    quran().then(function () {
      var o = G('p2ov'); if (!o) return;
      if (m.juz) { textSheet(m.n, 1, 0, true); } else { textSheet(m.n, m.from, m.to, false); }
    }).catch(function () {
      var o = G('p2ov'); if (o) o.querySelector('.p2mc').innerHTML = '<p class="p2hint">تعذر تحميل النص. اتأكدي من الاتصال وجربي تاني.</p>';
    });
  }
  function textSheet(n, from, to, juz) {
    var o = G('p2ov'); if (!o) return;
    var mc = o.querySelector('.p2mc'); if (!mc) return;
    var big = ls('p2big', '0') === '1';
    var done = !!js('p2kh', {})[n];
    var sel = '';
    if (juz) {
      var opts = '';
      for (var i = 78; i <= 114; i++) opts += '<option value="' + i + '"' + (i === n ? ' selected' : '') + '>' + E(MUSHAF[i - 1]) + '</option>';
      sel = '<div class="p2hint">جزء عمّ — اختاري السورة:</div><select onchange="p2Juz(this.value)" style="width:100%;padding:9px;border-radius:10px;border:1.5px solid var(--gold);background:var(--card2);color:var(--text);font:inherit;margin-bottom:8px">' + opts + '</select>';
    }
    mc.dataset.n = n; mc.dataset.from = from || 1; mc.dataset.to = to || 0; mc.dataset.juz = juz ? '1' : '0';
    mc.innerHTML = sel + '<div class="p2row">' +
      '<button class="bw" onclick="p2TextSize()">حجم النص: ' + (big ? 'كبير' : 'عادي') + '</button>' +
      '<button class="bw" onclick="p2KhTgl(' + n + ');p2TextRefresh()">' + (done ? '✓ في الختمة' : 'علّم السورة في الختمة') + '</button>' +
      '</div>' +
      '<div class="p2hint">سورة ' + E(MUSHAF[n - 1]) + (from > 1 ? ' — من الآية ' + AR(from) : '') + (to ? ' إلى ' + AR(to) : '') + '</div>' +
      textHTML(n, from, to, big);
  }
  window.p2Juz = function (v) {
    var n = parseInt(v, 10); if (!(n >= 78 && n <= 114)) return;
    textSheet(n, 1, 0, true);
  };
  window.p2TextSize = function () {
    var big = ls('p2big', '0') === '1';
    ss('p2big', big ? '0' : '1');
    var o = G('p2ov'); if (!o) return;
    var q = o.querySelector('.p2q'); if (q) q.classList.toggle('big', !big);
    var b = o.querySelector('.bw'); if (b) b.textContent = 'حجم النص: ' + (!big ? 'كبير' : 'عادي');
  };
  window.p2TextRefresh = function () {
    var o = G('p2ov'); if (!o) return;
    var mc = o.querySelector('.p2mc'); if (!mc) return;
    var n = +mc.dataset.n, from = +mc.dataset.from, to = +mc.dataset.to;
    var done = !!js('p2kh', {})[n];
    var btns = o.querySelectorAll('.bw');
    if (btns[1]) btns[1].textContent = done ? '✓ في الختمة' : 'علّم السورة في الختمة';
  };

  /* ---------- khatma ---------- */
  function khAll() { return js('p2kh', {}); }
  window.p2KhTgl = function (n) {
    var o = khAll();
    if (o[n]) delete o[n]; else o[n] = Date.now();
    ss('p2kh', JSON.stringify(o));
    if (location.hash === '#khatma') redraw();
    return !!o[n];
  };
  function khCount() { return Object.keys(khAll()).length; }
  function khatmaView() {
    var done = khAll(), c = Object.keys(done).length, pct = Math.round(c / 114 * 100);
    var names = (typeof MUSHAF !== 'undefined' && MUSHAF.length) ? MUSHAF : [];
    var grid = '';
    for (var n = 1; n <= 114; n++) {
      grid += '<button type="button" class="p2kb' + (done[n] ? ' done' : '') + '" onclick="p2KhTog(' + n + ')" aria-label="' + E(names[n - 1] || ('سورة ' + n)) + (done[n] ? ' — مكتملة' : '') + '">' + AR(n) + '</button>';
    }
    return (typeof head === 'function' ? head('الختمة', 1) : '<div class="top"><h2>الختمة</h2></div>') +
      '<div class="list"><div class="row" style="display:block;cursor:default">' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:4px"><b style="font-size:20px;color:var(--gold2)">' + AR(c) + ' / ١١٤</b><span class="hint">سورة مسموعة</span></div>' +
      '<div class="p2pg"><i style="width:' + pct + '%"></i></div>' +
      '<div class="hint">الختمة محفوظة على جهازك بدون حساب. علّمي السورة لما تخلصيها، أو هتتعلّم لوحدها لما تسمعيها للآخر.</div>' +
      '<div style="margin-top:10px"><button class="bw" onclick="p2KhReset()">ابدئي ختمة جديدة</button></div>' +
      '</div></div>' +
      '<p class="note">اضغطي على رقم السورة تعلّميها أو تشيليها.</p>' +
      '<div class="p2kg">' + grid + '</div>';
  }
  window.p2KhTog = function (n) { window.p2KhTgl(n); redraw(); };
  window.p2KhReset = function () {
    if (!confirm('نمسح كل علامات الختمة ونبدأ من جديد؟')) return;
    ss('p2kh', '{}'); redraw(); say('بدأنا ختمة جديدة');
  };

  /* ---------- accessibility ---------- */
  function applyAcc() {
    document.body.classList.toggle('p2-hc', ls('p2hc', '0') === '1');
    document.body.classList.toggle('p2-rm', ls('p2rm', '0') === '1');
  }
  window.p2Acc = function (k, on) { ss('p2' + k, on ? '1' : '0'); applyAcc(); redraw(); };
  function setPal(id) {
    try {
      var p = PALS.find(function (x) { return x.id == id; });
      if (!p) return;
      LS.setItem('pal', p.id); LS.setItem('theme', p.m);
      try { theme = p.m; } catch (e) {}
      apply();
    } catch (e) {}
    redraw();
  }
  window.p2Night = function () {
    var p = null; try { p = (typeof curPal === 'function') ? curPal() : null; } catch (e) {}
    var id = p ? p.id : 'd3', m = p ? p.m : 'dark';
    if (m === 'light') { setPal(ls('p2palDark', 'd3')); say('الوضع الليلي اتشغل'); }
    else { ss('p2palDark', id); setPal(ls('p2palLight', 'l1')); say('الوضع النهاري اتشغل'); }
  };
  function accBody() {
    var z = ls('fz', '1');
    var fb = function (v, l) { return '<button class="bw" style="' + (z == v ? 'background:var(--gold);color:var(--bg)' : '') + '" onclick="fzSet(\'' + v + '\')">' + l + '</button>'; };
    var on = function (k) { return ls('p2' + k, '0') === '1'; };
    var tb = function (k, l) { return '<button class="bw" style="' + (on(k) ? 'background:var(--gold);color:var(--bg)' : '') + '" onclick="p2Acc(\'' + k + '\',' + (on(k) ? 'false' : 'true') + ')">' + l + (on(k) ? ' ✓' : '') + '</button>'; };
    var dark = true; try { var p = curPal(); dark = !p || p.m !== 'light'; } catch (e) {}
    return '<p class="p2hint">الإعدادات دي بتتغير على الجهاز ده بس.</p>' +
      '<div class="row" style="display:block;cursor:default"><div style="margin-bottom:6px">حجم الخط</div>' +
      '<div style="display:flex;gap:8px">' + fb('1', 'عادي') + fb('1.15', 'كبير') + fb('1.3', 'كبير جداً') + '</div></div>' +
      '<div class="row" style="display:block;cursor:default"><div style="margin-bottom:6px">التباين والحركة</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tb('hc', 'تباين عالي') + tb('rm', 'تقليل الحركة') + '</div></div>' +
      '<div class="row" style="display:block;cursor:default"><div style="margin-bottom:6px">الوضع الليلي</div>' +
      '<div style="display:flex;gap:8px">' + '<button class="bw" onclick="p2Night()">' + (dark ? 'الوضع الليلي شغال — حوّلي للنهاري' : 'شغّلي الوضع الليلي') + '</button></div></div>' +
      '<p class="p2hint">أزرار المشغل كلها ليها أسماء لقارئ الشاشة، والتوست بيتقرا تلقائيًا (aria-live).</p>';
  }
  function hookSettings() {
    if (typeof views !== 'object' || !views || typeof views.settings !== 'function') return;
    var orig = views.settings;
    views.settings = function () {
      var h = orig.apply(this, arguments);
      try {
        var rows = (typeof secRow === 'function' ? secRow('acc2', '♿', 'الوصول للجميع', 'خط أكبر، تباين عالي، تقليل حركة', accBody()) : '') +
          (typeof secRow === 'function' ? secRow('kh2', '📖', 'الختمة', 'متابعة الختمة على جهازك', '<div class="row" onclick="location.hash=\'khatma\'"><div class="n">📖</div>افتحي الختمة<span class="hint">' + AR(khCount()) + ' من ١١٤ سورة</span></div>') : '');
        if (h.slice(-6) === '</div>') return h.slice(0, -6) + rows + '</div>';
        return h + '<div class="list">' + rows + '</div>';
      } catch (e) { return h; }
    };
  }

  /* ---------- audio events ---------- */
  function onNew(it) {
    cur = it;
    restoredFor = '';
    showBar(it);
    msMeta(it.x); msHandlers(); msState();
    applySpeed(); paintSpeed();
    ab.a = null; ab.b = null; abPaint();
  }
  A.addEventListener('loadedmetadata', function () {
    var it = item();
    if (it && (!cur || it.k !== cur.k || it.i !== cur.i)) onNew(it);
    restore(); paintTime(); msPos();
  });
  A.addEventListener('play', function () {
    var it = item();
    if (it && (!cur || it.k !== cur.k || it.i !== cur.i)) onNew(it);
    else if (it) { showBar(cur); }
    paintPP(); msState();
  });
  A.addEventListener('pause', function () {
    paintPP(); msState(); msPos();
    if (cur) posSet(cur, A.currentTime, A.duration);
  });
  A.addEventListener('timeupdate', function () {
    paintTime();
    if (ab.b != null && !ab.lock && (A.currentTime || 0) >= ab.b) {
      ab.lock = 1; setTimeout(function () { ab.lock = 0; }, 800);
      ab.done++;
      if (ab.count && ab.done >= ab.count) {
        try { A.pause(); } catch (e) {}
        try { A.currentTime = ab.a; } catch (e) {}
        var n = ab.count;
        abReset('خلصت الـ' + n + ' مرات');
      } else {
        try { A.currentTime = ab.a; } catch (e) {}
        var b2 = G('pl2ab');
        if (b2) b2.textContent = fmt(ab.a) + '‑' + fmt(ab.b) + ' ×' + (ab.count ? (ab.count - ab.done) : '∞');
      }
    }
    if (cur && Date.now() - (cur._s || 0) > 5000) { cur._s = Date.now(); posSet(cur, A.currentTime, A.duration); }
    msPos();
  });
  A.addEventListener('ratechange', function () { paintSpeed(); msPos(); });
  A.addEventListener('seeked', function () { msPos(); paintTime(); });
  A.addEventListener('durationchange', function () { restore(); paintTime(); msPos(); });
  A.addEventListener('ended', function () {
    var it = cur || item();
    if (it) posDel(it);
    if (slp.mode === 'end') { sleepClear(); say('خلصت التلاوة — المؤقت وقف'); return; }
    try {
      var m = it ? surahOf(it.x.title || '') : null;
      if (m && !m.juz && (!m.from || m.from <= 1) && !m.to) {
        var o = khAll();
        if (!o[m.n]) { o[m.n] = Date.now(); ss('p2kh', JSON.stringify(o)); window.__p2lastMark = m.n; }
      }
    } catch (e) {}
    msState();
  });
  window.addEventListener('pagehide', function () { if (cur) posSet(cur, A.currentTime, A.duration); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && cur) posSet(cur, A.currentTime, A.duration); });

  /* hide bar when the player is stopped */
  try {
    var _stop = (typeof gpStop === 'function') ? gpStop : null;
    if (_stop) {
      window.gpStop = function () {
        var r = _stop.apply(this, arguments);
        hideBar(); cur = null;
        try { if ('mediaSession' in navigator) navigator.mediaSession.metadata = null; } catch (e) {}
        return r;
      };
    }
  } catch (e) {}

  /* ---------- views + settings ---------- */
  function hookViews() {
    if (typeof views !== 'object' || !views) return;
    views.khatma = khatmaView;
    hookSettings();
  }

  /* ---------- init ---------- */
  applyAcc();
  applySpeed();
  buildBar();
  paintSpeed();
  hookViews();
  try {
    var t = G('tst');
    if (t) { t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); }
  } catch (e) {}
  if (typeof SO === 'object' && SO) { /* keep site accordion state */ }

  /* ?t= deep link: the site's own deep link starts playback, restore() seeks. */
  window.p2Surah = surahOf;
  window.p2State = function () { return { cur: cur && { k: cur.k, i: cur.i, title: cur.x && cur.x.title }, restoredFor: restoredFor, ab: ab, slp: { mode: slp.mode, at: slp.at }, khatma: khAll(), speed: spd(), rate: A.playbackRate, t: A.currentTime, paused: A.paused, restore: window.__p2restore || null, lastMark: window.__p2lastMark || null }; };
  window.p2Sleep = sleepSet;
  window.p2Share = shareAt;
  window.p2Text = openText;
  window.p2TextFor = function (n) {
    sheet('نص السورة', '<p class="p2hint">جاري تحميل النص…</p>', true);
    quran().then(function () {
      if (G('p2ov')) textSheet(n, 1, 0, false);
    }).catch(function () {
      var o = G('p2ov'); if (!o) return;
      var mc = o.querySelector('.p2mc'); if (mc) mc.innerHTML = '<p class="p2hint">تعذر تحميل النص. اتأكدي من الاتصال وجربي تاني.</p>';
    });
  };
})();
