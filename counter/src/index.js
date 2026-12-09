// Play Now anonymous play counter.
// POST /p  body = idea key (plain text)  -> +1 for (key, visitor's country)
// GET  /top                              -> ideas most played, by continent
// Stores no IP, no user id, no cookie, no timestamp of individual plays.

const ORIGINS = ['https://play.izutech.fr'];
const KEY_RE = /^(?:\d{1,2}-\d{1,2}:[A-Za-z0-9_-]{1,24}|m:[A-Za-z0-9_-]{1,24})$/;
const MIN_PLAYS = 3; // an idea is listed only once it has at least this many plays

function cors(req) {
  const o = req.headers.get('Origin');
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0],
    'Vary': 'Origin',
  };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const h = cors(req);

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...h, 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Max-Age': '86400' } });
    }

    if (url.pathname === '/p' && req.method === 'POST') {
      // Only count plays coming from the Play Now site.
      if (!ORIGINS.includes(req.headers.get('Origin'))) return new Response(null, { status: 204, headers: h });
      const k = (await req.text()).trim().slice(0, 40);
      if (!KEY_RE.test(k)) return new Response(null, { status: 204, headers: h });
      const cf = req.cf || {};
      const country = /^[A-Z]{2}$/.test(cf.country || '') && cf.country !== 'T1' ? cf.country : 'XX';
      const continent = /^[A-Z]{2}$/.test(cf.continent || '') ? cf.continent : 'XX';
      const day = new Date().toISOString().slice(0, 10);
      await env.DB.prepare(
        'INSERT INTO plays (k, country, continent, n, first_day) VALUES (?1, ?2, ?3, 1, ?4) ' +
        'ON CONFLICT (k, country) DO UPDATE SET n = n + 1'
      ).bind(k, country, continent, day).run();
      return new Response(null, { status: 204, headers: h });
    }

    if (url.pathname === '/top' && req.method === 'GET') {
      const db = env.DB;
      const [tot, byCont, byCountry] = await db.batch([
        db.prepare('SELECT COALESCE(SUM(n),0) AS plays, MIN(first_day) AS since FROM plays'),
        db.prepare('SELECT continent, k, SUM(n) AS n FROM plays GROUP BY continent, k HAVING SUM(n) >= ?1 ORDER BY continent, n DESC').bind(MIN_PLAYS),
        db.prepare('SELECT country, COUNT(DISTINCT k) AS ideas, SUM(n) AS n FROM plays GROUP BY country ORDER BY n DESC'),
      ]);
      const regions = {};
      for (const r of byCont.results) {
        const list = (regions[r.continent] ||= []);
        if (list.length < 5) list.push({ k: r.k, n: r.n });
      }
      const body = {
        since: tot.results[0].since,
        plays: tot.results[0].plays,
        minPlays: MIN_PLAYS,
        regions,                       // { EU: [{k, n}, ...], NA: [...] }, ideas with >= MIN_PLAYS only
        countries: byCountry.results,  // totals per country, for Izumi's own view
      };
      return new Response(JSON.stringify(body), {
        headers: { ...h, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=600' },
      });
    }

    return new Response('Not found', { status: 404, headers: h });
  },
};
