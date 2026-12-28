/* radio-sec.js — the radios section, restored to her old design, playing through MediaSource. */
(function () {
  'use strict';
  if (window.__rs) return;
  window.__rs = 1;

  var RD = null, RIDX = -1, RTR = null;

  var CSS = [
    '.rlist{display:flex;flex-direction:column;gap:6px}',
    '.rr{display:flex;align-items:center;gap:8px;padding:5px 10px;border:1.5px solid var(--gold);border-radius:10px;background:linear-gradient(180deg,var(--card),var(--card2));cursor:pointer;font-size:14px;line-height:1.35}',
    '.rr.on{border-color:var(--gold2);box-shadow:0 0 0 1px var(--gold2) inset}',
    '.rr .rn{flex:0 0 26px;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid var(--gold2);color:var(--gold2);font-size:12px}',
    '.rr .rt{flex:1;min-width:0;line-height:1.5}',
    '.rmsg{min-height:18px;font-size:12.5px;color:var(--muted);padding:6px 4px 0;line-height:1.4}',
    '.qct{color:var(--gold);font-weight:700;padding:2px 4px 8px;font-size:15px}',
    '.qcw{display:flex;align-items:center;gap:6px}',
    '.qcar{flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
    '.qcar::-webkit-scrollbar{display:none}',
    '.qcar .rr{flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always;box-sizing:border-box}',
    '.qib{flex:0 0 26px;width:26px;height:38px;border-radius:9px;border:1.5px solid var(--gold);background:var(--card);color:var(--gold2);font-size:18px;font-family:inherit;padding:0;cursor:pointer}',
    '.qcn{text-align:center;font-size:11px;color:var(--muted);margin-top:4px}',
    'html body #app #qr#qr#qr{padding:7px 8px !important}',
    'html body #app #qr#qr#qr::before{margin:0 0 2px !important;font-size:9px !important;letter-spacing:3px !important}',
    'html body #app #qr#qr#qr::after{margin:2px 0 0 !important;font-size:9px !important;letter-spacing:3px !important}',
    '#qr .qct{padding:0 2px 2px;font-size:13px}',
    '#qr .qcw{gap:4px}',
    '#qr .qcn{margin-top:2px}',
    '#qr .rmsg{padding:2px 2px 0;min-height:15px}',
  ].join('');

  function addCSS() {
    if (document.getElementById('rscss')) return;
    var s = document.createElement('style');
    s.id = 'rscss'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function rList() { return (RD && RD.stations) || []; }
  function rMsg(t) { var e = document.getElementById('rmsg'); if (e) e.textContent = t || ''; }
  function rMark() {
    document.querySelectorAll('.rr').forEach(function (el) {
      var i = +el.dataset.i, on = (i === RIDX);
      el.classList.toggle('on', on);
      var n = el.querySelector('.rn');
      if (n) n.textContent = on ? (el.dataset.st === 'e' ? '✖' : (Radio.state().playing ? '⏸' : '▶')) : '▶';
    });
  }
  function rRows() {
    var L = rList();
    if (!L.length) return '';
    return L.map(function (s, i) {
      return '<div class="rr" data-i="' + i + '" onclick="rPlay(' + i + ')"><span class="rn">▶</span><span class="rt">' + esc(s.name) + '</span></div>';
    }).join('');
  }

  function status() {
    var s = Radio.state();
    var st = rList()[RIDX];
    if (!st) { rMsg(''); return; }
    if (s.playing) {
      rMsg('بيشتغل: ' + st.name);
      clearTimeout(RTR); RTR = setTimeout(function () { if (Radio.state().playing) rMsg('بيشتغل: ' + st.name); }, 4000);
    } else if (s.err) {
      var el = document.querySelector('.rr[data-i="' + RIDX + '"]');
      if (el) el.dataset.st = 'e';
      rMsg('«' + st.name + '» مش راجعة دلوقتي');
    } else if (s.mode) {
      rMsg('بنشغّل: ' + st.name + ' …');
    }
    rMark();
  }

  window.rPlay = function (i) {
    var L = rList(), s = L[i];
    if (!s) return;
    if (RIDX === i && Radio.state().playing) { Radio.stop(); rMsg('متوقف'); rMark(); return; }
    try { if (typeof gpStop === 'function') gpStop(); } catch (e) {}
    try { if (typeof hit === 'function') hit('p-' + h32(s.url)); } catch (e) {}
    RIDX = i;
    document.querySelectorAll('.rr').forEach(function (el) { delete el.dataset.st; });
    rMark();
    rMsg('بنشغّل: ' + s.name + ' …');
    Radio.play({ name: s.name, url: s.url });
  };
  window.rStop = function () {
    clearTimeout(RTR);
    try { Radio.stop(); } catch (e) {}
    RIDX = -1; rMark(); rMsg('');
  };

  function qrCard() {
    var L = rList();
    if (!L.length) return '';
    return '<div class="post" id="qr"><div class="qct">' + esc((RD && RD.title) || 'الإذاعات') + '</div>' +
      '<div class="qcw"><button class="qib" aria-label="السابق" onclick="qcGo(-1)">›</button>' +
      '<div class="qcar" id="qcar">' + rRows() + '</div>' +
      '<button class="qib" aria-label="التالي" onclick="qcGo(1)">‹</button></div>' +
      '<div class="qcn" id="qcn"></div><div class="rmsg" id="rmsg"></div></div>';
  }

  window.qcIdx = function () {
    var e = document.getElementById('qcar');
    return e ? Math.round(Math.abs(e.scrollLeft) / Math.max(1, e.clientWidth)) : 0;
  };
  window.qcNum = function (i) {
    var e = document.getElementById('qcar'), c = document.getElementById('qcn');
    if (e && c) c.textContent = '◎ ' + (i + 1) + ' / ' + e.children.length;
  };
  window.qcGo = function (d) {
    var e = document.getElementById('qcar');
    if (!e) return;
    var n = e.children.length, i = Math.max(0, Math.min(n - 1, window.qcIdx() + d));
    e.scrollTo({ left: -i * e.clientWidth, behavior: 'smooth' });
    window.qcNum(i);
  };
  window.qcInit = function () {
    var e = document.getElementById('qcar');
    if (!e) return;
    var i = Math.min(window.QCI || 0, e.children.length - 1);
    e.scrollLeft = -i * e.clientWidth;
    window.qcNum(i);
    if (e.__qc) return;
    e.__qc = 1;
    var t;
    e.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { window.QCI = window.qcIdx(); window.qcNum(window.QCI); }, 80);
    });
  };

  function hook() {
    if (typeof views !== 'object' || !views) return;
    if (typeof S !== 'undefined' && S && !S.some(function (x) { return x[0] === 'quranradio'; })) {
      S.push(['quranradio', 'إِذَاعَةُ القُرْآنِ الكَرِيم', '◎']);
    }
    views.quranradio = function () {
      var t = 'الإِذَاعَات';
      return (typeof head === 'function' ? head(t, 1) : '<div class="top"><h2>' + t + '</h2></div>') +
        '<div class="rlist">' + rRows() + '</div><div class="rmsg" id="rmsg"></div>';
    };
    if (typeof views.home === 'function') {
      var orig = views.home;
      views.home = function () {
        var h = orig.apply(this, arguments);
        try {
          var card = qrCard();
          if (card && h.indexOf('id="qr"') < 0) {
            var at = h.indexOf('<div class="grid">');
            h = at >= 0 ? (h.slice(0, at) + card + h.slice(at)) : (h + card);
            setTimeout(function () { try { window.qcInit(); } catch (e) {} }, 30);
          }
        } catch (e) {}
        return h;
      };
    }
  }

  function boot() {
    addCSS();
    hook();
    try { Radio.onChange(status); } catch (e) {}
    if (location.hash === '#quranradio') { try { draw(); } catch (e) {} }
    fetch('radio.json?v=1', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        RD = j;
        try { rMark(); } catch (e) {}
        if (!location.hash || location.hash === '#' || location.hash === '#quranradio') { try { draw(); } catch (e) {} }
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
