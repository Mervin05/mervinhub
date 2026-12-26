#!/usr/bin/env python3
"""Build MervinHub's offline catalog snapshot from TMDB.

Usage:
    set TMDB_KEY=your_tmdb_v3_api_key   (PowerShell: $env:TMDB_KEY="...")
    python scripts/build_catalog.py

The generated catalog (assets/js/catalog.js) is a static snapshot, so the site
runs with no API key and makes no TMDB API calls in the browser. Re-run this
script whenever you want to refresh the library.

Get a free key at https://www.themoviedb.org/settings/api
This product uses the TMDB API but is not endorsed or certified by TMDB.
"""
from __future__ import annotations

import concurrent.futures
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "js" / "catalog.js"
API = "https://api.themoviedb.org/3"
KEY = os.environ.get("TMDB_KEY", "").strip()

# ---------------------------------------------------------------------------
# Curated library. Add/remove IDs here and re-run to refresh the snapshot.
# ---------------------------------------------------------------------------
MOVIES = [
    # Current / upcoming (2025-2026)
    1003596, 1170608, 969681, 1368337, 1260649, 1117898, 687163, 1311031,
    980431, 1286656, 656908, 791523, 1480276, 1623160, 940009, 1145110,
    # Acclaimed
    278, 238, 155, 27205, 157336, 693134, 438631, 872585, 19995, 299534,
    603, 13, 550, 496243, 129, 545611, 120, 98, 361743, 680,
    # Animation & family
    508442, 354912, 1184918, 324857, 569094, 1022789, 150540, 315162,
    # Action & sci-fi
    76341, 335984, 286217, 329865, 245891, 414906, 353081,
    # Comedy & romance
    120467, 546554, 11036, 313369, 597, 4348, 455207, 350, 10625,
    # Horror
    447332, 419430, 493922, 138843, 346364, 694, 4232, 49018, 530385,
    157547, 1008042, 1233413, 426063, 945961,
    # Documentaries
    515042, 682110, 80767, 14002, 656690, 84334, 549559, 123678, 158999,
    490003, 432976, 293310, 913823, 926676, 1058616, 776527, 653725, 565716,
    # Modern blockbusters, comedy & romance
    533535, 346698, 787699, 1241982, 1084242, 577922, 746036, 558449,
    653346, 1061474, 4584, 509, 152601, 1072790, 843527, 1581, 18240,
    18785, 8699, 773, 37735,
]

TV = [
    # Current / trending
    224377, 259909, 153312, 82596, 292741, 279246, 273240, 296244, 73223,
    107113, 456, 136315, 95396, 100088, 126308, 94997, 66732, 119051, 93405,
    117488, 209867,
    # Acclaimed & fan favourites
    1396, 1399, 94605, 1668, 2316, 60059, 60622, 46648, 82856, 97546,
    76331, 70523, 60574, 1429, 246, 60625,
]

# Lists used for flags and ordering. Only the first page is needed for flags.
LISTS = [
    "trending_all", "trending_movie", "trending_tv",
    "movie_popular", "movie_top_rated", "movie_now_playing", "movie_upcoming",
    "tv_popular", "tv_top_rated", "tv_airing_today", "tv_on_the_air",
]

LIST_ENDPOINTS = {
    "trending_all": ("/trending/all/week", 2),
    "trending_movie": ("/trending/movie/week", 1),
    "trending_tv": ("/trending/tv/week", 1),
    "movie_popular": ("/movie/popular", 1),
    "movie_top_rated": ("/movie/top_rated", 1),
    "movie_now_playing": ("/movie/now_playing", 1),
    "movie_upcoming": ("/movie/upcoming", 1),
    "tv_popular": ("/tv/popular", 1),
    "tv_top_rated": ("/tv/top_rated", 1),
    "tv_airing_today": ("/tv/airing_today", 1),
    "tv_on_the_air": ("/tv/on_the_air", 1),
}

if not KEY:
    sys.exit("TMDB_KEY is not set. Get a free key at https://www.themoviedb.org/settings/api")


def get(path: str, **params):
    params["api_key"] = KEY
    url = f"{API}{path}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": "MervinHub-catalog-builder/1.0"})
    delay = 1.0
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=35) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < 4:
                time.sleep(delay)
                delay *= 1.8
                continue
            raise
        except (urllib.error.URLError, TimeoutError):
            if attempt < 4:
                time.sleep(delay)
                delay *= 1.8
                continue
            raise
    raise RuntimeError("request failed")


def clean(text, limit=600):
    if not text:
        return ""
    text = " ".join(str(text).split())
    if len(text) <= limit:
        return text
    cut = text[: limit - 1]
    cut = cut[: cut.rfind(" ")] if " " in cut[cut.rfind(" ", 0, int(limit * 0.7)):] else cut
    return cut.rstrip(" ,.;:-") + "…"


