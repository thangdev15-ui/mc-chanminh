function supabase() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase server variables are missing');
  const base = process.env.SUPABASE_URL.replace(/\/$/, '') + '/rest/v1';
  const headers = { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + process.env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json' };
  return {
    from(table) {
      return {
        select(cols = '*') {
          return {
            order(col, opts = {}) {
              const url = base + '/' + table + '?select=' + encodeURIComponent(cols) + '&order=' + col + '.' + (opts.ascending === false ? 'desc' : 'asc');
              return fetch(url, { headers }).then(async r => {
                const raw = await r.text();
                let data; try { data = JSON.parse(raw); } catch { data = raw; }
                return { data, error: r.ok ? null : new Error('Supabase select failed: ' + String(raw).slice(0, 240)) };
              });
            }
          };
        },
        insert(row) {
          return fetch(base + '/' + table, { method: 'POST', headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(async r => ({ error: r.ok ? null : new Error(await r.text()) }));
        },
        update(row) {
          return {
            eq(col, value) {
              const url = base + '/' + table + '?' + encodeURIComponent(col) + '=eq.' + encodeURIComponent(value);
              return fetch(url, { method: 'PATCH', headers: { ...headers, Prefer: 'return=minimal' }, body: JSON.stringify(row) }).then(async r => ({ error: r.ok ? null : new Error(await r.text()) }));
            }
          };
        }
      };
    }
  };
}
function json(res, status, body) {
  // Use the Node response API directly; this works consistently on Vercel's
  // serverless runtime and avoids relying on framework-specific res.status().
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  return res.end(JSON.stringify(body));
}
function body(req) { return new Promise((resolve, reject) => { let s=''; req.on('data', c => { s += c; if (s.length > 200000) reject(new Error('Payload too large')); }); req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { reject(new Error('Invalid JSON')); } }); }); }
async function notify(subject, text) {
  if (!process.env.RESEND_API_KEY) return;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to: String(process.env.MAIL_TO || '').split(',').map(x => x.trim()).filter(Boolean), subject, text }) });
  if (!r.ok) throw new Error('Resend request failed: ' + await r.text());
}
module.exports = { supabase, json, body, notify };
