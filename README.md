# MervinHub

**Find your next favourite — without the noise.** MervinHub is an original, ad-free movie & TV discovery site: a static multi-page catalog with a billboard hero, curated rows, genre browsing, local search, title & episode guides, official trailer playback and a browser-local My List.

It is built as a zero-build static site (plain HTML, CSS and classic JavaScript), so it runs from any static host — or straight from `index.html` on your own machine.

---

## Playback & legal scope

- **MervinHub does not host or stream full movies or TV episodes.** There is no video library, no third-party streaming embed, and no proxy player.
- **Watch pages play official trailers** (plus teasers/clips where TMDB lists them) embedded from YouTube via the privacy-enhanced `youtube-nocookie.com` domain. Nothing loads from YouTube until you click play. If a title has no listed trailer, the page says so and offers a YouTube search link instead.
- **Where to watch** cards show current US streaming / free / rent / buy providers from TMDB's JustWatch data, with links out to the licensed providers or the title's TMDB watch page. Availability changes; MervinHub never handles payment or playback of full titles.
- **No ads, pop-ups, trackers or analytics.** There are no third-party scripts, pixels or cookies. Saved titles and trailer history live only in your browser's `localStorage` (`mh_list_v1`, `mh_history_v1`).
- Metadata and images come from TMDB. **This product uses the TMDB API but is not endorsed or certified by TMDB.** YouTube playback is subject to YouTube's terms.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Auto-advancing billboard (6 featured titles), genre tiles, Top 10 and 15 curated rows, lazy-loaded as you scroll. |
| `browse.html` | Filter by type (Movies / TV), category (Trending, Popular, Top Rated, In Theaters, Coming Soon, Airing Now), genre and sort. Load-more paging; filters live in the URL (`type,cat,genre,sort,page`). |
| `title.html` | Backdrop hero, meta, overview, Watch Trailer / My List / Share. Tabs for Episodes (TV, with season select), More Like This, and Details (cast, facts, links, Where to watch). |
| `watch.html` | Click-to-play trailer facade with video chips, TV episode sidebar (season select + current episode), prev/next episode nav, movie recommendations, legal Where to watch card. Stores Continue Watching only when you press play. |
| `search.html` | Local search over titles, genres, cast/directors/creators, taglines and years, with All / Movies / TV Show type chips and counts, load-more, and suggestions + Top 10 when empty. |
| `mylist.html` | My List and Continue Watching tabs, remove buttons, resume links, and a confirm dialog before clearing history. |
| `404.html` | Friendly not-found page with routes back into the catalog. |

Direct links look like `title.html?type=tv&id=1396`, `watch.html?type=movie&id=1003596`, `watch.html?type=tv&id=1396&s=2&e=3`, `search.html?q=dune`, `mylist.html?tab=history`. Missing or malformed IDs show a friendly in-page empty state.

## Run it

Nothing to install or build.

```powershell
# Option A: open the file directly
start index.html

# Option B: serve locally (recommended; any static server works)
python -m http.server 5173
# then open http://127.0.0.1:5173/
```

For a production host, upload the folder as-is (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx…). Point the host's 404 handler at `404.html`. Because all links and assets are relative and scripts are classic (non-module), the site also works from `file://` and in a sub-folder. Internet access is still needed for TMDB artwork and YouTube trailers.

## Deploy to GitHub + Cloudflare Pages

**Live site: https://mervinhub.pages.dev** · **Repo: https://github.com/Mervin05/mervinhub**

The repo includes everything Cloudflare Pages needs: `scripts/build_dist.py` assembles only the public site into `dist/`, `_headers` sets security + cache headers, `404.html` is used automatically for unknown paths, and `wrangler.toml` targets the Cloudflare Pages project `mervinhub`.

**Redeploy after making changes** (the project is a Cloudflare Pages *direct upload* project):

```powershell
python scripts/build_dist.py
npx wrangler pages deploy            # reads wrangler.toml → dist/ → https://mervinhub.pages.dev
git add -A; git commit -m "Update site"; git push
```

The first time on a new machine, run `npx wrangler login` (or set `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`). If the Pages project does not exist yet, create it once with `npx wrangler pages project create mervinhub --production-branch main --force` — newer Wrangler versions delegate a plain `pages project create` to the Workers flow unless `--force` is passed, and the flag is only needed for that first create.

**Optional — auto-deploy on every push:** create a new Pages project via **Workers & Pages → Create → Pages → Connect to Git**, pick the repo, project name `mervinhub`, production branch `main`, framework preset **None**, build command `python3 scripts/build_dist.py`, build output directory `dist`. Push to `main` then deploys automatically, with no environment variables or secrets needed. (Cloudflare does not convert an existing direct-upload project to Git integration, so use a new project name or delete the old project first.)

