const { groups } = require('../data/routes.js');
const lastmod = require('../data/lastmod.json');
// Dates track significant page-content changes, not sitemap requests or deployments.
const BASE = "https://www.macedoniaescort.com";
module.exports = function handler(req, res) {
  const urls = groups.flatMap(group => {
    const alternate = ['en','mk','tr','x-default'].map(lang => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${BASE}${group[lang==='x-default'?'en':lang]}"/>`).join("\n");
    return ['en','mk','tr'].map(lang => {
      const path = group[lang];
      const modified = lastmod[path];
      const date = /^\d{4}-\d{2}-\d{2}$/.test(modified || '') ? `\n    <lastmod>${modified}</lastmod>` : '';
      return `  <url>\n    <loc>${BASE}${path}</loc>${date}\n${alternate}\n  </url>`;
    });
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/css" href="/sitemap.css?v=2"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
  res.status(200).send(xml);
};
