/* MervinHub — 404 page chrome. */
(function () {
  'use strict';
  function init() {
    if (window.MH) window.MH.mount(null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