The site is plain static files: no Functions, no Worker script, no runtime environment variables, no API keys. `catalog.js` is committed, so Cloudflare's build never calls TMDB.

## Project structure

```
mervinhub/
├─ index.html, browse.html, title.html, watch.html, search.html, mylist.html, 404.html
├─ _headers, robots.txt, wrangler.toml
├─ assets/
│  ├─ css/style.css          design system, components, responsive + touch rules
│  ├─ favicon.svg, logo.svg, og-cover.svg, og-cover.png
│  └─ js/
│     ├─ config.js           brand, hero, Top 10, tiles, rows, categories, sorts
│     ├─ catalog.js          GENERATED offline TMDB snapshot (150 titles) — do not hand-edit
│     ├─ api.js              window.MHData: indexing, listing, sorting, search, similar, helpers
│     ├─ app.js              window.MH: icons, header/footer/nav, cards, rows, toasts, modal, store, providers
│     ├─ home.js, browse.js, title.js, watch.js, search.js, mylist.js, notfound.js
├─ scripts/build_catalog.py  rebuilds catalog.js from TMDB (needs a free TMDB API key)
└─ scripts/build_dist.py     copies the public site into dist/ for Cloudflare Pages
```

Scripts on every page load in a fixed order: `config.js` → `catalog.js` → `api.js` → `app.js` → page script. No bundler, no npm, no framework.

## Customising

- **Brand, rows, tiles, copy, sorts:** edit `assets/js/config.js`. `HERO` and `TOP10` are catalog keys (`movie-<tmdb id>` / `tv-<tmdb id>`). Row modes are `top10`, `keys`, `list` (type + category) and `genre` (type + TMDB genre id). Unknown keys are skipped gracefully.
- **Look & feel:** colours, radii, spacing and type tokens are CSS custom properties at the top of `assets/css/style.css` (`--bg`, `--panel`, `--accent`, `--accent-2`, `--accent-3`, `--green`, `--gold`…).
- **Library contents:** edit the curated `MOVIES` / `TV` ID lists in `scripts/build_catalog.py` and rebuild.

## Rebuilding the catalog

`catalog.js` already ships with 150 titles (113 movies, 37 TV shows, 2,000+ episode entries), so the site runs with **no API key at runtime**. The key is only ever read from an environment variable by the build script; it is never written to any file.

```powershell
# 1. Get a free TMDB API key (v3 auth): https://www.themoviedb.org/settings/api
# 2. Set it for this shell only, then build
$env:TMDB_KEY = "your_tmdb_v3_key"
python scripts/build_catalog.py
```

- Requires Python 3.9+ and internet access (standard library only).
- The script fetches details, credits, videos, US watch providers, content ratings, and episode guides (up to the first 12 seasons per show), attaches weekly-list flags/rankings, and writes `assets/js/catalog.js`.
- Re-run it whenever you want fresher data. Trailer keys and provider availability change over time.
- `TRENDING_*` flags come from TMDB's weekly trending lists at build time, so "Trending" rows are only as current as the snapshot.
- Never commit your key; `.gitignore` already excludes `.env` and key files.

## Notes & limits

- **Curated library:** 150 titles chosen to make every row, tile, genre and category feel populated. Some category + genre combinations are intentionally empty and show a "no titles" state with a Reset filters action. Browse stats, match scores and Top 10 numbering are computed from the bundled snapshot.
- **Region:** provider data is US-only ("Where to watch" states this), taken from TMDB/JustWatch.
- **Images:** artwork loads from `image.tmdb.org`. If an image fails, cards fall back to a branded gradient with the title; episode stills and cast photos hide cleanly.
- **Continue Watching** is a trailer queue, not a resume-position tracker: pressing play on a trailer or switching video source adds/updates that title, TV entries remember season/episode, and the list is capped at 40 entries (My List at 120).
- **Accessibility & motion:** skip link, visible focus states, ARIA tabs with arrow-key support, focus-trapped modal with Escape, `aria-pressed` toggles, live regions for result counts and toasts, and `prefers-reduced-motion` disables hero autoplay/animations. On touch screens (`hover: none`) card actions become a visible row of buttons under each poster so mobile users can play, save and open info without hovering.
- **Ad-free by construction:** no ad slots, no third-party embeds besides the click-to-play YouTube trailer, no external fonts or analytics.

## Credits

- Metadata, images and watch-provider data: [TMDB](https://www.themoviedb.org/). *This product uses the TMDB API but is not endorsed or certified by TMDB.*
- Trailers: official videos published on YouTube, embedded through `youtube-nocookie.com` after an explicit click.
- Branding, interface, code and original artwork: MervinHub.
