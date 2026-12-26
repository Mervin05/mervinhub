/* MervinHub — browse page: type, category, genre and sort filters with load-more. */
(function () {
  'use strict';

  var MH = window.MH, C = MH.C, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var PER = 24;
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var root, state, allItems = [];
  var SORT_IDS = (C.SORTS || []).map(function (s) { return s.id; });

  function validGenre(type, id) {
    if (!id) return '';
    var ok = Data.genresFor(type).some(function (g) { return String(g.id) === String(id); });
    return ok ? String(id) : '';
  }

  function readState() {
    var q = MH.qs();
    var type = q.type === 'tv' ? 'tv' : 'movie';
    var sort = SORT_IDS.indexOf(q.sort) > -1 ? q.sort : 'default';
    return {
      type: type,
      cat: Data.normalizeCat(type, q.cat || 'popular'),
      genre: validGenre(type, q.genre || ''),
      sort: sort,
      page: Math.max(1, parseInt(q.page, 10) || 1)
    };
  }

  function syncUrl() {
    var p = new URLSearchParams();
    p.set('type', state.type);
    p.set('cat', state.cat);
    if (state.genre) p.set('genre', state.genre);
    if (state.sort !== 'default') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', String(state.page));
    try { history.replaceState(null, '', 'browse.html?' + p.toString()); } catch (e) {}
  }

  function updateNav() {
    var navId = state.cat === 'trending' ? 'new' : (state.type === 'tv' ? 'tv' : 'movies');
    var navHref = {
      'new': 'browse.html?type=movie&cat=trending',
      'tv': 'browse.html?type=tv',
      'movies': 'browse.html?type=movie'
    }[navId];
    var bnavHref = state.type === 'tv' ? 'browse.html?type=tv' : 'browse.html?type=movie';
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
      var on = a.getAttribute('href') === navHref;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.bnav a'), function (a) {
      var on = a.getAttribute('href') === bnavHref;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function catLabel(type, cat) {
    var found = (C.CATEGORIES[type] || []).filter(function (c) { return c.id === cat; })[0];
    return found ? found.label : 'Popular';
  }

  function copyFor() {
    var typeWord = state.type === 'tv' ? 'TV Shows' : 'Movies';
    var genre = state.genre ? Data.genreName(state.genre) : '';
    var cat = catLabel(state.type, state.cat);
    if (genre) {
      return {
        eyebrow: cat + ' \u00b7 ' + typeWord,
        title: genre + ' ' + typeWord,
        desc: 'Explore ' + genre + ' ' + (state.type === 'tv' ? 'series' : 'films') + ' from the ' + cat.toLowerCase() + ' shelf of the MervinHub library.'
      };
    }
    var copy = (C.CATEGORY_COPY[state.type] || {})[state.cat] || { title: typeWord, desc: '' };
    return { eyebrow: cat + ' \u00b7 ' + typeWord, title: copy.title, desc: copy.desc || '' };
  }

  function genreOptions(type) {
    return '<option value="">All genres</option>' + Data.genresFor(type).map(function (g) {
      return '<option value="' + esc(g.id) + '"' + (String(g.id) === String(state.genre) ? ' selected' : '') + '>' + esc(g.name) + '</option>';
    }).join('');
  }

  function renderHead(copy) {
    var total = allItems.length;
    var avg = 0, newest = '';
    if (total) {
      var sum = 0;
      allItems.forEach(function (x) { sum += Data.matchOf(x); });
      avg = Math.round(sum / total);
      newest = allItems.reduce(function (acc, x) {
        var y = Data.yearOf(x);
        return y > acc ? y : acc;
      }, '');
    }
    var head = document.getElementById('browse-head');
    if (!head) return;
    head.innerHTML =
      '<div class="page-head-copy">' +
        '<span class="eyebrow">' + esc(copy.eyebrow) + '</span>' +
        '<h1>' + esc(copy.title) + '</h1>' +
        '<p class="page-sub">' + esc(copy.desc) + '</p>' +
      '</div>' +
      '<div class="page-head-stats" aria-label="Library stats">' +
        '<div class="stat"><b>' + total + '</b><span>Titles</span></div>' +
        '<div class="stat"><b>' + (avg ? avg + '%' : '\u2014') + '</b><span>Avg. Match</span></div>' +
        '<div class="stat"><b>' + (newest || '\u2014') + '</b><span>Newest</span></div>' +
      '</div>';
  }

  function renderControls() {
    var seg = document.getElementById('typeSeg');
    var chips = document.getElementById('catChips');
    var genreSel = document.getElementById('genreSel');
    var sortSel = document.getElementById('sortSel');
    var note = document.getElementById('filterNote');
    if (!seg || !chips || !genreSel || !sortSel) return;

    seg.innerHTML = [
      { id: 'movie', label: 'Movies', ico: 'film' },
      { id: 'tv', label: 'TV Shows', ico: 'tv' }
    ].map(function (t) {
      return '<button type="button" class="seg-btn' + (state.type === t.id ? ' on' : '') + '" data-type="' + t.id + '" aria-pressed="' + (state.type === t.id) + '">' +
        icon(t.ico) + t.label + '</button>';
    }).join('');

    chips.innerHTML = (C.CATEGORIES[state.type] || []).map(function (c) {
      return '<button type="button" class="chip' + (state.cat === c.id ? ' on' : '') + '" data-cat="' + esc(c.id) + '" aria-pressed="' + (state.cat === c.id) + '">' + esc(c.label) + '</button>';
    }).join('');

    genreSel.innerHTML = genreOptions(state.type);
    genreSel.value = state.genre || '';

    sortSel.innerHTML = (C.SORTS || []).map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (state.sort === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
    }).join('');
    sortSel.value = state.sort;
    if (note) note.textContent = state.type === 'tv' ? 'Series · Season guides on every title' : 'Films · Trailers & watch links';
  }

  function emptyHtml() {
    var genre = state.genre ? Data.genreName(state.genre) + ' ' : '';
    return '<div class="empty">' +
      '<span class="empty-ico">' + icon('film') + '</span>' +
      '<h2>No ' + esc(genre) + 'titles to show here yet</h2>' +
      '<p>Try a different genre or category. MervinHub\'s library is curated, so some shelves are smaller than others.</p>' +
      '<div class="empty-actions">' +
        '<button type="button" class="btn btn-accent" data-reset>Reset filters</button>' +
        '<a class="btn btn-ghost" href="browse.html?type=' + (state.type === 'movie' ? 'tv' : 'movie') + '">Browse ' + (state.type === 'movie' ? 'TV shows' : 'movies') + '</a>' +
      '</div>' +
    '</div>';
  }

  function renderResults(focusTarget) {
    var grid = document.getElementById('browseGrid');
    var summary = document.getElementById('resultSummary');
    var more = document.getElementById('moreWrap');
    if (!grid || !summary || !more) return;

    var total = allItems.length;
    var maxPage = Math.max(1, Math.ceil(total / PER));
    if (state.page > maxPage) { state.page = maxPage; syncUrl(); }
    var shownCount = Math.min(total, state.page * PER);
    var visible = allItems.slice(0, shownCount);
    var copy = copyFor();

    if (!total) {
      summary.innerHTML = 'No titles match these filters';
      grid.innerHTML = emptyHtml();
      more.hidden = true;
      more.innerHTML = '';
    } else {
      summary.innerHTML = 'Showing <b>' + shownCount + '</b> of <b>' + total + '</b> ' +
        (state.type === 'tv' ? 'TV ' : '') + 'title' + (total === 1 ? '' : 's');
      grid.innerHTML = visible.map(function (x) { return MH.card(x, { type: state.type }); }).join('');
      if (total > PER) {
        more.hidden = false;
        if (shownCount < total) {
          more.innerHTML = '<button type="button" class="btn btn-ghost" data-load-more>' + icon('plus') + 'Show more titles</button>' +
            '<span class="more-count">' + (total - shownCount) + ' more \u00b7 ' + copy.title + '</span>';
        } else {
          more.innerHTML = '<span class="more-count">You\'re all caught up \u2014 showing all ' + total + ' titles.</span>';
        }
      } else {
        more.hidden = true;
        more.innerHTML = '';
      }
    }

    document.title = copy.title + ' \u2014 MervinHub';
    updateNav();

    if (focusTarget === 'more') {
      var btn = more.querySelector('[data-load-more]');
      if (btn) btn.focus({ preventScroll: true });
      else {
        var last = grid.querySelector('.card:last-child .card-link');
        if (last) last.focus({ preventScroll: true });
      }
    } else if (focusTarget === 'reset') {
      var resetBtn = grid.querySelector('[data-reset]');
      if (resetBtn) resetBtn.focus({ preventScroll: true });
    }
  }

  function renderAll(focusTarget) {
    allItems = Data.list({
      type: state.type, cat: state.cat, genre: state.genre, sort: state.sort,
      page: 1, per: 100000
    }).results;
    renderHead(copyFor());
    renderControls();
    renderResults(focusTarget);
  }

  function apply(patch, opts) {
    opts = opts || {};
    Object.assign(state, patch, { page: opts.keepPage ? (patch.page || state.page) : 1 });
    if (opts.resetSort) state.sort = 'default';
    syncUrl();
    renderAll(opts.focus);
    if (opts.scrollTop) {
      window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' });
    }
  }

  function resetFilters() {
    apply({ cat: 'popular', genre: '', sort: 'default' }, { focus: 'reset' });
  }

  function init() {
    MH.mount('movies');
    root = document.getElementById('browseRoot');
    if (!root) return;
    state = readState();

    root.innerHTML =
      '<div class="page browse-page">' +
        '<div id="browse-head"></div>' +
        '<div class="filter-panel" role="group" aria-label="Filter titles">' +
          '<div class="seg" id="typeSeg" role="group" aria-label="Title type"></div>' +
          '<div class="chip-row" id="catChips" role="group" aria-label="Category"></div>' +
          '<div class="select-wrap"><select id="genreSel" class="sel" aria-label="Filter by genre"></select></div>' +
          '<div class="select-wrap"><select id="sortSel" class="sel" aria-label="Sort titles"></select></div>' +
          '<span class="filter-note" id="filterNote"></span>' +
        '</div>' +
        '<div class="result-bar">' +
          '<span id="resultSummary" aria-live="polite"></span>' +
          '<span class="result-hint">Official trailers \u00b7 Legal watch links</span>' +
        '</div>' +
        '<div class="grid" id="browseGrid"></div>' +
        '<div class="more-wrap" id="moreWrap" hidden></div>' +
      '</div>';

    root.addEventListener('click', function (e) {
      var typeBtn = e.target.closest('[data-type]');
      if (typeBtn) {
        var type = typeBtn.getAttribute('data-type') === 'tv' ? 'tv' : 'movie';
        if (type === state.type) return;
        var keepCat = (C.CATEGORIES[type] || []).some(function (c) { return c.id === state.cat; }) ? state.cat : 'popular';
        apply({ type: type, cat: keepCat, genre: validGenre(type, state.genre) }, { scrollTop: true });
        var activeType = root.querySelector('[data-type="' + type + '"]');
        if (activeType) activeType.focus({ preventScroll: true });
        return;
      }
      var catBtn = e.target.closest('[data-cat]');
      if (catBtn) {
        var cat = catBtn.getAttribute('data-cat');
        if (cat === state.cat) return;
        apply({ cat: Data.normalizeCat(state.type, cat) }, { scrollTop: true });
        var activeCat = root.querySelector('[data-cat="' + cat + '"]');
        if (activeCat) activeCat.focus({ preventScroll: true });
        return;
      }
      if (e.target.closest('[data-load-more]')) {
        state.page += 1;
        syncUrl();
        renderResults('more');
        return;
      }
      if (e.target.closest('[data-reset]')) {
        resetFilters();
      }
    });

    root.addEventListener('change', function (e) {
      if (e.target.id === 'genreSel') {
        apply({ genre: validGenre(state.type, e.target.value) });
      } else if (e.target.id === 'sortSel') {
        var val = SORT_IDS.indexOf(e.target.value) > -1 ? e.target.value : 'default';
        apply({ sort: val });
      }
    });

    syncUrl();
    renderAll();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
