import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://riwvmnivrjqotiexlegg.supabase.co';
const KEY = 'sb_publishable_KsNbUatU2XCyVN03iVrBnQ_uD57Rham';
const BUCKET = 'img';
const SITEKEY = '0x4AAAAAAGXm5pE8C2PbfFeV';
try { localStorage.removeItem("sb-riwvmnivrjqotiexlegg-auth-token"); } catch (_) {}
const sb = createClient(SUPABASE_URL, KEY, { auth: { storage: window.sessionStorage, persistSession: true } });
const $ = id => document.getElementById(id);

let turnstileId = null, token = null, oturum = false, durdu = false;
let hedefW = 1600, hedefQ = 0.72;
let listeVeri = [];

/* ---------- yardımcı ---------- */
const boy = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(2) + ' MB';

function yaz(kutu, metin, tur) {
  const d = document.createElement('div');
  if (tur) d.className = tur;
  d.textContent = metin;
  kutu.appendChild(d);
  kutu.scrollTop = kutu.scrollHeight;
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '').replace(/\.[a-z0-9]+$/, '');
}

async function sikistir(file, maxW, q) {
  const bm = await createImageBitmap(file);
  const olcek = Math.min(1, maxW / bm.width);
  const w = Math.max(1, Math.round(bm.width * olcek));
  const h = Math.max(1, Math.round(bm.height * olcek));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const cx = cv.getContext('2d');
  cx.imageSmoothingQuality = 'high';
  cx.drawImage(bm, 0, 0, w, h);
  if (bm.close) bm.close();
  const blob = await new Promise(r => cv.toBlob(r, 'image/webp', q));
  if (!blob) throw new Error('dönüştürme başarısız');
  return blob;
}

/* ---------- turnstile ---------- */
function cfKur() {
  if (!window.turnstile || turnstileId !== null) return;
  turnstileId = turnstile.render('#cf', {
    sitekey: SITEKEY,
    theme: 'dark',
    callback: t => { token = t; },
    "expired-callback": () => { token = null; },
    "error-callback": () => { token = null; }
  });
}
const cfBekle = setInterval(() => {
  if (window.turnstile) { clearInterval(cfBekle); cfKur(); }
}, 250);

/* ---------- oturum ---------- */
function panelAc(ac) {
  oturum = ac;
  $('girisKart').hidden = ac;
  $('panel').hidden = !ac;
  $('cikis').hidden = !ac;
  if (ac) listeCek();
}

sb.auth.getSession().then(({ data }) => panelAc(!!data.session));
sb.auth.onAuthStateChange((_e, s) => panelAc(!!s));

$('cikis').onclick = async () => { await sb.auth.signOut(); location.reload(); };

$('gir').onclick = async () => {
  $('hata').textContent = '';
  const ep = $('ep').value.trim(), sf = $('sf').value;
  if (!ep || !sf) { $('hata').textContent = 'E-posta ve şifre gerekli.'; return; }
  if (!token) { $('hata').textContent = 'Doğrulama tamamlanmadı, kutucuğu bekle.'; return; }
  $('gir').disabled = true;
  const { error } = await sb.auth.signInWithPassword({ email: ep, password: sf, options: { captchaToken: token } });
  $('gir').disabled = false;
  if (error) {
    $('hata').textContent = error.message === 'Invalid login credentials' ? 'E-posta veya şifre yanlış.' : error.message;
    token = null;
    if (window.turnstile && turnstileId !== null) window.turnstile.reset(turnstileId);
  }
};

/* ---------- sekmeler ---------- */
document.querySelectorAll('.tab').forEach(b => {
  b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.remove('on'));
    document.querySelectorAll('.gorunum').forEach(x => x.classList.add('hide'));
    b.classList.add('on');
    $(b.dataset.v).classList.remove('hide');
    if (b.dataset.v === 'vTrafik') T.yukle();
    if (b.dataset.v === 'vIletisim') iCek();
  };
});

/* ---------- hedef ---------- */
$('hedef').onchange = () => {
  const [w, q] = $('hedef').value.split('|');
  hedefW = +w; hedefQ = +q;
  $('hedefYazi').textContent = w + 'px / %' + Math.round(q * 100);
};

