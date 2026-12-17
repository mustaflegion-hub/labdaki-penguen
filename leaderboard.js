// =========================================================
// FIREBASE AYARLARI (Gerçek Firebase bilgilerini buraya koy)
// =========================================================
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAsSFY9Y0WCaIOd0k8yBsR3LJzicATJUd4",
  authDomain: "penguen-oyun.firebaseapp.com",
  projectId: "penguen-oyun",
  storageBucket: "penguen-oyun.firebasestorage.app",
  messagingSenderId: "501116607947",
  appId: "1:501116607947:web:fd636d720b9ceb41b76a4e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
let db = null;
let firebaseAktif = false;

try {
  if (typeof firebase !== "undefined" && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("BURAYA_")) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    firebaseAktif = true;
  }
} catch (err) {
  console.warn("Firebase başlatılamadı, yerel test modu aktif:", err);
}

const YEREL_SKOR_ANAHTAR = "labdaki_penguen_skorlar_v1";
let tumSkorlar = [];
let aktifSkorZorluk = "zor";
let sonOyunBittiMi = false;
let aktifSonOlum = 0;
let aktifGizemliSon = false;
let aktifSonZorluk = "zor";
let buOyunKaydedildi = false;

// +18 ve Argo İsim Filtresi
const PARCA_YASAKLI = [
  "porno", "porn", "sex", "seks", "siki", "sike", "sikt", "siker", "sikim", "sikis",
  "yarrak", "yarak", "orospu", "kahpe", "fahise", "pezevenk", "piclik", "gavat",
  "amcik", "amcuk", "gotveren", "gotten", "gotluk", "ibne", "pusht", "pust",
  "dalyarak", "tasak", "tassak", "sakso", "vajina", "penis", "dildo", "masturb",
  "bosal", "azgin", "escort", "eskort", "hentai", "nsfw", "xxx", "kaltak",
  "kerhane", "surtuk", "yavsak", "serefsiz", "haysiyetsiz", "amkodum", "amkoyim",
  "fuck", "bitch", "dick", "cock", "pussy", "whore", "slut", "cunt", "boobs",
  "nude", "anal", "milf", "bdsm", "fap", "cumshot", "blowjob", "handjob"
];

const TAM_YASAKLI = [
  "am", "amk", "aq", "amq", "oc", "pic", "sik", "got", "mk", "mq",
  "sg", "skm", "31", "69", "cum", "ass", "tit", "tits", "fuk", "fck", "18+", "+18"
];

function metniNormalizeEt(metin) {
  return metin
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
    .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e")
    .replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t")
    .replace(/@/g, "a").replace(/\$/g, "s");
}

function isimUygunMu(hamIsim) {
  const isim = hamIsim.trim();
  if (isim.length < 2 || isim.length > 18) {
    return { uygun: false, mesaj: "❌ İsim 2 ile 18 karakter arasında olmalı." };
  }
  if (!/^[a-zA-ZçğıöşüÇĞİÖŞÜ0-9 _-]+$/.test(isim)) {
    return { uygun: false, mesaj: "❌ Sadece harf, sayı, boşluk, _ ve - kullanabilirsin." };
  }

  const hamKucuk = isim.toLocaleLowerCase("tr-TR");
  if (hamKucuk.includes("+18") || hamKucuk.includes("18+")) {
    return { uygun: false, mesaj: "🚫 +18 veya uygunsuz isim giremezsin!" };
  }

  const norm = metniNormalizeEt(isim);
  const birlesik = norm.replace(/[^a-z0-9]/g, "");
  const tekil = birlesik.replace(/(.)\1+/g, "$1");
  const kelimeler = norm.split(/[^a-z0-9+]+/).filter(Boolean);

  for (const k of kelimeler) {
    const kTekil = k.replace(/(.)\1+/g, "$1");
    if (TAM_YASAKLI.includes(k) || TAM_YASAKLI.includes(kTekil)) {
      return { uygun: false, mesaj: "🚫 +18 veya uygunsuz isim giremezsin!" };
    }
  }
  if (TAM_YASAKLI.includes(birlesik) || TAM_YASAKLI.includes(tekil)) {
    return { uygun: false, mesaj: "🚫 +18 veya uygunsuz isim giremezsin!" };
  }
  for (const yasak of PARCA_YASAKLI) {
    if (birlesik.includes(yasak) || tekil.includes(yasak)) {
      return { uygun: false, mesaj: "🚫 +18 veya uygunsuz isim giremezsin!" };
    }
  }

  return { uygun: true, isim };
}

function isimAnahtari(isim) {
  return metniNormalizeEt(isim.trim()).replace(/[^a-z0-9]/g, "");
}

