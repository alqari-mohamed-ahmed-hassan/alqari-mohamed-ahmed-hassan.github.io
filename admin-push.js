/* لوحة التحكم: إشعارات الموقع (worker + مفتاح الإرسال).
   تُحمَّل من admin.html. لا تعمل شيئًا قبل أن يُلصق رابط الـworker ومفتاح الإرسال. */
(function(){
  var LS = {url:'purl', auto:'pauto', title:'ptitle', body:'pbody'};
  function get(k, d){ try{ var v = localStorage.getItem(k); return v === null ? (d||'') : v; }catch(e){ return d||''; } }
  function set(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function token(){
    try{ var a = sessionStorage && sessionStorage.getItem('t'); if (a) return a; }catch(e){}
    try{ var b = localStorage && localStorage.getItem('t'); if (b) return b; }catch(e){}
    return '';
  }
  function cfg(){ return {url: get(LS.url).replace(/\/$/,''), auto: get(LS.auto, '1') === '1',
                          title: get(LS.title, 'جديد على الموقع'), body: get(LS.body, 'نزل جديد على موقع القارئ محمد أحمد حسن، افتحوا وشوفوا.')}; }
  function on(){ return !!(cfg().url && token()); }

  function api(path, opts){
    var c = cfg();
    opts = opts || {};
    opts.headers = Object.assign({'Content-Type':'application/json','Authorization':'Bearer '+token()}, opts.headers||{});
    return fetch(c.url + path, opts).then(function(r){ return r.json().catch(function(){ return {}; }); });
  }

  /* send with batching: the worker takes a cursor, so we loop until done */
  function send(payload, onProgress){
    var c = cfg(), total = {sent:0, failed:0, removed:0}, cursor = null, rounds = 0;
    function step(){
      var q = '/send?batch=20' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
      return api(q, {method:'POST', body: JSON.stringify(payload)}).then(function(j){
        if (j.error) throw new Error(j.error);
        total.sent += j.sent||0; total.failed += j.failed||0; total.removed += j.removed||0;
        cursor = j.done ? null : j.cursor;
        rounds++;
        if (onProgress) onProgress(total);
        if (cursor && rounds < 100) return step();
        return total;
      });
    }
    return step();
  }

  /* automatic send after a publish */
  var PUBLISH = /add item|إضافة جماعية|photos|new post|add gallery|صورة جديدة|عنصر جديد/i;
  function afterSave(msg){
    try{
      if (!on() || !cfg().auto) return;
      if (!PUBLISH.test(String(msg||''))) return;
      var c = cfg();
      send({title: c.title, body: c.body, url: './', tag: 'new'}).catch(function(){});
    }catch(e){}
  }
  var realSave = window.save;
  if (typeof realSave === 'function'){
    window.save = function(msg){
      var p = realSave.apply(this, arguments);
      if (p && p.then) p.then(function(){ afterSave(msg); }).catch(function(){});
      return p;
    };
  }

  /* panel box */
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function todayEvents(){
    try{
      var ev = (window.DATA && DATA.events) || [];
      var d = new Date(Date.now() + 2*3600*1000).toISOString().slice(0,10), md = d.slice(5);
      return ev.filter(function(e){
        if (!e || !e.date) return false;
        return e.yearly ? e.date.slice(5) === md : e.date === d;
      });
    }catch(e){ return []; }
  }

  function boxHTML(){
    var c = cfg(), ev = todayEvents();
    var setup = on() ? '' :
      '<p class="sm">لسه مش مربوط. الصقي رابط الـworker مرة واحدة (بيتحفظ في الجهاز ده بس). الإرسال بيستخدم توكن GitHub اللي في اللوحة، مش مفتاح تاني.</p>' +
      '<input id="puUrl" dir="ltr" placeholder="https://....workers.dev">' +
      '<button onclick="AP.saveCfg()">حفظ الإعدادات</button>' +
      (token() ? '' : '<p class="sm">سجّلي دخول اللوحة الأول عشان الإرسال يشتغل.</p>');
    var main = on() ?
      '<p class="sm">المتابعين: <b id="puCount">...</b></p>' +
      '<p class="sm">عنوان الإشعار</p><input id="puTitle" value="'+esc(c.title)+'">' +
      '<p class="sm">نص الإشعار</p><input id="puBody" value="'+esc(c.body)+'">' +
      '<label class="sm"><input type="checkbox" id="puAuto" '+(c.auto?'checked':'')+'> ابعت إشعار تلقائي بعد كل إضافة جديدة</label>' +
      '<button onclick="AP.sendManual()">ابعت إشعار للمتابعين</button>' +
      '<div id="puMsg" class="sm"></div>' +
      '<p class="sm">مناسبات النهاردة</p>' +
      (ev.length ? ev.map(function(e,i){ return '<div class="it"><span>'+esc(e.title)+'</span><button onclick="AP.sendOcc('+i+')">ابعت</button></div>'; }).join('')
                 : '<p class="sm">مفيش مناسبة النهاردة.</p>') +
      '<p class="sm"><button onclick="AP.reset()">تغيير رابط الـworker</button></p>' : '';
    return '<div class="box" id="pushbox"><h3>🔔 الإشعارات</h3>' + setup + main + '</div>';
  }

  function say(t, err){
    var m = document.getElementById('puMsg');
    if (!m) return;
    m.textContent = t;
    m.style.color = err ? '#b3261e' : '';
  }

  window.AP = {
    _dbg: function(){ return {on: on(), cfg: cfg(), token: token() ? 'set' : 'empty'}; },
    saveCfg: function(){
      var u = (document.getElementById('puUrl')||{}).value || '';
      if (!/^https?:\/\//.test(u)) return alert('رابط الـworker لازم يبدأ بـ https');
      set(LS.url, u.trim()); redraw();
    },
    reset: function(){ set(LS.url,''); redraw(); },
    sendManual: function(){
      var t = (document.getElementById('puTitle')||{}).value || '';
      var b = (document.getElementById('puBody')||{}).value || '';
      set(LS.title, t); set(LS.body, b);
      set(LS.auto, (document.getElementById('puAuto')||{}).checked ? '1' : '0');
      say('بيبعت ...');
      send({title:t, body:b, url:'./', tag:'new'}, function(x){ say('اتبعت لـ '+x.sent+' ...'); })
        .then(function(x){ say('تم: '+x.sent+' وصل، '+x.removed+' اتشال (مش موجود)، '+x.failed+' فشل.'); })
        .catch(function(e){ say('وقف: '+e.message, 1); });
    },
    sendOcc: function(i){
      var e = todayEvents()[i];
      if (!e) return;
      say('بيبعت ...');
      send({title:'مناسبة اليوم', body:e.title, url:'./', tag:'occ'})
        .then(function(x){ say('تم: '+x.sent+' وصل.'); })
        .catch(function(err){ say('وقف: '+err.message, 1); });
    }
  };

  function count(){
    if (!on()) return;
    api('/count').then(function(j){
      var el = document.getElementById('puCount');
      if (el) el.textContent = (j && typeof j.n === 'number') ? j.n : '—';
    }).catch(function(){
      var el = document.getElementById('puCount');
      if (el) el.textContent = 'مش عرفت أقرا';
    });
  }

  function redraw(){
    var c = document.getElementById('c');
    if (!c) return;
    var old = document.getElementById('pushbox');
    if (old) old.remove();
    if (!location.hash || location.hash === '#' || location.hash === '') {
      c.insertAdjacentHTML('beforeend', boxHTML());
      count();
    }
  }

  var c = document.getElementById('c');
  if (c && window.MutationObserver){
    var t = null;
    new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){
      if (document.getElementById('pushbox')) return;
      redraw();
    }, 80); }).observe(c, {childList:true});
  }
  window.addEventListener('hashchange', function(){ setTimeout(redraw, 80); });
  setTimeout(redraw, 600);
})();
