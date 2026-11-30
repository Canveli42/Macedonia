const REPO = process.env.GITHUB_REPO || "Canveli42/Macedonia";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN;
const SB_URL = process.env.SUPABASE_URL || "https://riwvmnivrjqotiexlegg.supabase.co";
const SB_KEY = process.env.SUPABASE_ANON_KEY;
const GH = "https://api.github.com";

const HEDEF = /(^|\/)[^/]+\.html$|(^|\/)sabit\.js$/;
const OZEL = /(^|\/)(takip\.js|data\/lastmod\.json)$/;

function basliklar() {
  return {
    Authorization: "Bearer " + TOKEN,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "red-diamond-panel"
  };
}

async function gh(yol, sec = {}) {
  const r = await fetch(GH + yol, { ...sec, headers: { ...basliklar(), ...(sec.headers || {}) } });
  if (!r.ok) {
    let t = "";
    try { t = (await r.text()).slice(0, 300); } catch (_) {}
    throw new Error("GitHub " + r.status + " · " + t);
  }
  if (r.status === 204) return null;
  return r.json();
}

async function kullanici(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ") || !SB_KEY) return null;
  const r = await fetch(SB_URL + "/auth/v1/user", { headers: { apikey: SB_KEY, Authorization: h } });
  if (!r.ok) return null;
  const u = await r.json().catch(() => null);
  return u && u.id ? u : null;
}

const WA = /wa\.me\/\d{10,15}/g;
const TEL = /"telephone":"\+\d{10,15}"/g;
const TG = /t\.me\/[A-Za-z][A-Za-z0-9_]{3,31}/g;

const say = (s, re) => (s.match(re) || []).length;

function cevir(s, wa, tg) {
  return s
    .replace(WA, "wa.me/" + wa)
    .replace(TEL, '"telephone":"+' + wa + '"')
    .replace(TG, "t.me/" + tg);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const u = await kullanici(req);
  if (!u) return res.status(401).json({ hata: "Oturum gerekli." });
  if (!SB_KEY) return res.status(500).json({ hata: "SUPABASE_ANON_KEY tanımlı değil." });

  if (req.method === "GET") {
    const r = await fetch(SB_URL + "/rest/v1/ayar?select=wa,tg,guncel,guncelleyen&id=eq.1", {
      headers: { apikey: SB_KEY, Authorization: req.headers.authorization }
    });
    const d = await r.json().catch(() => []);
    return res.status(200).json(Array.isArray(d) && d[0] ? d[0] : null);
  }

  if (req.method !== "POST") return res.status(405).json({ hata: "Yöntem desteklenmiyor." });
  if (!TOKEN) return res.status(500).json({ hata: "GITHUB_TOKEN tanımlı değil." });

  const govde = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const wa = String(govde.wa || "").replace(/[^\d]/g, "");
  const tg = String(govde.tg || "").trim().replace(/^@/, "").replace(/^https?:\/\/t\.me\//i, "");
  const kuru = !!govde.kuru;

  if (!/^[1-9]\d{9,14}$/.test(wa)) {
    return res.status(400).json({ hata: "WhatsApp: ülke kodlu, 0 ile başlamayan 10-15 hane olmalı (örn. 905551112233)." });
  }
  if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(tg)) {
    return res.status(400).json({ hata: "Telegram kullanıcı adı geçersiz: 5-32 karakter, harf ile başlar, sadece harf/rakam/alt çizgi." });
  }

  try {
    const ref = await gh(`/repos/${REPO}/git/ref/heads/${BRANCH}`);
    const ata = ref.object.sha;
    const ataCommit = await gh(`/repos/${REPO}/git/commits/${ata}`);
    const agac = ataCommit.tree.sha;
    const liste = await gh(`/repos/${REPO}/git/trees/${agac}?recursive=1`);

    const dosyalar = liste.tree.filter(x => x.type === "blob" && (HEDEF.test(x.path) || OZEL.test(x.path)));
    const bugun = new Date().toISOString().slice(0, 10);
    const degisikler = [];
    const rapor = [];
    let toplam = 0;

    for (const x of dosyalar) {
      const b = await gh(`/repos/${REPO}/git/blobs/${x.sha}`);
      let metin = Buffer.from(b.content, "base64").toString("utf8");
      const onceki = metin;
      let adet = 0;

      if (OZEL.test(x.path) && !HEDEF.test(x.path)) {
        if (x.path.endsWith("lastmod.json")) {
          metin = metin.replace(/"\d{4}-\d{2}-\d{2}"/g, `"${bugun}"`);
          adet = 1;
        } else {
          metin = metin.replace(/sabit\.js\?v=(\d+)/g, (_m, n) => { adet++; return "sabit.js?v=" + (Number(n) + 1); });
        }
      } else {
        adet = say(metin, WA) + say(metin, TEL) + say(metin, TG);
        metin = cevir(metin, wa, tg);
      }

      if (metin === onceki) continue;
      toplam += adet;
      rapor.push({ yol: x.path, adet });

      if (!kuru) {
        const nb = await gh(`/repos/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: metin, encoding: "utf8" })
        });
        degisikler.push({ path: x.path, mode: "100644", type: "blob", sha: nb.sha });
      }
    }

    if (!rapor.length) return res.status(400).json({ hata: "Değişecek yer bulunamadı. Numara zaten bu olabilir." });

    if (kuru) {
      return res.status(200).json({
        kuru: true, toplam, dosyaSayisi: rapor.length,
        dosyalar: rapor.slice(0, 60)
      });
    }

    const yeniAgac = await gh(`/repos/${REPO}/git/trees`, {
      method: "POST",
      body: JSON.stringify({ base_tree: agac, tree: degisikler })
    });

    const yeniCommit = await gh(`/repos/${REPO}/git/commits`, {
      method: "POST",
      body: JSON.stringify({
        message: `İletişim güncellemesi: WhatsApp +${wa}, Telegram ${tg}`,
        tree: yeniAgac.sha,
        parents: [ata]
      })
    });

    await gh(`/repos/${REPO}/git/refs/heads/${BRANCH}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: yeniCommit.sha, force: false })
    });

    await fetch(SB_URL + "/rest/v1/ayar", {
      method: "POST",
      headers: {
        apikey: SB_KEY,
        Authorization: req.headers.authorization,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates"
      },
      body: JSON.stringify({ id: 1, wa, tg, guncel: new Date().toISOString(), guncelleyen: u.email || u.id })
    });

    return res.status(200).json({
      toplam, dosyaSayisi: rapor.length, commit: yeniCommit.sha,
      dosyalar: rapor.slice(0, 60)
    });
  } catch (e) {
    return res.status(500).json({ hata: e.message });
  }
}
