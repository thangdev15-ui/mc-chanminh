const { supabase, json, body, notify } = require('./_lib');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    const b = await body(req);
    const row = { video_id: String(b.videoId || '').slice(0,160), google_sub: String(b.googleSub || '').slice(0,200), name: String(b.name || '').slice(0,120), email: String(b.email || '').slice(0,160), avatar_url: String(b.avatarUrl || '').slice(0,500), rating: Number(b.rating), content: String(b.content || '').slice(0,3000), company: String(b.company || '').slice(0,160), status: 'pending' };
    if (!row.video_id || !row.google_sub || !row.name || row.rating < 1 || row.rating > 5 || !row.content) return json(res, 422, { error: 'Thiếu thông tin đánh giá' });
    const { error } = await supabase().from('reviews').insert(row);
    if (error) throw error;
    await notify('Đánh giá video mới cần duyệt — Chấn Minh', `${row.name} — ${row.rating}/5\n${row.content}\nVideo: ${row.video_id}`);
    return json(res, 200, { ok: true, status: 'pending' });
  } catch (e) { console.error(e); return json(res, 500, { error: 'Không thể gửi đánh giá lúc này' }); }
};
