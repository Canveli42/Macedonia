'use strict';

// Site verification only: this key is served in the root text file.
const { appendFileSync } = require('node:fs');
const { groups } = require('../data/routes.js');
const BASE = 'https://www.macedoniaescort.com';
const KEY = 'a7f3c9d21b64e80f5c3a9d17b2e64f08';
const KEY_URL = BASE + '/' + KEY + '.txt';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const PATHS = [...new Set(groups.flatMap(g => [g.en, g.mk, g.tr]))];

async function waitForProduction(urls) {
  // A deployment must serve the verification file and the canonical sitemap.
  for (let attempt = 1; attempt <= 15; attempt++) {
    try {
      const [key, sitemap] = await Promise.all([
        fetch(KEY_URL, { redirect: 'error', signal: AbortSignal.timeout(10000) }),
        fetch(BASE + '/sitemap.xml', { redirect: 'error', signal: AbortSignal.timeout(10000) })
      ]);
      const keyText = key.ok ? (await key.text()).trim() : '';
      const xml = sitemap.ok ? await sitemap.text() : '';
      const live = new Set([...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => m[1].trim()));
      if (keyText === KEY && urls.every(u => live.has(u))) return;
    } catch (_) { /* production may still be deploying */ }
    if (attempt < 15) await new Promise(resolve => setTimeout(resolve, 10000));
  }
  throw new Error('Production key or canonical sitemap is not ready; no URLs submitted.');
}

function writeSummary(mode, count, path, result) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const markdown = [
    '## IndexNow result',
    '',
    '- UTC: ' + new Date().toISOString(),
    '- Mode: ' + mode,
    '- Scope: ' + (path || 'All canonical URLs'),
    '- URLs selected: ' + count,
    '- Result: ' + result,
    ''
  ].join('\n');
  try { appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + '\n', 'utf8'); }
  catch (_) { console.warn('Unable to write workflow summary'); }
}

async function main() {
  const rawPath = (process.env.INDEXNOW_PATH || '').trim();
  const path = rawPath.length > 1 ? rawPath.replace(/\/$/, '') : rawPath;
  const mode = (process.env.INDEXNOW_MODE || 'dry-run').trim();
  if (!['dry-run', 'submit'].includes(mode)) throw new Error('Invalid mode');
  if (path && !PATHS.includes(path)) throw new Error('Path is not in the canonical route list');
  const urls = (path ? [path] : PATHS).map(p => BASE + p);
  if (!urls.length || urls.length > 600) throw new Error('Unexpected URL count');
  console.log('Canonical URLs selected:', urls.length);
  await waitForProduction(urls);
  console.log('Production verification file and sitemap confirmed.');
  if (mode === 'dry-run') {
    writeSummary(mode, urls.length, path, 'Production key and sitemap verified; no notification sent.');
    return;
  }
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(BASE).hostname, key: KEY, keyLocation: KEY_URL, urlList: urls }),
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  });
  console.log('IndexNow:', response.status);
  writeSummary(mode, urls.length, path, response.status === 200 ? 'HTTP 200 — accepted; indexing not guaranteed.' : response.status === 202 ? 'HTTP 202 — received; key verification pending.' : 'HTTP ' + response.status + ' — not accepted.');
  if (![200, 202].includes(response.status)) throw new Error('IndexNow submission not accepted: ' + response.status);
  console.log(response.status === 202 ? 'Received; verification pending.' : 'Accepted (not an indexing guarantee).');
}
main().catch(err => { console.error(err.message); process.exitCode = 1; });
