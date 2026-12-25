// GET /api/songs?q=<genre or keywords>: songs for the Snippet app, found on YouTube.
//
// It searches YouTube for playlists that match, reads the first few, and keeps the
// videos that are one song long and can play on other sites. Songs that several of
// the playlists share come first. Answers { songs: [{ id, title, artist }] }.
//
// Set one environment variable in Netlify (Site configuration > Environment variables):
//   YOUTUBE_API_KEY   a Google Cloud API key, restricted to the YouTube Data API v3
// Without it this returns 503, and Snippet asks for a playlist link instead.
//
// The key is free and has no card behind it, so it can't run up a bill. YouTube allows
// 100 searches a day (one per new set of keywords here); after that this returns 429
// until midnight Pacific time. Answers are kept by Netlify's CDN for a week, so
// repeated keywords cost nothing. YouTube wants its data refreshed within 30 days.

const API = 'https://www.googleapis.com/youtube/v3/';
const PLAYLISTS = 5;
const MOST = 50; // songs returned
const SHORTEST = 90, LONGEST = 600; // seconds: leaves out clips and hour-long mixes

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': status === 200 ? 'public, max-age=3600' : 'no-store',
    'Netlify-CDN-Cache-Control': status === 200 ? 'public, s-maxage=604800' : 'no-store',
    'Netlify-Vary': 'query=q',
  },
});

async function youtube(method, params) {
  const res = await fetch(`${API}${method}?${new URLSearchParams(params)}`, {
    headers: { 'X-Goog-Api-Key': process.env.YOUTUBE_API_KEY.trim() },
    signal: AbortSignal.timeout(6000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`YouTube ${method}: ${res.status} ${body.error?.message ?? ''}`);
    const reason = body.error?.errors?.[0]?.reason ?? '';
    err.usedUp = res.status === 429 || /quota|rateLimit/i.test(reason);
    throw err;
  }
  return body.items ?? [];
}

/** "PT1H2M3S" in seconds. */
export const seconds = (iso) => {
  const [, d = 0, h = 0, m = 0, s = 0] = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso ?? '') ?? [];
  return +d * 86400 + +h * 3600 + +m * 60 + +s;
};

const plays = (v) => {
  const long = seconds(v.contentDetails?.duration);
  return v.status?.embeddable && v.status.privacyStatus !== 'private'
    && v.snippet?.categoryId === '10' // Music
    && v.contentDetails?.contentRating?.ytRating !== 'ytAgeRestricted' // these don't play on other sites
    && long >= SHORTEST && long <= LONGEST;
};

// The same song often turns up as the video, the audio and the lyric video, or with and
// without the artist: "Take Five" and "Dave Brubeck - Take Five". One-word titles
// have to match exactly, as they're too likely to be part of another song's.
const plain = (title) => title.toLowerCase().replace(/[([].*?[)\]]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const within = (short, long) => short.includes(' ') && ` ${long} `.includes(` ${short} `);
export const sameSong = (a, b) => {
  const [x, y] = [plain(a), plain(b)];
  return Boolean(x && y) && (x === y || within(x, y) || within(y, x));
};

async function findSongs(q) {
  const lists = await youtube('search', { part: 'snippet', type: 'playlist', q: `${q} songs`, maxResults: PLAYLISTS, safeSearch: 'moderate' });
  const read = await Promise.allSettled(lists.map((l) => youtube('playlistItems', { part: 'contentDetails', playlistId: l.id.playlistId, maxResults: 50 })));
  const failed = read.find((r) => r.status === 'rejected' && r.reason.usedUp);
  if (failed) throw failed.reason;

  // Count how many playlists have each video, and how near the top it comes.
  const seen = new Map();
  for (const r of read) {
    if (r.status !== 'fulfilled') continue;
    const ids = new Set(r.value.map((i) => i.contentDetails?.videoId).filter(Boolean));
    [...ids].forEach((id, place) => {
      const v = seen.get(id) ?? { id, lists: 0, place };
      v.lists++;
      v.place = Math.min(v.place, place);
      seen.set(id, v);
    });
  }
  const ids = [...seen.values()].sort((a, b) => b.lists - a.lists || a.place - b.place).map((v) => v.id).slice(0, 150);
  const batches = [];
  for (let i = 0; i < ids.length; i += 50) batches.push(ids.slice(i, i + 50));
  const videos = (await Promise.all(batches.map((b) => youtube('videos', { part: 'snippet,contentDetails,status', id: b.join(','), maxResults: 50 })))).flat();

  const songs = [];
  for (const v of videos) {
    if (songs.length === MOST) break;
    if (!plays(v)) continue;
    if (songs.some((s) => sameSong(s.title, v.snippet.title))) continue;
    songs.push({ id: v.id, title: v.snippet.title, artist: v.snippet.channelTitle.replace(/VEVO$| - Topic$/, '') });
  }
  return songs;
}

export default async (req) => {
  // Only pages on this site, or someone opening the address directly, so that other
  // sites can't use up the day's searches. See turn.mjs.
  const site = req.headers.get('sec-fetch-site');
  if (site !== 'same-origin' && site !== 'none') return json({ error: 'forbidden' }, 403);
  const q = (new URL(req.url).searchParams.get('q') ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q || q.length > 60) return json({ error: 'q should be 1 to 60 characters' }, 400);
  if (!process.env.YOUTUBE_API_KEY?.trim()) return json({ error: 'not configured' }, 503);
  try {
    return json({ songs: await findSongs(q) });
  } catch (err) {
    console.error(err.message);
    return err.usedUp ? json({ error: 'used up' }, 429) : json({ error: 'YouTube didn’t answer' }, 502);
  }
};

export const config = {
  path: '/api/songs',
  rateLimit: { windowLimit: 15, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
