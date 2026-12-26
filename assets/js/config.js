/* MervinHub site configuration — edit rows, tiles and labels here. */
window.MH_CONFIG = {
  NAME: 'MervinHub',
  TAGLINE: 'Find your next favourite. Zero ads.',
  TMDB_IMG: 'https://image.tmdb.org/t/p/',

  /* Six featured titles for the home billboard (catalog keys). */
  HERO: [
    'movie-1003596',
    'tv-224377',
    'movie-1170608',
    'movie-969681',
    'tv-259909',
    'movie-1368337'
  ],

  /* Numbered Top 10 row on the home page. */
  TOP10: [
    'movie-1003596',
    'tv-224377',
    'movie-1170608',
    'movie-969681',
    'tv-259909',
    'movie-1368337',
    'movie-687163',
    'tv-107113',
    'movie-693134',
    'tv-1396'
  ],

  /* Genre / collection tiles shown under the hero. `seed` is the artwork. */
  TILES: [
    { name: 'Movies',    type: 'movie', genre: '',      colors: ['#7c5cff', '#2f1b8f'], seed: 'movie-1003596' },
    { name: 'TV Shows',  type: 'tv',    genre: '',      colors: ['#2f7cf6', '#0c1f66'], seed: 'tv-224377' },
    { name: 'Action',    type: 'movie', genre: '28',    colors: ['#ff7a3d', '#7a1d06'], seed: 'movie-155' },
    { name: 'Comedy',    type: 'movie', genre: '35',    colors: ['#ffc83d', '#7a4b00'], seed: 'movie-120467' },
    { name: 'Horror',    type: 'movie', genre: '27',    colors: ['#a855f7', '#22063f'], seed: 'movie-419430' },
    { name: 'Sci-Fi',    type: 'movie', genre: '878',   colors: ['#22d3ee', '#063b4d'], seed: 'movie-157336' },
    { name: 'Animation', type: 'movie', genre: '16',    colors: ['#ff5fa2', '#6e0f3e'], seed: 'movie-324857' },
    { name: 'Romance',   type: 'movie', genre: '10749', colors: ['#fb7185', '#6b1029'], seed: 'movie-11036' },
    { name: 'Crime',     type: 'tv',    genre: '80',    colors: ['#8fa3bf', '#182130'], seed: 'tv-1396' },
    { name: 'Drama',     type: 'tv',    genre: '18',    colors: ['#f59e0b', '#4a2a04'], seed: 'tv-1399' },
    { name: 'Docs',      type: 'movie', genre: '99',    colors: ['#34d399', '#064e3b'], seed: 'movie-682110' }
  ],

  /* Home page rows. Modes: top10 | keys | list | genre. */
  ROWS: [
    { id: 'top10', title: 'Top 10 Today', subtitle: 'The most watched on MervinHub', mode: 'top10' },
    { id: 'trending-movies', title: 'Trending Movies', subtitle: 'This week', mode: 'list', type: 'movie', cat: 'trending', more: 'browse.html?type=movie&cat=trending' },
    { id: 'trending-tv', title: 'Trending TV Shows', subtitle: 'This week', mode: 'list', type: 'tv', cat: 'trending', more: 'browse.html?type=tv&cat=trending' },
    { id: 'now-playing', title: 'In Theaters Now', mode: 'list', type: 'movie', cat: 'now_playing', more: 'browse.html?type=movie&cat=now_playing' },
    { id: 'airing-now', title: 'Airing Now', subtitle: 'Series still on the air', mode: 'list', type: 'tv', cat: 'airing_now', more: 'browse.html?type=tv&cat=airing_now' },
    { id: 'top-rated-movies', title: 'Top Rated Movies', mode: 'list', type: 'movie', cat: 'top_rated', more: 'browse.html?type=movie&cat=top_rated' },
    { id: 'action', title: 'Action & Adventure', mode: 'genre', type: 'movie', genre: 28, sort: 'popular', more: 'browse.html?type=movie&genre=28' },
    { id: 'top-rated-tv', title: 'Top Rated TV Shows', mode: 'list', type: 'tv', cat: 'top_rated', more: 'browse.html?type=tv&cat=top_rated' },
    { id: 'comedy', title: 'Comedies', mode: 'genre', type: 'movie', genre: 35, sort: 'popular', more: 'browse.html?type=movie&genre=35' },
    { id: 'scifi-tv', title: 'Sci-Fi & Fantasy Series', mode: 'genre', type: 'tv', genre: 10765, sort: 'popular', more: 'browse.html?type=tv&genre=10765' },
    { id: 'horror', title: 'Horror Movies', mode: 'genre', type: 'movie', genre: 27, sort: 'popular', more: 'browse.html?type=movie&genre=27' },
    { id: 'animation', title: 'Animation', mode: 'genre', type: 'movie', genre: 16, sort: 'popular', more: 'browse.html?type=movie&genre=16' },
    { id: 'crime-tv', title: 'Crime & Mystery Series', mode: 'genre', type: 'tv', genre: 80, sort: 'popular', more: 'browse.html?type=tv&genre=80' },
    { id: 'romance', title: 'Romance', mode: 'genre', type: 'movie', genre: 10749, sort: 'popular', more: 'browse.html?type=movie&genre=10749' },
    { id: 'documentaries', title: 'Documentaries', mode: 'genre', type: 'movie', genre: 99, sort: 'popular', more: 'browse.html?type=movie&genre=99' },
    { id: 'coming-soon', title: 'Coming Soon', mode: 'list', type: 'movie', cat: 'upcoming', more: 'browse.html?type=movie&cat=upcoming' }
  ],

  CATEGORIES: {
    movie: [
      { id: 'trending', label: 'Trending' },
      { id: 'popular', label: 'Popular' },
      { id: 'top_rated', label: 'Top Rated' },
      { id: 'now_playing', label: 'In Theaters' },
      { id: 'upcoming', label: 'Coming Soon' }
    ],
    tv: [
      { id: 'trending', label: 'Trending' },
      { id: 'popular', label: 'Popular' },
      { id: 'top_rated', label: 'Top Rated' },
      { id: 'airing_now', label: 'Airing Now' }
    ]
  },

  CATEGORY_COPY: {
    movie: {
      trending: { title: 'Trending Movies', desc: 'The films everyone is talking about this week.' },
      popular: { title: 'Popular Movies', desc: 'The most wanted films in the MervinHub library right now.' },
      top_rated: { title: 'Top Rated Movies', desc: 'The highest rated films in the library, as voted by TMDB members.' },
      now_playing: { title: 'In Theaters Now', desc: 'New films currently playing on the big screen.' },
      upcoming: { title: 'Coming Soon', desc: 'A look at the films heading to theaters soon.' }
    },
    tv: {
      trending: { title: 'Trending TV Shows', desc: 'The series everyone is talking about this week.' },
      popular: { title: 'Popular TV Shows', desc: 'The most wanted series in the MervinHub library right now.' },
      top_rated: { title: 'Top Rated TV Shows', desc: 'The highest rated series in the library, as voted by TMDB members.' },
      airing_now: { title: 'Airing Now', desc: 'Series still on the air — catch up on what is currently running.' }
    }
  },

  SORTS: [
    { id: 'default', label: 'Recommended' },
    { id: 'popular', label: 'Most Popular' },
    { id: 'rating', label: 'Top Rated' },
    { id: 'newest', label: 'Newest First' },
    { id: 'title', label: 'A–Z' }
  ]
};
