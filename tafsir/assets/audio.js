/* ============ الصوت: تلاوة الآيات، الشرح، والمؤثرات ============ */
(function () {
  'use strict';
  var BASE = 'assets/audio/';
  var sfx = {};
  var current = null;
  var currentSrc = '';
  var narrCache = {};

  function preload() {
    ['correct', 'wrong', 'star', 'complete'].forEach(function (n) {
      try {
        var a = new Audio(BASE + n + '.mp3');
        a.preload = 'auto';
        sfx[n] = a;
      } catch (e) {}
    });
  }

  function play(name) {
    var a = sfx[name];
    if (!a) return;
    try {
      var c = a.cloneNode();
      c.volume = 0.85;
      var p = c.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function pad(n) { return String(n).padStart(3, '0'); }

  function recitationSrc(surahNo, ayahNo) {
    return BASE + pad(surahNo) + pad(ayahNo) + '.mp3';
  }

  function stop() {
    if (current) {
      try { current.pause(); current.currentTime = 0; } catch (e) {}
      current = null;
      currentSrc = '';
    }
  }

  /* يشغّل تلاوة آية. onState('playing'|'ended'|'error') */
  function ayah(surahNo, ayahNo, onState) {
    var src = recitationSrc(surahNo, ayahNo);
    if (current && currentSrc === src) { stop(); if (onState) onState('stopped'); return null; }
    stop();
    var a = new Audio(src);
    a.preload = 'auto';
    current = a;
    currentSrc = src;
    a.addEventListener('ended', function () {
      if (current === a) { current = null; currentSrc = ''; }
      if (onState) onState('ended');
    });
    a.addEventListener('error', function () { if (onState) onState('error'); });
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (onState) onState('error'); });
    if (onState) onState('playing');
    return a;
  }

  function isPlaying(surahNo, ayahNo) {
    return !!current && currentSrc === recitationSrc(surahNo, ayahNo);
  }

  /* شرح مسجّل: يُجرَّب mp3 ثم wav؛ إن لم يوجد يُخفى الزر. cb(src|null) */
  function narration(surahId, ayahNo, cb) {
    var key = surahId + '-' + ayahNo;
    if (narrCache[key] !== undefined) { cb(narrCache[key]); return; }
    var candidates = [BASE + surahId + '-' + ayahNo + '.mp3', BASE + surahId + '-' + ayahNo + '.wav'];
    var i = 0;
    function next() {
      if (i >= candidates.length) { narrCache[key] = null; cb(null); return; }
      var url = candidates[i++];
      fetch(url, { method: 'HEAD' }).then(function (r) {
        if (r && r.ok) { narrCache[key] = url; cb(url); }
        else next();
      }).catch(next);
    }
    next();
  }

  function playUrl(url, onState) {
    stop();
    var a = new Audio(url);
    current = a;
    currentSrc = url;
    a.addEventListener('ended', function () { current = null; if (onState) onState('ended'); });
    var p = a.play();
    if (p && p.catch) p.catch(function () { if (onState) onState('error'); });
    if (onState) onState('playing');
    return a;
  }

  window.SND = {
    preload: preload, play: play, ayah: ayah, isPlaying: isPlaying, stop: stop,
    narration: narration, playUrl: playUrl, recitationSrc: recitationSrc
  };
})();
