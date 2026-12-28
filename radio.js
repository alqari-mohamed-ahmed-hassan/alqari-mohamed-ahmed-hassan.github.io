/* radio.js — live-stream player that does not depend on the platform's stream handling.
   Route 1: MediaSource (fetch bytes, feed the element ourselves).
   Route 2: plain <audio src> fallback when MSE is unavailable or fails. */
(function () {
  'use strict';
  if (window.Radio) return;

  var el = null, ms = null, sb = null, ctl = null, queue = [], running = false;
  var st = { playing: false, mode: '', station: null, bytes: 0, chunks: 0, err: '' };
  var onState = function () {};

  function fire() { try { onState(st); } catch (e) {} }
  function setErr(m) { st.err = m; fire(); }

  function ensureEl() {
    if (!el) {
      el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
      el.addEventListener('playing', function () { st.playing = true; fire(); });
      el.addEventListener('pause', function () { st.playing = false; fire(); });
      el.addEventListener('error', function () {
        if (st.mode === 'mse') { setErr('mse-error'); plainFallback(); }
        else { st.playing = false; setErr('media-error'); }
      });
    }
    return el;
  }

  function mseOK() {
    try { return !!(window.MediaSource && MediaSource.isTypeSupported('audio/mpeg')); } catch (e) { return false; }
  }

  function appendNext() {
    if (!sb || sb.updating || !queue.length || !ms || ms.readyState !== 'open') return;
    var chunk = queue.shift();
    try { sb.appendBuffer(chunk); } catch (e) { if (e && e.name === 'QuotaExceededError') { trim(true); queue.unshift(chunk); } }
  }

  function trim(force) {
    if (!sb || sb.updating || !el) return;
    try {
      var b = sb.buffered;
      if (!b.length) return;
      var start = b.start(0), end = b.end(b.length - 1);
      var keep = 20;
      if (el.currentTime - start > keep || force) {
        var to = Math.max(0, el.currentTime - keep / 2);
        if (to > start + 1) sb.remove(start, to);
      }
      // if we are far behind live, jump forward so latency does not grow
      if (end - el.currentTime > 25) { el.currentTime = end - 4; }
    } catch (e) {}
  }

  function pump(url) {
    fetch(url, { mode: 'cors', signal: ctl.signal, cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('http ' + res.status);
        var rd = res.body.getReader();
        function loop() {
          if (!running) return;
          rd.read().then(function (x) {
            if (x.done) { if (running) setErr('stream-ended'); return; }
            st.bytes += x.value.length; st.chunks++;
            queue.push(x.value);
            appendNext();
            if (st.chunks % 8 === 0) { trim(); fire(); }
            loop();
          }).catch(function (e) { if (running) setErr('read ' + e.name); });
        }
        loop();
      })
      .catch(function (e) { if (running) setErr('fetch ' + e.name); });
  }

  function plainFallback() {
    var url = st.station && st.station.url;
    if (!url) return;
    teardown();
    st.mode = 'plain';
    var a = ensureEl();
    a.src = url;
    a.play().catch(function (e) { setErr('play ' + e.name); });
    fire();
  }

  function teardown() {
    running = false;
    queue = [];
    try { if (ctl) ctl.abort(); } catch (e) {}
    ctl = null;
    try { if (sb && ms && ms.readyState === 'open') ms.endOfStream(); } catch (e) {}
    sb = null;
    try { if (el) { el.pause(); el.removeAttribute('src'); el.load(); } } catch (e) {}
    try { if (ms) URL.revokeObjectURL(el.src); } catch (e) {}
    ms = null;
  }

  function play(station) {
    stop();
    st = { playing: false, mode: '', station: station, bytes: 0, chunks: 0, err: '' };
    if (!station || !station.url) { setErr('no-station'); return; }
    var a = ensureEl();
    if (!mseOK()) { plainFallback(); return; }
    st.mode = 'mse';
    ms = new MediaSource();
    a.src = URL.createObjectURL(ms);
    ctl = new AbortController();
    running = true;
    ms.addEventListener('sourceopen', function () {
      try {
        sb = ms.addSourceBuffer('audio/mpeg');
        sb.addEventListener('updateend', function () { appendNext(); trim(); });
      } catch (e) { setErr('addsource ' + e.name); plainFallback(); return; }
      a.play().catch(function (e) { setErr('play ' + e.name); });
      pump(station.url);
    });
    fire();
  }

  function stop() {
    teardown();
    st.playing = false; st.mode = '';
    fire();
  }

  window.Radio = {
    play: play,
    stop: stop,
    fallback: plainFallback,
    state: function () { return st; },
    onChange: function (f) { onState = f || function () {}; },
    mseOK: mseOK
  };
})();
