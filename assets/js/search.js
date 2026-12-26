/* MervinHub — search page: instant local search with type filters and result suggestions. */
(function () {
  'use strict';

  var MH = window.MH, C = MH.C, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var PER = 18;
  var SUGGESTIONS = ['Dune', 'Avengers', 'Comedy', 'Zendaya', 'The Last of Us', 'Harry Potter', 'Interstellar', 'Horror'];

  var form, input, typeInput, meta, results, suggest;
  var state = { q: '', type: 'all', page: 1 };

  function readState() {
    var q = MH.qs();
    var type = q.type === 'movie' || q.type === 'tv' ? q.type : 'all';
    return { q: (q.q || '').trim(), type: type, page: Math.max(1, parseInt(q.page, 10) || 1) };
  }

  function syncUrl() {
    var p = new URLSearchParams();
    if (state.q) {
      p.set('q', state.q);
      if (state.type !== 'all') p.set('type', state.type);
      if (state.page > 1) p.set('page', String(state.page));
    }
    var qs = p.toString();
    try { history.replaceState(null, '', 'search.html' + (qs ? '?' + qs : '')); } catch (e) {}
    if (typeInput) typeInput.value = state.q ? state.type : 'all';
  }

  function chipsHtml(counts) {
    var defs = [{ id: 'all', label: 'All' }, { id: 'movie', label: 'Movies' }, { id: 'tv', label: 'TV Shows' }];
    return defs.map(function (d) {
      var on = state.type === d.id;
      return '<button type="button" class="chip chip-accent' + (on ? ' on' : '') + '" data-stype="' + d.id + '" aria-pressed="' + on + '">' +
        d.label + '<span class="chip-n">' + (counts[d.id] || 0) + '</span></button>';
    }).join('');
  }

  function renderSuggestions() {
    suggest.hidden = false;
    meta.innerHTML = '';
    results.innerHTML = '';
    document.title = 'Search \u2014 MervinHub';
    typeInput.value = 'all';

    var chips = SUGGESTIONS.map(function (s) {
      return '<button type="button" class="sug-chip" data-sug="' + esc(s) + '">' + icon('search') + esc(s) + '</button>';
    }).join('');
    var popular = Data.resolveKeys((C.TOP10 || []).slice(0, 10));
    var grid = popular.map(function (x) { return MH.card(x, { type: x.type }); }).join('');

    suggest.innerHTML =
      '<section class="search-suggest">' +
        '<div class="panel-head"><div><h2>Popular searches</h2><p>Tap a suggestion to see what\u2019s in the library, or search by title, genre, cast or year.</p></div></div>' +
        '<div class="sug-chips">' + chips + '</div>' +
      '</section>' +
      '<section class="search-suggest">' +
        '<div class="panel-head">' +
          '<div><h2>Popular right now</h2><p>Trending titles people are exploring this week.</p></div>' +
          '<a class="row-more" href="browse.html?type=movie&cat=trending">See all ' + icon('arrowRight') + '</a>' +
        '</div>' +
        '<div class="grid search-trend-grid">' + grid + '</div>' +
      '</section>';
  }

  function renderResults(focusMore) {
    suggest.hidden = true;
    suggest.innerHTML = '';

    var data = Data.search(state.q, { type: state.type, page: 1, per: 100000 });
    var counts = data.counts || { all: 0, movie: 0, tv: 0 };
    var all = data.results || [];
    var total = all.length;
    var maxPage = Math.max(1, Math.ceil(total / PER));
    if (state.page > maxPage) { state.page = maxPage; syncUrl(); }
    var shown = Math.min(total, state.page * PER);
    var visible = all.slice(0, shown);

    document.title = 'Search: \u201c' + state.q + '\u201d \u2014 MervinHub';

    var summary;
    if (!total) {
      summary = 'No ' + (state.type === 'all' ? '' : (state.type === 'movie' ? 'movie ' : 'TV ')) + 'results for <b>\u201c' + esc(state.q) + '\u201d</b>';
    } else {
      summary = 'Showing <b>' + shown + '</b> of <b>' + total + '</b> result' + (total === 1 ? '' : 's') + ' for <b>\u201c' + esc(state.q) + '\u201d</b>';
    }
    meta.innerHTML = '<div class="search-meta">' +
      '<div class="chip-row" role="group" aria-label="Filter results by type">' + chipsHtml(counts) + '</div>' +
      '<span class="search-summary" aria-live="polite">' + summary + '</span>' +
    '</div>';

    if (!total) {
      var otherType = state.type !== 'all' && counts.all > 0;
      results.innerHTML = '<div class="empty">' +
        '<span class="empty-ico">' + icon('search') + '</span>' +
        '<h2>No ' + (state.type === 'movie' ? 'movie ' : state.type === 'tv' ? 'TV ' : '') + 'results for \u201c' + esc(state.q) + '\u201d</h2>' +
        '<p>' + (otherType
          ? 'There are matches in other types though \u2014 switch back to All to see them.'
          : 'Try a shorter title, check the spelling, or search for a genre, cast member or year instead.') + '</p>' +
        '<div class="empty-actions">' +
          (otherType ? '<button type="button" class="btn btn-accent" data-stype="all">See all ' + counts.all + ' result' + (counts.all === 1 ? '' : 's') + '</button>' : '') +
          '<button type="button" class="btn btn-ghost" data-clear-search>Clear search</button>' +
          (otherType ? '' : '<button type="button" class="btn btn-ghost" data-sug="' + esc(SUGGESTIONS[0]) + '">Try \u201c' + esc(SUGGESTIONS[0]) + '\u201d</button>') +
        '</div>' +
      '</div>';
      return;
    }

    var moreHtml = '';
    if (total > PER) {
      if (shown < total) {
        moreHtml = '<div class="more-wrap">' +
          '<button type="button" class="btn btn-ghost" data-sload>' + icon('plus') + 'Show more results</button>' +
          '<span class="more-count">' + (total - shown) + ' more result' + (total - shown === 1 ? '' : 's') + '</span>' +
        '</div>';
      } else {
        moreHtml = '<div class="more-wrap"><span class="more-count">You\u2019ve reached the end \u2014 showing all ' + total + ' results.</span></div>';
      }
    }

    results.innerHTML = '<div class="grid">' + visible.map(function (x) { return MH.card(x, { type: x.type }); }).join('') + '</div>' + moreHtml;

    if (focusMore) {
      var btn = results.querySelector('[data-sload]');
      if (btn) btn.focus({ preventScroll: true });
      else {
        var last = results.querySelector('.card:last-child .card-link');
        if (last) last.focus({ preventScroll: true });
      }
    }
  }

  function render(focusMore) {
    if (!state.q) { renderSuggestions(); return; }
    renderResults(focusMore);
  }

  function runSearch(q, opts) {
    opts = opts || {};
    state.q = String(q || '').trim();
    if (!state.q) state.type = 'all';
    if (opts.resetType) state.type = 'all';
    if (!opts.keepPage) state.page = 1;
    if (!opts.fromInput) input.value = state.q;
    syncUrl();
    render(opts.focusMore);
  }

  function setType(type) {
    if (state.type === type) return;
    state.type = type;
    state.page = 1;
    syncUrl();
    renderResults(false);
    var chip = meta.querySelector('[data-stype="' + type + '"]');
    if (chip) chip.focus({ preventScroll: true });
  }

  function init() {
    MH.mount('search');
    form = document.getElementById('searchForm');
    input = document.getElementById('searchInput');
    typeInput = document.getElementById('searchType');
    meta = document.getElementById('searchMeta');
    results = document.getElementById('searchResults');
    suggest = document.getElementById('searchSuggest');
    if (!form || !input || !meta || !results || !suggest) return;

    state = readState();
    input.value = state.q;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      runSearch(input.value, { resetType: true });
    });

    var live = MH.debounce(function () {
      var q = input.value.trim();
      if (q.length === 1) return;
      if (q === state.q && state.page === 1) return;
      runSearch(q, { fromInput: true, resetType: true });
    }, 340);
    input.addEventListener('input', live);

    document.addEventListener('click', function (e) {
      var sug = e.target.closest('[data-sug]');
      if (sug) {
        runSearch(sug.getAttribute('data-sug'));
        return;
      }
      var st = e.target.closest('[data-stype]');
      if (st) {
        setType(st.getAttribute('data-stype'));
        return;
      }
      if (e.target.closest('[data-sload]')) {
        state.page += 1;
        syncUrl();
        render(true);
        return;
      }
      if (e.target.closest('[data-clear-search]')) {
        input.value = '';
        state.q = '';
        state.type = 'all';
        state.page = 1;
        syncUrl();
        render();
        input.focus({ preventScroll: true });
      }
    });

    window.addEventListener('popstate', function () {
      state = readState();
      input.value = state.q;
      render();
    });

    syncUrl();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
