// GET /api/library: the articles in Marc's Memex library, for mco.dev/my-memex, newest first.
//
// The library is meant to be public, so each article comes with everything saved about it,
// notes included. Articles tagged "private" are left out. So is the rest of the library's
// repo (mco-gh/memex-data, which is private): the sites watched, suggestions and history.
//
// Set one environment variable in Netlify (Site configuration > Environment variables):
//   MEMEX_READ_TOKEN   a GitHub fine-grained token for mco-gh/memex-data only, with
//                      Contents: Read-only. They last a year at most.
// Without it this returns 503, and the page says the library can't be shown.
//
// Netlify's CDN keeps the answer for five minutes, so a busy page asks GitHub no more often
// than a quiet one, and a new article (or a new "private" tag) shows within minutes.

const SOURCE = 'https://api.github.com/repos/mco-gh/memex-data/contents/library.json';
const PRIVATE_TAG = 'private';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': status === 200 ? 'public, max-age=60' : 'no-store',
    'Netlify-CDN-Cache-Control': status === 200 ? 'public, s-maxage=300, stale-while-revalidate=300' : 'no-store',
  },
});

export const shared = (library) => library.items
  .filter((i) => !(i.tags ?? []).some((t) => String(t).trim().toLowerCase() === PRIVATE_TAG))
  .sort((a, b) => String(b.addedAt).localeCompare(String(a.addedAt)));

export default async () => {
  const token = process.env.MEMEX_READ_TOKEN?.trim();
  if (!token) return json({ error: 'not set up' }, 503);
  try {
    const res = await fetch(SOURCE, {
      headers: { Accept: 'application/vnd.github.raw+json', Authorization: `Bearer ${token}`, 'User-Agent': 'mco.dev' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);   // 401: the token has expired
    return json({ items: shared(await res.json()) });
  } catch (err) {
    console.error('library:', err.message);
    return json({ error: 'unavailable' }, 502);
  }
};

export const config = {
  path: '/api/library',
  method: 'GET',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
