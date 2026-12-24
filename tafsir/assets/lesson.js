/* ============ محرّك الدرس ============ */
(function () {
  'use strict';

  var D = window.TAFSIR_DATA;
  var S = window.STORE;
  var params = new URLSearchParams(location.search);
  var surahId = params.get('s') === 'nas' ? 'nas' : 'fatiha';
  var surah = D.surahs[surahId];
  var surahNo = surahId === 'nas' ? 114 : 1;
  var track = S.track();
  var tafsirKey = track === 'kids' ? 'saadi' : S.tafsir();
  var tafsirInfo = D.tafsirs[tafsirKey];
  var extra = null; // بيانات ابن كثير أو الطبري

  var app = document.getElementById('app');
  var fill = document.getElementById('progress-fill');
  var posLabel = document.getElementById('progress-pos');
  var ptsBox = document.getElementById('pts');
  var prevBtn = document.getElementById('btn-prev');
  var nextBtn = document.getElementById('btn-next');
  var simpleBtn = document.getElementById('btn-simple');

  var steps = [];
  var idx = 0;
  var points = 0;
  var tapped = {};
  var answered = {};
  var gameDone = {};

  /* ---------- أدوات ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function ar(n) { return window.GAMES.ar(n); }
  function quranize(t) {
    return esc(t).replace(/«([^»]+)»/g, '<span class="q">«$1»</span>');
  }
  function pieces(vi, list) {
    var v = surah.verses[vi];
    var arr = surah.saadi.pieces[String(v.pk || v.n)] || [];
    return list.map(function (i) { return arr[i] || ''; }).join(' ');
  }
  function isSimple() { return document.body.classList.contains('simple'); }
  function verseIndexOf(n) {
    for (var i = 0; i < surah.verses.length; i++) if (surah.verses[i].n === n) return i;
    return -1;
  }
  function quoteFrom(ref) {
    var vi = verseIndexOf(ref.v);
    if (vi < 0) return '';
    return pieces(vi, ref.p).replace(/\s*،\s*$/, '');
  }
  function starsRow(n, max, cls) {
    var out = '';
    for (var i = 0; i < max; i++) out += '<span class="star' + (i < n ? ' on' : '') + '">★</span>';
    return '<span class="' + (cls || 'stars') + '">' + out + '</span>';
  }

  /* ---------- بناء الخطوات ---------- */
  function buildSteps() {
    steps = [{ t: 'intro' }];
    surah.verses.forEach(function (v, vi) {
      steps.push({ t: 'verse', vi: vi });
      steps.push({ t: 'words', vi: vi });
      if (tafsirKey === 'saadi') {
        var chunks = surah.saadi.chunks[String(v.n)] || [];
        chunks.forEach(function (c, ci) { steps.push({ t: 'chunk', vi: vi, ci: ci }); });
      } else {
        steps.push({ t: 'reading', vi: vi });
      }
    });
    surah.questions.forEach(function (q, qi) { steps.push({ t: 'q', qi: qi }); });
    steps.push({ t: 'match' });
    steps.push({ t: 'order' });
    steps.push({ t: 'summary' });
    steps.push({ t: 'end' });
  }

  var MAX_POINTS = function () { return surah.questions.length + 2; };

  /* ---------- الترويسة ---------- */
  function paintChrome() {
    var pct = Math.round((idx / (steps.length - 1)) * 100);
    if (idx >= steps.length - 1) pct = 100;
    fill.style.width = pct + '%';
    posLabel.textContent = 'الخطوة ' + ar(idx + 1) + ' من ' + ar(steps.length);
    ptsBox.innerHTML = starsRow(points, MAX_POINTS());
    ptsBox.setAttribute('aria-label', 'نقاط: ' + points + ' من ' + MAX_POINTS());
    prevBtn.disabled = idx === 0;
    nextBtn.textContent = nextLabel();
  }
  function nextLabel() {
    var s = steps[idx];
    if (!s) return 'التالي';
    if (s.t === 'intro') return 'ابدأ الدرس';
    if (s.t === 'verse') return 'الكلمات';
    if (s.t === 'words') return tafsirKey === 'saadi' ? 'الشرح' : 'التفسير';
    if (s.t === 'chunk') {
      var v = surah.verses[s.vi];
      var n = (surah.saadi.chunks[String(v.n)] || []).length;
      if (s.ci < n - 1) return 'المقطع التالي';
      if (s.vi < surah.verses.length - 1) return 'الآية التالية';
      return 'الأسئلة';
    }
    if (s.t === 'reading') {
      if (s.vi < surah.verses.length - 1) return 'الآية التالية';
      return 'الأسئلة';
    }
    if (s.t === 'q') return s.qi < surah.questions.length - 1 ? 'السؤال التالي' : 'لعبة المطابقة';
    if (s.t === 'match') return 'لعبة الترتيب';
    if (s.t === 'order') return 'الخلاصة';
    if (s.t === 'summary') return 'أنهِ الدرس';
    if (s.t === 'end') return 'الرئيسية';
    return 'التالي';
  }

  /* ---------- الرسم ---------- */
  function render() {
    var s = steps[idx];
    app.innerHTML = '';
    nextBtn.disabled = false;
    if (s.t === 'intro') renderIntro();
    else if (s.t === 'verse') renderVerse(s.vi);
    else if (s.t === 'words') renderWords(s.vi);
    else if (s.t === 'chunk') renderChunk(s.vi, s.ci);
    else if (s.t === 'reading') renderReading(s.vi);
    else if (s.t === 'q') renderQuestion(s.qi);
    else if (s.t === 'match') renderMatchGame();
    else if (s.t === 'order') renderOrderGame();
    else if (s.t === 'summary') renderSummary();
    else renderEnd();
    paintChrome();
    saveProgress();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function saveProgress() {
    var s = steps[idx];
    S.saveProgress(surahId, {
      step: idx, total: steps.length, points: points,
      done: !!(s && s.t === 'end'), tafsir: tafsirKey, track: track, ts: Date.now()
    });
  }

  function renderIntro() {
    var c = el('section', 'card');
    c.appendChild(el('span', 'eyebrow', (track === 'kids' ? 'مسار الأطفال — ' : 'مسار الكبار — ') + ar(surah.ayahCount) + ' آيات'));
    c.appendChild(el('h1', '', esc(surah.title)));
    c.appendChild(el('p', 'muted', esc(surah.intro)));

    if (track === 'adults') {
      c.appendChild(el('h3', '', 'التفسير الذي تقرأه'));
      var picker = el('div', 'tafsir-picker');
      ['saadi', 'ibnkathir', 'tabari'].forEach(function (k) {
        var info = D.tafsirs[k];
        var b = el('button', 'tbtn');
        b.type = 'button';
        b.setAttribute('aria-pressed', k === tafsirKey ? 'true' : 'false');
        b.innerHTML = '<b>' + esc(info.label) + '</b><span>' + esc(info.level) + ' — ' + esc(info.note) + '</span>';
        b.addEventListener('click', function () {
          if (k === tafsirKey) return;
          S.setTafsir(k);
          location.reload();
        });
        picker.appendChild(b);
      });
      c.appendChild(picker);
      c.appendChild(el('p', 'beginner-note', 'ابدأ بالسعدي: هو أوضح العبارة للمبتدئ. وابن كثير والطبري للمتقدمين، لمن بدأ يتوسّع في التفسير بالمأثور والأسانيد.'));
    }

    if (surah.video) {
      var vc = el('div', 'video-card');
      vc.style.marginTop = '16px';
      vc.innerHTML = '<video controls playsinline preload="metadata" poster="' + esc(surah.video.poster) + '">' +
        '<source src="' + esc(surah.video.src) + '" type="video/mp4">' +
        'متصفحك لا يشغّل الفيديو؛ يمكنك متابعة الدرس نصًّا.</video>' +
        '<div class="video-meta"><b>' + esc(surah.video.title) + '</b><span>' + esc(surah.video.caption) + '</span></div>';
      c.appendChild(vc);
    } else {
      var slot = el('div', 'video-slot');
      slot.style.marginTop = '16px';
      slot.innerHTML = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6.5v11l9-5.5Z"/><circle cx="12" cy="12" r="9"/></svg></span>' +
        '<div><b>فيديو الدرس: قيد الإعداد</b><span>لكل درس فيديو قصير (٢٠–٣٠ ثانية): الآية، ومعنى كلمة، والخلاصة. شاهد النموذج الجاهز في درس الفاتحة.</span></div>';
      c.appendChild(slot);
    }

    var p = S.progress(surahId);
    if (p && p.step > 1 && !p.done && p.step < steps.length - 1) {
      var rb = el('button', 'btn btn-ghost', 'أكمل من حيث توقفت — الخطوة ' + ar(p.step + 1) + ' من ' + ar(steps.length));
      rb.type = 'button';
      rb.style.width = '100%';
      rb.style.marginTop = '14px';
      rb.addEventListener('click', function () { idx = p.step; points = p.points || 0; render(); });
      c.appendChild(rb);
    }
    app.appendChild(c);
  }

  function verseMarkup(vi) {
    var v = surah.verses[vi];
    var wrap = el('section', 'mushaf');
    ['tl', 'tr', 'bl', 'br'].forEach(function (pos) {
      var c = el('span', 'corner ' + pos);
      c.setAttribute('aria-hidden', 'true');
      wrap.appendChild(c);
    });
    wrap.appendChild(el('p', 'surah-name', esc(surah.title)));
    wrap.appendChild(el('div', 'rule',
      '<i></i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#b8863b"/></svg><i></i>'));
    if (v.bismillah) wrap.appendChild(el('p', 'bismillah', esc(v.bismillah)));
    var p = el('p', 'verse-text');
    p.setAttribute('lang', 'ar');
    p.innerHTML = esc(v.text) + '<span class="ayah-mark" aria-label="الآية ' + v.n + '">' + ar(v.n) + '</span>';
    wrap.appendChild(p);
    wrap.appendChild(el('p', 'mushaf-foot', 'الآية ' + ar(v.n) + ' من ' + ar(surah.ayahCount) + (track === 'kids' ? '' : ' — ' + surah.title)));
    return wrap;
  }

  function renderVerse(vi) {
    var v = surah.verses[vi];
    var box = el('div');
    if (track === 'kids') {
      var illo = el('div', 'illo');
      illo.innerHTML = (window.ILLO && window.ILLO[v.illo]) || '';
      box.appendChild(illo);
    }
    var mushaf = verseMarkup(vi);
    box.appendChild(mushaf);

    var row = el('div', 'audio-row');
    var listen = el('button', 'listen-btn');
    listen.type = 'button';
    listen.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9Z"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/></svg><span>اسمع الآية</span>';
    var state = el('span', 'listen-state');
    row.appendChild(listen);
    row.appendChild(state);
    box.appendChild(row);

    function toggle() {
      var playing = window.SND.isPlaying(surahNo, v.n);
      window.SND.ayah(surahNo, v.n, function (st) {
        if (st === 'playing') {
          listen.classList.add('playing');
          listen.querySelector('span').textContent = 'أوقف التلاوة';
          state.textContent = 'يُتلى الآن: الآية ' + ar(v.n);
          mushaf.classList.add('playing');
        } else {
          listen.classList.remove('playing');
          listen.querySelector('span').textContent = 'اسمع الآية';
          state.textContent = st === 'error' ? 'تعذّر تشغيل التلاوة' : '';
          mushaf.classList.remove('playing');
        }
      });
      if (playing) { /* تم الإيقاف داخل ayah */ }
    }
    listen.addEventListener('click', toggle);
    var vt = mushaf.querySelector('.verse-text');
    if (vt) {
      vt.style.cursor = 'pointer';
      vt.setAttribute('role', 'button');
      vt.setAttribute('tabindex', '0');
      vt.setAttribute('aria-label', 'اسمع الآية ' + v.n);
      vt.addEventListener('click', toggle);
      vt.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    }

    var hint = el('p', 'verse-hint', 'اقرأ الآية واسمعها، ثم اضغط «' + nextLabel() + '» لتعرف معاني كلماتها.');
    box.appendChild(hint);
    app.appendChild(box);
  }

  function renderWords(vi) {
    var v = surah.verses[vi];
    if (!tapped[vi]) tapped[vi] = {};
    var c = el('section', 'card');
    c.appendChild(el('h2', '', 'كلمات الآية ' + ar(v.n)));
    c.appendChild(el('p', 'words-prompt', 'اضغط على كل كلمة لتعرف معناها.'));
    var box = el('div', 'words');
    var panel = el('div', 'meaning');
    panel.setAttribute('aria-live', 'polite');
    panel.hidden = true;

    v.words.forEach(function (w, wi) {
      var b = el('button', 'word-chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', tapped[vi][wi] ? 'true' : 'false');
      if (tapped[vi][wi] && wi === Object.keys(tapped[vi]).slice(-1)[0]) b.classList.add('current');
      b.textContent = w.w;
      b.addEventListener('click', function () {
        tapped[vi][wi] = true;
        Array.prototype.forEach.call(box.children, function (n, i) {
          n.setAttribute('aria-pressed', tapped[vi][i] ? 'true' : 'false');
          n.classList.toggle('current', i === wi);
        });
        panel.hidden = false;
        panel.innerHTML = '<span class="w">' + esc(w.w) + '</span><span class="m">' + esc(w.m) + '</span>' +
          (w.src === 'saadi' ? '<span class="src">من كلام السعدي</span>' : '');
        update();
      });
      box.appendChild(b);
    });

    var counter = el('p', 'words-count');
    function update() {
      var n = Object.keys(tapped[vi]).length;
      counter.textContent = 'كلمات فتحتها: ' + ar(n) + ' من ' + ar(v.words.length);
      nextBtn.disabled = n < v.words.length;
      if (n >= v.words.length) counter.textContent = 'فتحت كل الكلمات. اضغط «' + nextLabel() + '».';
    }
    c.appendChild(box);
    c.appendChild(panel);
    c.appendChild(counter);
    app.appendChild(c);
    update();
  }

  function renderChunk(vi, ci) {
    var v = surah.verses[vi];
    var chunks = surah.saadi.chunks[String(v.n)] || [];
    var c = el('section', 'card chunk-card');
    var head = el('div', 'chunk-head');
    head.appendChild(el('span', 'lbl', 'تفسير السعدي'));
    head.appendChild(el('span', 'pos', 'الآية ' + ar(v.n) + ' — مقطع ' + ar(ci + 1) + ' من ' + ar(chunks.length)));
    c.appendChild(head);

    var spec = chunks[ci];
    var pick = (isSimple() && spec.s && spec.s.length) ? spec.s : spec.p;
    var sents = pick.map(function (i) {
      var arr = surah.saadi.pieces[String(v.pk || v.n)] || [];
      return (arr[i] || '').replace(/\s*،\s*$/, '');
    }).filter(Boolean);
    var first = sents.slice(0, 1).join(' ');
    var rest = sents.slice(1);
    if (first.length > 70) {
      var cut = first.indexOf('،');
      if (cut > 28) { rest.unshift(first.slice(cut + 1).trim()); first = first.slice(0, cut + 1); }
    }

    var p = el('p', 'chunk-text');
    p.innerHTML = quranize(first);
    c.appendChild(p);

    if (rest.length) {
      var moreBtn = el('button', 'more-btn', 'المزيد');
      moreBtn.type = 'button';
      var more = el('div', 'chunk-more');
      more.hidden = true;
      more.innerHTML = rest.map(function (t) { return '<p>' + quranize(t) + '</p>'; }).join('');
      moreBtn.addEventListener('click', function () {
        var open = more.hidden;
        more.hidden = !open;
        moreBtn.textContent = open ? 'أقل' : 'المزيد';
      });
      c.appendChild(moreBtn);
      c.appendChild(more);
    }

    var narrRow = el('div', 'audio-row small-row');
    c.appendChild(narrRow);
    window.SND.narration(surahId, v.n, function (urls) {
      if (!urls || !urls.length) return;
      var label = surahId === 'nas' ? 'اسمع شرح السورة' : 'اسمع الشرح';
      var b = el('button', 'listen-btn small');
      b.type = 'button';
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9Z"/><path d="M16 8.5a5 5 0 0 1 0 7"/></svg><span>' + label + '</span>';
      b.addEventListener('click', function () {
        var playing = b.classList.contains('playing');
        if (playing) {
          window.SND.stopList();
          b.classList.remove('playing');
          b.querySelector('span').textContent = label;
          return;
        }
        window.SND.playList(urls, function (st) {
          b.classList.toggle('playing', st === 'playing');
          b.querySelector('span').textContent = st === 'playing' ? 'أوقف الشرح' : label;
        });
      });
      narrRow.appendChild(b);
    });

    c.appendChild(el('p', 'chunk-source', 'من تفسير السعدي «تيسير الكريم الرحمن»، والكلام له كما هو.'));
    app.appendChild(c);
  }

  function renderReading(vi) {
    var v = surah.verses[vi];
    var c = el('section', 'card');
    var head = el('div', 'chunk-head');
    head.innerHTML = '<span class="tafsir-tag">' + esc(tafsirInfo.label) +
      '<span class="level adv">' + esc(tafsirInfo.level) + '</span></span>' +
      '<span class="pos">الآية ' + ar(v.n) + ' من ' + ar(surah.ayahCount) + '</span>';
    c.appendChild(head);
    var rec = extra && extra[surahId] && extra[surahId][String(v.n)];
    if (!rec) {
      c.appendChild(el('p', 'small', 'تعذّر تحميل نص هذا التفسير الآن.'));
    } else if (rec.same) {
      var note = el('div', 'same-note');
      note.innerHTML = 'الكلام في هذه الآية متصل بما قبله عند ' + esc(tafsirInfo.short) + '، فلا يُعاد هنا.';
      var det = el('details');
      det.appendChild(el('summary', '', 'اقرأ الكلام نفسه'));
      var rd = el('div', 'reading');
      rec.paras.forEach(function (t) { rd.appendChild(el('p', '', quranize(t))); });
      det.appendChild(rd);
      note.appendChild(det);
      c.appendChild(note);
    } else {
      var paras = rec.paras || [];
      var shown = paras.slice(0, 1);
      var hidden = paras.slice(1);
      var reading = el('div', 'reading');
      shown.forEach(function (t) { reading.appendChild(el('p', '', quranize(t))); });
      c.appendChild(reading);
      if (hidden.length) {
        var moreBtn2 = el('button', 'more-btn', 'المزيد — بقية كلام ' + tafsirInfo.short);
        moreBtn2.type = 'button';
        var more2 = el('div', 'reading reading-more');
        more2.hidden = true;
        hidden.forEach(function (t) { more2.appendChild(el('p', '', quranize(t))); });
        moreBtn2.addEventListener('click', function () {
          var open = more2.hidden;
          more2.hidden = !open;
          moreBtn2.textContent = open ? 'أقل' : 'المزيد — بقية كلام ' + tafsirInfo.short;
        });
        c.appendChild(moreBtn2);
        c.appendChild(more2);
      }
    }
    c.appendChild(el('p', 'chunk-source', 'النص من ' + esc(tafsirInfo.label) + ' كما في المصدر، مقسّم إلى فقرات للقراءة. وقد يتصل الكلام بالآية التي قبلها أو يتكرر، ننقله كما هو.'));
    app.appendChild(c);
  }

  function renderQuestion(qi) {
    var q = surah.questions[qi];
    app.innerHTML = '';
    var c = el('section', 'card');
    c.appendChild(el('span', 'eyebrow', 'سؤال ' + ar(qi + 1) + ' من ' + ar(surah.questions.length)));
    c.appendChild(el('h2', 'q-title', esc(q.q)));
    var ul = el('ul', 'options');
    var done = answered[qi];
    q.options.forEach(function (opt, oi) {
      var b = el('button', 'option');
      b.type = 'button';
      b.textContent = opt;
      if (done) {
        b.disabled = true;
        if (oi === q.answer) b.classList.add('correct');
        if (oi === done.pick && done.pick !== q.answer) b.classList.add('wrong');
      }
      b.addEventListener('click', function () {
        if (answered[qi]) return;
        answered[qi] = { pick: oi };
        if (oi === q.answer) { points++; window.SND.play('correct'); setTimeout(function () { window.SND.play('star'); }, 260); }
        else { window.SND.play('wrong'); }
        renderQuestion(qi);
        paintChrome();
        saveProgress();
      });
      ul.appendChild(b);
    });
    c.appendChild(ul);
    if (done) {
      var ok = done.pick === q.answer;
      var fb = el('div', 'feedback ' + (ok ? 'ok' : 'no'));
      fb.innerHTML = (ok ? 'أحسنت، إجابة صحيحة.' : 'الإجابة الصحيحة هي: ' + esc(q.options[q.answer])) +
        '<span class="why">قال السعدي: <span class="q">' + quranize(quoteFrom(q.why)) + '</span></span>';
      c.appendChild(fb);
    }
    nextBtn.disabled = !done;
    app.appendChild(c);
  }

  function renderMatchGame() {
    var c = el('section', 'card');
    var head = el('div', 'game-head');
    head.appendChild(el('h2', '', 'لعبة: طابق الكلمة بمعناها'));
    head.appendChild(el('span', 'badge-pts', 'نقطة واحدة'));
    c.appendChild(head);
    var host = el('div');
    c.appendChild(host);
    app.appendChild(c);
    window.GAMES.match(host, surah.match, function (res) {
      if (!gameDone.match) { gameDone.match = true; if (res.points) { points++; } }
      window.SND.play(res.points ? 'correct' : 'wrong');
      if (res.points) setTimeout(function () { window.SND.play('star'); }, 260);
      nextBtn.disabled = false;
      paintChrome(); saveProgress();
    });
    if (gameDone.match) nextBtn.disabled = false;
    else nextBtn.disabled = true;
    var obs = new MutationObserver(function () {
      var doneBtns = host.querySelectorAll('.match-btn.done').length;
      if (doneBtns >= surah.match.length) nextBtn.disabled = false;
    });
    obs.observe(host, { subtree: true, childList: true, attributes: true });
  }

  function renderOrderGame() {
    var c = el('section', 'card');
    var head = el('div', 'game-head');
    head.appendChild(el('h2', '', 'لعبة: رتّب آيات السورة'));
    head.appendChild(el('span', 'badge-pts', 'نقطة واحدة'));
    c.appendChild(head);
    var host = el('div');
    c.appendChild(host);
    app.appendChild(c);
    window.GAMES.order(host, surah.verses.map(function (v) { return v.text; }), function (res) {
      if (!gameDone.order) { gameDone.order = true; if (res.points) points++; }
      window.SND.play(res.points ? 'correct' : 'wrong');
      if (res.points) setTimeout(function () { window.SND.play('star'); }, 260);
      nextBtn.disabled = false;
      paintChrome(); saveProgress();
    });
    nextBtn.disabled = !gameDone.order;
    var obs = new MutationObserver(function () {
      if (host.textContent.indexOf('ترتيب صحيح') >= 0) nextBtn.disabled = false;
    });
    obs.observe(host, { subtree: true, childList: true, characterData: true });
  }

  function renderSummary() {
    var c = el('section', 'card');
    c.appendChild(el('span', 'eyebrow', 'الخلاصة'));
    c.appendChild(el('h2', '', 'خلاصة الدرس'));
    var ul = el('ul', 'sum-list');
    surah.summary.forEach(function (ref) {
      ul.appendChild(el('li', '', '<span class="q">' + quranize(quoteFrom(ref)) + '</span>'));
    });
    c.appendChild(ul);
    var pr = el('div', 'practice');
    pr.appendChild(el('span', 'tag', 'نقطة عملية'));
    pr.appendChild(el('p', '', esc(surah.practice)));
    c.appendChild(pr);
    c.appendChild(el('p', 'chunk-source', 'الخلاصة مقتطفات من كلام السعدي كما هي.'));
    app.appendChild(c);
  }

  function renderEnd() {
    var max = MAX_POINTS();
    var best = Math.max(points, (S.progress(surahId) || {}).best || 0);
    S.saveProgress(surahId, {
      step: steps.length - 1, total: steps.length, points: points, best: best,
      done: true, tafsir: tafsirKey, track: track, ts: Date.now()
    });
    var msg = points === max ? 'ما شاء الله، الدرس كامل بنقاطه.' :
      points > 0 ? 'أتممت الدرس؛ وباقي نقاط في الإعادة.' : 'أتممت الدرس. الإعادة مرة أخرى تجمع النقاط.';
    var c = el('section', 'card end');
    c.appendChild(el('span', 'eyebrow', 'نهاية الدرس'));
    c.appendChild(el('h2', '', 'أتممت ' + esc(surah.title)));
    var bs = el('div', 'big-stars');
    for (var i = 0; i < max; i++) bs.appendChild(el('span', 'star' + (i < points ? ' on' : ''), '★'));
    c.appendChild(bs);
    c.appendChild(el('p', 'muted', msg));
    var acts = el('div', 'end-actions');
    var a1 = el('button', 'btn btn-primary', 'أعد الدرس');
    a1.type = 'button';
    a1.addEventListener('click', function () { location.reload(); });
    var a2 = el('a', 'btn btn-ghost', surahId === 'fatiha' ? 'الدرس الآخر: سورة الناس' : 'الدرس الآخر: سورة الفاتحة');
    a2.href = 'lesson.html?s=' + (surahId === 'fatiha' ? 'nas' : 'fatiha');
    var a3 = el('a', 'btn btn-ghost', 'الألعاب');
    a3.href = 'games.html';
    acts.appendChild(a1); acts.appendChild(a2); acts.appendChild(a3);
    c.appendChild(acts);
    app.appendChild(c);
    window.SND.play('complete');
    celebrate(c);
    nextBtn.style.display = 'none';
    prevBtn.style.display = 'none';
  }

  function celebrate(host) {
    var box = el('div', 'confetti');
    box.setAttribute('aria-hidden', 'true');
    var colors = ['#b8863b', '#1d6b52', '#e6c274', '#3f8f80', '#d9a94f'];
    for (var i = 0; i < 26; i++) {
      var s = el('span');
      s.style.left = Math.round(Math.random() * 100) + '%';
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
      s.style.animationDuration = (1.1 + Math.random() * 0.9).toFixed(2) + 's';
      s.style.transform = 'rotate(' + Math.round(Math.random() * 360) + 'deg)';
      box.appendChild(s);
    }
    host.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2600);
  }

  /* ---------- التنقل ---------- */
  function go(delta) {
    var s = steps[idx];
    if (delta > 0 && s.t === 'end') { location.href = 'index.html'; return; }
    var n = Math.min(Math.max(idx + delta, 0), steps.length - 1);
    if (n === idx) return;
    idx = n;
    render();
  }
  nextBtn.addEventListener('click', function () {
    if (steps[idx].t === 'end') { location.href = 'index.html'; return; }
    go(1);
  });
  prevBtn.addEventListener('click', function () { go(-1); });

  simpleBtn.addEventListener('click', function () {
    var on = !document.body.classList.contains('simple');
    document.body.classList.toggle('simple', on);
    simpleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    S.setSimple(on);
    if (steps[idx] && (steps[idx].t === 'chunk' || steps[idx].t === 'reading')) render();
  });

  /* ---------- بدء ---------- */
  function start() {
    if (window.SND) window.SND.preload();
    document.title = surah.title + ' — تعلّم التفسير';
    var nameEl = document.getElementById('lesson-name');
    if (nameEl) nameEl.textContent = surah.title;
    var tafEl = document.getElementById('lesson-tafsir');
    if (tafEl) tafEl.textContent = track === 'kids' ? 'مسار الأطفال' : tafsirInfo.label;
    buildSteps();
    var simplePref = S.simple();
    var on = simplePref === null ? (track === 'kids') : simplePref === '1';
    document.body.classList.toggle('simple', on);
    simpleBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    document.body.classList.add(track === 'kids' ? 'theme-kids' : 'theme-adults');
    render();
  }

  if (tafsirKey !== 'saadi') {
    var sc = document.createElement('script');
    sc.src = 'assets/tafsir-' + tafsirKey + '.js';
    sc.onload = function () {
      var all = window.TAFSIR_EXTRA || {};
      extra = all[tafsirKey] || null;
      start();
    };
    sc.onerror = function () { extra = null; start(); };
    document.body.appendChild(sc);
  } else {
    start();
  }
})();
