// Public canonical URLs, grouped by translated page.
const groups=[
  {
    "en": "/",
    "mk": "/mk",
    "tr": "/tr"
  },
  {
    "en": "/prices",
    "mk": "/mk/ceni",
    "tr": "/tr/fiyatlar"
  },
  {
    "en": "/contact",
    "mk": "/mk/kontakt",
    "tr": "/tr/iletisim"
  },
  {
    "en": "/how-to-book-escort-skopje",
    "mk": "/mk/kako-da-rezerviram-eskort",
    "tr": "/tr/rezervasyon"
  },
  {
    "en": "/skopje-night-guide",
    "mk": "/mk/skopje-noke",
    "tr": "/tr/skopje-gece"
  },
  {
    "en": "/centar-escort",
    "mk": "/mk/centar-eskort",
    "tr": "/tr/centar-eskort"
  },
  {
    "en": "/aerodrom-escort",
    "mk": "/mk/aerodrom-eskort",
    "tr": "/tr/aerodrom-eskort"
  },
  {
    "en": "/karpos-escort",
    "mk": "/mk/karpos-eskort",
    "tr": "/tr/karpos-eskort"
  },
  {
    "en": "/cair-escort",
    "mk": "/mk/cair-eskort",
    "tr": "/tr/cair-eskort"
  },
  {
    "en": "/kisela-voda-escort",
    "mk": "/mk/kisela-voda-eskort",
    "tr": "/tr/kisela-voda-eskort"
  },
  {
    "en": "/vodno-escort",
    "mk": "/mk/vodno-eskort",
    "tr": "/tr/vodno-eskort"
  }
];
const paths=new Set(groups.flatMap(g=>[g.en,g.mk,g.tr]));
module.exports={groups,paths};