/* ---------- yükleme ---------- */
const damla = $('damla'), sec = $('sec');
damla.onclick = () => sec.click();
damla.ondragover = e => { e.preventDefault(); damla.classList.add('ust'); };
damla.ondragleave = () => damla.classList.remove('ust');
damla.ondrop = e => {
  e.preventDefault(); damla.classList.remove('ust');
  yukle([...e.dataTransfer.files]);
};
sec.onchange = () => { yukle([...sec.files]); sec.value = ''; };

async function yukle(dosyalar) {
  const gecerli = dosyalar.filter(f => /^image\//.test(f.type));
  if (!gecerli.length) return;
  const kutu = $('kayitYukle');
  kutu.innerHTML = '';
  let bitti = 0, kazanc = 0;

  for (const f of gecerli) {
    try {
      const blob = await sikistir(f, hedefW, hedefQ);
      const ad = `${Date.now()}-${slug(f.name)}.webp`;
      const { error } = await sb.storage.from(BUCKET).upload(ad, blob, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
      if (error) throw error;
      kazanc += Math.max(0, f.size - blob.size);
      yaz(kutu, `✓ ${ad} · ${boy(f.size)} → ${boy(blob.size)}`, 'ok');
      const { data } = sb.storage.from(BUCKET).getPublicUrl(ad);
      try { await navigator.clipboard.writeText(data.publicUrl); yaz(kutu, '  URL kopyalandı: ' + data.publicUrl); }
      catch { yaz(kutu, '  URL: ' + data.publicUrl); }
    } catch (e) {
      yaz(kutu, `✕ ${f.name} · ${e.message}`, 'err');
    }
    bitti++;
    $('cubukYukle').style.width = (bitti / gecerli.length * 100) + '%';
    $('sayacYukle').textContent = `${bitti}/${gecerli.length} · ${boy(kazanc)} kazanç`;
  }
  listeCek();
}

/* ---------- liste (özyinelemeli) ---------- */
async function listAll(onek = '') {
  let cikti = [], ofs = 0;
  while (true) {
    const { data, error } = await sb.storage.from(BUCKET).list(onek, {
      limit: 1000, offset: ofs, sortBy: { column: 'name', order: 'asc' }
    });
    if (error) throw error;
    if (!data.length) break;
    for (const f of data) {
      if (f.name === '.emptyFolderPlaceholder') continue;
      const yol = onek ? onek + '/' + f.name : f.name;
      if (f.id === null || f.id === undefined) {
        cikti.push(...await listAll(yol));
      } else if (/\.(jpe?g|png|webp)$/i.test(f.name)) {
        cikti.push({ ad: f.name, yol, boyut: f.metadata?.size || 0 });
      }
    }
    if (data.length < 1000) break;
    ofs += 1000;
  }
  return cikti;
}

async function listeCek() {
  if (!oturum) return;
  $('liste').innerHTML = '<div class="alt" style="padding:10px 0">Yükleniyor…</div>';
  $('tani').textContent = '';
  try {
    const kok = await sb.storage.from(BUCKET).list('', { limit: 1000 });
    if (kok.error) throw kok.error;
    const kokDosya = kok.data.filter(f => f.id).length;
    const kokKlasor = kok.data.filter(f => !f.id && f.name !== '.emptyFolderPlaceholder').length;
    listeVeri = await listAll();
    $('tani').textContent = `bucket: ${BUCKET} · kök kayıt: ${kok.data.length} (${kokDosya} dosya, ${kokKlasor} klasör) · bulunan görsel: ${listeVeri.length}`;
    ciz();
  } catch (e) {
    const hata = document.createElement('div'); hata.className = 'alt'; hata.textContent = 'Liste alınamadı: ' + e.message; $('liste').replaceChildren(hata);
    $('tani').textContent = 'bucket: ' + BUCKET + ' · hata: ' + e.message;
  }
}

function ciz() {
  const q = $('ara').value.trim().toLowerCase();
  const veri = q ? listeVeri.filter(f => f.yol.toLowerCase().includes(q)) : listeVeri;
  $('liste').innerHTML = '';
  const toplam = listeVeri.reduce((a, f) => a + f.boyut, 0);
  $('sayacListe').textContent = `${listeVeri.length} dosya · ${boy(toplam)} toplam`;
  if (!veri.length) {
    $('liste').innerHTML = '<div class="alt" style="padding:10px 0">' +
      (listeVeri.length ? 'Aramaya uyan yok.' : 'Bucket boş görünüyor. Yukarıdan yükleme yap veya klasörlerin oluştuğunu kontrol et.') + '</div>';
    return;
  }

  const frag = document.createDocumentFragment();
  veri.forEach(f => {
    const s = document.createElement('div');
    s.className = 'satir';
    const url = sb.storage.from(BUCKET).getPublicUrl(f.yol).data.publicUrl;
    const img = document.createElement("img"); img.loading = "lazy"; img.src = url; img.alt = "";
    const ad = document.createElement("span"); ad.className = "ad"; ad.textContent = f.yol;
    const bo = document.createElement("span"); bo.className = "bo"; bo.textContent = boy(f.boyut);
    s.append(img, ad, bo);
    const kopya = document.createElement('button');
    kopya.className = 'ghost mini'; kopya.textContent = 'Kopyala';
    kopya.onclick = async () => {
      try { await navigator.clipboard.writeText(url); kopya.textContent = 'Kopyalandı'; }
      catch { prompt('URL', url); }
      setTimeout(() => kopya.textContent = 'Kopyala', 1400);
    };
    const koru = document.createElement('span');
    koru.className = 'alt'; koru.textContent = 'Korunuyor';
    s.append(kopya, koru);
    frag.appendChild(s);
  });
  $('liste').appendChild(frag);
}

$('ara').oninput = ciz;
$('yenile').onclick = listeCek;

/* ---------- trafik ---------- */
const T = { istekNo: 0, satir: [] };

const tFmt = n => Number(n || 0).toLocaleString('tr-TR');
const tYuzde = (n, d) => d ? Math.round(n / d * 100) + '%' : '—';
const tGun = (geri, simdi) => new Date((simdi === undefined ? Date.now() : simdi) - geri * 86400000).toISOString().slice(0, 10);

function tAralik(secim, ozel, simdi) {
  const bugun = tGun(0, simdi), enEski = tGun(29, simdi);
  if (secim === 'custom') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(ozel || '') && ozel >= enEski && ozel <= bugun && new Date(ozel+'T00:00:00Z').toISOString().slice(0,10) === ozel) return [ozel, ozel];
    throw new Error('Son 30 gün içinde geçerli bir tarih seçin.');
  }
  if (secim === 'yesterday') return [tGun(1, simdi), tGun(1, simdi)];
  if (secim === 'day2') return [tGun(2, simdi), tGun(2, simdi)];
  if (secim === '7' || secim === '30') return [tGun(Number(secim) - 1, simdi), bugun];
  return [bugun, bugun];
}

