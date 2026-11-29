// Sunucu tarafı: secret Vercel env'de, tarayıcıya gitmez.
const SB = 'https://riwvmnivrjqotiexlegg.supabase.co';
const KEY = 'sb_publishable_KsNbUatU2XCyVN03iVrBnQ_uD57Rham';
const oku = (h, ad) => typeof h.get === 'function' ? h.get(ad) : h[ad];

const warnings = new Map();
function warn(key){const now=Date.now();if(!warnings.has(key)||now-warnings.get(key)>60000){warnings.set(key,now);console.warn('[traffic] '+key)}}

async function writeEvent(headers, event) {
  const secret = process.env.TRAFFIC_WRITE_SECRET;
  if (!secret || secret.length < 32) { warn('TRAFFIC_WRITE_SECRET missing or invalid'); return false; }
  try {
    const ham = String(oku(headers, 'x-vercel-forwarded-for') || 'unknown').trim().slice(0, 64);
    const ip = /^[0-9a-fA-F:.]+$/.test(ham) ? ham : 'unknown';
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const hash = Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(new Date().toISOString().slice(0, 10) + ':' + ip))), n => n.toString(16).padStart(2, '0')).join('');
    const r = await fetch(SB + '/rest/v1/rpc/event_yaz_v2', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...event, p_secret: secret, p_ip_hash: hash }),
      signal: AbortSignal.timeout(4000)
    });
    if(!r.ok){warn('traffic RPC HTTP '+r.status);return false}
    const accepted=await r.json()===true;if(!accepted)warn('traffic event declined (configuration or rate limit)');return accepted;
  } catch (_) { warn('traffic RPC request failed'); return false; }
}

module.exports = { writeEvent };
