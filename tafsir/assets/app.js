/* ============ الباب ولوحة المتعلّم ============ */
(function () {
  'use strict';
  var D = window.TAFSIR_DATA;
  var S = window.STORE;
  var view = document.getElementById('view');
  var tafEl = document.getElementById('top-tafsir');

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  var ICON = {
    kids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
    adults: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h7a3 3 0 0 1 3 3v11a3 3 0 0 0-3-3H3Z"/><path d="M21 6h-7a3 3 0 0 0-3 3v11a3 3 0 0 1 3-3h7Z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22Z"/></svg>',
    game: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="10" rx="4"/><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4-2.5Z"/></svg>'
  };

  function theme() {
    var p = S.profile();
    document.body.classList.remove('theme-kids', 'theme-adults');
    if (p) document.body.classList.add(p.track === 'kids' ? 'theme-kids' : 'theme-adults');
  }

  /* ---------- الباب ---------- */
  function renderDoor() {
    document.title = 'تعلّم التفسير — البداية';
    view.innerHTML = '';
    var c = el('section', 'card door');
    var art = el('div', 'door-art');
    art.innerHTML = '<svg viewBox="0 0 96 96" fill="none" stroke="#0f4a3d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="4" y="4" width="88" height="88" rx="24" fill="#fdf6e6" stroke="#e8d6b1"/>' +
      '<path d="M26 66V40q11-7 22 0 11-7 22 0v26q-11-7-22 0-11-7-22 0Z"/>' +
      '<path d="M48 16l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5Z" fill="#bf8d3c" stroke="#bf8d3c" stroke-width="1.1"/></svg>';
    c.appendChild(art);
    c.appendChild(el('span', 'eyebrow', 'البداية'));
    c.appendChild(el('h1', '', 'أهلًا بك في تعلّم التفسير'));
    c.appendChild(el('p', 'muted', 'قبل الدرس: اسمك وسنّك، وتختار مسارك. بعدها تفتح الدروس مباشرة.'));
    c.appendChild(el('p', 'muted', 'تقرأ الآية، تضغط على كل كلمة فتعرف معناها، ثم تقرأ التفسير في مقاطع قصيرة، وتلعب لعبتين وتجمع نقاطك.'));

    var form = el('form');
    form.setAttribute('novalidate', 'novalidate');

    var fName = el('div', 'field');
    fName.innerHTML = '<label for="p-name">اسمك</label><input id="p-name" name="name" type="text" autocomplete="given-name" placeholder="اكتب اسمك" maxlength="30">';
    form.appendChild(fName);

    var fAge = el('div', 'field');
    fAge.innerHTML = '<label for="p-age">سنّك <span class="small">(اختياري)</span></label><input id="p-age" name="age" type="number" min="4" max="99" inputmode="numeric" placeholder="مثال: ٩">' +
      '<div class="hint">نستعمله لاختيار المسار المناسب، وتستطيع تغييره.</div>';
    form.appendChild(fAge);

    var tracks = el('div', 'field');
    tracks.appendChild(el('label', '', 'مسارك'));
    var box = el('div', 'tracks');
    [['kids', 'مسار الأطفال', 'شرح مبسّط ورسوم، وألعاب، وخط أكبر.'], ['adults', 'مسار الكبار', 'تختار التفسير: السعدي للمبتدئين، وابن كثير والطبري للمتقدمين.']].forEach(function (t) {
      var lab = el('label', 'track');
      lab.innerHTML = '<input type="radio" name="track" value="' + t[0] + '">' +
        '<span class="ic" aria-hidden="true">' + (t[0] === 'kids' ? ICON.kids : ICON.adults) + '</span>' +
        '<span><b>' + t[1] + '</b><span>' + t[2] + '</span></span>';
      box.appendChild(lab);
    });
    tracks.appendChild(box);
    form.appendChild(tracks);

    var submit = el('button', 'btn btn-primary', 'ادخل');
    submit.type = 'submit';
    submit.style.width = '100%';
    submit.style.marginTop = '8px';
    form.appendChild(submit);

    form.appendChild(el('p', 'privacy', 'تُحفظ هذه البيانات في هذا الجهاز فقط: بلا حساب، وبلا كلمة سر، ولا تُرسل إلى أي مكان. ولو فتحت الموقع من جهاز آخر تبدأ من جديد. مسح بيانات المتصفح يمسح الملف والتقدم.'));

    var err = el('p', 'small');
    err.style.color = '#8a3b35';
    form.appendChild(err);

    var nameInput = form.querySelector('#p-name');
    var ageInput = form.querySelector('#p-age');
    var radios = form.querySelectorAll('input[name=track]');

    ageInput.addEventListener('input', function () {
      var a = parseInt(ageInput.value, 10);
      if (!isNaN(a)) {
        radios[0].checked = a < 13;
        radios[1].checked = a >= 13;
      }
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (nameInput.value || '').trim();
      var age = parseInt(ageInput.value, 10);
      var trackEl = form.querySelector('input[name=track]:checked');
      if (!name) { err.textContent = 'اكتب اسمك أولًا.'; nameInput.focus(); return; }
      if (!trackEl) { err.textContent = 'اختر مسارك: أطفال أو كبار.'; return; }
      S.saveProfile({ name: name, age: isNaN(age) ? null : age, track: trackEl.value, since: Date.now() });
      theme();
      renderHome();
    });

    c.appendChild(form);
    view.appendChild(c);
    var p = S.profile();
    if (p) { nameInput.value = p.name || ''; if (p.age) ageInput.value = p.age; }
    var first = form.querySelector('input[name=track]');
    if (first && !form.querySelector('input[name=track]:checked')) first.checked = true;
  }

  /* ---------- اللوحة ---------- */
  function renderHome() {
    var p = S.profile();
    if (!p) { renderDoor(); return; }
    document.title = 'تعلّم التفسير — ' + p.name;
    view.innerHTML = '';

    var hello = el('div', 'hello');
    hello.appendChild(el('h1', '', 'أهلًا، ' + esc(p.name)));
    var row = el('div', 'hello-row');
    row.appendChild(el('span', 'chip' + (p.track === 'kids' ? '' : ' teal'), p.track === 'kids' ? 'مسار الأطفال' : 'مسار الكبار'));
    if (p.age) row.appendChild(el('span', 'chip teal', ar(p.age) + ' سنة'));
    var change = el('button', 'link-btn', 'تغيير الملف');
    change.type = 'button';
    change.addEventListener('click', renderDoor);
    row.appendChild(change);
    hello.appendChild(row);
    view.appendChild(hello);

    if (p.track === 'adults') {
      view.appendChild(el('p', 'small', 'تفسيرك الآن: ' + esc(D.tafsirs[S.tafsir()].label) + ' — ' + esc(D.tafsirs[S.tafsir()].level) + '. تغيّره من داخل الدرس.'));
    } else {
      view.appendChild(el('p', 'small', 'مسار الأطفال: شرح مبسّط من كلام السعدي، ورسوم، وألعاب، وخط أكبر.'));
    }

    /* السلسلة والشارات */
    var visit = S.visit();
    var doneCount = ['fatiha','nas'].filter(function (sid) { var pr = S.progress(sid); return pr && pr.done; }).length;
    var best = Math.max((S.progress('fatiha') || {}).points || 0, (S.progress('nas') || {}).points || 0);
    var gamesPlayed = ['fatiha','nas'].some(function (sid) { return S.game(sid, 'match') || S.game(sid, 'order'); });
    var badges = [
      { on: doneCount > 0, t: 'أول درس' },
      { on: best >= 4, t: '٤ من ٤' },
      { on: gamesPlayed, t: 'لعبتان' },
      { on: visit.streak >= 3, t: '٣ أيام متتالية' }
    ];
    var streak = el('div', 'streak');
    streak.innerHTML = '<b>' + ar(visit.streak) + ' ' + (visit.streak === 1 ? 'يوم' : 'أيام') + '</b> متتالية — واصل، والنجوم تُجمع كل يوم.' +
      '<div class="badges">' + badges.map(function (b) {
        return '<span class="badge' + (b.on ? '' : ' off') + '">' + (b.on ? '★ ' : '☆ ') + esc(b.t) + '</span>';
      }).join('') + '</div>';
    view.appendChild(streak);

    /* أكمل من حيث توقفت */
    var resume = null;
    ['fatiha', 'nas'].forEach(function (sid) {
      var pr = S.progress(sid);
      if (pr && !pr.done && pr.step > 1 && (!resume || pr.ts > resume.pr.ts)) resume = { sid: sid, pr: pr };
    });
    if (resume) {
      var a = el('a', 'resume');
      a.href = 'lesson.html?s=' + resume.sid;
      var pct = Math.round((resume.pr.step / Math.max(1, resume.pr.total - 1)) * 100);
      a.innerHTML = '<b>أكمل من حيث توقفت</b><span class="t">' + esc(D.surahs[resume.sid].title) +
        ' — الخطوة ' + ar(resume.pr.step + 1) + ' من ' + ar(resume.pr.total) + '</span>' +
        '<span class="p"><i style="width:' + pct + '%"></i></span>';
      view.appendChild(a);
    }

    /* الدروس */
    var h2 = el('h2', '', 'الدروس');
    h2.style.margin = '22px 0 10px';
    view.appendChild(h2);
    var grid = el('div', 'lessons');
    ['fatiha', 'nas'].forEach(function (sid) {
      var su = D.surahs[sid];
      var pr = S.progress(sid) || {};
      var pct = pr.total ? Math.round(((pr.done ? pr.total - 1 : pr.step) / Math.max(1, pr.total - 1)) * 100) : 0;
      var card = el('a', 'lesson-card');
      card.href = 'lesson.html?s=' + sid;
      card.innerHTML = '<div class="row"><span class="num" aria-hidden="true">' + ar(su.order) + '</span>' +
        '<div><h3>' + esc(su.title) + '</h3><div class="meta">' + ar(su.ayahCount) + ' آيات — ' +
        (p.track === 'kids' ? 'تفسير السعدي مبسّط' : esc(D.tafsirs[S.tafsir()].short)) + '</div></div>' +
        '<span class="go">' + (pr.done ? 'أعد ←' : (pr.step > 0 ? 'أكمل ←' : 'ابدأ ←')) + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="best">' + (pr.points ? 'أفضل نتيجة: ' + ar(pr.points) + ' من ' + ar(su.questions.length + 2) : 'لم تبدأه بعد') + '</div>';
      grid.appendChild(card);
    });
    view.appendChild(grid);

    /* الألعاب والفيديو */
    var minis = el('div', 'mini-cards');
    var g = el('a', 'mini');
    g.href = 'games.html';
    g.innerHTML = '<span class="ic" aria-hidden="true">' + ICON.game + '</span><div><b>الألعاب</b><span>مطابقة الكلمة بمعناها، وترتيب الآيات</span></div><span class="go2">العب ←</span>';
    minis.appendChild(g);
    var v = el('a', 'mini');
    v.href = 'lesson.html?s=fatiha';
    v.innerHTML = '<span class="ic" aria-hidden="true">' + ICON.video + '</span><div><b>فيديو الدرس</b><span>نموذج قصير من درس الفاتحة (نصف دقيقة)</span></div><span class="go2">شاهد ←</span>';
    minis.appendChild(v);
    view.appendChild(minis);

    /* اختيار التفسير للكبار */
    if (p.track === 'adults') {
      var h3 = el('h2', '', 'تفسيرك');
      h3.style.margin = '24px 0 8px';
      view.appendChild(h3);
      var pick = el('div', 'tafsir-picker');
      ['saadi', 'ibnkathir', 'tabari'].forEach(function (k) {
        var info = D.tafsirs[k];
        var b = el('button', 'tbtn');
        b.type = 'button';
        b.setAttribute('aria-pressed', k === S.tafsir() ? 'true' : 'false');
        b.innerHTML = '<b>' + esc(info.label) + '</b><span>' + esc(info.level) + ' — ' + esc(info.note) + '</span>';
        b.addEventListener('click', function () { S.setTafsir(k); renderHome(); });
        pick.appendChild(b);
      });
      view.appendChild(pick);
      view.appendChild(el('p', 'beginner-note', 'السعدي هو المدخل: أوضح العبارة وأقربها للمبتدئ. وابن كثير والطبري للمتقدمين، فيهما الأسانيد والأقوال واللغة.'));
    }

    view.appendChild(el('p', 'privacy', 'ملفك وتقدمك محفوظان في هذا الجهاز فقط، بلا حساب ولا كلمة سر. لو فتحت الموقع من جهاز آخر تبدأ من جديد.'));
  }

  if (tafEl) {
    var p0 = S.profile();
    tafEl.textContent = p0 ? (p0.track === 'kids' ? 'مسار الأطفال' : D.tafsirs[S.tafsir()].short) : '';
  }
  theme();
  renderHome();
})();
