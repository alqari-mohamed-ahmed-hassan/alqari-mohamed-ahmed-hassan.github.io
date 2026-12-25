/* إشعارات الموقع — client side.
   Fill CFG.worker and CFG.key after the Cloudflare Worker is deployed.
   While either is empty this file does nothing at all. */
(function(){
  var CFG = {
    worker: 'https://alqari-push.alqari-b680e4.workers.dev',
    key: 'BHyvagMWDVZyt9mrNcunHsag2-y7QDK-4558QLfjEp7H99MeCbGWP33HP6XSAH31w5NORTwXk6-spSQjH21t6go',
    minVisits: 2,                  // never on the first load
    snoozeDays: 45,                // after "مش دلوقتي"
    wa: 'https://whatsapp.com/channel/0029Vb9fepO72WTuuIYPAz0x'  // her WhatsApp channel
  };

  if (window.PUSH_CFG_OVERRIDE) { for (var kk in window.PUSH_CFG_OVERRIDE) CFG[kk] = window.PUSH_CFG_OVERRIDE[kk]; }

  var LS = {
    visits: 'pv', played: 'pl', snooze: 'pn', subscribed: 'ps'
  };
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  function num(k){ var v = parseInt(ls(k) || '0', 10); return isNaN(v) ? 0 : v; }
  function now(){ return Date.now(); }

  var isIOS = function(){
    var ua = navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  };
  var isStandalone = function(){
    return (window.navigator.standalone === true) ||
           (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  };
  var supported = function(){
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  };
  // iOS only exposes Notification inside a Home Screen web app; in a Safari tab it is undefined.
  var canAskHere = function(){
    if (!supported()) return false;
    if (isIOS() && !isStandalone()) return false;
    return true;
  };

  function b64uToBytes(s){
    var t = String(s).replace(/-/g,'+').replace(/_/g,'/');
    while (t.length % 4) t += '=';
    var bin = atob(t), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* the decision the card is based on — kept pure so it can be tested */
  function decide(s){
    if (!CFG.worker || !CFG.key) return 'off';
    if (s.subscribed) return 'subscribed';
    if (s.snoozedUntil && s.snoozedUntil > s.now) return 'snoozed';
    if (s.permission === 'denied') return 'blocked';
    if (!s.canAskHere) return isIOS() && !s.standalone ? 'ios_install' : 'unsupported';
    if (!(s.visits >= CFG.minVisits || s.played)) return 'wait';
    return 'ask';
  }

  function state(){
    return {
      subscribed: ls(LS.subscribed) === '1',
      snoozedUntil: num(LS.snooze),
      permission: (typeof Notification !== 'undefined' && Notification.permission) || 'default',
      canAskHere: canAskHere(),
      standalone: isStandalone(),
      visits: num(LS.visits),
      played: ls(LS.played) === '1',
      now: now()
    };
  }

  function api(path, body){
    return fetch(CFG.worker.replace(/\/$/,'') + path, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(body)
    }).then(function(r){ return r.json().catch(function(){ return {}; }); });
  }

  function subscribe(){
    return navigator.serviceWorker.ready.then(function(reg){
      return Notification.requestPermission().then(function(perm){
        if (perm !== 'granted') throw new Error('perm');
        return reg.pushManager.getSubscription().then(function(existing){
          if (existing) return existing;
          return reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64uToBytes(CFG.key)});
        });
      });
    }).then(function(sub){
      var j = sub.toJSON();
      return api('/sub', {endpoint: j.endpoint, keys: j.keys, ua: navigator.userAgent.slice(0,120)})
        .then(function(){ ls(LS.subscribed, '1'); return true; });
    });
  }

  function unsubscribe(){
    return navigator.serviceWorker.ready.then(function(reg){
      return reg.pushManager.getSubscription().then(function(sub){
        if (!sub) return null;
        var ep = sub.endpoint;
        return sub.unsubscribe().then(function(){ return api('/unsub', {endpoint: ep}); });
      });
    }).then(function(){ ls(LS.subscribed, '0'); });
  }

  /* ---------- UI ---------- */
  var GOLD = 'var(--gold,#d9b25f)', BG = 'var(--card,#0f0f0f)', TXT = 'var(--text,#f4efe2)', MUT = 'var(--muted,#9a9a9a)';
  function el(html){
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function cardHTML(kind){
    var iosLine = '<div class="hint" style="color:'+MUT+';font-size:13px;margin-top:6px">آيفون: اضغطي زر المشاركة في سفاري، اختاري «إضافة إلى الشاشة الرئيسية»، وبعدين افتحي الأيقونة ووافقي على الإشعارات.</div>';
    return '<div id="pushcard" style="order:8;margin:14px 12px 18px;padding:14px;border:1px solid '+GOLD+';border-radius:16px;background:'+BG+';color:'+TXT+'">' +
      '<div style="font-weight:700;margin-bottom:6px">تفعيل الإشعارات</div>' +
      '<div style="font-size:14px;color:'+TXT+'">خليك أول من يعرف لما ينزل جديد أو تيجي مناسبة.</div>' +
      (kind === 'ios_install' ? iosLine : '') +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button id="pushyes" style="flex:1;padding:10px;border-radius:12px;border:0;background:'+GOLD+';color:#111;font-weight:700">' +
          (kind === 'ios_install' ? 'تمام' : 'فعّل الإشعارات') + '</button>' +
        '<button id="pushno" style="flex:1;padding:10px;border-radius:12px;border:1px solid '+MUT+';background:transparent;color:'+TXT+'">مش دلوقتي</button>' +
      '</div></div>';
  }
  function removeCard(){ var c = document.getElementById('pushcard'); if (c) c.remove(); }

  function mountCard(){
    var st = state(), kind = decide(st);
    if (kind !== 'ask' && kind !== 'ios_install') { removeCard(); return; }
    if (document.getElementById('pushcard')) return;
    var host = document.getElementById('app') || document.body;
    var card = el(cardHTML(kind));
    host.appendChild(card);
    card.querySelector('#pushno').addEventListener('click', function(){
      ls(LS.snooze, String(now() + CFG.snoozeDays*86400000));
      removeCard();
    });
    card.querySelector('#pushyes').addEventListener('click', function(){
      if (kind === 'ios_install'){
        var l = card.querySelector('.hint');
        if (l) l.style.display = 'block';
        return;
      }
      var b = this; b.disabled = true; b.textContent = '...';
      subscribe().then(function(){ removeCard(); renderRow(); })
        .catch(function(){ b.disabled = false; b.textContent = 'فعّل الإشعارات';
          if (typeof Notification !== 'undefined' && Notification.permission === 'denied'){
            var w = document.createElement('div');
            w.style.cssText = 'color:'+MUT+';font-size:13px;margin-top:8px';
            w.textContent = 'الإشعارات متقفلة من إعدادات المتصفح. افتحيها من إعدادات الموقع في المتصفح.';
            card.appendChild(w);
          }
        });
    });
  }

  function renderRow(){
    var host = document.getElementById('pushrow');
    if (!host) return;
    var st = state(), kind = decide(st);
    var label = st.subscribed ? 'مفعّلة' : (st.permission === 'denied' ? 'متقفلة من المتصفح' : 'متوقفة');
    host.querySelector('.hint').textContent = label;
    var btn = host.querySelector('button');
    if (!btn) return;
    if (st.subscribed){ btn.textContent = 'إيقاف'; btn.onclick = function(){ unsubscribe().then(renderRow); }; }
    else { btn.textContent = (kind === 'ios_install' ? 'إزاي؟' : 'تفعيل'); btn.onclick = function(){
      if (kind === 'ios_install'){ alert('آيفون: زر المشاركة في سفاري ← «إضافة إلى الشاشة الرئيسية» ← افتحي الأيقونة ← فعّلي الإشعارات من هنا.'); return; }
      subscribe().then(renderRow).catch(function(){ renderRow(); });
    }; }
  }

  function mountSettingsRow(){
    if (!location.hash || location.hash.indexOf('settings') < 0) { var old = document.getElementById('pushrow'); if (old) old.remove(); return; }
    if (document.getElementById('pushrow')) { renderRow(); return; }
    var list = document.querySelector('#app .list');
    if (!list) return;
    var kind = decide(state());
    if (kind !== 'off'){
      var row = el('<div class="row" id="pushrow"><div class="n">🔔</div>الإشعارات<span class="hint"></span>' +
                   '<button class="bw" style="width:auto;margin:0;padding:6px 12px">تفعيل</button></div>');
      list.appendChild(row);
    }
    renderRow();
  }


  /* ---------- install (PWA) row, same shape as the notifications row ---------- */
  window.__ip = null;
  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault(); window.__ip = e; try { mountInstallRow(); } catch(_){}
  });
  window.addEventListener('appinstalled', function(){ window.__ip = null; try { mountInstallRow(); } catch(_){} });
  window.__installed = function(){
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (navigator.standalone === true) return true;
    } catch(_){}
    return false;
  };
  window.__doInstall = function(btn){
    var row = btn && btn.parentNode;
    if (window.__ip){
      try { window.__ip.prompt(); } catch(_){}
      var pr = window.__ip.userChoice;
      window.__ip = null;
      if (pr && pr.then) pr.then(function(){ try { mountInstallRow(); } catch(_){} });
      else { try { mountInstallRow(); } catch(_){} }
      return;
    }
    var h = row && row.querySelector ? row.querySelector('.hint') : null;
    if (h) h.textContent = 'من قايمة المتصفح ⋮ ← تثبيت التطبيق';
  };
  function mountInstallRow(){
    var old = document.getElementById('instrow');
    if (!location.hash || location.hash.indexOf('settings') < 0){ if (old) old.remove(); return; }
    var list = document.querySelector('#app .list');
    if (!list) return;
    var done = window.__installed();
    if (old && old.dataset.st === (done ? 'd' : 'n')) return;
    if (old) old.remove();
    var row = el('<div class="row" id="instrow"><div class="n">📲</div>تثبيت الموقع<span class="hint">' +
                 (done ? 'مثبّت على الجهاز' : 'زي تطبيق على الشاشة') + '</span>' +
                 (done ? '' : '<button class="bw" style="width:auto;margin:0;padding:6px 12px">تثبيت</button>') + '</div>');
    row.dataset.st = done ? 'd' : 'n';
    var ib = row.querySelector('button');
    if (ib) ib.addEventListener('click', function(){ window.__doInstall(ib); });
    list.appendChild(row);
  }

  function afterDraw(){
    try { mountCard(); } catch(e){}
    try { mountSettingsRow(); } catch(e){}
    try { mountInstallRow(); } catch(e){}
  }

  /* ---------- boot ---------- */
  try { localStorage.removeItem('wn'); } catch(e){}   /* old WhatsApp-card dismissal flag: feature removed, flag cleared */
  ls(LS.visits, String(num(LS.visits) + 1));
  document.addEventListener('play', function(){ ls(LS.played, '1'); }, true);

  var app = document.getElementById('app');
  if (app && window.MutationObserver){
    var t = null;
    new MutationObserver(function(){ clearTimeout(t); t = setTimeout(afterDraw, 60); }).observe(app, {childList:true});
  }
  window.addEventListener('hashchange', function(){ setTimeout(afterDraw, 60); });
  setTimeout(afterDraw, 400);

  window.PushUI = {decide: decide, state: state, subscribe: subscribe, unsubscribe: unsubscribe, cfg: CFG, mount: afterDraw};
})();
