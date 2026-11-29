const { writeEvent } = require('../data/traffic-server.js');
const { paths } = require('../data/routes.js');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const yol = typeof b.yol === 'string' && /^\/[^?#]*$/.test(b.yol) ? b.yol.slice(0, 200) : '/';
  if (!paths.has(yol)) return res.status(204).end();
  const etiket = String(b.etiket || '').slice(0, 120);
  if (!etiket) return res.status(204).end();
  if (b.tur === 'scroll' && !/^kaydirma:\s*(25|50|75|100)$/.test(etiket)) return res.status(400).json({ok:false});
  const kaynak = b.tur === 'click' ? 'tik:click' : b.tur === 'scroll' ? 'tik:scroll' : 'tik';
  const ua = req.headers['user-agent'] || '';
  if (/bot|crawl|spider|slurp|yandex|bing|google|facebookexternal|preview|validator/i.test(ua)) return res.status(204).end();
  await writeEvent(req.headers, { p_yol: yol, p_kaynak: kaynak, p_tur: 'tik', p_etiket: etiket });
  res.status(204).end();
};
