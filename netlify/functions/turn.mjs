// GET /api/turn: TURN relay credentials for the peer-to-peer apps (Quiz, BG, Chess,
// Bridge and others). When two browsers can't connect directly (mobile data, strict
// routers, browsers that block local connections), Metered's TURN service relays the
// traffic between them.
//
// It's a free Metered plan with no payment card: 500 MB a month, then the relay stops
// and the apps only connect directly. That's plenty for games, but not for video calls.
// Keep it that way: don't add funds, a card or auto-reload at dashboard.metered.ca.
//
// Set two environment variables in Netlify (Site configuration > Environment variables),
// from a credential made in Metered's dashboard:
//   METERED_TURN_USERNAME
//   METERED_TURN_PASSWORD
// Without them this returns 503 and the apps fall back to direct connections.
//
// These credentials don't expire, and browsers need them to connect, so a determined
// abuser could use up the month's allowance (but not run up a bill). If that happens,
// make a new credential, delete the old one and update the variables. To make it harder:
// - only browsers on this site (or someone opening the URL directly) get credentials;
// - each IP address gets at most 20 requests every 3 minutes (Netlify answers 429 beyond that).

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

// The off switch. Set this to false to stop handing out credentials: the apps then
// only connect directly.
const ENABLED = true;

export default async (req) => {
  if (!ENABLED) return json({ error: 'TURN is switched off' }, 503);

  // Only hand credentials to pages on this site, or to someone opening this URL
  // directly ('none'). Every current browser sends this header, so a request
  // without it is a script, and other sites can't quietly borrow the relay.
  const site = req.headers.get('sec-fetch-site');
  if (site !== 'same-origin' && site !== 'none') return json({ error: 'forbidden' }, 403);

  const username = process.env.METERED_TURN_USERNAME?.trim();
  const credential = process.env.METERED_TURN_PASSWORD?.trim();
  if (!username || !credential) return json({ error: 'TURN is not configured' }, 503);

  return json({
    iceServers: [
      { urls: ['stun:stun.relay.metered.ca:80'] },
      {
        urls: [
          'turn:global.relay.metered.ca:80',
          'turn:global.relay.metered.ca:80?transport=tcp',
          'turn:global.relay.metered.ca:443',
          'turns:global.relay.metered.ca:443?transport=tcp',
        ],
        username,
        credential,
      },
    ],
  });
};

export const config = {
  path: '/api/turn',
  // Per visitor. Each app asks once per connection and caches for an hour,
  // so real players stay far below this.
  rateLimit: { windowLimit: 20, windowSize: 180, aggregateBy: ['ip', 'domain'] },
};