def pick_trailer(videos):
    vids = [v for v in videos if v.get("site") == "YouTube" and v.get("key")]
    order = {"Trailer": 0, "Teaser": 1, "Clip": 2, "Featurette": 3}
    vids = [v for v in vids if v.get("type") in order]
    vids.sort(key=lambda v: (0 if v.get("official") else 1, order.get(v.get("type"), 9)))
    return vids


def pick_cert_movie(d):
    results = (d.get("release_dates") or {}).get("results") or []
    for region in ("US", "GB", "CA", "AU"):
        for r in results:
            if r.get("iso_3166_1") == region:
                for rd in r.get("release_dates", []):
                    if rd.get("certification"):
                        return rd["certification"]
    return ""


def pick_providers(d):
    results = ((d.get("watch/providers") or {}).get("results") or {})
    us = results.get("US") or {}

    def pack(items):
        out, seen = [], set()
        for p in items or []:
            name = p.get("provider_name")
            if not name or name in seen:
                continue
            seen.add(name)
            out.append({"name": name, "logo": p.get("logo_path") or ""})
        return out[:8]

    flat = pack(us.get("flatrate"))
    free = pack(us.get("free"))
    rent = pack(us.get("rent"))
    buy = pack(us.get("buy"))
    if not (flat or free or rent or buy):
        return None
    return {
        "region": "US",
        "link": us.get("link") or "",
        "flatrate": flat,
        "free": free,
        "rent": rent,
        "buy": buy,
    }


def fetch_movie(mid):
    d = get(
        f"/movie/{mid}",
        append_to_response="credits,videos,watch/providers,release_dates,external_ids",
    )
    videos = pick_trailer((d.get("videos") or {}).get("results") or [])
    crew = (d.get("credits") or {}).get("crew") or []
    cast = (d.get("credits") or {}).get("cast") or []
    date = d.get("release_date") or ""
    return {
        "id": d["id"],
        "type": "movie",
        "title": d.get("title") or d.get("original_title") or "",
        "original_title": d.get("original_title") or "",
        "overview": d.get("overview") or "",
        "tagline": d.get("tagline") or "",
        "poster": d.get("poster_path") or "",
        "backdrop": d.get("backdrop_path") or "",
        "date": date,
        "year": date[:4],
        "rating": round(float(d.get("vote_average") or 0), 1),
        "votes": int(d.get("vote_count") or 0),
        "popularity": round(float(d.get("popularity") or 0), 1),
        "runtime": int(d.get("runtime") or 0),
        "genres": [{"id": g["id"], "name": g["name"]} for g in (d.get("genres") or [])],
        "cert": pick_cert_movie(d),
        "status": d.get("status") or "",
        "language": (d.get("original_language") or "").upper(),
        "companies": [c.get("name") for c in (d.get("production_companies") or [])[:5] if c.get("name")],
        "directors": [c.get("name") for c in crew if c.get("job") == "Director"][:4],
        "cast": [
            {"name": c.get("name"), "role": c.get("character") or "", "profile": c.get("profile_path") or ""}
            for c in cast[:14]
        ],
        "trailer": videos[0]["key"] if videos else "",
        "videos": [
            {"key": v["key"], "name": v.get("name") or v.get("type") or "Video", "type": v.get("type")}
            for v in videos[:5]
        ],
        "watch": pick_providers(d),
        "homepage": d.get("homepage") or "",
        "imdb": (d.get("external_ids") or {}).get("imdb_id") or d.get("imdb_id") or "",
        "lists": [],
    }


def fetch_season(tv_id, season_number):
    try:
        s = get(f"/tv/{tv_id}/season/{season_number}")
    except Exception:
        return None
    eps = []
    for e in s.get("episodes") or []:
        eps.append({
            "n": int(e.get("episode_number") or 0),
            "name": e.get("name") or f"Episode {e.get('episode_number')}",
            "ov": clean(e.get("overview"), 240),
            "still": e.get("still_path") or "",
            "air": e.get("air_date") or "",
            "rt": int(e.get("runtime") or 0),
            "r": round(float(e.get("vote_average") or 0), 1),
        })
    return {
        "n": int(s.get("season_number") or season_number),
        "name": s.get("name") or f"Season {season_number}",
        "air": s.get("air_date") or "",
        "count": len(eps),
        "poster": s.get("poster_path") or "",
        "eps": eps,
    }


