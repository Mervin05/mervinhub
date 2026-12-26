/* MervinHub — My List & Continue Watching (stored locally in this browser). */
(function () {
  'use strict';

  var MH = window.MH, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var root;
  var state = { tab: 'list' };

  function timeAgo(ts) {
    if (!ts) return '';
    var sec = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (sec < 60) return 'just now';
    var min = Math.round(sec / 60);
    if (min < 60) return min + ' min ago';
    var hr = Math.round(min / 60);
    if (hr < 24) return hr + ' hr ago';
    var day = Math.round(hr / 24);
    if (day < 30) return day + ' day' + (day === 1 ? '' : 's') + ' ago';
    try { return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
    catch (e) { return ''; }
  }

  function syncUrl() {
    try { history.replaceState(null, '', state.tab === 'history' ? 'mylist.html?tab=history' : 'mylist.html'); } catch (e) {}
  }

  function headHtml(savedCount, histCount) {
    return '<div class="page-head">' +
      '<div class="page-head-copy">' +
        '<span class="eyebrow">Your library</span>' +
        '<h1>My List</h1>' +
        '<p class="page-sub">Saved titles and your Continue Watching queue live in this browser only \u2014 no account, no syncing, no tracking.</p>' +
      '</div>' +
      '<div class="page-head-stats" aria-label="Library counts">' +
        '<div class="stat"><b>' + savedCount + '</b><span>Saved</span></div>' +
        '<div class="stat"><b>' + histCount + '</b><span>Continue</span></div>' +
      '</div>' +
    '</div>';
  }

  function tabsHtml(savedCount, histCount) {
    var isHistory = state.tab === 'history';
    return '<div class="tabs-line" role="tablist" aria-label="Your library sections">' +
      '<button type="button" class="tab-btn' + (!isHistory ? ' on' : '') + '" role="tab" id="tab-list" data-tab="list" aria-selected="' + (!isHistory) + '" aria-controls="myPanel" tabindex="' + (!isHistory ? '0' : '-1') + '">' +
        icon('bookmark') + 'My List <span class="tab-count">' + savedCount + '</span>' +
      '</button>' +
      '<button type="button" class="tab-btn' + (isHistory ? ' on' : '') + '" role="tab" id="tab-history" data-tab="history" aria-selected="' + isHistory + '" aria-controls="myPanel" tabindex="' + (isHistory ? '0' : '-1') + '">' +
        icon('clock') + 'Continue Watching <span class="tab-count">' + histCount + '</span>' +
      '</button>' +
      '<span class="spacer"></span>' +
      (histCount
        ? '<button type="button" class="link-danger" data-act="clear-history">' + icon('trash') + 'Clear history</button>'
        : '') +
    '</div>';
  }

  function emptyListHtml() {
    return '<div class="empty">' +
      '<span class="empty-ico">' + icon('bookmark') + '</span>' +
      '<h2>Your list is empty</h2>' +
      '<p>Tap the <b>+</b> on any poster to save it for later. Your list appears here and stays on this device \u2014 nothing is uploaded.</p>' +
      '<div class="empty-actions">' +
        '<a class="btn btn-accent" href="browse.html?type=movie&cat=trending">' + icon('film') + 'Browse trending movies</a>' +
        '<a class="btn btn-ghost" href="browse.html?type=tv&cat=trending">' + icon('tv') + 'Browse trending TV</a>' +
      '</div>' +
    '</div>';
  }

  function listPanelHtml(saved) {
    if (!saved.length) return emptyListHtml();
    return '<div class="grid mylist-grid">' +
      saved.map(function (x) {
        var type = x.type || (String(x.key || '').indexOf('tv-') === 0 ? 'tv' : 'movie');
        return MH.card(x, { type: type, remove: true });
      }).join('') +
    '</div>';
  }

  function emptyHistoryHtml() {
    return '<div class="empty">' +
      '<span class="empty-ico">' + icon('clock') + '</span>' +
      '<h2>Nothing to continue yet</h2>' +
      '<p>When you press play on an official trailer, it appears here so you can jump back to it. Only trailer activity is remembered, and it never leaves this browser.</p>' +
      '<div class="empty-actions">' +
        '<a class="btn btn-accent" href="browse.html?type=movie&cat=trending">' + icon('play', 'ico-fill') + 'Find a trailer to watch</a>' +
        '<a class="btn btn-ghost" href="index.html">' + icon('home') + 'Back to home</a>' +
      '</div>' +
    '</div>';
  }

  function historyPanelHtml(hist) {
    if (!hist.length) return emptyHistoryHtml();
    return '<p class="cw-head-count">' + hist.length + ' title' + (hist.length === 1 ? '' : 's') + ' opened recently \u00b7 newest first \u00b7 stored on this device only</p>' +
      '<div class="cw-grid">' +
        hist.map(function (x) {
          var type = x.type === 'tv' ? 'tv' : 'movie';
          var s = x.s || 1, e = x.e || 1;
          var href = Data.watchHref(type, x.id, s, e);
          var badge = type === 'tv' ? ('S' + s + ' \u00b7 E' + e) : 'Film';
          var live = Data.getByKey(x.key);
          var epName = '';
          if (type === 'tv' && live) {
            var season = (live.seasons || []).filter(function (sn) { return sn.n === s; })[0];
            var ep = season && (season.eps || []).filter(function (en) { return en.n === e; })[0];
            epName = ep && ep.name ? ep.name : '';
          }
          var meta = [type === 'tv' ? 'TV Series' : 'Film', x.year, x.rating ? '\u2605 ' + Number(x.rating).toFixed(1) : ''].filter(Boolean).join(' \u00b7 ');
          var titleHref = Data.titleHref(type, x.id);
          return '<div class="cw-item">' +
            MH.card(x, { type: type, wide: true, watch: href, badge: badge }) +
            '<div class="cw-copy">' +
              '<a class="cw-name" href="' + titleHref + '" title="' + esc(Data.titleOf(x)) + '">' + esc(Data.titleOf(x)) + '</a>' +
              '<div class="cw-meta">' + esc(meta) + (epName ? ' \u00b7 <span>' + esc(epName) + '</span>' : '') + '</div>' +
            '</div>' +
            '<div class="cw-when">Opened ' + esc(timeAgo(x.ts)) + '</div>' +
            '<div class="cw-actions">' +
              '<a class="btn btn-play" href="' + href + '">' + icon('play', 'ico-fill') + 'Resume trailer' + (type === 'tv' ? ' \u00b7 S' + s + ' E' + e : '') + '</a>' +
              '<button type="button" class="cw-remove" data-act="hist-remove" data-key="' + esc(x.key) + '" aria-label="' + esc('Remove ' + Data.titleOf(x) + ' from Continue Watching') + '" title="Remove from Continue Watching">' + icon('close') + '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';
  }

  function focusTab(tab) {
    var btn = document.getElementById('tab-' + tab);
    if (btn) btn.focus({ preventScroll: true });
  }

  function render() {
    if (!root) return;
    var saved = MH.Store.listAll();
    var hist = MH.Store.historyAll();
    root.innerHTML =
      headHtml(saved.length, hist.length) +
      tabsHtml(saved.length, hist.length) +
      '<div id="myPanel" role="tabpanel" aria-labelledby="tab-' + state.tab + '" tabindex="-1">' +
        (state.tab === 'history' ? historyPanelHtml(hist) : listPanelHtml(saved)) +
      '</div>';
    MH.updateListCount();
    document.title = (state.tab === 'history' ? 'Continue Watching' : 'My List') + ' \u2014 MervinHub';
  }

  function switchTab(tab, focus) {
    tab = tab === 'history' ? 'history' : 'list';
    if (tab === state.tab) return;
    state.tab = tab;
    syncUrl();
    render();
    if (focus) focusTab(tab);
  }

  function clearHistory() {
    MH.modal.confirm({
      title: 'Clear watch history?',
      message: 'This removes every Continue Watching entry from this browser. Your My List stays untouched.',
      confirmText: 'Clear history',
      cancelText: 'Keep history',
      icon: 'trash',
      danger: true
    }).then(function (ok) {
      if (!ok) return;
      MH.Store.historyClear();
      MH.toast('Watch history cleared');
      state.tab = 'history';
      syncUrl();
      render();
      focusTab('history');
    });
  }

  function init() {
    root = document.getElementById('mylistRoot');
    if (!root) return;
    MH.mount('list');
    var q = MH.qs();
    state.tab = q.tab === 'history' ? 'history' : 'list';
    syncUrl();
    render();

    root.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-tab]');
      if (tab) { switchTab(tab.getAttribute('data-tab'), true); return; }

      var rm = e.target.closest('[data-act="remove"]');
      if (rm) {
        e.preventDefault();
        e.stopPropagation();
        var key = rm.getAttribute('data-key');
        if (!key) return;
        MH.Store.listRemove(key);
        MH.updateListButtons(key, false);
        MH.toast('Removed from My List', 'list');
        render();
        focusTab('list');
        return;
      }

      var hr = e.target.closest('[data-act="hist-remove"]');
      if (hr) {
        e.preventDefault();
        var hkey = hr.getAttribute('data-key');
        if (!hkey) return;
        MH.Store.historyRemove(hkey);
        MH.toast('Removed from Continue Watching');
        render();
        var first = root.querySelector('.cw-item .btn');
        if (first) first.focus({ preventScroll: true }); else focusTab('history');
        return;
      }

      if (e.target.closest('[data-act="clear-history"]')) {
        clearHistory();
      }
    });

    root.addEventListener('keydown', function (e) {
      if (!e.target.closest('[role="tab"]')) return;
      var keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (keys.indexOf(e.key) < 0) return;
      e.preventDefault();
      var next = state.tab === 'list' ? 'history' : 'list';
      if (e.key === 'Home') next = 'list';
      else if (e.key === 'End') next = 'history';
      switchTab(next, true);
    });

    // Keep the view in sync when a card's pop-over toggle removes an item on the list tab.
    document.addEventListener('mh:listchange', function (e) {
      if (state.tab === 'list' && e.detail && !e.detail.added) {
        render();
        focusTab('list');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
