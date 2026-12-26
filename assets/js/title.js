/* MervinHub — title detail page: hero, episodes guide, similar titles, facts & providers. */
(function () {
  'use strict';

  var MH = window.MH, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var root, item, type, currentSeason = 0, defaultTab = 'more', tabIds = [];

  function languageName(code) {
    if (!code) return '';
    try {
      if (window.Intl && Intl.DisplayNames) {
        var name = new Intl.DisplayNames(['en'], { type: 'language' }).of(code);
        if (name) return name;
      }
    } catch (e) {}
    return code;
  }

  function listText(arr) {
    return (arr || []).filter(Boolean).join(', ');
  }

  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'Official site'; }
  }

  function fact(label, valueHtml) {
    if (!valueHtml) return '';
    return '<div class="fact"><small>' + esc(label) + '</small><span>' + valueHtml + '</span></div>';
  }

  function renderMissing() {
    document.title = 'Title not found \u2014 MervinHub';
    root.innerHTML =
      '<div class="page">' +
        '<div class="empty">' +
          '<span class="empty-ico">' + icon('search') + '</span>' +
          '<h2>We couldn\u2019t find that title</h2>' +
          '<p>The link may be incomplete, or the title isn\u2019t part of the MervinHub library. Try searching for it or head back to the homepage.</p>' +
          '<div class="empty-actions">' +
            '<a class="btn btn-accent" href="index.html">Back to home</a>' +
            '<a class="btn btn-ghost" href="browse.html?type=movie">Browse movies</a>' +
            '<a class="btn btn-ghost" href="search.html">Search titles</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function heroHtml() {
    var title = Data.titleOf(item);
    var year = Data.yearOf(item);
    var rating = Data.ratingOf(item);
    var match = Data.matchOf(item);
    var bg = Data.backdropOf(item, 'w1280') || Data.posterOf(item, 'w1280');
    var saved = MH.Store.listHas(item.key);
    var genres = item.genres || [];
    var epTotal = (item.seasons || []).reduce(function (n, s) { return n + (s.eps || []).length; }, 0);
    var length = type === 'tv'
      ? (item.seasons_count ? item.seasons_count + ' Season' + (item.seasons_count > 1 ? 's' : '') : '')
      : Data.runtimeText(item.runtime);

    var meta = [];
    if (match) meta.push('<span class="match">' + match + '% Match</span>');
    if (year) meta.push('<span>' + esc(year) + '</span>');
    if (item.cert) meta.push('<span class="pill">' + esc(item.cert) + '</span>');
    if (length) meta.push('<span>' + esc(length) + '</span>');
    if (rating > 0) meta.push('<span class="star">' + icon('star', 'ico-fill') + rating.toFixed(1) + '</span>');
    meta.push('<span class="pill">' + (type === 'tv' ? 'Series' : 'Film') + '</span>');

    var kicker = (type === 'tv' ? 'TV Series' : 'Film') +
      (genres.length ? '<span class="k-dot"></span>' + esc(genres.slice(0, 2).map(function (g) { return g.name; }).join(' \u00b7 ')) : '');

    return '<div class="t-hero">' +
      '<div class="t-bg" style="background-image:url(\'' + esc(bg) + '\')"></div>' +
      '<div class="t-shade"></div>' +
      '<div class="t-body">' +
        '<div class="hero-kicker">' + kicker + '</div>' +
        '<h1>' + esc(title) + '</h1>' +
        (item.tagline ? '<p class="tagline">\u201c' + esc(item.tagline) + '\u201d</p>' : '') +
        '<div class="t-meta">' + meta.join('<span class="dot"></span>') + '</div>' +
        (genres.length
          ? '<div class="t-genres">' + genres.map(function (g) {
              return '<a href="browse.html?type=' + type + '&genre=' + encodeURIComponent(g.id) + '">' + esc(g.name) + '</a>';
            }).join('') + '</div>'
          : '') +
        (item.overview ? '<p class="t-overview">' + esc(item.overview) + '</p>' : '') +
        '<div class="hero-btns">' +
          '<a class="btn btn-play" href="' + Data.watchHref(type, item.id, 1, 1) + '">' + icon('play', 'ico-fill') + 'Play trailer</a>' +
          '<button type="button" class="btn btn-ghost' + (saved ? ' on' : '') + '" data-act="list" data-key="' + esc(item.key) + '" aria-pressed="' + saved + '">' +
            icon(saved ? 'check' : 'plus') + '<span class="lbl">' + (saved ? 'In My List' : 'Add to My List') + '</span>' +
          '</button>' +
          '<button type="button" class="btn btn-more" id="shareBtn">' + icon('share') + 'Share</button>' +
        '</div>' +
        (type === 'tv' && epTotal ? '<p class="t-ep-note">' + epTotal + ' episodes in the episode guide below</p>' : '') +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ tabs */
  function tabsHtml() {
    var tabs = [];
    if (type === 'tv' && item.seasons && item.seasons.length) tabs.push({ id: 'episodes', label: 'Episodes', ico: 'list' });
    tabs.push({ id: 'more', label: 'More Like This', ico: 'sparkle' });
    tabs.push({ id: 'details', label: 'Details', ico: 'info' });
    tabIds = tabs.map(function (t) { return t.id; });
    defaultTab = tabs[0].id;

    return '<div class="t-tabs-wrap"><div class="t-tabs" role="tablist" aria-label="Title sections">' +
      tabs.map(function (t) {
        var on = t.id === defaultTab;
        return '<button type="button" class="t-tab' + (on ? ' on' : '') + '" role="tab" id="tab-' + t.id + '" data-tab="' + t.id + '" aria-controls="panel-' + t.id + '" aria-selected="' + on + '" tabindex="' + (on ? '0' : '-1') + '">' +
          icon(t.ico) + t.label + '</button>';
      }).join('') +
    '</div></div>';
  }

  function episodesPanelHtml() {
    if (tabIds.indexOf('episodes') < 0) return '';
    var totalEps = (item.seasons || []).reduce(function (n, s) { return n + (s.eps || []).length; }, 0);
    var seasonOpts = item.seasons.map(function (s, i) {
      return '<option value="' + i + '">' + esc(s.name || ('Season ' + s.n)) + ' \u00b7 ' + (s.eps || []).length + ' ep' + ((s.eps || []).length === 1 ? '' : 's') + '</option>';
    }).join('');
    return '<section class="panel' + (defaultTab === 'episodes' ? ' on' : '') + '" id="panel-episodes" role="tabpanel" aria-labelledby="tab-episodes">' +
      '<div class="panel-head">' +
        '<div><h2>Episodes</h2><p>' + totalEps + ' episode' + (totalEps === 1 ? '' : 's') + ' across ' + item.seasons.length + ' season' + (item.seasons.length === 1 ? '' : 's') + ' \u00b7 pick an episode to open its trailer page</p></div>' +
        '<div class="panel-controls"><div class="select-wrap"><select id="seasonSel" class="sel" aria-label="Choose a season">' + seasonOpts + '</select></div></div>' +
      '</div>' +
      '<div class="ep-list" id="epList"></div>' +
    '</section>';
  }

  function renderSeason(index) {
    var list = document.getElementById('epList');
    if (!list || !item.seasons || !item.seasons.length) return;
    var season = item.seasons[index] || item.seasons[0];
    currentSeason = item.seasons.indexOf(season);
    var sel = document.getElementById('seasonSel');
    if (sel) sel.value = String(currentSeason);

    list.innerHTML = (season.eps || []).map(function (ep) {
      var href = Data.watchHref('tv', item.id, season.n, ep.n);
      var still = ep.still ? Data.img(ep.still, 'w300') : '';
      var bits = [];
      if (ep.rt) bits.push(Data.runtimeShort(ep.rt));
      if (ep.r) bits.push('\u2605 ' + ep.r.toFixed(1));
      if (ep.air) bits.push(Data.dateText(ep.air));
      return '<a class="ep" href="' + href + '" aria-label="' + esc('Season ' + season.n + ' Episode ' + ep.n + ': ' + ep.name + ' \u2014 open trailer page') + '">' +
        '<span class="ep-num">' + ep.n + '</span>' +
        '<span class="ep-img" data-ep="Episode ' + ep.n + '">' + (still ? '<img src="' + esc(still) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>' +
        '<span class="ep-body">' +
          '<span class="ep-top"><b>' + esc(ep.name || ('Episode ' + ep.n)) + '</b><span>' + esc(bits.join(' \u00b7 ')) + '</span></span>' +
          (ep.ov ? '<span class="ep-desc">' + esc(ep.ov) + '</span>' : '') +
        '</span>' +
        '<span class="ep-play" aria-hidden="true">' + icon('play', 'ico-fill') + '</span>' +
      '</a>';
    }).join('') || '<div class="panel-empty">No episodes are listed for this season yet.</div>';
  }

  function morePanelHtml() {
    var sims = Data.similar(item, 18);
    return '<section class="panel more-panel' + (defaultTab === 'more' ? ' on' : '') + '" id="panel-more" role="tabpanel" aria-labelledby="tab-more">' +
      '<div class="panel-head"><div><h2>More like this</h2><p>Hand-picked from the library by shared genres, ratings and popularity.</p></div></div>' +
      (sims.length
        ? '<div class="grid">' + sims.map(function (x) { return MH.card(x, { type: x.type }); }).join('') + '</div>'
        : '<div class="panel-empty">No similar titles in the library yet.</div>') +
    '</section>';
  }

  function detailsPanelHtml() {
    var cast = item.cast || [];
    var castHtml = cast.length ? '<section class="details-section"><h3>Top billed cast</h3><div class="cast">' +
      cast.map(function (c) {
        var initial = (c.name || '?').trim().charAt(0).toUpperCase();
        return '<div class="cast-card">' +
          '<div class="cast-img"><span>' + esc(initial) + '</span>' +
            (c.profile ? '<img src="' + esc(Data.img(c.profile, 'w185')) + '" alt="" loading="lazy" decoding="async">' : '') +
          '</div>' +
          '<b>' + esc(c.name) + '</b>' +
          (c.role ? '<small>' + esc(c.role) + '</small>' : '') +
        '</div>';
      }).join('') + '</div></section>' : '';

    var facts = [];
    if (item.original_title && item.original_title !== item.title) facts.push(fact('Original title', esc(item.original_title)));
    facts.push(fact('Status', esc(item.status || 'Unknown')));
    facts.push(fact(type === 'tv' ? 'First aired' : 'Release date', esc(Data.dateText(item.date) || '\u2014')));
    if (type === 'tv') {
      facts.push(fact('Seasons & episodes', esc((item.seasons_count || 0) + ' season' + (item.seasons_count === 1 ? '' : 's') + ' \u00b7 ' + (item.episodes_count || 0) + ' episodes')));
    } else if (item.runtime) {
      facts.push(fact('Runtime', esc(Data.runtimeText(item.runtime))));
    }
    facts.push(fact('Certification', esc(item.cert || 'Not rated')));
    facts.push(fact('Original language', esc(languageName(item.language) || '\u2014')));
    if (type === 'tv' && item.creators && item.creators.length) facts.push(fact('Created by', esc(listText(item.creators))));
    if (type === 'movie' && item.directors && item.directors.length) facts.push(fact('Directed by', esc(listText(item.directors))));
    if (item.companies && item.companies.length) facts.push(fact('Production', esc(listText(item.companies))));

    var ext = [];
    if (item.homepage) ext.push('<a href="' + esc(item.homepage) + '" target="_blank" rel="noopener noreferrer">' + esc(hostOf(item.homepage)) + ' \u2197</a>');
    if (item.imdb) ext.push('<a href="https://www.imdb.com/title/' + encodeURIComponent(item.imdb) + '/" target="_blank" rel="noopener noreferrer">IMDb \u2197</a>');
    ext.push('<a href="https://www.themoviedb.org/' + type + '/' + item.id + '" target="_blank" rel="noopener noreferrer">TMDB \u2197</a>');
    facts.push(fact('Links', ext.join(' \u00b7 ')));

    return '<section class="panel' + (defaultTab === 'details' ? ' on' : '') + '" id="panel-details" role="tabpanel" aria-labelledby="tab-details">' +
      '<div class="details-grid">' +
        castHtml +
        '<section class="details-section"><h3>Facts &amp; links</h3><div class="facts">' + facts.join('') + '</div></section>' +
        '<section class="details-section"><h3>Availability</h3>' + MH.whereCardHtml(item) + '</section>' +
      '</div>' +
    '</section>';
  }

  function selectTab(id, focusTab) {
    if (tabIds.indexOf(id) < 0) return;
    Array.prototype.forEach.call(root.querySelectorAll('.t-tab'), function (b) {
      var on = b.getAttribute('data-tab') === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
      b.setAttribute('tabindex', on ? '0' : '-1');
      if (on && focusTab) b.focus();
    });
    Array.prototype.forEach.call(root.querySelectorAll('.panel'), function (p) {
      p.classList.toggle('on', p.id === 'panel-' + id);
    });

    var p = new URLSearchParams();
    p.set('type', type);
    p.set('id', String(item.id));
    if (id !== defaultTab) p.set('tab', id);
    try { history.replaceState(null, '', 'title.html?' + p.toString()); } catch (e) {}
  }

  function render() {
    var title = Data.titleOf(item);
    var year = Data.yearOf(item);
    document.title = title + (year ? ' (' + year + ')' : '') + ' \u2014 MervinHub';

    var tabs = tabsHtml();
    var q = MH.qs();
    var panels = episodesPanelHtml() + morePanelHtml() + detailsPanelHtml();

    root.innerHTML = heroHtml() + tabs + '<div class="t-panels">' + panels + '</div>';

    var shareBtn = document.getElementById('shareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        MH.copyText(location.href.split('#')[0]).then(function (ok) {
          MH.toast(ok ? 'Link copied to clipboard' : 'Couldn\u2019t copy \u2014 copy the address bar link instead', ok ? '' : 'error');
        });
      });
    }

    var tabsEl = root.querySelector('.t-tabs');
    if (tabsEl) {
      tabsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-tab]');
        if (btn) selectTab(btn.getAttribute('data-tab'));
      });
      tabsEl.addEventListener('keydown', function (e) {
        var keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
        if (keys.indexOf(e.key) < 0) return;
        var btns = Array.prototype.slice.call(tabsEl.querySelectorAll('.t-tab'));
        var current = btns.indexOf(document.activeElement);
        if (current < 0) return;
        e.preventDefault();
        var next = current;
        if (e.key === 'ArrowRight') next = (current + 1) % btns.length;
        else if (e.key === 'ArrowLeft') next = (current - 1 + btns.length) % btns.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = btns.length - 1;
        selectTab(btns[next].getAttribute('data-tab'), true);
      });
    }

    var seasonSel = document.getElementById('seasonSel');
    if (seasonSel) {
      seasonSel.addEventListener('change', function () {
        renderSeason(parseInt(seasonSel.value, 10) || 0);
      });
    }
    var requested = q.tab;
    if (tabIds.indexOf('episodes') > -1) renderSeason(0);

    if (requested && tabIds.indexOf(requested) > -1 && requested !== defaultTab) selectTab(requested);
  }

  function init() {
    root = document.getElementById('titleRoot');
    if (!root) return;
    var q = MH.qs();
    if (q.type === 'tv' || q.type === 'movie') item = Data.get(q.type, q.id);
    else item = Data.get('movie', q.id) || Data.get('tv', q.id);

    if (!item) {
      MH.mount('movies');
      renderMissing();
      return;
    }
    type = item.type;
    MH.mount(type === 'tv' ? 'tv' : 'movies');
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
