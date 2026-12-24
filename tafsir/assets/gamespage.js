/* ============ صفحة الألعاب ============ */
(function () {
  'use strict';
  var D = window.TAFSIR_DATA, S = window.STORE, G = window.GAMES;
  var surahId = 'fatiha';
  var pills = document.getElementById('surah-pills');
  var hostM = document.getElementById('host-match');
  var hostO = document.getElementById('host-order');
  var scoreM = document.getElementById('score-match');
  var scoreO = document.getElementById('score-order');

  function ar(n) { return G.ar(n); }
  function paintScores() {
    var m = S.game(surahId, 'match');
    var o = S.game(surahId, 'order');
    scoreM.textContent = m && m.best ? 'أفضل نتيجة: نقطة' : (m ? 'بلا نقطة بعد' : 'لم تُلعب');
    scoreO.textContent = o && o.best ? 'أفضل نتيجة: نقطة' : (o ? 'بلا نقطة بعد' : 'لم تُلعب');
  }
  function paintPills() {
    pills.innerHTML = '';
    ['fatiha', 'nas'].forEach(function (id) {
      var b = document.createElement('button');
      b.className = 'pill';
      b.type = 'button';
      b.textContent = D.surahs[id].title;
      b.setAttribute('aria-pressed', id === surahId ? 'true' : 'false');
      b.addEventListener('click', function () {
        surahId = id;
        hostM.innerHTML = ''; hostO.innerHTML = '';
        paintPills(); paintScores();
      });
      pills.appendChild(b);
    });
  }

  document.getElementById('play-match').addEventListener('click', function () {
    hostM.innerHTML = '';
    G.match(hostM, D.surahs[surahId].match, function (res) {
      var prev = S.game(surahId, 'match') || { best: 0, plays: 0 };
      S.saveGame(surahId, 'match', { best: Math.max(prev.best || 0, res.points), plays: (prev.plays || 0) + 1 });
      paintScores();
    });
  });

  document.getElementById('play-order').addEventListener('click', function () {
    hostO.innerHTML = '';
    G.order(hostO, D.surahs[surahId].verses.map(function (v) { return v.text; }), function (res) {
      var prev = S.game(surahId, 'order') || { best: 0, plays: 0 };
      S.saveGame(surahId, 'order', { best: Math.max(prev.best || 0, res.points), plays: (prev.plays || 0) + 1 });
      paintScores();
    });
  });

  var p = S.profile();
  document.body.classList.add(p && p.track === 'kids' ? 'theme-kids' : 'theme-adults');
  paintPills(); paintScores();
})();
