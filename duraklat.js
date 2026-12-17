// =========================================================
// ESC DURAKLATMA EKRANI VE SİTE GENELİ SES KONTROLÜ
// =========================================================
(function () {
  const SES_ANAHTAR = "labdaki_penguen_ses_v1";
  let genelSes = 1;
  try {
    const kayitli = parseFloat(localStorage.getItem(SES_ANAHTAR));
    if (!Number.isNaN(kayitli)) genelSes = Math.max(0, Math.min(1, kayitli));
  } catch (_) {}

  let oyunDuraklatildi = false;
  let masterGain = null;

  // Web Audio API ses efektlerini (sesEfekti) otomatik genel ses düğümüne yönlendir
  if (typeof AudioNode !== "undefined" && AudioNode.prototype.connect) {
    const _orijinalConnect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (hedef, ...ek) {
      if (
        typeof audioCtx !== "undefined" &&
        audioCtx &&
        hedef === audioCtx.destination &&
        this !== masterGain
      ) {
        if (!masterGain || masterGain.context !== audioCtx) {
          masterGain = audioCtx.createGain();
          masterGain.gain.value = genelSes;
          _orijinalConnect.call(masterGain, audioCtx.destination);
        }
        return _orijinalConnect.call(this, masterGain, ...ek);
      }
      return _orijinalConnect.call(this, hedef, ...ek);
    };
  }

  // Tüm site seslerini (müzikler, videolar, efektler) tek yerden güncelle
  function sesleriUygula(yeniDeger) {
    genelSes = Math.max(0, Math.min(1, Number(yeniDeger)));
    try { localStorage.setItem(SES_ANAHTAR, String(genelSes)); } catch (_) {}

    const yuzde = Math.round(genelSes * 100);
    const ikon = yuzde === 0 ? "🔇" : (yuzde < 50 ? "🔉" : "🔊");

    if (typeof girisMuzik !== "undefined" && girisMuzik) {
      girisMuzik.volume = 0.4 * genelSes;
    }
    if (typeof menuMuzik !== "undefined" && menuMuzik) {
      menuMuzik.volume = 0.4 * genelSes;
    }
    if (typeof seviyeMuzik !== "undefined" && seviyeMuzik) {
      seviyeMuzik.volume = 0.35 * genelSes;
    }
    if (typeof videoPlayer !== "undefined" && videoPlayer) {
      videoPlayer.volume = genelSes;
    }
    if (typeof bossVideoPlayer !== "undefined" && bossVideoPlayer) {
      bossVideoPlayer.volume = genelSes;
    }
    if (masterGain) {
      masterGain.gain.value = genelSes;
    }

    // Tüm ses çubuklarını ve yüzdeleri senkronize et
    document.querySelectorAll(".genel-ses-slider").forEach((el) => {
      el.value = String(yuzde);
    });
    document.querySelectorAll(".genel-ses-yuzde").forEach((el) => {
      el.innerText = `${ikon} %${yuzde}`;
    });
    const menuSesBtn = document.getElementById("menuSesToggleBtn");
    if (menuSesBtn) menuSesBtn.innerText = `${ikon} %${yuzde}`;
  }

  // Yeni seviye müziği başladığında da güncel genel ses seviyesini uygula
  if (typeof seviyeMuzigiCal === "function") {
    const _oncekiMuzikCal = seviyeMuzigiCal;
    seviyeMuzigiCal = function (yol) {
      _oncekiMuzikCal(yol);
      if (typeof seviyeMuzik !== "undefined" && seviyeMuzik) {
        seviyeMuzik.volume = 0.35 * genelSes;
      }
    };
  }

  // Duraklatıldığında oyun fiziğini ve zamanlayıcıları dondur
  if (typeof guncelle === "function") {
    const _oncekiGuncelle = guncelle;
    guncelle = function () {
      if (oyunDuraklatildi) return;
      _oncekiGuncelle();
    };
  }

  // CSS stilleri
  const stil = document.createElement("style");
  stil.textContent = `
    #duraklatModal {
      position: fixed; inset: 0;
      background: rgba(5, 10, 24, 0.84);
      backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center;
      z-index: 70; padding: 16px;
    }
    .duraklat-kart {
      width: min(440px, 92vw);
      background: linear-gradient(180deg, #0f172a 0%, #090f1d 100%);
      border: 2px solid #38bdf8; border-radius: 18px;
      padding: 24px 22px; text-align: center;
      box-shadow: 0 0 36px rgba(56, 189, 248, 0.38);
    }
    .duraklat-kart h2 {
      font-size: clamp(24px, 5vw, 32px); color: #bae6fd;
      text-shadow: 0 3px 0 #0c4a6e; margin-bottom: 16px;
    }
    .ses-kontrol-kutu {
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(125, 211, 252, 0.45);
      border-radius: 12px; padding: 12px 14px; margin-bottom: 16px;
    }
    .ses-baslik-satir {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 16px; color: #e0f2fe; margin-bottom: 8px;
    }
    .genel-ses-slider {
      width: 100%; accent-color: #38bdf8; cursor: pointer; height: 8px;
    }
    .duraklat-butonlar {
      display: flex; flex-direction: column; gap: 10px;
    }
    .duraklat-butonlar .buz-btn {
      min-width: 100%; margin: 0; padding: 11px 18px; font-size: 18px;
    }
    #menuSesKutusu {
      position: fixed; top: 18px; left: 20px; z-index: 12;
      display: flex; align-items: center; gap: 8px;
      background: rgba(15, 23, 42, 0.82);
      border: 2px solid #38bdf8; border-radius: 10px;
      padding: 7px 12px; backdrop-filter: blur(4px);
    }
    #menuSesToggleBtn {
      background: none; border: none; color: #e0f2fe;
      font-family: inherit; font-size: 15px; font-weight: bold;
      cursor: pointer; white-space: nowrap;
    }
    #menuSesKutusu .genel-ses-slider { width: 110px; }
    @media (max-width: 640px) {
      #menuSesKutusu { top: 12px; left: 12px; padding: 6px 8px; }
      #menuSesKutusu .genel-ses-slider { width: 78px; }
    }
  `;
  document.head.appendChild(stil);

  // Menü ekranları için sol üst genel ses çubuğu
  const menuSesKutusu = document.createElement("div");
  menuSesKutusu.id = "menuSesKutusu";
  menuSesKutusu.innerHTML = `
    <button id="menuSesToggleBtn" type="button" title="Sesi Aç / Kapat">🔊 %100</button>
    <input type="range" class="genel-ses-slider" min="0" max="100" value="100" aria-label="Genel Ses Seviyesi">
  `;
  document.body.appendChild(menuSesKutusu);

  // Oyun içi ESC Duraklatma Modalı
  const duraklatModal = document.createElement("div");
  duraklatModal.id = "duraklatModal";
  duraklatModal.className = "gizli";
  duraklatModal.innerHTML = `
    <div class="duraklat-kart">
      <h2>⏸ OYUN DURAKLATILDI</h2>
      <div class="ses-kontrol-kutu">
        <div class="ses-baslik-satir">
          <span>Genel Ses Seviyesi</span>
          <strong class="genel-ses-yuzde">🔊 %100</strong>
        </div>
        <input type="range" class="genel-ses-slider" min="0" max="100" value="100" aria-label="Genel Ses Seviyesi">
      </div>
      <div class="duraklat-butonlar">
        <button class="buz-btn" type="button" onclick="duraklatKapat()">▶ DEVAM ET</button>
        <button class="buz-btn ikincil" type="button" onclick="duraklatBolumYenile()">🔄 BÖLÜMÜ YENİDEN BAŞLAT</button>
        <button class="buz-btn ikincil" type="button" onclick="duraklatAnaMenuyeDon()">🏠 ANA MENÜYE DÖN</button>
      </div>
    </div>
  `;
  document.body.appendChild(duraklatModal);

  // HUD içine Duraklat butonu ekle (mobil ve fare için)
  const hudButonlar = document.querySelector(".hud-butonlar");
  if (hudButonlar) {
    const pauseBtn = document.createElement("button");
    pauseBtn.className = "kucuk-btn";
    pauseBtn.type = "button";
    pauseBtn.innerText = "⏸ [ESC]";
    pauseBtn.onclick = () => window.duraklatAcKapat();
    hudButonlar.insertBefore(pauseBtn, hudButonlar.firstChild);
  }

  // Slider ve susturma etkileşimleri
  let oncekiSes = genelSes > 0 ? genelSes : 0.7;
  document.querySelectorAll(".genel-ses-slider").forEach((slider) => {
    slider.addEventListener("input", (e) => {
      const val = Number(e.target.value) / 100;
      if (val > 0) oncekiSes = val;
      sesleriUygula(val);
      if (
        val > 0 &&
        typeof baslangicEkrani !== "undefined" &&
        !baslangicEkrani.classList.contains("gizli") &&
        typeof girisMuzigiBaslat === "function"
      ) {
        girisMuzigiBaslat();
      }
    });
  });

  document.getElementById("menuSesToggleBtn").addEventListener("click", (e) => {
    e.stopPropagation();
    if (genelSes > 0) {
      oncekiSes = genelSes;
      sesleriUygula(0);
    } else {
      sesleriUygula(oncekiSes || 0.7);
    }
  });

  function tuslariTemizle() {
    if (typeof tuslar !== "undefined" && tuslar) {
      Object.keys(tuslar).forEach((k) => { tuslar[k] = false; });
    }
    if (typeof ziplamaBasildi !== "undefined") ziplamaBasildi = false;
  }

  window.duraklatAc = function () {
    if (typeof oyunAktif === "undefined" || !oyunAktif) return;
    if (typeof seviyeBitti !== "undefined" && seviyeBitti) return;
    if (typeof videoOynuyor !== "undefined" && videoOynuyor) return;
    oyunDuraklatildi = true;
    tuslariTemizle();
    duraklatModal.classList.remove("gizli");
  };

  window.duraklatKapat = function () {
    oyunDuraklatildi = false;
    tuslariTemizle();
    duraklatModal.classList.add("gizli");
  };

  window.duraklatAcKapat = function () {
    if (oyunDuraklatildi) window.duraklatKapat();
    else window.duraklatAc();
  };

  window.duraklatBolumYenile = function () {
    window.duraklatKapat();
    if (typeof seviyeyiYukle === "function" && typeof mevcutSeviye !== "undefined") {
      seviyeyiYukle(mevcutSeviye, false, true, false);
    }
  };

  window.duraklatAnaMenuyeDon = function () {
    window.duraklatKapat();
    if (typeof window.menuyeDon === "function") {
      window.menuyeDon();
    }
  };

  // Oyun başlarken veya menüye dönerken duraklatma ekranını kapat
  if (typeof window.oyunuBaslat === "function") {
    const _oncekiBaslat = window.oyunuBaslat;
    window.oyunuBaslat = function (...args) {
      window.duraklatKapat();
      _oncekiBaslat.apply(this, args);
      sesleriUygula(genelSes);
    };
  }
  if (typeof window.menuyeDon === "function") {
    const _oncekiMenu = window.menuyeDon;
    window.menuyeDon = function (...args) {
      window.duraklatKapat();
      _oncekiMenu.apply(this, args);
      sesleriUygula(genelSes);
    };
  }

  // ESC tuşu yakalama (capture fazında çalışır, duraklatılmışken oyun tuşlarını kilitler)
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        const skorModal = document.getElementById("skorTablosuModal");
        if (skorModal && !skorModal.classList.contains("gizli")) return;

        if (
          typeof oyunAktif !== "undefined" &&
          oyunAktif &&
          !(typeof seviyeBitti !== "undefined" && seviyeBitti) &&
          !(typeof videoOynuyor !== "undefined" && videoOynuyor)
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.duraklatAcKapat();
        }
        return;
      }

      if (oyunDuraklatildi) {
        e.stopImmediatePropagation();
      }
    },
    true
  );

  // Açılışta kayıtlı ses seviyesini uygula
  sesleriUygula(genelSes);
})();
