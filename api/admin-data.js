const { supabase, json, body } = require('./_lib');
function authorized(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Basic ')) return false;
  const raw = Buffer.from(h.slice(6), 'base64').toString();
  const i = raw.indexOf(':');
  return i >= 0 && raw.slice(0, i) === process.env.ADMIN_USER && raw.slice(i + 1) === process.env.ADMIN_PASSWORD;
}
module.exports = async (req, res) => {
  // Keep the unauthenticated path completely synchronous so Vercel can always
  // return a proper challenge instead of surfacing FUNCTION_INVOCATION_FAILED.
  if (!authorized(req)) {
    res.statusCode = 401;
    // Header values must be ASCII on Node/Vercel; Vietnamese text here causes
    // an uncaught ERR_INVALID_CHAR before the 401 response is sent.
    res.setHeader('WWW-Authenticate', 'Basic realm="Chan Minh Admin"');
    res.setHeader('content-type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ error: 'Unauthorized' }));
  }
  try {
    const db = supabase();
    if (req.method === 'GET') {
      const [reviews, leads] = await Promise.all([
        db.from('reviews').select('*').order('created_at', { ascending: false }),
        db.from('leads').select('*').order('created_at', { ascending: false })
      ]);
      if (reviews.error) throw reviews.error; if (leads.error) throw leads.error;
      return json(res, 200, { reviews: reviews.data, leads: leads.data });
    }
    if (req.method === 'PATCH') {
      const b = await body(req); const id = String(b.id || ''); const table = b.type === 'lead' ? 'leads' : 'reviews';
      const status = ['pending', 'approved', 'rejected', 'new', 'contacted', 'closed'].includes(b.status) ? b.status : null;
      if (!id || !status) return json(res, 422, { error: 'Invalid update' });
      const { error } = await db.from(table).update({ status }).eq('id', id); if (error) throw error;
      return json(res, 200, { ok: true });
    }
    return json(res, 405, { error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    return json(res, 500, { error: 'Admin request failed', detail: String(e && e.message || e).slice(0, 240) });
  }
};
