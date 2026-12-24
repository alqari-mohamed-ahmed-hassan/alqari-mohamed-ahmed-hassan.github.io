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
  function filesFor(surahId, ayahNo) {
    if (surahId === 'nas') return ['nas-1.mp3'];
    if (ayahNo === 5) return ['fatiha-5.mp3', 'fatiha-5-2.mp3'];
    return ['fatiha-' + ayahNo + '.mp3'];
  }

  function narration(surahId, ayahNo, cb) {
    var key = surahId + '-' + ayahNo;
    if (narrCache[key] !== undefined) { cb(narrCache[key]); return; }
    var list = filesFor(surahId, ayahNo);
    var urls = list.map(function (f) { return BASE + f; });
    fetch(urls[0], { method: 'HEAD' }).then(function (r) {
      if (r && r.ok) { narrCache[key] = urls; cb(urls); }
      else { narrCache[key] = null; cb(null); }
    }).catch(function () { narrCache[key] = null; cb(null); });
  }

  /* تشغيل قائمة ملفات متتابعة */
  var listToken = 0;
  function playList(urls, onState) {
    var token = ++listToken;
    stop();
    function step(i) {
      if (token !== listToken) return;
      if (i >= urls.length) { if (onState) onState('ended'); return; }
      var a = new Audio(urls[i]);
      current = a;
      currentSrc = urls[i];
      a.addEventListener('ended', function () { if (token === listToken) step(i + 1); });
      a.addEventListener('error', function () { if (onState) onState('error'); });
      var p = a.play();
      if (p && p.catch) p.catch(function () { if (onState) onState('error'); });
      if (onState) onState('playing');
    }
    step(0);
  }

  function stopList() { listToken++; stop(); }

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
    narration: narration, playUrl: playUrl, playList: playList, stopList: stopList,
    recitationSrc: recitationSrc
  };
})();
