const { supabase, json, body, notify } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    const b = await body(req);
    const row = { name: String(b.name || '').slice(0,120), phone: String(b.phone || '').slice(0,40), email: String(b.email || '').slice(0,160), event_type: String(b.eventType || '').slice(0,120), event_date: b.eventDate || null, guests: String(b.guests || '').slice(0,40), city: String(b.city || '').slice(0,120), venue: String(b.venue || '').slice(0,200), language: String(b.language || '').slice(0,60), note: String(b.note || '').slice(0,4000), status: 'new' };
    if (!row.name || !row.phone || !row.event_type) return json(res, 422, { error: 'Thiếu thông tin bắt buộc' });
    const { error } = await supabase().from('leads').insert(row);
    if (error) throw error;
    await notify('Yêu cầu đặt lịch mới — Chấn Minh', Object.entries(row).map(([k,v]) => `${k}: ${v || ''}`).join('\n'));
    return json(res, 200, { ok: true });
  } catch (e) { console.error(e); return json(res, 500, { error: 'Không thể gửi yêu cầu lúc này' }); }
};
