/* ============ ألعاب المنصة: مطابقة الكلمة بمعناها، وترتيب الآيات ============ */
(function () {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function shuffle(a) {
    var b = a.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = b[i]; b[i] = b[j]; b[j] = t;
    }
    return b;
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  /* ---------- مطابقة الكلمة بمعناها ---------- */
  function match(root, pairs, onDone) {
    root.innerHTML = '';
    var done = {};
    var sel = null;
    var mistakes = 0;
    var orderB = shuffle(pairs.map(function (_, i) { return i; }));
    var status = el('p', 'game-score', 'اختر كلمة، ثم اختر معناها.');
    var grid = el('div', 'match');
    var colA = el('div', 'match-col');
    var colB = el('div', 'match-col');
    grid.appendChild(colA); grid.appendChild(colB);
    root.appendChild(grid);
    root.appendChild(status);

    function paint() {
      colA.innerHTML = ''; colB.innerHTML = '';
      pairs.forEach(function (p, i) {
        var b = el('button', 'match-btn side-a');
        b.type = 'button';
        b.textContent = p[0];
        if (done[i]) { b.classList.add('done'); b.disabled = true; }
        b.setAttribute('aria-pressed', sel === i ? 'true' : 'false');
        b.addEventListener('click', function () {
          if (done[i]) return;
          sel = i; paint();
        });
        colA.appendChild(b);
      });
      orderB.forEach(function (pi) {
        var b = el('button', 'match-btn');
        b.type = 'button';
        b.textContent = pairs[pi][1];
        if (done[pi]) { b.classList.add('done'); b.disabled = true; }
        b.addEventListener('click', function () {
          if (done[pi]) return;
          if (sel == null) { b.classList.add('shake'); setTimeout(function () { b.classList.remove('shake'); }, 320); return; }
          if (sel === pi) {
            done[pi] = true; sel = null; paint(); check();
          } else {
            mistakes++;
            b.classList.add('shake');
            setTimeout(function () { b.classList.remove('shake'); }, 320);
            status.textContent = 'ليست هذه؛ جرّب معنى آخر.';
          }
        });
        colB.appendChild(b);
      });
    }
    function check() {
      var n = Object.keys(done).length;
      status.textContent = 'طابقت ' + ar(n) + ' من ' + ar(pairs.length) + '.';
      if (n === pairs.length) {
        var pts = mistakes === 0 ? 1 : 0;
        status.innerHTML = mistakes === 0
          ? '<b>مطابقة كاملة من أول مرة.</b> لك نقطة.'
          : '<b>تمّت المطابقة.</b> بلا نقطة هذه المرة — أعد المحاولة لتأخذها.';
        if (window.SND) { window.SND.play(pts ? 'correct' : 'wrong'); if (pts) setTimeout(function () { window.SND.play('star'); }, 260); }
        if (onDone) onDone({ points: pts, mistakes: mistakes });
      }
    }
    paint();
  }

  /* ---------- ترتيب الآيات ---------- */
  function order(root, verses, onDone) {
    root.innerHTML = '';
    var n = verses.length;
    var slots = new Array(n);
    var pool = shuffle(verses.map(function (v, i) { return { text: v, i: i }; }));
    var mistakes = 0;
    var finished = false;
    var status = el('p', 'game-score', 'اضغط الآية التي تلي الآية السابقة بالترتيب.');
    var slotBox = el('div', 'order-slots');
    var poolBox = el('div', 'pool');
    root.appendChild(slotBox);
    root.appendChild(poolBox);
    root.appendChild(status);

    function nextEmpty() {
      for (var i = 0; i < n; i++) if (!slots[i]) return i;
      return -1;
    }
    function paint() {
      slotBox.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var s = el('div', 'slot' + (slots[i] ? ' filled' : ''));
        s.appendChild(el('span', 'n', ar(i + 1)));
        s.appendChild(el('span', 't', slots[i] ? esc(slots[i].text) : '—'));
        if (slots[i]) {
          s.style.cursor = 'pointer';
          (function (idx) {
            s.addEventListener('click', function () {
              if (finished) return;
              pool.push(slots[idx]);
              slots[idx] = null;
              paint();
            });
          })(i);
        }
        slotBox.appendChild(s);
      }
      poolBox.innerHTML = '';
      pool.forEach(function (item) {
        var b = el('button', 'pool-item');
        b.type = 'button';
        b.textContent = item.text;
        b.addEventListener('click', function () {
          if (finished) return;
          var e = nextEmpty();
          if (e < 0) return;
          slots[e] = item;
          pool = pool.filter(function (x) { return x !== item; });
          paint();
          check();
        });
        poolBox.appendChild(b);
      });
    }
    function check() {
      if (nextEmpty() >= 0) { status.textContent = 'بقي ' + ar(n - slots.filter(Boolean).length) + ' آية.'; return; }
      var ok = true, bad = [];
      for (var i = 0; i < n; i++) { if (slots[i].i !== i) { ok = false; bad.push(i); } }
      if (ok) {
        finished = true;
        status.innerHTML = mistakes === 0 ? '<b>ترتيب صحيح من أول مرة.</b> لك نقطة.' : '<b>ترتيب صحيح.</b> بلا نقطة هذه المرة.';
        if (window.SND) { window.SND.play(mistakes === 0 ? 'correct' : 'wrong'); if (mistakes === 0) setTimeout(function () { window.SND.play('star'); }, 260); }
        if (onDone) onDone({ points: mistakes === 0 ? 1 : 0, mistakes: mistakes });
        return;
      }
      mistakes++;
      status.textContent = 'الترتيب غير صحيح؛ الآيات الملوّنة في غير موضعها. اضغط عليها لتعود.';
      bad.forEach(function (idx) {
        var node = slotBox.children[idx];
        if (node) node.classList.add('wrong');
      });
    }
    paint();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (window.SND) window.SND.preload(); });
  else if (window.SND) window.SND.preload();

  window.GAMES = { match: match, order: order, shuffle: shuffle, ar: ar };
})();