def fetch_tv(tid):
    d = get(
        f"/tv/{tid}",
        append_to_response="credits,videos,watch/providers,content_ratings,external_ids",
    )
    videos = pick_trailer((d.get("videos") or {}).get("results") or [])
    cast = (d.get("credits") or {}).get("cast") or []
    date = d.get("first_air_date") or ""
    cert = ""
    for r in (d.get("content_ratings") or {}).get("results") or []:
        if r.get("iso_3166_1") == "US" and r.get("rating"):
            cert = r["rating"]
            break
    runtimes = [x for x in (d.get("episode_run_time") or []) if x]
    seasons = [s for s in (d.get("seasons") or []) if (s.get("season_number") or 0) > 0 and (s.get("episode_count") or 0) > 0]
    seasons = sorted(seasons, key=lambda s: s["season_number"])[:12]
    season_data = []
    for s in seasons:
        sd = fetch_season(tid, s["season_number"])
        if sd and sd["eps"]:
            season_data.append(sd)
    return {
        "id": d["id"],
        "type": "tv",
        "title": d.get("name") or d.get("original_name") or "",
        "original_title": d.get("original_name") or "",
        "overview": d.get("overview") or "",
        "tagline": d.get("tagline") or "",
        "poster": d.get("poster_path") or "",
        "backdrop": d.get("backdrop_path") or "",
        "date": date,
        "year": date[:4],
        "rating": round(float(d.get("vote_average") or 0), 1),
        "votes": int(d.get("vote_count") or 0),
        "popularity": round(float(d.get("popularity") or 0), 1),
        "runtime": int(runtimes[0]) if runtimes else 0,
        "genres": [{"id": g["id"], "name": g["name"]} for g in (d.get("genres") or [])],
        "cert": cert,
        "status": d.get("status") or "",
        "language": (d.get("original_language") or "").upper(),
        "companies": [c.get("name") for c in (d.get("production_companies") or [])[:5] if c.get("name")],
        "creators": [c.get("name") for c in (d.get("created_by") or [])[:4] if c.get("name")],
        "cast": [
            {"name": c.get("name"), "role": (c.get("roles") or [{}])[0].get("character") or c.get("character") or "", "profile": c.get("profile_path") or ""}
            for c in cast[:14]
        ],
        "trailer": videos[0]["key"] if videos else "",
        "videos": [
            {"key": v["key"], "name": v.get("name") or v.get("type") or "Video", "type": v.get("type")}
            for v in videos[:5]
        ],
        "seasons_count": int(d.get("number_of_seasons") or len(seasons)),
        "episodes_count": int(d.get("number_of_episodes") or 0),
        "last_air": d.get("last_air_date") or "",
        "seasons": season_data,
        "watch": pick_providers(d),
        "homepage": d.get("homepage") or "",
        "imdb": (d.get("external_ids") or {}).get("imdb_id") or "",
        "lists": [],
    }


def main():
    started = time.time()
    print("Fetching TMDB lists…")
    list_orders = {}
    for flag, (path, pages) in LIST_ENDPOINTS.items():
        ids = []
        for page in range(1, pages + 1):
            data = get(path, page=page)
            for x in data.get("results") or []:
                mt = x.get("media_type") or ("tv" if flag.startswith("tv_") else "movie")
                ids.append((mt, int(x["id"])))
        list_orders[flag] = ids
        print(f"  {flag}: {len(ids)} entries")

    items = {}

    def work(job):
        kind, iid = job
        return fetch_tv(iid) if kind == "tv" else fetch_movie(iid)

    jobs = [("movie", i) for i in MOVIES] + [("tv", i) for i in TV]
    print(f"Fetching {len(jobs)} titles + episode guides…")
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futures = {pool.submit(work, j): j for j in jobs}
        done = 0
        for fut in concurrent.futures.as_completed(futures):
            kind, iid = futures[fut]
            try:
                item = fut.result()
            except Exception as e:  # keep going; report skipped title
                print(f"  ! skipped {kind}/{iid}: {e}")
                continue
            items[f"{kind}-{item['id']}"] = item
            done += 1
            if done % 10 == 0 or done == len(jobs):
                print(f"  {done}/{len(jobs)} done")

    # Flag list membership using the TMDB list rankings.
    for flag, entries in list_orders.items():
        for pos, (kind, iid) in enumerate(entries):
            item = items.get(f"{kind}-{iid}")
            if item and flag not in item["lists"]:
                item["lists"].append(flag)
                item.setdefault("rank", {})[flag] = pos

    order = [f"movie-{i}" for i in MOVIES] + [f"tv-{i}" for i in TV]
    ordered = [items[k] for k in order if k in items]
    total_eps = sum(len(s.get("eps", [])) for it in ordered if it["type"] == "tv" for s in it.get("seasons", []))
    catalog = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": "TMDB",
        "items": ordered,
    }
    payload = json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(
        "/* MervinHub offline catalog — generated by scripts/build_catalog.py from TMDB data.\n"
        "   This product uses the TMDB API but is not endorsed or certified by TMDB. */\n"
        "window.MERVIN_CATALOG = " + payload + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {OUT.relative_to(ROOT)} — {len(ordered)} titles, {total_eps} episodes, {len(payload)/1024:.0f} KB, {time.time()-started:.1f}s")


if __name__ == "__main__":
    main()