function tHata(e) {
  const m = String(e?.message || e || '');
  if (e?.code === '42P01' || /relation .*events.* does not exist/i.test(m)) return 'events tablosu yok. database/01-traffic.sql dosyasını Supabase SQL Editor\'de çalıştır.';
  if (e?.code === '42501' || /permission denied/i.test(m)) return 'Okuma yetkisi yok. SQL dosyasındaki policy\'leri uygula.';
  if (/JWT|token|session/i.test(m)) return 'Oturum bitti, çıkıp tekrar giriş yap.';
  return m || 'Bilinmeyen hata.';
}

const tKaydirmaMi = x => x.kaynak !== 'tik:click' && /^kaydirma: (25|50|75|100)$/.test(String(x.etiket || ''));

function tKanal(k) {
  k = String(k || '').toLowerCase();
  if (k === 'arama:google' || k.startsWith('arama:google.')) return 'Google arama';
  if (k.startsWith('arama:')) return 'Diğer arama';
  if (k === 'direkt') return 'Doğrudan / kaynak yok';
  if (k === 'ic') return 'Site içi';
  if (k === 'telegram' || k.startsWith('telegram')) return 'Telegram';
  if (k === 'whatsapp' || k.startsWith('whatsapp')) return 'WhatsApp';
  if (k === 'telefon') return 'Telefon';
  if (k.startsWith('sosyal:')) return 'Sosyal / yönlendirme';
  if (k.startsWith('site:')) return 'Diğer siteler';
  return 'Bilinmiyor';
}