function htmlGuvenli(metin) {
  return String(metin)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function yerelSkorlariOku() {
  try {
    return JSON.parse(localStorage.getItem(YEREL_SKOR_ANAHTAR) || "[]");
  } catch (e) {
    return [];
  }
}

function skorlariSirala(liste) {
  return liste.slice().sort((a, b) => {
    if (a.olum !== b.olum) return a.olum - b.olum;
    return (a.tarihMs || 0) - (b.tarihMs || 0);
  });
}

function zorlukGosterim(mod) {
  if (mod === "kolay") return { ad: "KOLAY", renk: "#4ade80" };
  if (mod === "normal") return { ad: "NORMAL", renk: "#facc15" };
  return { ad: "ZOR", renk: "#f87171" };
}

function sekmeGorunumGuncelle() {
  const harita = { kolay: "tabKolay", normal: "tabNormal", zor: "tabZor" };
  Object.keys(harita).forEach((m) => {
    const btn = document.getElementById(harita[m]);
    if (btn) btn.classList.toggle("aktif", m === aktifSkorZorluk);
  });
}

// Oyun bittiğinde zorluk + istatistik + skor kayıt alanını aç
const _orijinalSeviyeSonuGoster = window.seviyeSonuGoster;
window.seviyeSonuGoster = function (ozelBaslik = null, ozelMesaj = null, sonrakiGizle = false) {
  _orijinalSeviyeSonuGoster(ozelBaslik, ozelMesaj, sonrakiGizle);

  sonOyunBittiMi = Boolean(sonrakiGizle);
  const skorAlani = document.getElementById("oyunSonuSkorAlani");
  const sonSkorBtn = document.getElementById("sonSkorTablosuBtn");

  if (sonOyunBittiMi) {
    aktifSonOlum = typeof olumSayisi !== "undefined" ? olumSayisi : 0;
    aktifGizemliSon = typeof gizemliTasAlindi !== "undefined" ? Boolean(gizemliTasAlindi) : false;
    aktifSonZorluk = window.seciliZorluk || "zor";
    buOyunKaydedildi = false;

    const zBilgi = zorlukGosterim(aktifSonZorluk);
    const zEl = document.getElementById("sonZorlukDurum");
    if (zEl) {
      zEl.innerText = zBilgi.ad;
      zEl.style.color = zBilgi.renk;
    }

    document.getElementById("sonOlumSayisi").innerText = aktifSonOlum;
    const gizemliEl = document.getElementById("sonGizemliDurum");
    if (aktifGizemliSon) {
      gizemliEl.innerText = "YAPILDI 💎";
      gizemliEl.style.color = "#c084fc";
    } else {
      gizemliEl.innerText = "YAPILMADI ❌";
      gizemliEl.style.color = "#94a3b8";
    }

    const input = document.getElementById("oyuncuIsimInput");
    const btn = document.getElementById("skorKaydetBtn");
    const durum = document.getElementById("skorKayitDurum");
    input.value = "";
    input.disabled = false;
    btn.disabled = false;
    btn.innerText = "KAYDET";
    durum.innerText = "";

    skorAlani.classList.remove("gizli");
    sonSkorBtn.classList.remove("gizli");
  } else {
    skorAlani.classList.add("gizli");
    sonSkorBtn.classList.add("gizli");
  }
};

window.tekrarOynaTiklandi = function () {
  if (sonOyunBittiMi) {
    oyunuBaslat(window.seciliZorluk || "zor");
  } else {
    seviyeyiYukle(mevcutSeviye, false, false);
  }
};

window.skoruKaydet = async function () {
  if (buOyunKaydedildi) return;

  const input = document.getElementById("oyuncuIsimInput");
  const btn = document.getElementById("skorKaydetBtn");
  const durum = document.getElementById("skorKayitDurum");

  const kontrol = isimUygunMu(input.value);
  if (!kontrol.uygun) {
    durum.style.color = "#f87171";
    durum.innerText = kontrol.mesaj;
    return;
  }

  const temizIsim = kontrol.isim;
  const anahtar = isimAnahtari(temizIsim);
  if (!anahtar) {
    durum.style.color = "#f87171";
    durum.innerText = "❌ Geçerli harf veya sayı içeren bir isim yaz.";
    return;
  }

  const zorluk = aktifSonZorluk || window.seciliZorluk || "zor";
  const docId = `${zorluk}_${anahtar}`;

  btn.disabled = true;
  durum.style.color = "#7dd3fc";
  durum.innerText = "⏳ Kontrol ediliyor ve kaydediliyor...";

  const kayit = {
    isim: temizIsim,
    anahtar: anahtar,
    zorluk: zorluk,
    olum: aktifSonOlum,
    gizemliSon: aktifGizemliSon,
    tarihMs: Date.now()
  };

  try {
    if (firebaseAktif && db) {
      const ref = db.collection("skorlar").doc(docId);
      await db.runTransaction(async (tx) => {
        const mevcut = await tx.get(ref);
        if (mevcut.exists) {
          throw new Error("ISIM_ALINMIS");
        }
        tx.set(ref, kayit);
      });
    } else {
      const mevcutlar = yerelSkorlariOku();
      if (mevcutlar.some((s) => (s.zorluk || "zor") === zorluk && s.anahtar === anahtar)) {
        throw new Error("ISIM_ALINMIS");
      }
      mevcutlar.push(kayit);
      localStorage.setItem(YEREL_SKOR_ANAHTAR, JSON.stringify(mevcutlar));
    }

    buOyunKaydedildi = true;
    input.disabled = true;
    btn.innerText = "KAYDEDİLDİ ✅";
    durum.style.color = "#4ade80";
    durum.innerText = `✅ Tebrikler "${temizIsim}"! Skorun ${zorlukGosterim(zorluk).ad} tablosuna eklendi.`;
  } catch (err) {
    btn.disabled = false;
    durum.style.color = "#f87171";
    if (err.message === "ISIM_ALINMIS") {
      durum.innerText = `⚠️ "${temizIsim}" ismi bu modda daha önce alınmış! Başka bir isim dene.`;
    } else {
      console.error("Skor kayıt hatası:", err);
      durum.innerText = "❌ Kayıt sırasında bağlantı hatası oluştu. Firebase kurallarını kontrol et.";
    }
  }
};

window.skorZorlukSec = function (mod) {
  if (mod !== "kolay" && mod !== "normal" && mod !== "zor") return;
  aktifSkorZorluk = mod;
  sekmeGorunumGuncelle();
  skorTablosuFiltrele();
};

window.skorTablosuAc = function (mod = null) {
  if (mod === "kolay" || mod === "normal" || mod === "zor") {
    aktifSkorZorluk = mod;
  } else if (sonOyunBittiMi) {
    aktifSkorZorluk = aktifSonZorluk || "zor";
  }
  sekmeGorunumGuncelle();
  document.getElementById("skorTablosuModal").classList.remove("gizli");
  document.getElementById("skorAramaInput").value = "";
  skorTablosuYukle();
};

window.skorTablosuKapat = function () {
  document.getElementById("skorTablosuModal").classList.add("gizli");
};

window.skorTablosuYukle = async function () {
  const govde = document.getElementById("skorTabloGovde");
  const modBilgi = document.getElementById("skorModBilgi");
  govde.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:24px; color:#94a3b8;">⏳ Skorlar yükleniyor...</td></tr>';

  if (!firebaseAktif) {
    modBilgi.innerText = "ℹ️ Firebase ayarları henüz girilmediği için yerel test kayıtları gösteriliyor.";
    modBilgi.classList.remove("gizli");
    tumSkorlar = skorlariSirala(
      yerelSkorlariOku().map((s) => Object.assign({}, s, { zorluk: s.zorluk || "zor" }))
    );
    skorTablosuFiltrele();
    return;
  }

  modBilgi.classList.add("gizli");
  try {
    const snap = await db.collection("skorlar").orderBy("olum", "asc").limit(300).get();
    const liste = [];
    snap.forEach((doc) => {
      const veri = doc.data();
      veri.zorluk = veri.zorluk || "zor";
      liste.push(veri);
    });
    tumSkorlar = skorlariSirala(liste);
    skorTablosuFiltrele();
  } catch (err) {
    console.error("Skor tablosu yükleme hatası:", err);
    govde.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:24px; color:#f87171;">❌ Skor tablosu yüklenemedi. Firebase ayarlarını kontrol et.</td></tr>';
  }
};

window.skorTablosuFiltrele = function () {
  const modaGore = tumSkorlar.filter((s) => (s.zorluk || "zor") === aktifSkorZorluk);
  const aranan = metniNormalizeEt(document.getElementById("skorAramaInput").value.trim());
  if (!aranan) {
    skorTablosuCiz(modaGore, modaGore, false);
    return;
  }
  const filtrelenmis = modaGore.filter((s) =>
    metniNormalizeEt(s.isim || "").includes(aranan)
  );
  skorTablosuCiz(filtrelenmis, modaGore, true);
};

function skorTablosuCiz(liste, modListesi, aramaliMi = false) {
  const govde = document.getElementById("skorTabloGovde");
  const modAd = zorlukGosterim(aktifSkorZorluk).ad;

  if (!liste || liste.length === 0) {
    govde.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:26px; color:#94a3b8;">${
      aramaliMi
        ? "🔍 Aranan isimle eşleşen oyuncu bulunamadı."
        : `${modAd} modunda henüz skor kaydedilmemiş. İlk bitiren sen ol!`
    }</td></tr>`;
    return;
  }

  govde.innerHTML = liste.map((s) => {
    const gercekSira = modListesi.indexOf(s) + 1;
    const madalya = gercekSira === 1 ? "🥇" : (gercekSira === 2 ? "🥈" : (gercekSira === 3 ? "🥉" : `#${gercekSira}`));
    const gizemliHtml = s.gizemliSon
      ? '<span class="rozet-gizemli">💎 Yapıldı</span>'
      : '<span class="rozet-normal">❌ Yapılmadı</span>';

    return `<tr>
      <td style="font-weight:bold; color:#fde047;">${madalya}</td>
      <td style="font-weight:bold; color:#ffffff;">${htmlGuvenli(s.isim)}</td>
      <td style="color:#f87171; font-weight:bold;">💀 ${Number(s.olum) || 0}</td>
      <td>${gizemliHtml}</td>
    </tr>`;
  }).join("");
}

["oyuncuIsimInput", "skorAramaInput"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (id === "oyuncuIsimInput" && e.key === "Enter") {
        skoruKaydet();
      }
    });
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") skorTablosuKapat();
});
