// GET /api/turn: short-lived TURN relay credentials for the peer-to-peer apps
// (BG, Chess, Talk). When two browsers can't connect directly (mobile data,
// strict routers, browsers that block local connections), Cloudflare's TURN
// service relays the traffic between them.
//
// The Cloudflare TURN key stays here on the server; browsers only ever see
// credentials that expire. Set two environment variables in Netlify
// (Site configuration > Environment variables):
//   CLOUDFLARE_TURN_KEY_ID     the TURN key's ID
//   CLOUDFLARE_TURN_API_TOKEN  the TURN key's API token
// Without them this returns 503 and the apps fall back to direct connections.
//
// Abuse limits, since relayed traffic beyond Cloudflare's free allowance is billed:
// - only browsers on this site (or someone opening the URL directly) get credentials;
// - credentials expire after 4 hours;
// - each IP address gets at most 20 requests every 3 minutes (Netlify answers 429 beyond that).
// None of this stops a determined abuser, so watch usage in Cloudflare's dashboard;
// deleting either variable and redeploying switches the relay off.

// Seconds. A relayed call breaks when its credentials expire, so this has to outlast
// a long call; the apps fetch fresh credentials at most an hour before using them.
const TTL = 4 * 60 * 60;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

// Switched off for now: relayed traffic is billed with no spending cap, and the limits
// above don't stop a determined abuser. While this is false nobody gets credentials and
// the apps only connect directly. Set it to true to switch the relay back on.
const ENABLED = false;

export default async (req) => {
  if (!ENABLED) return json({ error: 'TURN is switched off' }, 503);

  // Only hand credentials to pages on this site, or to someone opening this URL
  // directly ('none'). Every current browser sends this header, so a request
  // without it is a script, and other sites can't quietly borrow the relay.
  const site = req.headers.get('sec-fetch-site');
  if (site !== 'same-origin' && site !== 'none') return json({ error: 'forbidden' }, 403);

  const keyId = process.env.CLOUDFLARE_TURN_KEY_ID;
  const token = process.env.CLOUDFLARE_TURN_API_TOKEN;
  if (!keyId || !token) return json({ error: 'TURN is not configured' }, 503);

  const res = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${keyId}/credentials/generate-ice-servers`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ttl: TTL }),
  });
  if (!res.ok) {
    console.error('Cloudflare TURN:', res.status, await res.text());
    return json({ error: 'TURN credentials unavailable' }, 502);
  }
  const { iceServers } = await res.json();

  // Browsers block port 53, so a URL on it would only make them wait for a timeout.
  const servers = [].concat(iceServers ?? [])
    .map((s) => ({ ...s, urls: [].concat(s.urls).filter((u) => !/:53(\?|$)/.test(u)) }))
    .filter((s) => s.urls.length);
  return json({ iceServers: servers });
};

export const config = {
  path: '/api/turn',
  // Per visitor. Each app asks once per connection and caches for an hour,
  // so real players stay far below this.
  rateLimit: { windowLimit: 20, windowSize: 180, aggregateBy: ['ip', 'domain'] },
};
