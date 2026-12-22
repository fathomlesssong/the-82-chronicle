const { createHash, timingSafeEqual } = require('node:crypto');
const { requiredEnv, serviceHeaders } = require('../lib/supabase-server');

// Only the digest is stored here. The random 256-bit credential lives on HomeStack.
const digest = Buffer.from('1c6570ccb1d6769a0939549dda995569133789b91cc7bcbc1942cf4e25e51381', 'hex');

module.exports = async function kitchen(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '');
  if (!token || !timingSafeEqual(createHash('sha256').update(token[1]).digest(), digest))
    return res.status(401).end();
  if (req.method !== 'GET') return res.status(405).end();
  try {
    const {url, serviceKey} = requiredEnv();
    const response = await fetch(url + '/rest/v1/articles?section_slug=eq.na-stole&status=eq.published&select=title,slug,updated_at,content,image_url&order=published_at.desc', {
      headers: {...serviceHeaders(serviceKey), Prefer:'count=exact'},
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw Error();
    const rows = await response.json();
    if (!Array.isArray(rows) || response.headers.get('content-range')?.split('/')[1] !== String(rows.length)) throw Error();
    const known = new Set(String(req.headers['x-kitchen-known'] || '').split(','));
    const items = rows.map(row => {
      const version = createHash('sha256').update(JSON.stringify(row)).digest('hex');
      return known.has(version) ? {version} : {...row, version};
    });
    return res.status(200).json(items);
  } catch {
    return res.status(503).end();
  }
};
