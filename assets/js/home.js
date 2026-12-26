/* MervinHub — home page: billboard carousel, genre tiles, lazy content rows. */
(function () {
  'use strict';

  var MH = window.MH, C = MH.C, Data = MH.Data, esc = MH.esc, icon = MH.icon;
  var hero, heroTimer = null, active = 0, count = 0;
  var hoverPaused = false, focusPaused = false, hiddenPaused = false;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function isPaused() { return hoverPaused || focusPaused || hiddenPaused; }

  /* ------------------------------------------------------------------ hero */
  function slideHtml(x, i, total) {
    var type = x.type || 'movie';
    var title = Data.titleOf(x);
    var year = Data.yearOf(x);
    var rating = Data.ratingOf(x);
    var bg = Data.backdropOf(x, 'w1280') || Data.posterOf(x, 'w1280');
    var key = x.key || (type + '-' + x.id);
    var saved = MH.Store.listHas(key);
    var genre = x.genres && x.genres[0] ? x.genres[0].name : '';
    var kicker = (type === 'tv' ? 'TV Series' : 'Film') + (genre ? ' \u00b7 ' + genre : '');
    var length = type === 'tv'
      ? (x.seasons_count ? x.seasons_count + ' Season' + (x.seasons_count > 1 ? 's' : '') : '')
      : Data.runtimeText(x.runtime);

    var meta = [];
    if (rating > 0) meta.push('<span class="star">' + icon('star', 'ico-fill') + rating.toFixed(1) + '</span>');
    if (year) meta.push('<span>' + esc(year) + '</span>');
    if (x.cert) meta.push('<span class="pill">' + esc(x.cert) + '</span>');
    if (length) meta.push('<span>' + esc(length) + '</span>');
    meta.push('<span class="pill">' + (type === 'tv' ? 'Series' : 'Film') + '</span>');

    var overview = x.overview || x.tagline || 'More details are on the way for this title.';

    return '<article class="hero-slide' + (i === 0 ? ' on' : '') + '" role="group" aria-roledescription="slide" aria-label="' +
        esc((i + 1) + ' of ' + total + ': ' + title) + '" aria-hidden="' + (i === 0 ? 'false' : 'true') + '">' +
      '<div class="hero-bg" style="background-image:url(\'' + esc(bg) + '\')"></div>' +
      '<div class="hero-shade"></div>' +
      '<div class="hero-inner"><div class="hero-body">' +
        '<div class="hero-kicker">Featured<span class="k-dot"></span>' + esc(kicker) + '</div>' +
        '<h1>' + esc(title) + '</h1>' +
        '<div class="hero-meta">' + meta.join('<span class="dot"></span>') + '</div>' +
        '<p class="hero-overview">' + esc(overview) + '</p>' +
        '<div class="hero-btns">' +
          '<a class="btn btn-play" href="' + Data.watchHref(type, x.id) + '">' + icon('play', 'ico-fill') + 'Play trailer</a>' +
          '<a class="btn btn-more" href="' + Data.titleHref(type, x.id) + '">' + icon('info') + 'More info</a>' +
          '<button type="button" class="btn btn-ghost" data-act="list" data-key="' + esc(key) + '" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Remove from My List' : 'Add to My List') + '">' +
            icon(saved ? 'check' : 'plus') + '<span class="lbl">' + (saved ? 'In My List' : 'My List') + '</span>' +
          '</button>' +
        '</div>' +
      '</div></div>' +
    '</article>';
  }

  function showSlide(next, user) {
    if (!hero || !count) return;
    next = ((next % count) + count) % count;
    if (next === active && user) { restartTimer(); return; }
    var slides = hero.querySelectorAll('.hero-slide');
    var dots = hero.querySelectorAll('.hero-dot');
    active = next;
    Array.prototype.forEach.call(slides, function (s, i) {
      s.classList.toggle('on', i === active);
      s.setAttribute('aria-hidden', i === active ? 'false' : 'true');
    });
    Array.prototype.forEach.call(dots, function (d, i) {
      d.classList.toggle('on', i === active);
      if (i === active) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
    restartTimer();
  }

  function restartTimer() {
    clearTimeout(heroTimer);
    if (count < 2 || reduce || isPaused()) return;
    heroTimer = setTimeout(function () { showSlide(active + 1); }, 8000);
  }

  function syncPause() {
    if (isPaused()) clearTimeout(heroTimer);
    else restartTimer();
  }

  function initHero() {
    hero = document.getElementById('hero');
    if (!hero) return;
    var items = Data.heroItems();
    count = items.length;
    if (!count) {
      hero.innerHTML = '<div class="hero-inner"><div class="hero-body"><div class="hero-kicker">MervinHub</div><h1>Find your next favourite.</h1>' +
        '<p class="hero-overview">Browse trending films, acclaimed series and official trailers — with no ads in sight.</p>' +
        '<div class="hero-btns"><a class="btn btn-play" href="browse.html?type=movie">' + icon('film') + 'Browse movies</a></div></div></div>';
      return;
    }

    var dots = '';
    if (count > 1) {
      for (var i = 0; i < count; i++) {
        dots += '<button type="button" class="hero-dot' + (i === 0 ? ' on' : '') + '" data-slide="' + i + '" aria-label="Show featured title ' + (i + 1) + ': ' + esc(Data.titleOf(items[i])) + '"' + (i === 0 ? ' aria-current="true"' : '') + '></button>';
      }
      dots = '<div class="hero-dots">' + dots + '<span class="hero-arrows">' +
        '<button type="button" class="hero-arr" data-hero-dir="-1" aria-label="Previous featured title">' + icon('chevronLeft') + '</button>' +
        '<button type="button" class="hero-arr" data-hero-dir="1" aria-label="Next featured title">' + icon('chevronRight') + '</button>' +
      '</span></div>';
    }

    hero.innerHTML = items.map(function (x, idx) { return slideHtml(x, idx, count); }).join('') + dots;
    hero.setAttribute('aria-roledescription', 'carousel');
    hero.setAttribute('aria-label', 'Featured titles');

    hero.addEventListener('click', function (e) {
      var dot = e.target.closest('[data-slide]');
      if (dot) { showSlide(parseInt(dot.getAttribute('data-slide'), 10), true); return; }
      var arr = e.target.closest('[data-hero-dir]');
      if (arr) showSlide(active + (parseInt(arr.getAttribute('data-hero-dir'), 10) || 1), true);
    });

    hero.addEventListener('keydown', function (e) {
      if (count < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.target.closest('input, textarea, select')) return;
      e.preventDefault();
      showSlide(active + (e.key === 'ArrowRight' ? 1 : -1), true);
    });

    hero.addEventListener('mouseenter', function () { hoverPaused = true; syncPause(); });
    hero.addEventListener('mouseleave', function () { hoverPaused = false; syncPause(); });
    hero.addEventListener('focusin', function () { focusPaused = true; syncPause(); });
    hero.addEventListener('focusout', function (e) {
      if (!hero.contains(e.relatedTarget)) { focusPaused = false; syncPause(); }
    });
    document.addEventListener('visibilitychange', function () { hiddenPaused = document.hidden; syncPause(); });

    var tX = 0, tY = 0;
    hero.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      tX = e.touches[0].clientX; tY = e.touches[0].clientY;
    }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (!tX || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tX;
      var dy = e.changedTouches[0].clientY - tY;
      tX = 0;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.35) showSlide(active + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    restartTimer();
  }

  /* ------------------------------------------------------------------ genre tiles */
  function renderTiles() {
    var host = document.getElementById('tiles');
    if (!host) return;
    host.innerHTML = (C.TILES || []).map(function (t) {
      var seed = Data.getByKey(t.seed);
      var bg = seed ? (Data.backdropOf(seed, 'w780') || Data.posterOf(seed, 'w780')) : '';
      var href = 'browse.html?type=' + (t.type === 'tv' ? 'tv' : 'movie') + (t.genre ? '&genre=' + encodeURIComponent(t.genre) : '');
      return '<a class="gtile" href="' + esc(href) + '" aria-label="Browse ' + esc(t.name) + '" style="--a:' + esc(t.colors[0]) + ';--b:' + esc(t.colors[1]) + '">' +
        (bg ? '<span class="gt-bg" style="background-image:url(\'' + esc(bg) + '\')"></span>' : '') +
        '<span class="gt-tint"></span>' +
        '<span class="gt-name">' + esc(t.name) + '</span>' +
        '<span class="gt-go">' + icon('arrowRight') + '</span>' +
      '</a>';
    }).join('');
  }

  /* ------------------------------------------------------------------ lazy rows */
  function renderRows() {
    var host = document.getElementById('rows');
    if (!host) return;
    var defs = C.ROWS || [];
    var pending = [];

    defs.forEach(function (def) {
      var el = document.createElement('div');
      el.className = 'lazy-row';
      el.setAttribute('data-row', def.id || '');
      el.innerHTML = MH.skeletonRow(def.title);
      host.appendChild(el);
      pending.push({ el: el, def: def, done: false, obs: null });
    });

    function hydrate(entry) {
      if (entry.done) return;
      entry.done = true;
      var items = Data.rowItems(entry.def);
      if (!items.length) { if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el); return; }
      var tmp = document.createElement('div');
      tmp.innerHTML = MH.rowHtml(entry.def, items);
      var section = tmp.firstElementChild;
      if (!section) return;
      entry.el.parentNode.replaceChild(section, entry.el);
      entry.el = section;
      MH.refreshArrows(section);
      requestAnimationFrame(function () { MH.refreshArrows(section); });
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            io.unobserve(en.target);
            hydrate(en.target._mhEntry);
          }
        });
      }, { rootMargin: '620px 0px 620px 0px' });
      pending.forEach(function (entry, i) {
        entry.el._mhEntry = entry;
        if (i === 0) hydrate(entry); else io.observe(entry.el);
      });
    } else {
      pending.forEach(hydrate);
    }
  }

  function init() {
    MH.mount('home');
    initHero();
    renderTiles();
    renderRows();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
