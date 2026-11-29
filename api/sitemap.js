const BASE = "https://www.macedoniaescort.com";

export default function handler(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  const pages = [
    ["/", "1.0", "daily"],
    ["/mk", "1.0", "weekly"],
    ["/tr", "1.0", "weekly"],
    ["/prices", "0.8", "weekly"],
    ["/mk/ceni", "0.8", "weekly"],
    ["/tr/fiyatlar", "0.8", "weekly"],
    ["/contact", "0.7", "monthly"],
    ["/mk/kontakt", "0.7", "monthly"],
    ["/tr/iletisim", "0.7", "monthly"],
    ["/how-to-book-escort-skopje", "0.8", "monthly"],
    ["/mk/kako-da-rezerviram-eskort", "0.8", "monthly"],
    ["/tr/rezervasyon", "0.8", "monthly"],
    ["/skopje-night-guide", "0.7", "monthly"],
    ["/mk/skopje-noke", "0.7", "monthly"],
    ["/tr/skopje-gece", "0.7", "monthly"],
    ["/centar-escort", "0.9", "weekly"],
    ["/mk/centar-eskort", "0.9", "weekly"],
    ["/tr/centar-eskort", "0.9", "weekly"],
    ["/aerodrom-escort", "0.8", "weekly"],
    ["/mk/aerodrom-eskort", "0.8", "weekly"],
    ["/tr/aerodrom-eskort", "0.8", "weekly"],
    ["/karpos-escort", "0.8", "weekly"],
    ["/mk/karpos-eskort", "0.8", "weekly"],
    ["/tr/karpos-eskort", "0.8", "weekly"],
    ["/cair-escort", "0.7", "weekly"],
    ["/mk/cair-eskort", "0.7", "weekly"],
    ["/tr/cair-eskort", "0.7", "weekly"],
    ["/kisela-voda-escort", "0.7", "weekly"],
    ["/mk/kisela-voda-eskort", "0.7", "weekly"],
    ["/tr/kisela-voda-eskort", "0.7", "weekly"],
    ["/vodno-escort", "0.7", "weekly"],
    ["/mk/vodno-eskort", "0.7", "weekly"],
    ["/tr/vodno-eskort", "0.7", "weekly"]
  ];
  const urls = pages.map(([p, pr, ch]) =>
    `  <url>\n    <loc>${BASE}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${ch}</changefreq>\n    <priority>${pr}</priority>\n  </url>`
  ).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).send(xml);
}
