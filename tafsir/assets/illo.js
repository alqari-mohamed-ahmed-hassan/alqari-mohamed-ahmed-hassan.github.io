/* ============ رسوم توضيحية بسيطة، خطوط لا صور ============ */
(function () {
  'use strict';
  var open = '<svg viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="4" y="4" width="88" height="88" rx="26" fill="#fdf6e6" stroke="#e8d6b1" stroke-width="1.4"/>';
  var gold = '#bf8d3c';
  var close = '</svg>';
  function s(inner) { return open + inner + close; }

  var ILLO = {
    /* الفاتحة */
    f1: s('<path d="M26 66V38q11-7 22 0 11-7 22 0v28q-11-7-22 0-11-7-22 0Z"/>' +
      '<path d="M48 14l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7-5.3-4.4 6.9-.5Z" fill="' + gold + '" stroke="' + gold + '" stroke-width="1.2"/>'),
    f2: s('<path d="M26 50h44"/><path d="M30 50q18 16 36 0"/>' +
      '<path d="M48 40V26"/><path d="M38 36l-5-8"/><path d="M58 36l5-8" stroke="' + gold + '"/>'),
    f3: s('<path d="M48 72C24 56 27 34 41 34c4 0 7 3 7 6 0-3 3-6 7-6 14 0 17 22-7 38Z"/>' +
      '<path d="M48 20V12" stroke="' + gold + '"/><path d="M34 22l-4-6" stroke="' + gold + '"/><path d="M62 22l4-6" stroke="' + gold + '"/>'),
    f4: s('<path d="M48 26v44"/><path d="M36 74h24"/><path d="M26 34h44"/>' +
      '<path d="M26 34l-8 10a8 8 0 0 0 16 0Z"/><path d="M70 34l-8 10a8 8 0 0 0 16 0Z"/>' +
      '<circle cx="48" cy="22" r="3.2" fill="' + gold + '" stroke="' + gold + '"/>'),
    f5: s('<path d="M40 40h16l4 9v12l-4 9H40l-4-9V49Z"/><path d="M44 34h8"/><path d="M44 34q4-9 8 0"/>' +
      '<circle cx="48" cy="55" r="5" fill="' + gold + '" stroke="' + gold + '"/>' +
      '<path d="M26 46l-6-3M70 46l6-3M26 64l-6 3M70 64l6 3" stroke="' + gold + '"/>'),
    f6: s('<path d="M34 80L46 38"/><path d="M62 80L50 38"/><path d="M40 38h16"/>' +
      '<path d="M48 12l2.4 5.9 6.4.5-4.9 4.1 1.6 6.2-5.5-3.4-5.5 3.4 1.6-6.2-4.9-4.1 6.4-.5Z" fill="' + gold + '" stroke="' + gold + '" stroke-width="1.2"/>'),
    f7: s('<path d="M48 80V58"/><path d="M48 58L34 42"/><path d="M48 58l14-16"/>' +
      '<path d="M34 26l2.2 5.4 5.8.4-4.4 3.8 1.4 5.6-5-3.1-5 3.1 1.4-5.6-4.4-3.8 5.8-.4Z" fill="' + gold + '" stroke="' + gold + '" stroke-width="1.1"/>' +
      '<circle cx="62" cy="40" r="3" stroke="#7b8a82"/>'),
    /* الناس */
    n1: s('<path d="M48 20l20 8v18c0 14-11 22-20 27-9-5-20-13-20-27V28Z"/>' +
      '<path d="M48 38l2.6 6.2 6.7.5-5.1 4.3 1.7 6.5-5.9-3.6-5.9 3.6 1.7-6.5-5.1-4.3 6.7-.5Z" fill="' + gold + '" stroke="' + gold + '" stroke-width="1.1"/>'),
    n2: s('<path d="M30 64l-8-30 17 11L48 26l9 19 17-11-8 30Z"/><path d="M30 70h36"/>' +
      '<circle cx="22" cy="30" r="2.6" fill="' + gold + '" stroke="' + gold + '"/><circle cx="48" cy="22" r="2.6" fill="' + gold + '" stroke="' + gold + '"/><circle cx="74" cy="30" r="2.6" fill="' + gold + '" stroke="' + gold + '"/>'),
    n3: s('<path d="M34 74V50a14 14 0 0 1 28 0v24"/><path d="M26 74h44"/>' +
      '<circle cx="48" cy="52" r="5" fill="' + gold + '" stroke="' + gold + '"/>' +
      '<path d="M48 34v6M40 40l-4-4M56 40l4-4" stroke="' + gold + '"/>'),
    n4: s('<path d="M64 44a16 16 0 1 0-8 24"/><path d="M56 50a7 7 0 1 0-3 11"/>' +
      '<path d="M30 64l-7 7m0 0h9m-9 0v-9" stroke="' + gold + '"/>'),
    n5: s('<path d="M48 74C24 58 27 36 41 36c4 0 7 3 7 6 0-3 3-6 7-6 14 0 17 22-7 38Z"/>' +
      '<path d="M52 46a7 7 0 1 0-3 11" stroke="' + gold + '"/>'),
    n6: s('<path d="M38 40a8 8 0 1 0 4 13"/><path d="M33 47a4 4 0 1 0 2 6" stroke="' + gold + '"/>' +
      '<circle cx="62" cy="42" r="6"/><path d="M52 70q10-13 20 0"/>')
  };

  window.ILLO = ILLO;
})();
