/* MervinHub data layer — works entirely from the bundled offline catalog. */
(function () {
  'use strict';

  var C = window.MH_CONFIG || {};
  var RAW = window.MERVIN_CATALOG || { items: [] };
  var ITEMS = RAW.items || [];
  var MAP = {};
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  ITEMS.forEach(function (x, i) {
    x.key = x.type + '-' + x.id;
    x._i = i;
    var people = (x.cast || []).map(function (c) { return c.name; })
      .concat(x.directors || [], x.creators || []).join(' ');
    var genres = (x.genres || []).map(function (g) { return g.name; }).join(' ');
    x._hay = norm([x.title, x.original_title, x.tagline, genres, people, x.year].join(' '));
    MAP[x.key] = x;
  });

  function img(path, size) {
    if (!path) return '';
    return (C.TMDB_IMG || 'https://image.tmdb.org/t/p/') + (size || 'w500') + path;
  }

  function posterOf(x, size) { return img(x && (x.poster || x.poster_path), size || 'w500'); }
  function backdropOf(x, size) { return img(x && (x.backdrop || x.backdrop_path), size || 'w1280'); }
  function titleOf(x) { return (x && (x.title || x.name || x.original_title || x.original_name)) || ''; }
  function yearOf(x) { return (x && (x.year || String(x.date || x.release_date || x.first_air_date || '').slice(0, 4))) || ''; }
  function kindOf(x, fallback) { return (x && x.type) || fallback || (x && x.media_type) || (x && (x.first_air_date || x.name) ? 'tv' : 'movie'); }
  function matchOf(x) { var r = Number(x && (x.rating != null ? x.rating : x.vote_average)); return r > 0 ? Math.round(r * 10) : 0; }
  function ratingOf(x) { var r = Number(x && (x.rating != null ? x.rating : x.vote_average)); return isFinite(r) ? r : 0; }

  function runtimeText(min) {
    min = parseInt(min, 10) || 0;
    if (!min) return '';
    var h = Math.floor(min / 60), m = min % 60;
    return (h ? h + 'h ' : '') + (m || !h ? m + 'm' : '').trim();
  }
  function runtimeShort(min) { min = parseInt(min, 10) || 0; return min ? min + ' min' : ''; }

  function dateText(date) {
    if (!date) return '';
    var p = String(date).split('-');
    if (p.length < 3) return date;
    var m = parseInt(p[1], 10) - 1;
    if (m < 0 || m > 11) return date;
    return MONTHS[m] + ' ' + parseInt(p[2], 10) + ', ' + p[0];
  }

  function genreNames(x) { return (x && x.genres || []).map(function (g) { return g.name; }); }

  function get(type, id) { return MAP[type + '-' + id] || null; }
  function getByKey(key) { return MAP[key] || null; }
  function resolveKeys(keys) { return (keys || []).map(getByKey).filter(Boolean); }
  function all() { return ITEMS.slice(); }

  function filterByGenre(items, genre) {
    if (genre == null || genre === '') return items;
    var g = String(genre).trim();
    if (/^\d+$/.test(g)) {
      return items.filter(function (x) {
        return (x.genres || []).some(function (k) { return String(k.id) === g; });
      });
    }
    var gn = g.toLowerCase();
    return items.filter(function (x) {
      return (x.genres || []).some(function (k) { return k.name.toLowerCase() === gn; });
    });
  }

  function normalizeCat(type, cat) {
    var allowed = (C.CATEGORIES && C.CATEGORIES[type] || []).map(function (c) { return c.id; });
    if (type === 'tv' && (cat === 'airing_today' || cat === 'on_the_air')) cat = 'airing_now';
    return allowed.indexOf(cat) > -1 ? cat : 'popular';
  }

  var CAT_FLAG = {
    trending: function (type) { return 'trending_' + type; },
    now_playing: function () { return 'movie_now_playing'; },
    upcoming: function () { return 'movie_upcoming'; }
  };

  function pool(type, cat) {
    var ofType = ITEMS.filter(function (x) { return x.type === type; });
    if (cat === 'airing_now') {
      return ofType.filter(function (x) { return x.status === 'Returning Series'; });
    }
    if (CAT_FLAG[cat]) {
      var flag = CAT_FLAG[cat](type);
      return ofType.filter(function (x) { return (x.lists || []).indexOf(flag) > -1; });
    }
    return ofType;
  }

  function sortList(arr, type, cat, sort) {
    var out = arr.slice();
    var mode = sort && sort !== 'default' ? sort : null;
    if (!mode) {
      if (CAT_FLAG[cat]) {
        var flag = CAT_FLAG[cat](type);
        out.sort(function (a, b) {
          var ra = a.rank && a.rank[flag] != null ? a.rank[flag] : 9999;
          var rb = b.rank && b.rank[flag] != null ? b.rank[flag] : 9999;
          return ra - rb || (b.popularity || 0) - (a.popularity || 0);
        });
        return out;
      }
      if (cat === 'top_rated') mode = 'rating';
      else if (cat === 'airing_now') mode = 'recent';
      else mode = 'popular';
    }
    if (mode === 'popular') out.sort(function (a, b) { return (b.popularity || 0) - (a.popularity || 0) || (b.rating || 0) - (a.rating || 0); });
    else if (mode === 'rating') out.sort(function (a, b) { return (b.rating || 0) - (a.rating || 0) || (b.votes || 0) - (a.votes || 0); });
    else if (mode === 'votes') out.sort(function (a, b) { return (b.votes || 0) - (a.votes || 0); });
    else if (mode === 'newest') out.sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) || (b.popularity || 0) - (a.popularity || 0); });
    else if (mode === 'recent') out.sort(function (a, b) { return String(b.last_air || '').localeCompare(String(a.last_air || '')) || (b.popularity || 0) - (a.popularity || 0); });
    else if (mode === 'title') out.sort(function (a, b) { return titleOf(a).localeCompare(titleOf(b), 'en', { sensitivity: 'base' }); });
    return out;
  }

  /**
   * Paginated list query. opts: { type, cat, genre, sort, page, per }
   */
  function list(opts) {
    opts = opts || {};
    var type = opts.type === 'tv' ? 'tv' : 'movie';
    var cat = normalizeCat(type, opts.cat || 'popular');
    var page = Math.max(1, parseInt(opts.page, 10) || 1);
    var per = Math.max(1, parseInt(opts.per, 10) || 24);
    var arr = filterByGenre(pool(type, cat), opts.genre);
    arr = sortList(arr, type, cat, opts.sort || 'default');
    var total = arr.length;
    var start = (page - 1) * per;
    return {
      type: type, cat: cat, genre: opts.genre || '', sort: opts.sort || 'default',
      page: page, per: per, total: total, total_pages: Math.max(1, Math.ceil(total / per)),
      results: arr.slice(start, start + per)
    };
  }

  var STOP_WORDS = {
    the: 1, a: 1, an: 1, of: 1, and: 1, or: 1, in: 1, on: 1, to: 1, for: 1,
    with: 1, at: 1, by: 1, from: 1, is: 1, it: 1
  };

  function hasToken(hay, t) {
    if (!t) return false;
    if (t.length <= 2) return new RegExp('(^|[^a-z0-9])' + t + '([^a-z0-9]|$)').test(hay);
    return hay.indexOf(t) > -1;
  }

  function search(q, opts) {
    opts = opts || {};
    var type = opts.type === 'movie' || opts.type === 'tv' ? opts.type : 'all';
    var page = Math.max(1, parseInt(opts.page, 10) || 1);
    var per = Math.max(1, parseInt(opts.per, 10) || 24);
    var qn = norm(q).trim().replace(/\s+/g, ' ');
    if (!qn) return { query: q || '', type: type, page: page, per: per, total: 0, total_pages: 1, results: [], counts: { all: 0, movie: 0, tv: 0 } };
    var ts = qn.split(/[^a-z0-9]+/).filter(Boolean).slice(0, 6);
    if (!ts.length) return { query: q, type: type, page: page, per: per, total: 0, total_pages: 1, results: [], counts: { all: 0, movie: 0, tv: 0 } };

    var qnLong = qn.length > 2;
    function fieldRank(field) {
      if (!field) return 0;
      if (field === qn) return 3;
      var at = field.indexOf(qn);
      if (at === 0 && (qnLong || !/[a-z0-9]/.test(field.charAt(qn.length) || ''))) return 2;
      if (at > -1 && (qnLong || hasToken(field, qn))) return 1;
      return 0;
    }

    var scored = [];
    ITEMS.forEach(function (x) {
      var title = norm(x.title);
      var orig = norm(x.original_title);
      var score = 0;
      var tr = fieldRank(title);
      if (tr === 3) score += 240;
      else if (tr === 2) score += 170;
      else if (tr === 1) score += 120;
      if (!score && orig && orig !== title) {
        var or = fieldRank(orig);
        if (or === 3) score += 110;
        else if (or === 2) score += 85;
        else if (or === 1) score += 60;
      }

      var sig = ts.filter(function (t) { return !STOP_WORDS[t]; });
      var onlyStop = !sig.length;
      if (onlyStop) sig = ts;

      if (!score) {
        var titleAll = ts.every(function (t) { return hasToken(title, t); }) ||
          (orig && orig !== title && ts.every(function (t) { return hasToken(orig, t); }));
        if (onlyStop) {
          // Queries made only of filler words ("the", "of") match title words only.
          if (titleAll) score += 96; else return;
        } else {
          if (titleAll) {
            score += 96;
          } else {
            var allHay = ts.every(function (t) { return hasToken(x._hay, t); });
            var sigHits = sig.filter(function (t) { return hasToken(x._hay, t); });
            var need = sig.length <= 2 ? sig.length : sig.length - 1;
            if (allHay) {
              score += 82;
            } else if (sigHits.length === sig.length) {
              score += 78;
            } else if (sigHits.length >= need) {
              score += 12 + 38 * (sigHits.length / sig.length) + 4 * sigHits.length;
            } else {
              return;
            }
          }
          var castHit = (x.cast || []).some(function (c) {
            var n = norm(c.name);
            return sig.every(function (t) { return hasToken(n, t); });
          });
          if (castHit) score += 22;
          var genreHit = (x.genres || []).some(function (g) {
            var n = norm(g.name);
            return sig.every(function (t) { return hasToken(n, t); });
          });
          if (genreHit) score += 16;
        }
      }
      score += Math.min(22, (x.popularity || 0) / 45) + (x.rating || 0) * 0.8;
      if (x.type === 'movie') score += 1.5;
      scored.push({ item: x, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score || (b.item.popularity || 0) - (a.item.popularity || 0); });
    var counts = {
      all: scored.length,
      movie: scored.filter(function (s) { return s.item.type === 'movie'; }).length,
      tv: scored.filter(function (s) { return s.item.type === 'tv'; }).length
    };
    var filtered = type === 'all' ? scored : scored.filter(function (s) { return s.item.type === type; });
    var all = filtered.map(function (s) { return s.item; });
    var total = all.length;
    return {
      query: q, type: type, page: page, per: per, total: total,
      total_pages: Math.max(1, Math.ceil(total / per)),
      results: all.slice((page - 1) * per, page * per),
      counts: counts
    };
  }

  function searchTop(q, limit) {
    return search(q, { per: limit || 6 }).results;
  }

  function rowItems(def) {
    if (!def) return [];
    if (def.mode === 'top10') return resolveKeys(C.TOP10 || []).slice(0, 10);
    if (def.mode === 'keys') return resolveKeys(def.keys || []).slice(0, def.limit || 24);
    if (def.mode === 'list') return list({ type: def.type, cat: def.cat, sort: def.sort, per: def.limit || 20 }).results;
    if (def.mode === 'genre') return list({ type: def.type, cat: 'popular', genre: def.genre, sort: def.sort || 'popular', per: def.limit || 20 }).results;
    return [];
  }

  function heroItems() { return resolveKeys(C.HERO || []).filter(function (x) { return x.backdrop; }); }

  function similar(item, limit) {
    if (!item) return [];
    limit = limit || 12;
    var gs = {};
    (item.genres || []).forEach(function (g) { gs[g.id] = g.name; });
    var scored = ITEMS.filter(function (x) { return x.type === item.type && x.id !== item.id; }).map(function (x) {
      var shared = (x.genres || []).filter(function (g) { return gs[g.id]; }).length;
      var union = (x.genres || []).length + (item.genres || []).length - shared;
      var jaccard = union ? shared / union : 0;
      var score = shared * 14 + jaccard * 18 + (x.rating || 0) * 1.6 + Math.log10((x.popularity || 0) + 10) * 3;
      if (x.year && item.year && x.year === item.year) score += 1.5;
      return { item: x, score: score, shared: shared };
    }).filter(function (s) { return s.shared > 0; });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit).map(function (s) { return s.item; });
  }

  function genresFor(type) {
    var seen = {};
    ITEMS.forEach(function (x) {
      if (type && x.type !== type) return;
      (x.genres || []).forEach(function (g) { seen[g.id] = g.name; });
    });
    return Object.keys(seen).map(function (id) { return { id: id, name: seen[id] }; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  function genreName(id) {
    var found = '';
    ITEMS.some(function (x) {
      return (x.genres || []).some(function (g) {
        if (String(g.id) === String(id)) { found = g.name; return true; }
        return false;
      });
    });
    return found;
  }

  function videos(item) {
    if (!item) return [];
    var vids = (item.videos || []).filter(function (v) { return v && v.key; });
    if (!vids.length && item.trailer) vids = [{ key: item.trailer, name: 'Official Trailer', type: 'Trailer' }];
    return vids;
  }

  function watchHref(type, id, s, e) {
    return type === 'tv'
      ? 'watch.html?type=tv&id=' + encodeURIComponent(id) + '&s=' + (parseInt(s, 10) || 1) + '&e=' + (parseInt(e, 10) || 1)
      : 'watch.html?type=movie&id=' + encodeURIComponent(id);
  }

  function titleHref(type, id) { return 'title.html?type=' + (type === 'tv' ? 'tv' : 'movie') + '&id=' + encodeURIComponent(id); }

  function youtubeThumb(key) { return key ? 'https://i.ytimg.com/vi/' + encodeURIComponent(key) + '/hqdefault.jpg' : ''; }

  function trailerSearchUrl(item) {
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(titleOf(item) + ' ' + (yearOf(item) || '') + ' official trailer');
  }

  window.MHData = {
    generated: RAW.generated || '',
    img: img, posterOf: posterOf, backdropOf: backdropOf,
    titleOf: titleOf, yearOf: yearOf, kindOf: kindOf, matchOf: matchOf, ratingOf: ratingOf,
    runtimeText: runtimeText, runtimeShort: runtimeShort, dateText: dateText, genreNames: genreNames,
    all: all, get: get, getByKey: getByKey, resolveKeys: resolveKeys,
    normalizeCat: normalizeCat, list: list, search: search, searchTop: searchTop,
    rowItems: rowItems, heroItems: heroItems, similar: similar,
    genresFor: genresFor, genreName: genreName, videos: videos,
    watchHref: watchHref, titleHref: titleHref, youtubeThumb: youtubeThumb, trailerSearchUrl: trailerSearchUrl
  };
})();
