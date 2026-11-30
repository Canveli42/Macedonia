(function () {
  "use strict";
  if (window.__t) return; window.__t = 1;
  var yol = location.pathname;
  if (/^\/(panel|pages\/panel)/.test(yol)) return;
  var son = 0;

  function konum(a) {
    var ex = a.getAttribute("data-konum");
    if (ex) return ex.trim().replace(/\s+/g, " ").slice(0, 24);
    if (a.closest(".rd-sticky-cta, #sabitCta")) return "sabit";
    if (a.closest(".hero")) return "hero";
    if (a.closest(".cta")) return "cta";
    if (a.closest(".acts")) return "aksiyon";
    if (a.closest(".others")) return "bolgeler";
    if (a.closest("footer")) return "alt";
    if (a.closest("header")) return "ust";
    return "govde";
  }

  function kanal(a) {
    var h = a.getAttribute("href") || "";
    if (h.indexOf("wa.me") > -1 || h.indexOf("whatsapp") > -1) return "whatsapp";
    if (h.indexOf("t.me") > -1) return "telegram";
    if (h.indexOf("tel:") > -1) return "telefon";
    if (a.closest(".rd-language, .rd-language-options")) return "dil";
    try {
      var u = new URL(h, location.href);
      if (h && h.charAt(0) !== "#" && u.origin === location.origin) return "ic";
    } catch (_) {}
    return "diger";
  }

  function etiket(a) {
    var metin = (a.getAttribute("data-takip") || a.textContent || "").trim().replace(/\s+/g, " ").slice(0, 48);
    var k = kanal(a);
    var yer = konum(a);
    if (k === "ic") {
      try { return "iç link: " + new URL(a.getAttribute("href"), location.href).pathname; } catch (_) {}
    }
    if (k === "dil") return "dil: " + metin + " · " + yer;
    if (k === "diger") return metin || "bağlantı";
    return k + ": " + yer + " · " + metin;
  }

  function gonder(v) {
    var s = JSON.stringify(v);
    if (navigator.sendBeacon && navigator.sendBeacon("/api/takip", new Blob([s], { type: "application/json" }))) return;
    fetch("/api/takip", { method: "POST", headers: { "Content-Type": "application/json" }, body: s, keepalive: true }).catch(function () {});
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a,button");
    if (!a) return;
    var now = Date.now();
    if (now - son < 400) return;
    son = now;
    gonder({ yol: location.pathname, tur: "click", etiket: etiket(a) });
  }, true);

  var gecti = {}, zaman = 0;
  window.addEventListener("scroll", function () {
    var now = Date.now();
    if (now - zaman < 250) return;
    zaman = now;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (h < 200) return;
    var oran = Math.min(100, Math.round((window.scrollY / h) * 100));
    [25, 50, 75, 100].forEach(function (p) {
      if (oran >= p && !gecti[p]) { gecti[p] = 1; gonder({ yol: location.pathname, tur: "scroll", etiket: "kaydirma: " + p }); }
    });
  }, { passive: true });

  if (window.matchMedia && window.matchMedia("(max-width: 860px)").matches && !document.querySelector("script[data-sabit]")) {
    var s = document.createElement("script");
    s.src = "/sabit.js?v=2";
    s.defer = true;
    s.setAttribute("data-sabit", "1");
    document.head.appendChild(s);
  }
})();
