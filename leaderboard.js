// =========================================================
// FIREBASE AYARLARI (Adım 3'te Firebase'den alıp buraya yapıştır)
// =========================================================
const firebaseConfig = {
  apiKey: "BURAYA_API_KEY",
  authDomain: "BURAYA_AUTH_DOMAIN",
  projectId: "BURAYA_PROJECT_ID",
  storageBucket: "BURAYA_STORAGE_BUCKET",
  messagingSenderId: "BURAYA_SENDER_ID",
  appId: "BURAYA_APP_ID"
};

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
let sonOyunBittiMi = false;
let aktifSonOlum = 0;
let aktifGizemliSon = false;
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
    if (a.olum !== b.olum) return a.olum - b.olum; // En az ölüm en üstte
    return (a.tarihMs || 0) - (b.tarihMs || 0);
  });
}

// game.js'teki seviyeSonuGoster fonksiyonunu genişlet (oyun bittiğinde istatistik + skor alanını açar)
const _orijinalSeviyeSonuGoster = window.seviyeSonuGoster;
window.seviyeSonuGoster = function (ozelBaslik = null, ozelMesaj = null, sonrakiGizle = false) {
  _orijinalSeviyeSonuGoster(ozelBaslik, ozelMesaj, sonrakiGizle);

  sonOyunBittiMi = Boolean(sonrakiGizle);
  const skorAlani = document.getElementById("oyunSonuSkorAlani");
  const sonSkorBtn = document.getElementById("sonSkorTablosuBtn");

  if (sonOyunBittiMi) {
    aktifSonOlum = typeof olumSayisi !== "undefined" ? olumSayisi : 0;
    aktifGizemliSon = typeof gizemliTasAlindi !== "undefined" ? Boolean(gizemliTasAlindi) : false;
    buOyunKaydedildi = false;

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
    oyunuBaslat();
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

  btn.disabled = true;
  durum.style.color = "#7dd3fc";
  durum.innerText = "⏳ Kontrol ediliyor ve kaydediliyor...";

  const kayit = {
    isim: temizIsim,
    anahtar: anahtar,
    olum: aktifSonOlum,
    gizemliSon: aktifGizemliSon,
    tarihMs: Date.now()
  };

  try {
    if (firebaseAktif && db) {
      const ref = db.collection("skorlar").doc(anahtar);
      await db.runTransaction(async (tx) => {
        const mevcut = await tx.get(ref);
        if (mevcut.exists) {
          throw new Error("ISIM_ALINMIS");
        }
        tx.set(ref, kayit);
      });
    } else {
      const mevcutlar = yerelSkorlariOku();
      if (mevcutlar.some((s) => s.anahtar === anahtar)) {
        throw new Error("ISIM_ALINMIS");
      }
      mevcutlar.push(kayit);
      localStorage.setItem(YEREL_SKOR_ANAHTAR, JSON.stringify(mevcutlar));
    }

    buOyunKaydedildi = true;
    input.disabled = true;
    btn.innerText = "KAYDEDİLDİ ✅";
    durum.style.color = "#4ade80";
    durum.innerText = `✅ Tebrikler "${temizIsim}"! Skorun tabloya eklendi.`;
  } catch (err) {
    btn.disabled = false;
    durum.style.color = "#f87171";
    if (err.message === "ISIM_ALINMIS") {
      durum.innerText = `⚠️ "${temizIsim}" ismi daha önce alınmış! Başka bir isim dene.`;
    } else {
      console.error("Skor kayıt hatası:", err);
      durum.innerText = "❌ Kayıt sırasında bağlantı hatası oluştu. Firebase kurallarını kontrol et.";
    }
  }
};

window.skorTablosuAc = function () {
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
    tumSkorlar = skorlariSirala(yerelSkorlariOku());
    skorTablosuCiz(tumSkorlar);
    return;
  }

  modBilgi.classList.add("gizli");
  try {
    const snap = await db.collection("skorlar").orderBy("olum", "asc").limit(200).get();
    const liste = [];
    snap.forEach((doc) => liste.push(doc.data()));
    tumSkorlar = skorlariSirala(liste);
    skorTablosuCiz(tumSkorlar);
  } catch (err) {
    console.error("Skor tablosu yükleme hatası:", err);
    govde.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:24px; color:#f87171;">❌ Skor tablosu yüklenemedi. Firebase ayarlarını kontrol et.</td></tr>';
  }
};

window.skorTablosuFiltrele = function () {
  const aranan = metniNormalizeEt(document.getElementById("skorAramaInput").value.trim());
  if (!aranan) {
    skorTablosuCiz(tumSkorlar);
    return;
  }
  const filtrelenmis = tumSkorlar.filter((s) =>
    metniNormalizeEt(s.isim || "").includes(aranan)
  );
  skorTablosuCiz(filtrelenmis, true);
};

function skorTablosuCiz(liste, aramaliMi = false) {
  const govde = document.getElementById("skorTabloGovde");
  if (!liste || liste.length === 0) {
    govde.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:26px; color:#94a3b8;">${
      aramaliMi ? "🔍 Aranan isimle eşleşen oyuncu bulunamadı." : "Henüz skor kaydedilmemiş. İlk bitiren sen ol!"
    }</td></tr>`;
    return;
  }

  govde.innerHTML = liste.map((s) => {
    const gercekSira = tumSkorlar.indexOf(s) + 1;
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

// Input kutularına yazı yazarken oyun tuşlarının (T, R, F, E, Space) tetiklenmesini engelle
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

// ESC tuşuyla skor tablosunu kapat
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") skorTablosuKapat();
});

