/* MervinHub — watch page: official trailer facade, TV episode sidebar, legal providers. */
(function () {
  'use strict';

  var MH = window.MH, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var root, item, type, tvInfo = null, flatEps = [];
  var videos = [], currentVideo = 0, playerStarted = false;
  var playerEl;

  function renderMissing() {
    document.title = 'Title not found \u2014 MervinHub';
    root.innerHTML =
      '<div class="page">' +
        '<div class="empty">' +
          '<span class="empty-ico">' + icon('film') + '</span>' +
          '<h2>This trailer page isn\u2019t available</h2>' +
          '<p>We couldn\u2019t find the title you were looking for. It may have moved, or the link is incomplete.</p>' +
          '<div class="empty-actions">' +
            '<a class="btn btn-accent" href="index.html">Back to home</a>' +
            '<a class="btn btn-ghost" href="browse.html?type=movie">Browse movies</a>' +
            '<a class="btn btn-ghost" href="search.html">Search titles</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function resolveTv() {
    var seasons = (item && item.seasons) || [];
    flatEps = [];
    seasons.forEach(function (s) {
      (s.eps || []).forEach(function (e) { flatEps.push({ s: s, e: e }); });
    });
    if (!seasons.length || !flatEps.length) return null;

    var q = MH.qs();
    var sNum = parseInt(q.s, 10) || 1;
    var eNum = parseInt(q.e, 10) || 1;
    var season = seasons.filter(function (s) { return s.n === sNum && (s.eps || []).length; })[0] || seasons.filter(function (s) { return (s.eps || []).length; })[0] || seasons[0];
    var ep = (season.eps || []).filter(function (x) { return x.n === eNum; })[0] || (season.eps || [])[0];
    if (!ep) return null;
    var idx = -1;
    for (var i = 0; i < flatEps.length; i++) {
      if (flatEps[i].s.n === season.n && flatEps[i].e.n === ep.n) { idx = i; break; }
    }
    return { season: season, ep: ep, index: idx, total: flatEps.length };
  }

  function embedUrl(key) {
    return 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(key) +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3';
  }

  function facadeCenterHtml(v) {
    if (!v) return '';
    return '<button type="button" class="pf-play" id="playBtn" aria-label="' + esc('Play ' + (v.type || 'Trailer').toLowerCase() + ': ' + v.name) + '">' + icon('play', 'ico-fill') + '</button>' +
      '<b>' + esc(v.name) + '</b>' +
      '<small>' + icon('youtube') + 'Official ' + esc((v.type || 'Trailer').toLowerCase()) + ' on YouTube \u00b7 click to play</small>';
  }

  function noTrailerCenterHtml() {
    return '<span class="pf-play" aria-hidden="true">' + icon('youtube') + '</span>' +
      '<b>No official trailer in the library yet</b>' +
      '<small>You can look for one on YouTube in a new tab.</small>' +
      '<a class="btn btn-ghost btn-sm" href="' + esc(Data.trailerSearchUrl(item)) + '" target="_blank" rel="noopener noreferrer">' + icon('youtube') + 'Search on YouTube' + icon('external') + '</a>';
  }

  function playerHtml() {
    var bg = Data.backdropOf(item, 'w1280') || Data.posterOf(item, 'w1280');
    var v = videos[currentVideo];
    return '<div class="player" id="player" aria-label="Official trailer player">' +
      '<div class="player-facade' + (videos.length ? '' : ' no-trailer') + '" id="facade">' +
        '<div class="pf-bg" style="background-image:url(\'' + esc(bg) + '\')"></div>' +
        '<div class="pf-shade"></div>' +
        (v ? '<span class="pf-tag" id="pfTag">' + icon('youtube') + 'Official ' + esc((v.type || 'Trailer').toLowerCase()) + '</span>' : '') +
        '<div class="pf-center" id="pfCenter">' + (v ? facadeCenterHtml(v) : noTrailerCenterHtml()) + '</div>' +
      '</div>' +
    '</div>';
  }

  function sourceChipsHtml() {
    if (!videos.length) return '';
    var counts = {};
    var chips = videos.map(function (v, i) {
      var t = v.type || 'Trailer';
      counts[t] = (counts[t] || 0) + 1;
      return '<button type="button" class="src-chip' + (i === 0 ? ' on' : '') + '" data-vid="' + i + '" aria-pressed="' + (i === 0) + '" title="' + esc(v.name) + '">' +
        '<small>' + esc(t + ' ' + counts[t]) + '</small><span>' + esc(v.name) + '</span></button>';
    }).join('');
    return '<div class="w-sources" role="group" aria-label="Trailer videos">' +
      '<span class="lbl">Videos</span>' + chips +
      '<a class="src-chip src-ext" id="extYt" href="https://www.youtube.com/watch?v=' + encodeURIComponent(videos[0].key) + '" target="_blank" rel="noopener noreferrer" title="Open this video on YouTube">' +
        '<small>YouTube</small><span>Open externally ' + '\u2197</span></a>' +
    '</div>';
  }

  function tvNavHtml() {
    if (type !== 'tv' || !tvInfo) return '';
    var prev = tvInfo.index > 0 ? flatEps[tvInfo.index - 1] : null;
    var next = tvInfo.index > -1 && tvInfo.index < flatEps.length - 1 ? flatEps[tvInfo.index + 1] : null;
    return '<nav class="w-epnav" aria-label="Episode navigation">' +
      (prev
        ? '<a class="btn btn-ghost" rel="prev" href="' + Data.watchHref('tv', item.id, prev.s.n, prev.e.n) + '" title="' + esc('S' + prev.s.n + ' E' + prev.e.n + ' \u00b7 ' + prev.e.name) + '">' + icon('chevronLeft') + 'Previous</a>'
        : '<span class="btn btn-ghost disabled" aria-disabled="true">' + icon('chevronLeft') + 'Previous</span>') +
      '<span class="spacer"></span>' +
      '<span class="ep-now">Season ' + tvInfo.season.n + ' \u00b7 Episode ' + tvInfo.ep.n + ' of ' + (tvInfo.season.eps || []).length + '</span>' +
      '<span class="spacer"></span>' +
      (next
        ? '<a class="btn btn-ghost" rel="next" href="' + Data.watchHref('tv', item.id, next.s.n, next.e.n) + '" title="' + esc('S' + next.s.n + ' E' + next.e.n + ' \u00b7 ' + next.e.name) + '">Next' + icon('chevronRight') + '</a>'
        : '<span class="btn btn-ghost disabled" aria-disabled="true">Next' + icon('chevronRight') + '</span>') +
    '</nav>';
  }

  function metaHtml() {
    var meta = [];
    var match = Data.matchOf(item);
    var year = Data.yearOf(item);
    var rating = Data.ratingOf(item);
    if (match) meta.push('<span class="match">' + match + '% Match</span>');
    if (year) meta.push('<span>' + esc(year) + '</span>');
    if (item.cert) meta.push('<span class="pill">' + esc(item.cert) + '</span>');
    if (type === 'tv') {
      meta.push('<span>' + esc((item.seasons_count || 0) + ' Season' + (item.seasons_count === 1 ? '' : 's')) + '</span>');
      if (item.episodes_count) meta.push('<span>' + esc(item.episodes_count + ' Episodes') + '</span>');
    } else if (item.runtime) {
      meta.push('<span>' + esc(Data.runtimeText(item.runtime)) + '</span>');
    }
    if (rating > 0) meta.push('<span class="star">' + icon('star', 'ico-fill') + rating.toFixed(1) + '</span>');
    if (item.genres && item.genres.length) meta.push('<span>' + esc(item.genres.slice(0, 3).map(function (g) { return g.name; }).join(', ')) + '</span>');
    return meta.join('<span class="dot"></span>');
  }

  function infoHtml() {
    var title = Data.titleOf(item);
    var saved = MH.Store.listHas(item.key);
    var sub;
    if (type === 'tv' && tvInfo) {
      sub = 'S' + tvInfo.season.n + ' E' + tvInfo.ep.n + ' \u00b7 ' + (tvInfo.ep.name || 'Episode');
      if (tvInfo.ep.rt) sub += ' \u00b7 ' + Data.runtimeShort(tvInfo.ep.rt);
    } else if (type === 'movie' && item.tagline) {
      sub = '\u201c' + item.tagline + '\u201d';
    } else {
      sub = (item.genres || []).slice(0, 3).map(function (g) { return g.name; }).join(' \u00b7 ');
    }
    var overview = item.overview || 'More details for this title are on the way.';

    return '<div class="w-info">' +
      '<span class="w-kicker">' + (type === 'tv' ? 'TV Series' : 'Film') + ' \u00b7 ' + (videos.length ? 'Official trailer' : 'Title preview') + '</span>' +
      '<h1>' + esc(title) + '</h1>' +
      (sub ? '<div class="w-sub">' + esc(sub) + '</div>' : '') +
      '<div class="t-meta">' + metaHtml() + '</div>' +
      '<p class="w-overview">' + esc(overview) + '</p>' +
      '<div class="w-actions">' +
        '<button type="button" class="btn btn-ghost' + (saved ? ' on' : '') + '" data-act="list" data-key="' + esc(item.key) + '" aria-pressed="' + saved + '">' +
          icon(saved ? 'check' : 'plus') + '<span class="lbl">' + (saved ? 'In My List' : 'Add to My List') + '</span>' +
        '</button>' +
        '<button type="button" class="btn btn-ghost" id="watchShare">' + icon('share') + 'Share</button>' +
        '<a class="btn btn-ghost" href="' + Data.titleHref(type, item.id) + '">' + icon('info') + (type === 'tv' ? 'Episode guide & details' : 'Full details') + '</a>' +
      '</div>' +
      '<div class="w-note">' + icon('shield') +
        '<span><b>Official trailers only.</b> MervinHub doesn\u2019t host or stream full movies or episodes. Playback here is a trailer embedded from YouTube, and the links below help you find licensed providers where available.</span>' +
      '</div>' +
    '</div>';
  }

  function sideSeasonSelectHtml(id, selectedN) {
    return '<div class="select-wrap"><select class="sel" id="' + id + '" aria-label="Choose a season">' +
      (item.seasons || []).map(function (s) {
        return '<option value="' + s.n + '"' + (s.n === selectedN ? ' selected' : '') + '>' + esc(s.name || ('Season ' + s.n)) + ' \u00b7 ' + (s.eps || []).length + ' ep' + ((s.eps || []).length === 1 ? '' : 's') + '</option>';
      }).join('') +
    '</select></div>';
  }

  function renderSideEpisodes(seasonN) {
    var list = document.getElementById('sideList');
    if (!list) return;
    var season = (item.seasons || []).filter(function (s) { return s.n === seasonN; })[0] || (item.seasons || [])[0];
    if (!season) { list.innerHTML = '<div class="side-empty">No episodes listed yet.</div>'; return; }
    var curS = tvInfo ? tvInfo.season.n : -1;
    var curE = tvInfo ? tvInfo.ep.n : -1;
    list.innerHTML = (season.eps || []).map(function (e) {
      var on = season.n === curS && e.n === curE;
      var still = e.still ? Data.img(e.still, 'w185') : '';
      var bits = [];
      if (e.rt) bits.push(Data.runtimeShort(e.rt));
      if (e.r) bits.push('\u2605 ' + e.r.toFixed(1));
      if (!bits.length && e.air) bits.push(Data.dateText(e.air));
      return '<a class="s-ep' + (on ? ' on' : '') + '" href="' + Data.watchHref('tv', item.id, season.n, e.n) + '"' + (on ? ' aria-current="page"' : '') + ' title="' + esc(e.name) + '">' +
        '<span class="s-ep-num">' + e.n + '</span>' +
        '<span class="s-ep-img">' + (still ? '<img src="' + esc(still) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>' +
        '<span class="s-ep-info"><b>' + esc(e.name || ('Episode ' + e.n)) + '</b><small>' + esc(bits.join(' \u00b7 ') || ('Season ' + season.n)) + '</small></span>' +
        '<span class="s-ep-play" aria-hidden="true">' + icon('play', 'ico-fill') + '</span>' +
      '</a>';
    }).join('') || '<div class="side-empty">No episodes listed for this season yet.</div>';
  }

  function sidebarHtml() {
    if (type === 'tv') {
      var curN = tvInfo ? tvInfo.season.n : ((item.seasons || [])[0] || {}).n;
      return '<aside class="side" aria-label="Episodes">' +
        '<div class="side-hd"><b>Episodes</b>' + sideSeasonSelectHtml('sideSeason', curN) + '</div>' +
        '<div class="side-list" id="sideList"></div>' +
      '</aside>';
    }
    var sims = Data.similar(item, 8);
    return '<aside class="side" aria-label="More like this">' +
      '<div class="side-hd"><b>More like this</b><span class="count">' + sims.length + ' title' + (sims.length === 1 ? '' : 's') + '</span></div>' +
      '<div class="side-list">' +
        (sims.length ? sims.map(function (x) {
          var meta = [Data.yearOf(x), Data.ratingOf(x) ? '\u2605 ' + Data.ratingOf(x).toFixed(1) : ''].filter(Boolean).join(' \u00b7 ');
          return '<a class="s-ep s-rec" href="' + Data.titleHref(x.type, x.id) + '">' +
            '<span class="s-poster-img">' + (Data.posterOf(x, 'w185') ? '<img src="' + esc(Data.posterOf(x, 'w185')) + '" alt="" loading="lazy" decoding="async">' : '') + '</span>' +
            '<span class="s-ep-info"><b>' + esc(Data.titleOf(x)) + '</b><small>' + esc(meta || 'Film') + '</small></span>' +
            '<span class="s-ep-play" aria-hidden="true">' + icon('arrowRight') + '</span>' +
          '</a>';
        }).join('') : '<div class="side-empty">No similar titles in the library yet.</div>') +
      '</div>' +
    '</aside>';
  }

  function updateVideoUI() {
    if (!videos.length) return;
    var v = videos[currentVideo];
    Array.prototype.forEach.call(root.querySelectorAll('[data-vid]'), function (b) {
      var on = parseInt(b.getAttribute('data-vid'), 10) === currentVideo;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    var tag = document.getElementById('pfTag');
    if (tag) tag.innerHTML = icon('youtube') + 'Official ' + esc((v.type || 'Trailer').toLowerCase());
    var center = document.getElementById('pfCenter');
    if (center) center.innerHTML = facadeCenterHtml(v);
    var ext = document.getElementById('extYt');
    if (ext) ext.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.key);
  }

  function startPlayback() {
    if (!videos.length || !playerEl) return;
    var v = videos[currentVideo];
    MH.Store.historyAdd(item, tvInfo ? tvInfo.season.n : 1, tvInfo ? tvInfo.ep.n : 1);
    document.dispatchEvent(new CustomEvent('mh:historychange'));

    var oldLoad = playerEl.querySelector('.p-load');
    if (oldLoad && oldLoad.parentNode) oldLoad.parentNode.removeChild(oldLoad);
    var load = document.createElement('div');
    load.className = 'p-load';
    load.innerHTML = '<span class="spinner spinner-lg" aria-hidden="true"></span>';
    playerEl.appendChild(load);

    var iframe = playerEl.querySelector('iframe.p-frame');
    if (!playerStarted || !iframe) {
      playerStarted = true;
      playerEl.classList.add('playing');
      iframe = document.createElement('iframe');
      iframe.className = 'p-frame';
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.addEventListener('load', function () {
        var current = playerEl.querySelector('.p-load');
        if (current && current.parentNode) current.parentNode.removeChild(current);
      });
      playerEl.appendChild(iframe);
    }
    iframe.setAttribute('title', v.name + ' \u2014 official ' + (v.type || 'Trailer').toLowerCase() + ' for ' + Data.titleOf(item));
    iframe.src = embedUrl(v.key);

    setTimeout(function () {
      if (!playerEl) return;
      var current = playerEl.querySelector('.p-load');
      if (current && current.parentNode) current.parentNode.removeChild(current);
    }, 7000);

    MH.toast('Playing ' + ((v.type || 'Trailer').toLowerCase()) + ' \u00b7 added to Continue Watching', '');
  }

  function bindEvents() {
    var facade = document.getElementById('facade');
    if (facade) {
      facade.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (videos.length) startPlayback();
      });
    }

    Array.prototype.forEach.call(root.querySelectorAll('[data-vid]'), function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-vid'), 10);
        if (isNaN(idx) || idx === currentVideo) return;
        currentVideo = idx;
        updateVideoUI();
        if (playerStarted) startPlayback();
      });
    });

    var share = document.getElementById('watchShare');
    if (share) {
      share.addEventListener('click', function () {
        MH.copyText(location.href.split('#')[0]).then(function (ok) {
          MH.toast(ok ? 'Link copied to clipboard' : 'Couldn\u2019t copy \u2014 copy the address bar link instead', ok ? '' : 'error');
        });
      });
    }

    var sideSel = document.getElementById('sideSeason');
    if (sideSel) {
      sideSel.addEventListener('change', function () {
        renderSideEpisodes(parseInt(sideSel.value, 10));
      });
    }
  }

  function render() {
    var title = Data.titleOf(item);
    document.title = (type === 'tv' && tvInfo
      ? title + ' S' + tvInfo.season.n + 'E' + tvInfo.ep.n + ' Trailer'
      : title + (Data.yearOf(item) ? ' (' + Data.yearOf(item) + ')' : '') + ' Trailer') + ' \u2014 MervinHub';

    root.innerHTML =
      '<div class="watch-page"><div class="wrap">' +
        '<div class="watch-grid">' +
          '<div class="watch-main">' +
            playerHtml() +
            sourceChipsHtml() +
            tvNavHtml() +
            infoHtml() +
          '</div>' +
          sidebarHtml() +
        '</div>' +
        MH.whereCardHtml(item) +
      '</div></div>';

    playerEl = document.getElementById('player');
    if (type === 'tv' && tvInfo) {
      var sideSel = document.getElementById('sideSeason');
      renderSideEpisodes(parseInt(sideSel ? sideSel.value : tvInfo.season.n, 10) || tvInfo.season.n);
    } else if (type === 'tv') {
      var sideList = document.getElementById('sideList');
      if (sideList) sideList.innerHTML = '<div class="side-empty">Episode guide coming soon.</div>';
    }
    bindEvents();
  }

  function init() {
    root = document.getElementById('watchRoot');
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
    if (type === 'tv') tvInfo = resolveTv();

    videos = Data.videos(item).filter(function (v) {
      return ['Trailer', 'Teaser', 'Clip'].indexOf(v.type) > -1;
    }).slice(0, 5);
    currentVideo = 0;

    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