function tSay(v) {
  const m = { views: 0, search: 0, google: 0, direct: 0, clicks: 0, full: 0 };
  v.forEach(x => {
    const n = Number(x.adet) || 0, k = tKanal(x.kaynak);
    if (x.tur === 'sayfa') {
      m.views += n;
      if (k === 'Google arama' || k === 'Diğer arama') m.search += n;
      if (k === 'Google arama') m.google += n;
      if (k === 'Doğrudan / kaynak yok') m.direct += n;
    } else if (x.tur === 'tik') {
      if (tKaydirmaMi(x)) { if (Number(String(x.etiket).split(':')[1]) === 100) m.full += n; }
      else m.clicks += n;
    }
  });
  return m;
}

function tGrup(arr, alan) {
  const m = new Map();
  arr.forEach(x => {
    const k = typeof alan === 'function' ? alan(x) : String(x[alan] || 'Bilinmiyor');
    m.set(k, (m.get(k) || 0) + (Number(x.adet) || 0));
  });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

function tCubuk(kutu, liste, limit) {
  kutu.innerHTML = '';
  if (!liste.length) { kutu.innerHTML = '<p class="alt" style="margin:0">Kayıt yok.</p>'; return; }
  const en = Math.max(...liste.map(x => x[1])) || 1;
  liste.slice(0, limit || 15).forEach(x => {
    const d = document.createElement('div');
    d.className = 'sira';
    d.innerHTML = '<div class="sira-bas"><span></span><b>' + tFmt(x[1]) + '</b></div><div class="cubuk2"><i style="width:' + Math.round(x[1] / en * 100) + '%"></i></div>';
    d.querySelector('span').textContent = x[0];
    kutu.appendChild(d);
  });
}

async function tCek(bas, son) {
  const LIMIT = 1000;
  let out = [];
  for (let ofs = 0; ofs < 200000; ofs += LIMIT) {
    const { data, error } = await sb.from('events')
      .select('gun,yol,kaynak,tur,etiket,adet')
      .gte('gun', bas).lte('gun', son)
      .order('gun', { ascending: true })
      .order('yol', { ascending: true })
      .order('kaynak', { ascending: true })
      .order('tur', { ascending: true })
      .order('etiket', { ascending: true })
      .range(ofs, ofs + LIMIT - 1);
    if (error) throw error;
    if (!data || !data.length) return out;
    out = out.concat(data);
    if (data.length < LIMIT) return out;
  }
  throw new Error('Aralık çok büyük, daha kısa bir tarih seç.');
}

function tGunler(v, bas, son) {
  const m = new Map();
  v.forEach(x => {
    if (typeof x.gun !== 'string') return;
    if (!m.has(x.gun)) m.set(x.gun, []);
    m.get(x.gun).push(x);
  });
  const rows = [];
  for (let d = Date.parse(son + 'T00:00:00Z'), min = Date.parse(bas + 'T00:00:00Z'); d >= min; d -= 86400000) {
    const g = new Date(d).toISOString().slice(0, 10);
    rows.push([g, tSay(m.get(g) || [])]);
  }
  return rows;
}

T.yukle = async function () {
  const id = ++T.istekNo;
  const secim = $('tAralik').value, ozel = $('tGun'), bugun = tGun(0);
  ozel.min = tGun(29); ozel.max = bugun;
  ozel.hidden = secim !== 'custom';
  T.satir = [];
  let ar;
  try { ar = tAralik(secim, ozel.value); } catch (_) {
    $('tDonem').textContent = 'Tarih seçilmedi'; $('tDurum').textContent = 'Son 30 gün içinde geçerli bir tarih seçin.';
    ['tKartlar', 'tGunler', 'tKanallar', 'tKaynak', 'tSayfa', 'tTik', 'tKaydirma'].forEach(k => { $(k).innerHTML = ''; });
    return;
  }
  $('tDonem').textContent = ar[0] === ar[1] ? ar[0] : ar[0] + ' – ' + ar[1];
  $('tDurum').textContent = 'Yükleniyor…';
  $('tMsg').textContent = '';
  $('tMsg').className = 'alt';

  try {
    const ham = await tCek(ar[0], ar[1]);
    if (id !== T.istekNo) return;

    const panelGizle = $('tPanel').checked;
    const v = panelGizle ? ham.filter(x => !/^\/(panel|pages\/panel)/.test(x.yol)) : ham;
    T.satir = v;

    const sayfa = v.filter(x => x.tur === 'sayfa');
    const tik = v.filter(x => x.tur === 'tik' && !tKaydirmaMi(x));
    const kaydirma = v.filter(x => x.tur === 'tik' && tKaydirmaMi(x));
    const m = tSay(v);

    const kart = (b, n, alt) => '<div class="kart-k"><span>' + b + '</span><b>' + tFmt(n) + '</b><small>' + alt + '</small></div>';
    $('tKartlar').innerHTML =
      kart('Görüntüleme', m.views, 'Tekil ziyaretçi değil') +
      kart('Arama kaynaklı', m.search, tYuzde(m.search, m.views) + ' · tüm görüntülemeler içinde') +
      kart('Google kaynaklı', m.google, tYuzde(m.google, m.views) + ' · Google arama') +
      kart('Doğrudan', m.direct, 'Kaynak yok veya direkt') +
      kart('Tıklama', m.clicks, 'Kaydırmalar hariç') +
      kart('Tam kaydırma', m.full, '%100 eşiği') +
      '<div class="kart-k"><span>Tıklama / görüntüleme</span><b>' + (m.views ? (m.clicks / m.views).toFixed(2) : '—') + '</b><small>Görüntüleme başına tıklama</small></div>';

    tCubuk($('tKanallar'), tGrup(sayfa, x => tKanal(x.kaynak)));
    tCubuk($('tKaynak'), tGrup(sayfa, 'kaynak'));
    tCubuk($('tSayfa'), tGrup(sayfa, 'yol'));
    tCubuk($('tTik'), tGrup(tik, 'etiket'));
    tCubuk($('tKaydirma'), [25, 50, 75, 100].map(n => [
      n + '%',
      kaydirma.filter(x => Number(String(x.etiket).split(':')[1]) === n).reduce((a, x) => a + (Number(x.adet) || 0), 0)
    ]));

    $('tGunler').innerHTML = '<table class="trafik-tab"><thead><tr><th>Tarih (UTC)</th><th>Görüntüleme</th><th>Arama</th><th>Google</th><th>Direkt</th><th>Tıklama</th><th>%100</th></tr></thead><tbody>' +
      tGunler(v, ar[0], ar[1]).map(([g, n]) =>
        '<tr><td><button type="button" data-gun="' + g + '">' + g + '</button></td>' +
        [n.views, n.search, n.google, n.direct, n.clicks, n.full].map(k => '<td>' + tFmt(k) + '</td>').join('') + '</tr>'
      ).join('') + '</tbody></table>';

    $('tDurum').textContent = 'Güncellendi · ' + tFmt(v.length) + ' toplu kayıt' + (panelGizle && ham.length !== v.length ? ' · ' + tFmt(ham.length - v.length) + ' panel kaydı gizlendi' : '');
  } catch (e) {
    if (id !== T.istekNo) return;
    T.satir = [];
    $('tDurum').textContent = 'Veri alınamadı.';
    $('tMsg').textContent = tHata(e);
    $('tMsg').className = 'alt err';
    ['tKartlar', 'tGunler', 'tKanallar', 'tKaynak', 'tSayfa', 'tTik', 'tKaydirma'].forEach(k => { $(k).innerHTML = ''; });
  }
};

T.gunSec = g => { $('tAralik').value = 'custom'; $('tGun').value = g; T.yukle(); };

$('tAralik').onchange = T.yukle;
$('tGun').onchange = T.yukle;
$('tPanel').onchange = T.yukle;
$('tYenile').onclick = T.yukle;
$('tGunler').addEventListener('click', e => {
  const b = e.target.closest('[data-gun]');
  if (b && /^\d{4}-\d{2}-\d{2}$/.test(b.dataset.gun)) T.gunSec(b.dataset.gun);
});

$('tCsv').onclick = () => {
  if (!T.satir.length) { $('tMsg').textContent = 'Dışa aktarılacak kayıt yok.'; return; }
  const satir = [['gun', 'yol', 'kaynak', 'tur', 'etiket', 'adet']]
    .concat(T.satir.map(x => [x.gun, x.yol, x.kaynak, x.tur, x.etiket, x.adet]));
  const csv = satir.map(r => r.map(c => { let v=String(c ?? ''); if (/^[\s]*[=+@-]/.test(v)) v="'"+v; return '"'+v.replace(/"/g,'""')+'"'; }).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'trafik-' + $('tDonem').textContent.replace(/[^\d-]/g, '_') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

$('tTemiz').onclick = async () => {
  const btn = $('tTemiz'); if (btn.disabled || !confirm('30 günden eski trafik kayıtları silinsin mi?')) return;
  btn.disabled = true; $('tMsg').textContent = 'Siliniyor…'; $('tMsg').className = 'alt';
  try {
    const { data, error } = await sb.rpc('event_temizle', { p_gun: 30 });
    if(error) throw error;
    if(!Number.isInteger(data)||data<0)throw new Error('Silinen kayıt sayısı doğrulanamadı.');
    await T.yukle();
    $('tMsg').textContent = data + ' eski kayıt silindi.';
  } catch(e) { $('tMsg').textContent = 'Silinemedi: ' + tHata(e); $('tMsg').className='alt err'; }
  finally { btn.disabled = false; }
};

/* ---------- iletişim ---------- */
const I = { yuk: false };

function iYaz(metin, tur) {
  const k = $('iKayit');
  const d = document.createElement('div');
  if (tur) d.className = tur;
  d.textContent = metin;
  k.appendChild(d);
  k.scrollTop = k.scrollHeight;
}

async function iCek() {
  if (!oturum) return;
  try {
    const { data: s } = await sb.auth.getSession();
    const jwt = s?.session?.access_token;
    if (!jwt) throw new Error('oturum yok');
    const r = await fetch('/api/ayar', { headers: { Authorization: 'Bearer ' + jwt } });
    const j = await r.json();
    if (!r.ok) throw new Error(j.hata || ('HTTP ' + r.status));
    if (j && j.wa) {
      $('iWa').value = j.wa;
      $('iTg').value = j.tg;
      $('iDurum').textContent = 'Son değişiklik: ' + new Date(j.guncel).toLocaleString('tr-TR') + (j.guncelleyen ? ' · ' + j.guncelleyen : '');
    } else {
      $('iDurum').textContent = 'Kayıt yok. Değerleri girip dene.';
    }
  } catch (e) {
    $('iDurum').textContent = 'Ayar okunamadı: ' + e.message;
  }
}

async function iGonder(kuru) {
  if (I.yuk) return;
  const wa = $('iWa').value.replace(/[^\d]/g, '');
  const tg = $('iTg').value.trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
  if (!/^[1-9]\d{9,14}$/.test(wa)) { $('iDurum').textContent = 'WhatsApp: ülke kodlu, 0 ile başlamayan 10-15 hane.'; return; }
  if (!/^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(tg)) { $('iDurum').textContent = 'Telegram kullanıcı adı geçersiz.'; return; }
  if (!kuru && !confirm('Tüm site güncellenecek ve canlıya alınacak. Devam?')) return;

  I.yuk = true;
  $('iKaydet').disabled = true;
  $('iDene').disabled = true;
  $('iKayit').innerHTML = '';
  $('iDurum').textContent = kuru ? 'Deneniyor…' : 'Uygulanıyor…';

  try {
    const { data: s } = await sb.auth.getSession();
    const jwt = s?.session?.access_token;
    if (!jwt) throw new Error('oturum yok');
    const r = await fetch('/api/ayar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + jwt },
      body: JSON.stringify({ wa, tg, kuru })
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.hata || ('HTTP ' + r.status));
    (j.dosyalar || []).forEach(d => iYaz('· ' + d.yol + ' · ' + d.adet));
    iYaz((kuru ? 'DENEME: ' : 'TAMAM: ') + j.toplam + ' değişiklik / ' + j.dosyaSayisi + ' dosya' + (j.commit ? ' · commit ' + j.commit.slice(0, 7) : ''));
    $('iDurum').textContent = kuru ? 'Deneme bitti, henüz commit yok.' : 'Kaydedildi. Vercel ~1 dakika içinde yayına alır.';
    if (!kuru) iCek();
  } catch (e) {
    $('iDurum').textContent = 'Hata: ' + e.message;
  } finally {
    I.yuk = false;
    $('iKaydet').disabled = false;
    $('iDene').disabled = false;
  }
}

$('iKaydet').onclick = () => iGonder(false);
$('iDene').onclick = () => iGonder(true);

/* Mevcut dosyaları silme ve üzerine yazma, referans ve yedek doğrulamasına kadar kapalı. */
