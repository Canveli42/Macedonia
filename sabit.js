(function () {
  "use strict";
  if (window.__sabit) return; window.__sabit = 1;
  var yol = location.pathname;
  if (/^\/(panel|pages\/panel)/.test(yol)) return;
  if (!window.matchMedia || !window.matchMedia("(max-width: 860px)").matches) return;
  try { if (sessionStorage.getItem("rd_sabit_kapali")) return; } catch (_) {}

  var dil = (document.documentElement.lang || "en").toLowerCase().split("-")[0];
  if (["en", "mk", "tr"].indexOf(dil) === -1) dil = "en";

  var BOLGE = {
    "centar-escort": "Centar", "centar-eskort": "Centar",
    "aerodrom-escort": "Aerodrom", "aerodrom-eskort": "Aerodrom",
    "karpos-escort": "Karpoš", "karpos-eskort": "Karpoš",
    "cair-escort": "Čair", "cair-eskort": "Čair",
    "kisela-voda-escort": "Kisela Voda", "kisela-voda-eskort": "Kisela Voda",
    "vodno-escort": "Vodno", "vodno-eskort": "Vodno"
  };
  var parca = yol.split("/").filter(Boolean).pop() || "";
  var bolge = BOLGE[parca] || "";

  var METIN = {
    en: { bolge: "Hello, I am writing from macedoniaescort.com about ", son: ". Area: ", wa: "Hello, I am writing from macedoniaescort.com for Skopje.", tg: "Hello I am reaching out from the Red Diamond website", ara: "Contact buttons", kapat: "Hide contact buttons" },
    mk: { bolge: "Zdravo, pišuvam od macedoniaescort.com za ", son: ". Del: ", wa: "Zdravo, pišuvam od macedoniaescort.com za Skopje.", tg: "Zdravo, pišuvam od sajtot Red Diamond", ara: "Kontakt kopčinja", kapat: "Sokrij gi kontakt kopčinjata" },
    tr: { bolge: "Merhaba, macedoniaescort.com üzerinden yazıyorum, konu: ", son: ". Bölge: ", wa: "Merhaba, macedoniaescort.com üzerinden yazıyorum.", tg: "Merhaba, Red Diamond sitesinden yazıyorum", ara: "İletişim düğmeleri", kapat: "İletişim düğmelerini gizle" }
  };
  var m = METIN[dil];

  function metin(kok) {
    var t = bolge ? kok + bolge + m.son + bolge : kok;
    return encodeURIComponent(t);
  }

  var wa = "https://wa.me/905415780226?text=" + metin(m.bolge);
  var tg = "https://t.me/PelinSkopje?text=" + metin(m.bolge);

  var link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "/sabit-cta.css?v=1";
  document.head.appendChild(link);

  var bar = document.createElement("div");
  bar.className = "sabit-cta";
  bar.id = "sabitCta";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", m.ara);

  var a1 = document.createElement("a");
  a1.className = "sc-wa";
  a1.href = wa;
  a1.target = "_blank";
  a1.rel = "noopener";
  a1.setAttribute("data-konum", "sabit");
  a1.textContent = "WhatsApp";

  var a2 = document.createElement("a");
  a2.className = "sc-tg";
  a2.href = tg;
  a2.target = "_blank";
  a2.rel = "noopener";
  a2.setAttribute("data-konum", "sabit");
  a2.textContent = "Telegram";

  var kap = document.createElement("button");
  kap.className = "sc-kapat";
  kap.type = "button";
  kap.setAttribute("aria-label", m.kapat);
  kap.textContent = "×";
  kap.addEventListener("click", function () {
    try { sessionStorage.setItem("rd_sabit_kapali", "1"); } catch (_) {}
    bar.classList.remove("on");
    document.body.classList.remove("sabit-acik");
    setTimeout(function () { if (bar.parentNode) bar.parentNode.removeChild(bar); }, 240);
  });

  bar.appendChild(a1);
  bar.appendChild(a2);
  bar.appendChild(kap);
  document.body.appendChild(bar);

  var alt = document.querySelectorAll(".cta, footer");
  var kapali = false;

  function guncelle() {
    var yeter = window.scrollY > 300;
    var ac = yeter && !kapali;
    if (ac !== bar.classList.contains("on")) {
      bar.classList.toggle("on", ac);
      document.body.classList.toggle("sabit-acik", ac);
    }
  }

  if ("IntersectionObserver" in window && alt.length) {
    var io = new IntersectionObserver(function (girisler) {
      kapali = girisler.some(function (g) { return g.isIntersecting; });
      guncelle();
    }, { threshold: 0.35 });
    alt.forEach(function (el) { io.observe(el); });
  }

  var zaman = 0;
  window.addEventListener("scroll", function () {
    var n = Date.now();
    if (n - zaman < 120) return;
    zaman = n;
    guncelle();
  }, { passive: true });
})();
