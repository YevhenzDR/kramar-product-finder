// Kramar Product Finder — data API. Stores камери and товари in Upstash Redis, behind a PIN.
// Env vars (set in Vercel): optional APP_PIN, and the Upstash ones that the Vercel integration adds
// (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PIN = process.env.APP_PIN;

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
const parse = (a) => {
  const out = [];
  for (let k = 0; k < (a || []).length; k += 2) { try { out.push({ id: a[k], ...JSON.parse(a[k + 1]) }); } catch {} }
  return out;
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(500).json({ error: 'not configured' });
  // PIN is optional: without APP_PIN anyone with the link can use the app.
  if (PIN && (req.headers['x-pin'] || '') !== PIN) {
    await new Promise((r) => setTimeout(r, 800));
    return res.status(401).json({ error: 'pin' });
  }
  try {
    if (req.method === 'GET') {
      const [c, i] = await Promise.all([redis(['HGETALL', 'cams']), redis(['HGETALL', 'items'])]);
      return res.json({ cams: parse(c), items: parse(i) });
    }
    if (req.method === 'POST') {
      const { op, col, id, data } = req.body || {};
      if (!['cams', 'items'].includes(col) || typeof id !== 'string' || !/^[\w-]{1,64}$/.test(id)) return res.status(400).json({ error: 'bad request' });
      if (op === 'set') {
        const s = JSON.stringify(data || {});
        if (s.length > 20000) return res.status(400).json({ error: 'too big' });
        await redis(['HSET', col, id, s]);
      } else if (op === 'del') {
        await redis(['HDEL', col, id]);
      } else return res.status(400).json({ error: 'bad op' });
      return res.json({ ok: true });
    }
    return res.status(405).end();
  } catch (e) {
    return res.status(502).json({ error: 'storage' });
  }
}
