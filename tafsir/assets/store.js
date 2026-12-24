/* ============ حفظ الملف والتقدم على الجهاز ============ */
(function () {
  'use strict';
  var K = {
    profile: 'tafsir.profile',
    tafsir: 'tafsir.choice',
    simple: 'tafsir.simple'
  };
  function get(k, def) {
    try { var v = localStorage.getItem(k); return v == null ? def : v; } catch (e) { return def; }
  }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getJSON(k) {
    try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; }
  }
  function setJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var STORE = {
    profile: function () { return getJSON(K.profile); },
    saveProfile: function (p) { setJSON(K.profile, p); },
    clearProfile: function () { try { localStorage.removeItem(K.profile); } catch (e) {} },

    track: function () { var p = this.profile(); return p && p.track === 'kids' ? 'kids' : 'adults'; },
    name: function () { var p = this.profile(); return p && p.name ? p.name : ''; },

    tafsir: function () {
      var t = get(K.tafsir, 'saadi');
      return ['saadi', 'ibnkathir', 'tabari'].indexOf(t) >= 0 ? t : 'saadi';
    },
    setTafsir: function (t) { set(K.tafsir, t); },

    simple: function () { return get(K.simple, null); },
    setSimple: function (v) { set(K.simple, v ? '1' : '0'); },

    progKey: function (surah) {
      return 'tafsir.progress.' + this.track() + '.' + (this.track() === 'kids' ? 'saadi' : this.tafsir()) + '.' + surah;
    },
    progress: function (surah) { return getJSON(this.progKey(surah)); },
    saveProgress: function (surah, obj) { setJSON(this.progKey(surah), obj); },
    resetProgress: function (surah) { try { localStorage.removeItem(this.progKey(surah)); } catch (e) {} },

    gameKey: function (surah, kind) { return 'tafsir.game.' + surah + '.' + kind; },
    game: function (surah, kind) { return getJSON(this.gameKey(surah, kind)); },
    saveGame: function (surah, kind, obj) { setJSON(this.gameKey(surah, kind), obj); }
  };
  window.STORE = STORE;
})();
