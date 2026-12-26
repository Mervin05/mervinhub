/* MervinHub shared UI: chrome, cards, rows, search, watchlist, toasts, dialogs. */
(function () {
  'use strict';

  var C = window.MH_CONFIG || {};
  var Data = window.MHData;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ icons */
  var PATHS = {
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5.5 9.4V21h13V9.4"/><path d="M9.8 21v-6.2h4.4V21"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
    tv: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="m8 3 4 4 4-4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.7-3.7"/>',
    bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    play: '<path d="M7 4.8v14.4a.6.6 0 0 0 .92.5l11.2-7.2a.6.6 0 0 0 0-1L7.92 4.3A.6.6 0 0 0 7 4.8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6h.01"/>',
    chevronLeft: '<path d="m14.5 5-7 7 7 7"/>',
    chevronRight: '<path d="m9.5 5 7 7-7 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.8 1-5.8L3.5 9.8l5.9-.9z"/>',
    shield: '<path d="M12 3 4.5 6v5.4c0 4.6 3.1 8.5 7.5 9.6 4.4-1.1 7.5-5 7.5-9.6V6z"/><path d="m8.7 12 2.2 2.2 4.4-4.5"/>',
    sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m18.5 15 .7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7z"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="6" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="m8.3 10.8 7-3.7M8.3 13.2l7 3.7"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
    arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.2A1.8 1.8 0 0 0 9.1 21h5.8a1.8 1.8 0 0 0 1.8-1.8L17.5 7M10 11v6M14 11v6"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 4l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1.2-1.2"/>',
    youtube: '<path d="M21.5 7.5a3 3 0 0 0-2.1-2.1C17.5 5 12 5 12 5s-5.5 0-7.4.4A3 3 0 0 0 2.5 7.5 31 31 0 0 0 2 12a31 31 0 0 0 .5 4.5 3 3 0 0 0 2.1 2.1C6.5 19 12 19 12 19s5.5 0 7.4-.4a3 3 0 0 0 2.1-2.1A31 31 0 0 0 22 12a31 31 0 0 0-.5-4.5z"/><path d="m10 15 5-3-5-3z"/>',
    wifioff: '<path d="M3 3l18 18M8.5 14.5a5 5 0 0 1 7 0M5 11a10 10 0 0 1 4-2.4M13.5 8.7A10 10 0 0 1 19 11M10.2 17.7a2.6 2.6 0 0 1 3.6 0M12 21h.01"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'
  };

  function icon(name, cls) {
    return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (PATHS[name] || '') + '</svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function qs() {
    var out = {};
    new URLSearchParams(location.search).forEach(function (v, k) { out[k] = v; });
    return out;
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  /* ------------------------------------------------------------------ store */
  var LIST_KEY = 'mh_list_v1';
  var HIST_KEY = 'mh_history_v1';

  function readStore(key) {
    try { var v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeStore(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function snapshot(item, extra) {
    var type = item.type || 'movie';
    return Object.assign({
      key: item.key || (type + '-' + item.id),
      type: type, id: item.id,
      title: Data.titleOf(item),
      poster: item.poster || item.poster_path || '',
      backdrop: item.backdrop || item.backdrop_path || '',
      year: Data.yearOf(item), date: item.date || '', rating: Data.ratingOf(item)
    }, extra || {});
  }

  var Store = {
    listAll: function () { return readStore(LIST_KEY); },
    listHas: function (key) { return this.listAll().some(function (x) { return x.key === key; }); },
    toggle: function (item) {
      var key = item.key || (item.type + '-' + item.id);
      var all = this.listAll();
      var idx = all.findIndex(function (x) { return x.key === key; });
      if (idx > -1) { all.splice(idx, 1); writeStore(LIST_KEY, all); return false; }
      all.unshift(snapshot(item, { ts: Date.now() }));
      writeStore(LIST_KEY, all.slice(0, 120));
      return true;
    },
    listRemove: function (key) { writeStore(LIST_KEY, this.listAll().filter(function (x) { return x.key !== key; })); },
    historyAll: function () { return readStore(HIST_KEY); },
    historyAdd: function (item, s, e) {
      var key = item.key || (item.type + '-' + item.id);
      var all = this.historyAll().filter(function (x) { return x.key !== key; });
      all.unshift(snapshot(item, { s: s || 1, e: e || 1, ts: Date.now() }));
      writeStore(HIST_KEY, all.slice(0, 40));
    },
    historyRemove: function (key) { writeStore(HIST_KEY, this.historyAll().filter(function (x) { return x.key !== key; })); },
    historyClear: function () { writeStore(HIST_KEY, []); },
    findSaved: function (key) {
      return this.listAll().find(function (x) { return x.key === key; }) || this.historyAll().find(function (x) { return x.key === key; }) || null;
    }
  };

  function escSel(s) { return String(s).replace(/["\\]/g, '\\$&'); }

  function updateListButtons(key, added) {
    $$('[data-act="list"][data-key="' + escSel(key) + '"]').forEach(function (el) {
      el.setAttribute('aria-pressed', String(added));
      el.classList.toggle('on', added);
      var svg = el.querySelector('svg');
      if (svg) svg.outerHTML = icon(added ? 'check' : 'plus');
      var lbl = el.querySelector('.lbl');
      if (lbl) lbl.textContent = added ? 'In My List' : 'My List';
      if (el.classList.contains('pb')) {
        el.title = added ? 'In My List' : 'Add to My List';
        el.setAttribute('aria-label', added ? 'Remove from My List' : 'Add to My List');
      }
    });
    updateListCount();
  }

  function updateListCount() {
    var n = Store.listAll().length;
    $$('[data-list-count]').forEach(function (el) {
      el.textContent = n ? String(n) : '';
      el.hidden = !n;
    });
  }

  /* ------------------------------------------------------------------ toast */
  function toast(msg, kind) {
    var wrap = $('#toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    while (wrap.children.length >= 3) wrap.removeChild(wrap.firstChild);
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' toast-' + kind : '');
    t.innerHTML = icon(kind === 'error' ? 'info' : (kind === 'list' ? 'bookmark' : 'check')) + '<span></span>';
    t.querySelector('span').textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 280); }, 2400);
  }

  /* ------------------------------------------------------------------ modal */
  var modal, modalBody;
  var modalState = { open: false, onDismiss: null, lastFocus: null };

  function ensureModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'mh-modal';
    modal.hidden = true;
    modal.innerHTML = '<div class="modal-backdrop" data-modal-close></div>' +
      '<div class="modal-card" role="dialog" aria-modal="true">' +
      '<button type="button" class="modal-x" data-modal-close aria-label="Close dialog">' + icon('close') + '</button>' +
      '<div class="modal-body" id="modal-body"></div></div>';
    document.body.appendChild(modal);
    modalBody = $('#modal-body', modal);
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-modal-close]')) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (!modalState.open) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        var f = $$('button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', modal).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    return modal;
  }

  function openModal(html, opts) {
    opts = opts || {};
    ensureModal();
    modalState.open = true;
    modalState.onDismiss = opts.onDismiss || null;
    modalState.lastFocus = document.activeElement;
    modal.classList.remove('on');
    modal.hidden = false;
    modalBody.innerHTML = html;
    document.body.classList.add('modal-open');
    requestAnimationFrame(function () {
      modal.classList.add('on');
      var f = opts.focus ? modalBody.querySelector(opts.focus) : null;
      if (!f) f = modalBody.querySelector('[data-autofocus]') || modal.querySelector('.modal-x');
      if (f) f.focus();
    });
  }

  function closeModal() {
    if (!modal || !modalState.open) return;
    modalState.open = false;
    modal.classList.remove('on');
    var body = modalBody;
    var last = modalState.lastFocus;
    modalState.lastFocus = null;
    setTimeout(function () {
      if (!modalState.open) { modal.hidden = true; body.innerHTML = ''; }
    }, 200);
    document.body.classList.remove('modal-open');
    var cb = modalState.onDismiss;
    modalState.onDismiss = null;
    if (last && typeof last.focus === 'function') { try { last.focus(); } catch (e) {} }
    if (cb) cb();
  }

  function confirmDialog(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var done = false;
      function finish(v) { if (done) return; done = true; resolve(v); }
      var html = '<div class="confirm">' +
        '<span class="confirm-ico">' + icon(opts.icon || 'trash') + '</span>' +
        '<h3 id="modal-title">' + esc(opts.title || 'Are you sure?') + '</h3>' +
        '<p>' + esc(opts.message || '') + '</p>' +
        '<div class="modal-actions">' +
        '<button type="button" class="btn btn-ghost" data-modal-cancel data-autofocus>' + esc(opts.cancelText || 'Cancel') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-accent') + '" data-modal-ok>' + esc(opts.confirmText || 'Confirm') + '</button>' +
        '</div></div>';
      openModal(html, {
        focus: '[data-modal-cancel]',
        onDismiss: function () { finish(false); }
      });
      $('[data-modal-ok]', modalBody).addEventListener('click', function () {
        finish(true);
        modalState.onDismiss = null;
        closeModal();
      });
      $('[data-modal-cancel]', modalBody).addEventListener('click', function () {
        finish(false);
        modalState.onDismiss = null;
        closeModal();
      });
    });
  }

  /* ------------------------------------------------------------------ clipboard */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ images */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || img.dataset.failed) return;
    img.dataset.failed = '1';
    img.classList.add('broken');
    var host = img.parentElement;
    if (host) host.classList.add('img-fallback');
  }, true);

  /* ------------------------------------------------------------------ cards + rows */
  function card(x, opts) {
    opts = opts || {};
    var type = x.type || opts.type || 'movie';
    var key = x.key || (type + '-' + x.id);
    var title = Data.titleOf(x), yr = Data.yearOf(x), match = Data.matchOf(x), rating = Data.ratingOf(x);
    var href = Data.titleHref(type, x.id);
    var saved = Store.listHas(key);
    var imgSrc = opts.wide
      ? (Data.img(x.backdrop, 'w780') || Data.posterOf(x, 'w500'))
      : (Data.posterOf(x, 'w500') || Data.img(x.backdrop, 'w500'));
    var watch = opts.watch || (type === 'tv' && (x.s || x.e) ? Data.watchHref(type, x.id, x.s || 1, x.e || 1) : Data.watchHref(type, x.id));
    var badge = opts.badge || '';
    return '<article class="card' + (opts.wide ? ' wide' : '') + '" data-key="' + esc(key) + '" data-type="' + esc(type) + '" data-id="' + esc(x.id) + '">' +
      '<a class="card-link" href="' + href + '" aria-label="' + esc(title) + ' — view details">' +
        '<div class="card-img" data-fallback="' + esc(title) + '">' +
          (imgSrc ? '<img loading="lazy" decoding="async" src="' + esc(imgSrc) + '" alt="' + esc(title) + ' poster">' : '') +
          (rating > 0 ? '<span class="card-rate">' + icon('star', 'ico-fill') + rating.toFixed(1) + '</span>' : '') +
          (badge ? '<span class="card-badge">' + esc(badge) + '</span>' : '') +
        '</div>' +
      '</a>' +
      (opts.remove ? '<button type="button" class="card-x" data-act="remove" data-key="' + esc(key) + '" title="Remove" aria-label="Remove ' + esc(title) + '">' + icon('close') + '</button>' : '') +
      '<div class="card-pop">' +
        '<div class="pop-btns">' +
          '<a class="pb pb-play" href="' + esc(watch) + '" title="Play official trailer" aria-label="Play official trailer for ' + esc(title) + '">' + icon('play', 'ico-fill') + '</a>' +
          '<button type="button" class="pb' + (saved ? ' on' : '') + '" data-act="list" data-key="' + esc(key) + '" aria-pressed="' + saved + '" title="' + (saved ? 'In My List' : 'Add to My List') + '" aria-label="' + (saved ? 'Remove from My List' : 'Add to My List') + '">' + icon(saved ? 'check' : 'plus') + '</button>' +
          '<a class="pb pb-info" href="' + href + '" title="More info" aria-label="More info about ' + esc(title) + '">' + icon('info') + '</a>' +
        '</div>' +
        '<div class="pop-meta">' + (match ? '<span class="match">' + match + '% Match</span>' : '') + (yr ? '<span>' + yr + '</span>' : '') + '<span class="pill">' + (type === 'tv' ? 'TV' : 'Film') + '</span></div>' +
        '<div class="pop-title">' + esc(title) + '</div>' +
      '</div>' +
    '</article>';
  }

  function rowHtml(def, items, opts) {
    opts = opts || {};
    var top10 = def.mode === 'top10' || opts.top10;
    var inner = items.map(function (x, i) {
      if (top10) return '<div class="t10"><span class="t10-n" aria-hidden="true">' + (i + 1) + '</span>' + card(x, { type: x.type || def.type }) + '</div>';
      return card(x, opts.cardOpts ? opts.cardOpts(x, i) : { type: x.type || def.type });
    }).join('');
    return '<section class="row-sec" data-row="' + esc(def.id || '') + '" aria-label="' + esc(def.title) + '">' +
      '<div class="row-hd"><div class="row-title"><h2>' + esc(def.title) + '</h2>' + (def.subtitle ? '<span class="row-sub">' + esc(def.subtitle) + '</span>' : '') + '</div>' +
      (def.more ? '<a class="row-more" href="' + esc(def.more) + '">See all ' + icon('arrowRight') + '</a>' : '') + '</div>' +
      '<div class="row-wrap">' +
        '<button type="button" class="row-arr l" data-dir="-1" aria-label="Scroll left">' + icon('chevronLeft') + '</button>' +
        '<div class="row-scroll" tabindex="-1">' + inner + '</div>' +
        '<button type="button" class="row-arr r" data-dir="1" aria-label="Scroll right">' + icon('chevronRight') + '</button>' +
      '</div></section>';
  }

  function updateArrows(sc) {
    if (!sc || !sc.parentNode) return;
    var wrap = sc.parentNode;
    var left = wrap.querySelector('.row-arr.l'), right = wrap.querySelector('.row-arr.r');
    var max = sc.scrollWidth - sc.clientWidth;
    if (left) left.classList.toggle('off', sc.scrollLeft <= 4 || max <= 4);
    if (right) right.classList.toggle('off', sc.scrollLeft >= max - 4 || max <= 4);
  }
  function refreshArrows(root) {
    $$('.row-scroll', root || document).forEach(updateArrows);
  }

  function skeletonRow(title) {
    var cards = '';
    for (var i = 0; i < 8; i++) cards += '<div class="sk-card" aria-hidden="true"></div>';
    return '<div class="row-hd"><div class="row-title"><h2>' + esc(title || 'Loading') + '</h2></div></div><div class="row-sk">' + cards + '</div>';
  }

  /* ------------------------------------------------------------------ chrome */
  var NAV = [
    { id: 'home', href: 'index.html', label: 'Home' },
    { id: 'movies', href: 'browse.html?type=movie', label: 'Movies' },
    { id: 'tv', href: 'browse.html?type=tv', label: 'TV Shows' },
    { id: 'new', href: 'browse.html?type=movie&cat=trending', label: 'New & Popular' },
    { id: 'list', href: 'mylist.html', label: 'My List' }
  ];
  var BNAV = [
    { id: 'home', href: 'index.html', icon: 'home', label: 'Home' },
    { id: 'movies', href: 'browse.html?type=movie', icon: 'film', label: 'Movies' },
    { id: 'tv', href: 'browse.html?type=tv', icon: 'tv', label: 'TV' },
    { id: 'search', href: 'search.html', icon: 'search', label: 'Search' },
    { id: 'list', href: 'mylist.html', icon: 'bookmark', label: 'My List' }
  ];

  function brand(cls) {
    return '<a class="brand' + (cls ? ' ' + cls : '') + '" href="index.html" aria-label="MervinHub home">' +
      '<span class="brand-mark">' + icon('play', 'ico-fill') + '</span>' +
      '<span class="brand-word">Mervin<em>Hub</em></span></a>';
  }

  function headerHtml(active) {
    var nav = NAV.map(function (n) {
      var on = active === n.id;
      return '<a href="' + n.href + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + n.label +
        (n.id === 'list' ? '<span class="nav-badge" data-list-count hidden></span>' : '') + '</a>';
    }).join('');
    return '<header class="hdr" id="hdr"><div class="hdr-in">' + brand() +
      '<nav class="nav" aria-label="Primary">' + nav + '</nav>' +
      '<div class="hdr-r">' +
        '<span class="adfree-pill" title="No ads. No pop-ups. No trackers.">' + icon('shield') + '<span>Ad-free</span></span>' +
        '<form class="sbox" id="sbox" role="search" action="search.html" method="get" autocomplete="off">' +
          '<button type="button" class="sbtn" id="sbtn" aria-label="Search MervinHub" aria-expanded="false" aria-controls="sdrop">' + icon('search') + '</button>' +
          '<input id="sinp" name="q" type="search" placeholder="Search titles, genres, people…" autocomplete="off" spellcheck="false" aria-label="Search titles, genres, people">' +
          '<div class="sdrop" id="sdrop" role="listbox" aria-label="Search suggestions"></div>' +
        '</form>' +
        '<a class="avatar" href="mylist.html" aria-label="My List and watch history" title="My List">M</a>' +
      '</div></div></header>';
  }

  function footerHtml() {
    var y = new Date().getFullYear();
    return '<footer class="ftr"><div class="ftr-in">' +
      '<div class="ftr-brand">' + brand() +
        '<p class="ftr-tag">Find your next favourite without the noise. MervinHub is a clean, ad-free guide to movies and TV.</p>' +
        '<div class="ftr-badges">' +
          '<span>' + icon('shield') + 'No ads</span>' +
          '<span>' + icon('eye') + 'No pop-ups</span>' +
          '<span>' + icon('lock') + 'No trackers</span>' +
        '</div>' +
      '</div>' +
      '<div class="ftr-col"><b>Explore</b>' +
        '<a href="index.html">Home</a><a href="browse.html?type=movie">Movies</a><a href="browse.html?type=tv">TV Shows</a><a href="browse.html?type=movie&cat=trending">New &amp; Popular</a><a href="mylist.html">My List</a>' +
      '</div>' +
      '<div class="ftr-col"><b>Popular genres</b>' +
        '<a href="browse.html?type=movie&genre=28">Action</a><a href="browse.html?type=movie&genre=35">Comedy</a><a href="browse.html?type=movie&genre=27">Horror</a><a href="browse.html?type=movie&genre=878">Sci-Fi</a><a href="browse.html?type=movie&genre=16">Animation</a>' +
      '</div>' +
      '<div class="ftr-col"><b>Good to know</b>' +
        '<a href="search.html">Search titles</a><a href="mylist.html?tab=history">Continue watching</a><a href="browse.html?type=movie&cat=upcoming">Coming soon</a><a href="browse.html?type=tv&cat=airing_now">Airing now</a>' +
      '</div>' +
    '</div>' +
    '<div class="ftr-bottom">' +
      '<p>MervinHub does not host or stream full-length titles. Watch pages play official trailers and point to licensed providers where available. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>' +
      '<span>© ' + y + ' MervinHub · Built for a quieter watchlist.</span>' +
    '</div></footer>';
  }

  function bottomNavHtml(active) {
    var a = active === 'new' ? 'movies' : active;
    return '<nav class="bnav" aria-label="Mobile navigation">' + BNAV.map(function (n) {
      var on = a === n.id;
      return '<a href="' + n.href + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + icon(n.icon) + '<span>' + n.label + '</span></a>';
    }).join('') + '</nav>';
  }

  function initSearch() {
    var hdr = $('#hdr'), sb = $('#sbox'), btn = $('#sbtn'), inp = $('#sinp'), dr = $('#sdrop');
    if (!sb || !btn || !inp || !dr) return;
    var timer;

    function openSearch() {
      sb.classList.add('open');
      if (hdr) hdr.classList.add('search-open');
      btn.setAttribute('aria-expanded', 'true');
      inp.focus();
    }
    function closeSearch() {
      sb.classList.remove('open');
      if (hdr) hdr.classList.remove('search-open');
      btn.setAttribute('aria-expanded', 'false');
      dr.classList.remove('on');
      clearTimeout(timer);
    }
    function renderDrop(q) {
      if (q.length < 2) { dr.classList.remove('on'); dr.innerHTML = ''; return; }
      var items = Data.searchTop(q, 6);
      var html = items.map(function (x) {
        var type = x.type;
        return '<a class="s-item" href="' + Data.titleHref(type, x.id) + '" role="option">' +
          '<span class="s-poster">' + (Data.posterOf(x, 'w92') ? '<img src="' + esc(Data.posterOf(x, 'w92')) + '" alt="">' : '') + '</span>' +
          '<span class="s-txt"><b>' + esc(Data.titleOf(x)) + '</b><small>' + (type === 'tv' ? 'TV Series' : 'Film') + (Data.yearOf(x) ? ' · ' + Data.yearOf(x) : '') + (Data.ratingOf(x) ? ' · ★ ' + Data.ratingOf(x).toFixed(1) : '') + '</small></span>' +
          '<span class="s-arrow">' + icon('chevronRight') + '</span></a>';
      }).join('');
      if (!items.length) html = '<div class="s-none">' + icon('search') + '<span>No quick matches. Try another title.</span></div>';
      html += '<a class="s-all" href="search.html?q=' + encodeURIComponent(q) + '"><span>See all results for “' + esc(q) + '”</span>' + icon('arrowRight') + '</a>';
      dr.innerHTML = html;
      dr.classList.add('on');
    }

    btn.addEventListener('click', function () {
      if (!sb.classList.contains('open')) { openSearch(); return; }
      if (inp.value.trim()) {
        if (sb.requestSubmit) sb.requestSubmit(); else sb.submit();
      } else {
        closeSearch();
      }
    });
    inp.addEventListener('input', function () {
      clearTimeout(timer);
      var q = inp.value.trim();
      if (q.length < 2) { dr.classList.remove('on'); return; }
      timer = setTimeout(function () { renderDrop(q); }, 220);
    });
    inp.addEventListener('focus', function () {
      var q = inp.value.trim();
      if (q.length >= 2) renderDrop(q);
    });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeSearch(); inp.blur(); }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('#sbox')) closeSearch();
    });
  }

  function mount(active, opts) {
    opts = opts || {};
    var hd = $('#site-header'), ft = $('#site-footer');
    if (hd) hd.innerHTML = headerHtml(active);
    if (ft) ft.innerHTML = footerHtml();
    if (!$('#bnav')) {
      var holder = document.createElement('div');
      holder.innerHTML = bottomNavHtml(active);
      document.body.appendChild(holder.firstChild);
    }
    var hdr = $('#hdr');
    if (hdr) {
      if (active === 'home') {
        var onScroll = function () { hdr.classList.toggle('solid', window.scrollY > 24 || opts.alwaysSolid === true); };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        if (opts.alwaysSolid) hdr.classList.add('solid');
      } else {
        hdr.classList.add('solid');
      }
    }
    updateListCount();
    initSearch();
  }

  /* ------------------------------------------------------------------ global events */
  document.addEventListener('click', function (e) {
    var lb = e.target.closest('[data-act="list"]');
    if (lb) {
      e.preventDefault();
      var key = lb.getAttribute('data-key');
      if (!key) { var host = lb.closest('[data-key]'); if (host) key = host.getAttribute('data-key'); }
      var item = key ? (Data.getByKey(key) || Store.findSaved(key)) : null;
      if (!item) return;
      var added = Store.toggle(item);
      updateListButtons(key, added);
      toast(added ? 'Added to My List' : 'Removed from My List', 'list');
      document.dispatchEvent(new CustomEvent('mh:listchange', { detail: { key: key, added: added, item: item } }));
      return;
    }
    var a = e.target.closest('.row-arr');
    if (a) {
      var wrap = a.closest('.row-wrap');
      var sc = wrap && wrap.querySelector('.row-scroll');
      if (!sc) return;
      var dir = a.dataset.dir === '-1' ? -1 : 1;
      sc.scrollBy({ left: dir * Math.max(280, sc.clientWidth * 0.82), behavior: 'smooth' });
      setTimeout(function () { updateArrows(sc); }, 420);
    }
  });

  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('row-scroll')) updateArrows(t);
  }, true);

  window.addEventListener('resize', debounce(function () { refreshArrows(); }, 120));

  /* ------------------------------------------------------------------ watch providers */
  function providerGroup(label, list) {
    if (!list || !list.length) return '';
    return '<div class="provider-group"><small>' + esc(label) + '</small><div class="provider-list">' +
      list.map(function (p) {
        var logo = p.logo ? Data.img(p.logo, 'w45') : '';
        return '<span class="prov-pill">' +
          (logo ? '<img src="' + esc(logo) + '" alt="" loading="lazy">' : '<span class="prov-dot"></span>') +
          esc(p.name) + '</span>';
      }).join('') + '</div></div>';
  }

  function whereCardHtml(item) {
    if (!item) return '';
    var w = item.watch;
    var tmdbLink = 'https://www.themoviedb.org/' + (item.type === 'tv' ? 'tv' : 'movie') + '/' + item.id + '/watch';
    var link = (w && w.link) || tmdbLink;
    var groups = w ? [
      providerGroup('Stream', w.flatrate), providerGroup('Free', w.free),
      providerGroup('Rent', w.rent), providerGroup('Buy', w.buy)
    ].filter(Boolean).join('') : '';
    return '<section class="where-card" aria-label="Where to watch">' +
      '<div class="where-head"><span class="where-ico">' + icon('compass') + '</span><div>' +
        '<h3>Where to watch</h3>' +
        '<p>Availability in the United States. MervinHub doesn\'t host titles — these links help you find licensed providers and official listings.</p>' +
      '</div></div>' +
      (groups
        ? '<div class="provider-groups">' + groups + '</div>'
        : '<p class="where-none">' + icon('info') + '<span>No US streaming listings are available for this title right now. Availability changes often, so check the official TMDB watch page for the latest options.</span></p>') +
      '<div class="where-foot"><span>Provider availability can change at any time.</span>' +
        '<a href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + (groups ? 'View all options on TMDB' : 'Check availability on TMDB') + ' ' + icon('external') + '</a></div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ exports */
  window.MH = {
    C: C, Data: Data, Store: Store,
    icon: icon, esc: esc, qs: qs, debounce: debounce,
    toast: toast, copyText: copyText,
    modal: { open: openModal, close: closeModal, confirm: confirmDialog },
    updateListButtons: updateListButtons, updateListCount: updateListCount,
    card: card, rowHtml: rowHtml, skeletonRow: skeletonRow,
    refreshArrows: refreshArrows, mount: mount, brand: brand,
    whereCardHtml: whereCardHtml
  };
})();
