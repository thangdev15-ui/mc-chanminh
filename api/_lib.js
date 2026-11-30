const { createClient } = require('@supabase/supabase-js');
const { Resend } = require('resend');

function supabase() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase server variables are missing');
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
}
function json(res, status, body) { res.status(status).setHeader('content-type', 'application/json'); return res.end(JSON.stringify(body)); }
function body(req) { return new Promise((resolve, reject) => { let s=''; req.on('data', c => { s += c; if (s.length > 200000) reject(new Error('Payload too large')); }); req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { reject(new Error('Invalid JSON')); } }); }); }
async function notify(subject, text) {
  if (!process.env.RESEND_API_KEY) return;
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({ from: process.env.MAIL_FROM, to: String(process.env.MAIL_TO || '').split(',').map(x => x.trim()).filter(Boolean), subject, text });
}
module.exports = { supabase, json, body, notify };
