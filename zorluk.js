// ==========================================
// ZORLUK MODLARI (KOLAY / NORMAL / ZOR)
// ==========================================
window.seciliZorluk = "zor";

function zorlukAyarlari(idx) {
  const mod = window.seciliZorluk || "zor";
  const veri = SEVIYELER[idx];
  const ayar = {
    harita: veri.harita,
    rakipCan: veri.rakipCan || 1,
    duvarHiz: veri.duvarHiz || 0,
    sarkitAralik: veri.sarkitAralik || 137,
    sarkitW: 24,
    sarkitH: 44,
    sarkitVy: idx === 3 ? 6.5 : 5.5,
    boss3AtSayac: 120,
    boss3KartopuHiz: 6.8
  };

  if (mod === "normal") {
    if (veri.haritaNormal) ayar.harita = veri.haritaNormal;
    if (idx === 2) {
      ayar.duvarHiz = 1.7;
      ayar.sarkitW = 32;
      ayar.sarkitH = 58;
      ayar.sarkitVy = 6.0;
      ayar.rakipCan = 8;
      ayar.boss3AtSayac = 180;
    } else if (idx === 3) {
      ayar.duvarHiz = 2.6;
      ayar.sarkitAralik = (veri.sarkitAralik || 77) + 60;
    }
  } else if (mod === "kolay") {
    if (veri.haritaKolay) ayar.harita = veri.haritaKolay;
    if (idx === 1) {
      ayar.rakipCan = 2;
    } else if (idx === 2) {
      ayar.duvarHiz = 1.3;
      ayar.sarkitAralik = (veri.sarkitAralik || 137) + 120;
      ayar.sarkitVy = 3.8;
      ayar.rakipCan = 4;
      ayar.boss3AtSayac = 210;
      ayar.boss3KartopuHiz = 4.6;
    } else if (idx === 3) {
      ayar.duvarHiz = 2.0;
      ayar.sarkitAralik = (veri.sarkitAralik || 77) + 120;
      ayar.sarkitVy = 4.5;
    }
  }
  return ayar;
}

// HUD üzerindeki zorluk etiketini güncelle
const _zorlukOncekiUi = uiGuncelle;
uiGuncelle = function () {
  _zorlukOncekiUi();
  const zEl = document.getElementById("zorlukGostergesi");
  if (zEl) {
    const mod = window.seciliZorluk || "zor";
    if (mod === "kolay") {
      zEl.innerText = "KOLAY";
      zEl.style.color = "#4ade80";
    } else if (mod === "normal") {
      zEl.innerText = "NORMAL";
      zEl.style.color = "#facc15";
    } else {
      zEl.innerText = "ZOR";
      zEl.style.color = "#f87171";
    }
  }
};

// 4. bölüm ve sonrasında F (Parry) basınca kask/miğfer kaybolmasın
const _zorlukOncekiCiz = ciz;
ciz = function () {
  const yedekParry = resimler["penguen_parry"];
  if (migferAlindi && oyuncu.parrySuresi > 0) {
    resimler["penguen_parry"] = null;
  }
  _zorlukOncekiCiz();
  resimler["penguen_parry"] = yedekParry;
};

// Zorluk seçerek oyunu başlat
const _zorlukOncekiBaslat = window.oyunuBaslat;
window.oyunuBaslat = function (mod) {
  if (mod === "kolay" || mod === "normal" || mod === "zor") {
    window.seciliZorluk = mod;
  }
  const zEkrani = document.getElementById("zorlukEkrani");
  if (zEkrani) zEkrani.classList.add("gizli");
  _zorlukOncekiBaslat();
};

// Seçili zorluğun parkurunu ve düşman ayarlarını yükle
seviyeyiYukle = function (index, tamamenSifirla = false, olumdenYeniden = false, kahvedenBasla = false) {
  haritaOverlayKapat();
  mevcutSeviye = index;
  seviyeBitti = false;
  seviyeOldurulenRakip = 0;
  seviye2KalkanAlindi = false;
  seviye2HaritaAlindi = false;
  bossArenada = Boolean(kahvedenBasla);
  bildirimMetni = "";
  bildirimSuresi = 0;
  ekranSallanti = 0;
  document.getElementById("seviyeSonuEkrani").classList.add("gizli");

  const veri = SEVIYELER[index];
  const ayar = zorlukAyarlari(index);
  const harita = ayar.harita;

  sarkitSayac = ayar.sarkitAralik;
  engelSayac = kahvedenBasla ? 0 : (veri.engelSure || 0);
  duvarAktif = kahvedenBasla ? false : Boolean(veri.duvarHiz && !veri.engelSure);
  duvarX = 0;

  bloklar = [];
  sahteBloklar = [];
  buzEngeller = [];
  magaraGirisi = null;
  rakipler = [];
  finalBoss = null;
  bossOlumPikselleri = [];
  esyalar = [];
  mermiler = [];
  sarkitlar = [];
  karDalgalari = [];
  isinlar = [];
  ejderhalar = [];
  sokDalgalari = [];
  haritaGenislik = harita[0].length * KARE;

  if (tamamenSifirla) {
    oyuncu.maxCan = 3;
    oyuncu.can = 3;
    oyuncu.maxZirh = 0;
    oyuncu.zirh = 0;
    seviyeBasiMaxZirh = 0;
    seviyeBasiMaxCan = 3;
    seviye4OnKahveMaxCan = 5;
    ayakkabiAlindi = false;
    kalkanAlindi = false;
    haritaAlindi = false;
    migferAlindi = false;
    gizemliTasAlindi = false;
    kilicAlindi = false;
    kahveAlindi = false;
    kahveHakki = 0;
    bossGirisIzlendi = false;
    oyuncu.ziplama = -12.8;
    oyuncu.hiz = 4.1;
  } else if (kahvedenBasla) {
    kahveAlindi = false;
    kahveHakki = 0;
    oyuncu.maxCan = seviye4OnKahveMaxCan;
    oyuncu.can = oyuncu.maxCan;
    oyuncu.zirh = oyuncu.maxZirh;
    bildirimMetni = "☕ Kahveni tazele ve Boss odasına tekrar gir!";
    bildirimSuresi = 180;
  } else if (olumdenYeniden) {
    oyuncu.maxCan = seviyeBasiMaxCan;
    oyuncu.can = oyuncu.maxCan;
    oyuncu.maxZirh = seviyeBasiMaxZirh;
    oyuncu.zirh = oyuncu.maxZirh;
    if (index === 1) {
      haritaAlindi = false;
      kalkanAlindi = false;
      oyuncu.hiz = 4.1;
    }
    if (index === 2) {
      migferAlindi = false;
    }
    if (index === 3) {
      kilicAlindi = false;
      kahveAlindi = false;
      kahveHakki = 0;
    }
  } else {
    seviyeBasiMaxZirh = oyuncu.maxZirh;
    seviyeBasiMaxCan = oyuncu.maxCan;
    if (index === 3 && !kahveAlindi) {
      seviye4OnKahveMaxCan = oyuncu.maxCan;
    }
  }

  oyuncu.vx = 0;
  oyuncu.vy = 0;
  oyuncu.dokunulmazlik = 0;
  oyuncu.kafaVurusKilidi = false;
  oyuncu.parrySuresi = 0;
  oyuncu.parryBekleme = 0;
  oyuncu.yon = 1;
  geriTepmeSuresi = 0;
  ziplamaBasildi = false;
  yuruSesSayac = 0;

  let kahveX = null;
  let kahveY = null;

  for (let s = 0; s < harita.length; s++) {
    for (let k = 0; k < harita[s].length; k++) {
      const ch = harita[s][k];
      const x = k * KARE;
      const y = s * KARE;
      if (ch === "#") {
        const ustteBlokVar = s > 0 && (harita[s - 1][k] === "#" || harita[s - 1][k] === "G");
        bloklar.push({ x, y, w: KARE, h: KARE, karli: !ustteBlokVar });
      }
      if (ch === "G") {
        const ustteBlokVar = s > 0 && (harita[s - 1][k] === "#" || harita[s - 1][k] === "G");
        sahteBloklar.push({ x, y, w: KARE, h: KARE, karli: !ustteBlokVar });
      }
      if (ch === "I" && !kahvedenBasla) {
        buzEngeller.push({ x, y, w: KARE, h: KARE });
      }
      if (ch === "T" && !gizemliTasAlindi) {
        esyalar.push({ tur: "gizemli_tas", x: x + 2, y: y + 2, w: 44, h: 44, alindi: false, salinim: 0 });
      }
      if (ch === "K" && !kilicAlindi) {
        esyalar.push({ tur: "kilic", x: x + 2, y: y - 4, w: 48, h: 48, alindi: false, salinim: 0 });
      }
      if (ch === "C") {
        kahveX = x;
        kahveY = y;
        if (!kahveAlindi) {
          esyalar.push({ tur: "kahve", x: x + 2, y: y + 4, w: 44, h: 44, alindi: false, salinim: 0 });
        }
      }
      if (ch === "M") {
        magaraGirisi = { x: x - 18, y: y + KARE - 146, w: 112, h: 146 };
      }
      if (ch === "P") {
        baslangicX = x;
        baslangicY = y + KARE - oyuncu.h;
        oyuncu.x = baslangicX;
        oyuncu.y = baslangicY;
      }
      if (ch === "E") {
        const rakipH = 80;
        rakipler.push({
          tur: "normal",
          x, y: y + KARE - rakipH, w: 56, h: rakipH,
          vx: 0, vy: 0, hiz: index === 0 ? 1.7 : 1.95,
          yon: -1, yerde: false, hayatta: true, animSayac: 0,
          hp: ayar.rakipCan, maxHp: ayar.rakipCan, hasarSuresi: 0,
          ziplamaSayac: index === 1 ? 120 + (rakipler.length * 60) : 0
        });
      }
      if (ch === "B") {
        const bossH = 100;
        rakipler.push({
          tur: "boss3",
          x, y: y + KARE - bossH, w: 70, h: bossH,
          vx: 0, vy: 0, hiz: 0.45,
          yon: -1, yerde: false, hayatta: true, animSayac: 0,
          hp: ayar.rakipCan, maxHp: ayar.rakipCan, hasarSuresi: 0,
          atSayac: ayar.boss3AtSayac, atAnimSuresi: 0
        });
      }
      if (ch === "F") {
        const fW = 152;
        const fH = 204;
        const tabanY = y + KARE - fH;
        finalBoss = {
          x, y: tabanY, tabanY, w: fW, h: fH,
          yon: -1, kalp: 3, maxKalp: 3, phase: 1,
          phaseSuresi: 2400, phaseMaxSure: 2400,
          durum: "bekle", durumSayac: 100, ziplaBekleme: 0,
          aktifSaldiri: null, sonSaldiri: null, son10Uyarildi: false,
          yorgunSayac: 0, parlamaSayac: 0,
          olumSayac: 0, olumMaxSure: 240, olumKare: "boss_final_dur",
          aktif: true
        };
      }
    }
  }

  if (kahvedenBasla && kahveX !== null) {
    oyuncu.x = kahveX - 72;
    oyuncu.y = kahveY + KARE - oyuncu.h;
    baslangicX = oyuncu.x;
    baslangicY = oyuncu.y;
    kameraX = Math.max(0, Math.min(oyuncu.x - SANAL_W * 0.45, haritaGenislik - SANAL_W));
  } else {
    kameraX = veri.gizliSolSinir ? veri.gizliSolSinir * KARE : 0;
  }

  uiGuncelle();

  if (veri.bossOdasi && !olumdenYeniden) {
    if (gizemliTasAlindi) {
      bossVideolariBaslat(
        ["video/boss_giris.mp4", "video/boss_tas.mp4", "video/oyun_sonu.mp4"],
        () => {
          if (finalBoss) finalBoss.kalp = 0;
          seviyeSonuGoster(
            "💎 GİZLİ SON: OYUN BİTTİ!",
            `Gizemli Taş'ın gücüyle Final Boss tek seferde yenildi!\nToplam Ölüm Sayın: ${olumSayisi}`,
            true
          );
        }
      );
    } else if (!bossGirisIzlendi) {
      bossGirisIzlendi = true;
      bossVideolariBaslat(["video/boss_giris.mp4"], () => {
        seviyeMuzigiCal(veri.muzik);
      });
    } else {
      seviyeMuzigiCal(veri.muzik);
    }
  } else {
    seviyeMuzigiCal(veri.muzik);
  }
};

// Kolay ve Normal modda Final Boss tüm aşamalarda 1 vurur
bossHasarMiktari = function () {
  if (!finalBoss) return 1;
  if (window.seciliZorluk !== "zor") return 1;
  if (finalBoss.phase >= 3) return 2.5;
  if (finalBoss.phase === 2) return 2;
  return 1;
};

// Sarkıt vurduğunda geri itme olmaması için geriItme parametresi eklendi
hasarAl = function (cukuraDustu = false, rakipX = null, miktar = 1, geriItme = true) {
  sesEfekti("hasar_alma");

  let kalan = Math.round(miktar * 2);
  while (kalan > 0) {
    if (oyuncu.zirh >= 0.5) {
      oyuncu.zirh = Math.max(0, Math.round((oyuncu.zirh - 0.5) * 2) / 2);
    } else {
      oyuncu.can = Math.max(0, Math.round((oyuncu.can - 0.5) * 2) / 2);
    }
    kalan--;
  }

  hasarEfektSuresi = 18;
  oyuncu.kafaVurusKilidi = false;
  uiGuncelle();

  if (oyuncu.can <= 0) {
    olumSayisi++;
    if (mevcutSeviye === 4) {
      seviyeyiYukle(3, false, false, true);
    } else {
      seviyeyiYukle(mevcutSeviye, false, true, false);
    }
    return;
  }

  if (cukuraDustu) {
    const veri = SEVIYELER[mevcutSeviye];
    const ayar = zorlukAyarlari(mevcutSeviye);
    oyuncu.x = baslangicX;
    oyuncu.y = baslangicY;
    oyuncu.vx = 0;
    oyuncu.vy = 0;
    oyuncu.dokunulmazlik = 70;
    bossArenada = false;
    duvarX = 0;
    sarkitSayac = ayar.sarkitAralik;
    sarkitlar = [];
    mermiler = [];
    karDalgalari = [];
    isinlar = [];
    ejderhalar = [];
    sokDalgalari = [];
    bossOlumPikselleri = [];

    if (veri.engelSure && !kilicAlindi) {
      engelSayac = veri.engelSure;
      duvarAktif = false;
      buzEngeller = [];
      for (let s = 0; s < ayar.harita.length; s++) {
        for (let k = 0; k < ayar.harita[s].length; k++) {
          if (ayar.harita[s][k] === "I") {
            buzEngeller.push({ x: k * KARE, y: s * KARE, w: KARE, h: KARE });
          }
        }
      }
    } else if (veri.duvarHiz) {
      engelSayac = 0;
      buzEngeller = [];
      duvarAktif = true;
    }

    kameraX = veri.gizliSolSinir ? veri.gizliSolSinir * KARE : 0;
  } else {
    oyuncu.dokunulmazlik = 75;
    if (geriItme) {
      geriTepmeSuresi = 18;
      const itmeYonu = rakipX !== null && oyuncu.x < rakipX ? -1 : 1;
      oyuncu.vx = itmeYonu * 7.5;
      oyuncu.vy = -6.5;
    }
  }
};

// Final Boss zorluk kuralları
finalBossGuncelle = function () {
  if (!finalBoss || !finalBoss.aktif) return;

  const mod = window.seciliZorluk || "zor";

  if (finalBoss.durum === "oluyor") {
    finalBoss.olumSayac++;
    for (let p of bossOlumPikselleri) {
      if (finalBoss.olumSayac >= p.gecikme && p.alpha > 0) {
        p.salinim += 0.09;
        p.x += p.vx + Math.sin(p.salinim) * 0.55;
        p.y += p.vy;
        p.vy -= 0.015;
        p.alpha = Math.max(0, p.alpha - p.solmaHizi);
      }
    }
    if (finalBoss.olumSayac >= finalBoss.olumMaxSure) {
      finalBoss.aktif = false;
      bossOlumPikselleri = [];
      bossVideolariBaslat(["video/oyun_sonu.mp4"], () => {
        seviyeSonuGoster(
          "🏆 TEBRİKLER! OYUN BİTTİ!",
          `Final Boss'u yenerek laboratuvar macerasını tamamladın!\nToplam Ölüm Sayın: ${olumSayisi}`,
          true
        );
      });
    }
    return;
  }

  finalBoss.yon = oyuncu.x < finalBoss.x ? -1 : 1;
  const p = finalBoss.phase;

  if (finalBoss.ziplaBekleme > 0) finalBoss.ziplaBekleme--;

  if (finalBoss.durum === "zipla_yukari") {
    finalBoss.phaseSuresi = Math.max(1, finalBoss.phaseSuresi - 1);
    finalBoss.y -= 16;
    if (finalBoss.y <= finalBoss.tabanY - 230) {
      finalBoss.y = finalBoss.tabanY - 230;
      finalBoss.durum = "zipla_hava";
      finalBoss.durumSayac = 16;
    }
    return;
  }
  if (finalBoss.durum === "zipla_hava") {
    finalBoss.phaseSuresi = Math.max(1, finalBoss.phaseSuresi - 1);
    finalBoss.durumSayac--;
    if (finalBoss.durumSayac <= 0) finalBoss.durum = "zipla_asagi";
    return;
  }
  if (finalBoss.durum === "zipla_asagi") {
    finalBoss.phaseSuresi = Math.max(1, finalBoss.phaseSuresi - 1);
    finalBoss.y += 32;
    if (finalBoss.y >= finalBoss.tabanY) {
      finalBoss.y = finalBoss.tabanY;
      ekranSallanti = 34;
      sesEfekti("boss_bumm");
      sokDalgalari.push({
        merkezX: finalBoss.x + finalBoss.w / 2,
        yaricap: 24, hiz: 11.5, kalinlik: 54,
        parrylendi: false, vurdu: false, aktif: true
      });
      finalBoss.ziplaBekleme = 300;
      finalBoss.durum = "saldiri_bitis";
      finalBoss.durumSayac = 28;
    }
    return;
  }

  if (finalBoss.durum !== "yorgun") {
    finalBoss.phaseSuresi--;

    const son10SnEjderhaModu = p === 3 && mod !== "kolay" && finalBoss.phaseSuresi <= 600 && finalBoss.phaseSuresi > 0;
    if (son10SnEjderhaModu && !finalBoss.son10Uyarildi) {
      finalBoss.son10Uyarildi = true;
      finalBoss.durumSayac = 12;
      bildirimMetni = mod === "normal"
        ? "🐉 SON 10 SANİYE! TEKLİ IŞINLARDAN KAÇ!"
        : "🐉 SON 10 SANİYE! EJDERHA IŞIN YAĞMURU!";
      bildirimSuresi = 180;
    }

    if (finalBoss.phaseSuresi <= 0) {
      finalBoss.durum = "yorgun";
      finalBoss.aktifSaldiri = null;
      finalBoss.yorgunSayac = 300;
      finalBoss.parlamaSayac = 0;
      bildirimMetni = kilicAlindi
        ? "⚡ BOSS YORULDU! 5 SANİYE İÇİNDE VUR! (⚔️ 1 KALP)"
        : "⚡ BOSS YORULDU! 5 SANİYE İÇİNDE VUR! (Kılıçsız: 0.5 Kalp)";
      bildirimSuresi = 260;
      return;
    }

    if (son10SnEjderhaModu) {
      finalBoss.aktifSaldiri = "isin";
      if (mod === "normal") {
        // Normal mod: 1 ışın kendini gösterir (~0.9 sn), patladığı anda sıradaki gelir
        const uyaridaVar = ejderhalar.some(e => e.faz === "uyari");
        if (!uyaridaVar) {
          rastgeleEjderhaOlustur();
          const sonEj = ejderhalar[ejderhalar.length - 1];
          if (sonEj) {
            sonEj.sayac = 55;
            sonEj.maxSayac = 55;
            sonEj.aktifSure = 15;
          }
        }
      } else {
        finalBoss.durumSayac--;
        if (finalBoss.durumSayac <= 0) {
          rastgeleEjderhaOlustur();
          if (Math.random() < 0.45) rastgeleEjderhaOlustur();
          finalBoss.durumSayac = 26;
        }
      }
    } else {
      finalBoss.durumSayac--;
      if (finalBoss.durum === "bekle" && finalBoss.durumSayac <= 0) {
        let secim;
        if (p === 3 && mod !== "kolay" && finalBoss.ziplaBekleme <= 0 && finalBoss.sonSaldiri !== "zipla_vur") {
          secim = "zipla_vur";
        } else {
          const secenekler = p === 3
            ? (mod === "kolay" ? ["sarkit", "dalga", "isin_topu"] : ["sarkit", "dalga", "isin_topu", "isin"])
            : (p === 2 ? ["sarkit", "dalga", "kartopu", "isin"] : ["sarkit", "dalga", "kartopu"]);

          secim = secenekler[Math.floor(Math.random() * secenekler.length)];
          if (secim === finalBoss.sonSaldiri && Math.random() < 0.75) {
            secim = secenekler[(secenekler.indexOf(secim) + 1) % secenekler.length];
          }
        }

        finalBoss.sonSaldiri = secim;
        finalBoss.aktifSaldiri = secim;

        if (secim === "zipla_vur") {
          finalBoss.durum = "zipla_yukari";
          sesEfekti("boss_zipla");
          return;
        }

        finalBoss.durum = "hazirlik";
        finalBoss.durumSayac = p === 3 ? (mod === "kolay" ? 26 : 18) : (p === 2 ? 26 : 36);
        sesEfekti("boss_saldiri");
      } else if (finalBoss.durum === "hazirlik" && finalBoss.durumSayac <= 0) {
        if (finalBoss.aktifSaldiri === "sarkit") {
          const sW = p === 3 ? (mod === "normal" ? 64 : 98) : (p === 2 ? 82 : 64);
          const sH = p === 3 ? (mod === "normal" ? 118 : 172) : (p === 2 ? 146 : 118);
          const vy = p === 3 ? (mod === "normal" ? 6.2 : 9.8) : (p === 2 ? 8.4 : 6.6);
          const maxVy = (p === 3 && mod === "normal") ? 8.5 : 14.5;
          sarkitlar.push({
            x: Math.max(KARE + 10, Math.min(oyuncu.x + oyuncu.w / 2 - sW / 2, SANAL_W - KARE - sW - 10)),
            y: KARE, w: sW, h: sH, vy, maxVy, siyah: true, aktif: true
          });
          sesEfekti("sarkit_dus");
        } else if (finalBoss.aktifSaldiri === "dalga") {
          const yon = finalBoss.yon;
          const dW = p === 3 ? 156 : (p === 2 ? 132 : 110);
          const dH = p === 3 ? 112 : (p === 2 ? 98 : 82);
          const vx = p === 3 ? 10.2 : (p === 2 ? 8.8 : 7.3);
          karDalgalari.push({
            x: yon < 0 ? finalBoss.x - dW + 10 : finalBoss.x + finalBoss.w - 10,
            y: finalBoss.tabanY + finalBoss.h - dH,
            w: dW, h: dH, vx: yon * vx, anim: 0, aktif: true
          });
          sesEfekti("kar_dalgasi_ses");
        } else if (finalBoss.aktifSaldiri === "kartopu") {
          const yon = finalBoss.yon;
          const kBoyut = p === 2 ? 88 : 72;
          const vx = p === 2 ? 9.2 : 7.6;
          mermiler.push({
            x: yon < 0 ? finalBoss.x - kBoyut : finalBoss.x + finalBoss.w,
            y: finalBoss.tabanY + finalBoss.h - kBoyut - 24,
            w: kBoyut, h: kBoyut, vx: yon * vx, tur: "buyuk_kartopu", buyuk: true, aci: 0, aktif: true
          });
          sesEfekti("kartopu_at");
        } else if (finalBoss.aktifSaldiri === "isin_topu") {
          const yon = finalBoss.yon;
          const kBoyut = 104;
          mermiler.push({
            x: yon < 0 ? finalBoss.x - kBoyut : finalBoss.x + finalBoss.w,
            y: finalBoss.tabanY + finalBoss.h - kBoyut - 26,
            w: kBoyut, h: kBoyut, vx: yon * 11.2, tur: "isin_topu", buyuk: true, aci: 0, aktif: true
          });
          sesEfekti("isin_topu_at");
        } else if (finalBoss.aktifSaldiri === "isin") {
          if (p === 3) {
            if (mod === "normal") {
              isinOlustur(true, 42, 55, 15); // Tekli ışın, hızlandırılmış (~0.9 sn uyarı)
            } else if (mod === "zor") {
              isinOlustur(true, 42, 22, 12);
              isinOlustur(true, 38, 28, 12);
            }
          } else {
            isinOlustur(false, 72, mod === "zor" ? 52 : 75, 28);
          }
          sesEfekti("isin_uyari");
        }

        finalBoss.durum = "saldiri_bitis";
        finalBoss.durumSayac = p === 3 ? (mod === "kolay" ? 22 : 16) : (p === 2 ? 22 : 32);
      } else if (finalBoss.durum === "saldiri_bitis" && finalBoss.durumSayac <= 0) {
        finalBoss.durum = "bekle";
        finalBoss.aktifSaldiri = null;
        const p3Ekstra = mod === "kolay" ? 30 : 0;
        finalBoss.durumSayac = p === 3
          ? (24 + p3Ekstra + Math.floor(Math.random() * 15))
          : (p === 2 ? (62 + Math.floor(Math.random() * 28)) : (130 + Math.floor(Math.random() * 40)));
      }
    }
  } else {
    finalBoss.yorgunSayac--;
    finalBoss.parlamaSayac++;
    if (finalBoss.yorgunSayac <= 0) {
      finalBoss.durum = "bekle";
      finalBoss.durumSayac = p === 3 ? (mod === "kolay" ? 58 : 28) : (p === 2 ? 55 : 75);
      finalBoss.phaseSuresi = 1200;
      finalBoss.son10Uyarildi = false;
      bildirimMetni = "⚠️ Boss toparlandı! Tekrar yorulmasını bekle!";
      bildirimSuresi = 140;
    }
  }

  if (carpisma(oyuncu, finalBoss)) {
    if (finalBoss.durum === "yorgun") {
      const vurusHasari = kilicAlindi ? 1 : 0.5;
      finalBoss.kalp = Math.max(0, Math.round((finalBoss.kalp - vurusHasari) * 10) / 10);
      sesEfekti("boss_vurus");
      ekranSallanti = 16;

      oyuncu.dokunulmazlik = 80;
      geriTepmeSuresi = 30;
      oyuncu.vx = -13.0;
      oyuncu.vy = -8.8;

      sarkitlar = [];
      mermiler = [];
      karDalgalari = [];
      isinlar = [];
      ejderhalar = [];
      sokDalgalari = [];

      if (finalBoss.kalp <= 0) {
        finalBoss.durum = "oluyor";
        finalBoss.olumSayac = 0;
        finalBoss.olumMaxSure = 240;
        finalBoss.y = finalBoss.tabanY;
        finalBoss.olumKare = resimHazir("boss_final_yorul")
          ? "boss_final_yorul"
          : (resimHazir("boss_final_p3_dur") ? "boss_final_p3_dur" : "boss_final_dur");

        seviyeMuzigiDurdur();
        sesEfekti("boss_dagil");
        ekranSallanti = 24;
        bossOlumPikselleriOlustur(finalBoss, finalBoss.olumKare);
        bildirimMetni = "✨ FİNAL BOSS YENİLDİ!";
        bildirimSuresi = 210;
      } else {
        const yeniPhase = finalBoss.kalp > 2 ? 1 : (finalBoss.kalp > 1 ? 2 : 3);
        const phaseDegisti = yeniPhase !== finalBoss.phase;
        finalBoss.phase = yeniPhase;
        finalBoss.durum = "bekle";
        finalBoss.aktifSaldiri = null;
        finalBoss.son10Uyarildi = false;

        if (yeniPhase === 1) {
          finalBoss.phaseSuresi = 1800;
          finalBoss.phaseMaxSure = 1800;
          finalBoss.durumSayac = 80;
          bildirimMetni = "⚔️ Yarım kalp gitti! Boss tekrar saldırıyor!";
          bildirimSuresi = 180;
        } else if (yeniPhase === 2) {
          finalBoss.phaseSuresi = phaseDegisti ? 2700 : 1800;
          finalBoss.phaseMaxSure = finalBoss.phaseSuresi;
          finalBoss.durumSayac = 85;
          bildirimMetni = phaseDegisti
            ? (mod === "zor" ? "🔥 PHASE 2! HASARLAR 2 CAN + IŞIN SKİLİ AÇILDI!" : "🔥 PHASE 2! IŞIN SKİLİ AÇILDI!")
            : "⚔️ Yarım kalp gitti! Phase 2 devam ediyor!";
          bildirimSuresi = 210;
        } else {
          finalBoss.phaseSuresi = phaseDegisti ? 2700 : 1800;
          finalBoss.phaseMaxSure = finalBoss.phaseSuresi;
          finalBoss.durumSayac = mod === "kolay" ? 80 : 50;
          finalBoss.ziplaBekleme = 80;
          if (phaseDegisti) seviyeMuzigiCal("audio/muzik_boss3.mp3");
          bildirimMetni = phaseDegisti
            ? (mod === "kolay"
                ? "💀 PHASE 3 (FİNAL)! IŞIN TOPU AÇILDI!"
                : (mod === "normal"
                    ? "💀 PHASE 3 (FİNAL)! IŞIN TOPU + ŞOK DALGASI!"
                    : "💀 PHASE 3 (FİNAL)! HASARLAR 2.5 CAN + IŞIN TOPU + ŞOK DALGASI!"))
            : "⚔️ Yarım kalp kaldı! Son bir gayret!";
          bildirimSuresi = 220;
        }
      }
    } else if (oyuncu.dokunulmazlik <= 0) {
      hasarAl(false, finalBoss.x, bossHasarMiktari());
    }
  }
};

// Oyun döngüsünde zorluk hızları, sarkıt geri itmesiz hasar ve 2. bölüm tek düşman ödülleri
guncelle = function () {
  if (seviyeBitti || videoOynuyor) return;

  if (oyuncu.dokunulmazlik > 0) oyuncu.dokunulmazlik--;
  if (geriTepmeSuresi > 0) geriTepmeSuresi--;
  if (hasarEfektSuresi > 0) hasarEfektSuresi--;
  if (parryEfektSuresi > 0) parryEfektSuresi--;
  if (iyilesEfektSuresi > 0) iyilesEfektSuresi--;
  if (bildirimSuresi > 0) bildirimSuresi--;
  if (ekranSallanti > 0) ekranSallanti--;

  if (oyuncu.parrySuresi > 0) {
    oyuncu.parrySuresi--;
    if (oyuncu.parrySuresi === 0) uiGuncelle();
  }
  if (oyuncu.parryBekleme > 0) {
    oyuncu.parryBekleme--;
    if (oyuncu.parryBekleme % 6 === 0 || oyuncu.parryBekleme === 0) uiGuncelle();
  }

  const seviyeVeri = SEVIYELER[mevcutSeviye];
  const ayar = zorlukAyarlari(mevcutSeviye);
  const mod = window.seciliZorluk || "zor";

  if (engelSayac > 0) {
    engelSayac--;
    if (engelSayac === 0) {
      buzEngeller = [];
      duvarAktif = Boolean(seviyeVeri.duvarHiz);
      duvarX = 0;
      sesEfekti("buz_kiril");
    }
  }

  if (geriTepmeSuresi <= 0 && !oyuncu.kafaVurusKilidi) {
    if (tuslar["ArrowRight"] || tuslar["KeyD"]) {
      oyuncu.vx = oyuncu.hiz;
      oyuncu.yon = 1;
      oyuncu.animSayac += 0.14;
    } else if (tuslar["ArrowLeft"] || tuslar["KeyA"]) {
      oyuncu.vx = -oyuncu.hiz;
      oyuncu.yon = -1;
      oyuncu.animSayac += 0.14;
    } else {
      oyuncu.vx = 0;
      oyuncu.animSayac = 0;
    }
  } else {
    oyuncu.vx *= 0.985;
  }

  if (oyuncu.yerde && Math.abs(oyuncu.vx) > 0.5 && geriTepmeSuresi <= 0) {
    yuruSesSayac++;
    if (yuruSesSayac >= 16) {
      sesEfekti("yuru");
      yuruSesSayac = 0;
    }
  } else {
    yuruSesSayac = 14;
  }

  const katilar = buzEngeller.length > 0 ? bloklar.concat(buzEngeller) : bloklar;

  oyuncu.x += oyuncu.vx;
  for (let b of katilar) {
    if (carpisma(oyuncu, b)) {
      if (oyuncu.vx > 0) oyuncu.x = b.x - oyuncu.w;
      if (oyuncu.vx < 0) oyuncu.x = b.x + b.w;
    }
  }

  if (ziplamaBasildi && oyuncu.yerde && !oyuncu.kafaVurusKilidi) {
    oyuncu.vy = oyuncu.ziplama;
    oyuncu.yerde = false;
    sesEfekti("zipla");
  }
  ziplamaBasildi = false;

  oyuncu.vy += 0.58;
  if (oyuncu.vy > 14) oyuncu.vy = 14;
  oyuncu.y += oyuncu.vy;
  oyuncu.yerde = false;

  for (let b of katilar) {
    if (carpisma(oyuncu, b)) {
      if (oyuncu.vy > 0) {
        oyuncu.y = b.y - oyuncu.h;
        oyuncu.vy = 0;
        oyuncu.yerde = true;
        if (oyuncu.kafaVurusKilidi) {
          oyuncu.kafaVurusKilidi = false;
          geriTepmeSuresi = 0;
          oyuncu.vx = 0;
        }
      } else if (oyuncu.vy < 0) {
        oyuncu.y = b.y + b.h;
        oyuncu.vy = 0;
      }
    }
  }

  if (oyuncu.y > SANAL_H + 80) {
    hasarAl(true);
    return;
  }

  if (finalBoss) {
    finalBossGuncelle();
    if (oyuncu.can <= 0 || seviyeBitti || videoOynuyor) return;
  }

  if (seviyeVeri.sarkitAktif || seviyeVeri.duvarHiz) {
    const arenaX = (seviyeVeri.bossArenaSutun || 92) * KARE;
    if (oyuncu.x >= arenaX) bossArenada = true;

    if (duvarAktif && engelSayac <= 0) {
      if (!bossArenada && duvarX + DUVAR_W < arenaX) {
        duvarX += ayar.duvarHiz || 2.2;
      }

      if (seviyeVeri.duvarSivri) {
        if (oyuncu.x < duvarX + DUVAR_W + 14) {
          hasarAl(true);
          return;
        }
      } else {
        if (oyuncu.x < duvarX + DUVAR_W) {
          oyuncu.x = duvarX + DUVAR_W;
          for (let b of bloklar) {
            if (carpisma(oyuncu, b)) {
              hasarAl(true);
              return;
            }
          }
        }
      }
    }

    if (seviyeVeri.sarkitAktif && !bossArenada && engelSayac <= 0) {
      sarkitSayac--;
      if (sarkitSayac <= 0) {
        sarkitSayac = ayar.sarkitAralik;
        sarkitlar.push({
          x: oyuncu.x + oyuncu.w / 2 - ayar.sarkitW / 2 + (oyuncu.vx * 10),
          y: -ayar.sarkitH,
          w: ayar.sarkitW,
          h: ayar.sarkitH,
          vy: ayar.sarkitVy,
          maxVy: mod === "kolay" ? 6.8 : (mod === "normal" && mevcutSeviye === 2 ? 11.0 : 10.5),
          ivme: mod === "kolay" ? 0.08 : 0.16,
          siyah: false,
          aktif: true
        });
      }
    }
  }

  for (let s of sarkitlar) {
    if (!s.aktif) continue;
    s.y += s.vy;
    const maxHiz = s.maxVy || (s.siyah ? 14.5 : 10.5);
    if (s.vy < maxHiz) s.vy += (s.ivme || 0.16);

    if (carpisma(oyuncu, s)) {
      s.aktif = false;
      if (oyuncu.parrySuresi > 0) {
        sesEfekti("parry_blok");
        parryEfektSuresi = 14;
      } else if (oyuncu.dokunulmazlik <= 0) {
        // Tüm zorluklarda sarkıt geri itmez (geriItme = false)
        hasarAl(false, s.x, s.siyah ? bossHasarMiktari() : 1, false);
        return;
      }
      continue;
    }

    for (let b of bloklar) {
      if (b.y > KARE && carpisma(s, b)) {
        s.aktif = false;
        break;
      }
    }
    if (s.y > SANAL_H + 60) s.aktif = false;
  }
  sarkitlar = sarkitlar.filter(s => s.aktif);

  for (let d of karDalgalari) {
    if (!d.aktif) continue;
    d.x += d.vx;
    d.anim += 0.25;

    const dalgaKutu = { x: d.x + 14, y: d.y + 18, w: d.w - 28, h: d.h - 18 };
    if (carpisma(oyuncu, dalgaKutu)) {
      d.aktif = false;
      if (oyuncu.dokunulmazlik <= 0) {
        hasarAl(false, d.x, bossHasarMiktari());
        return;
      }
      continue;
    }

    for (let b of bloklar) {
      if (carpisma(d, b)) {
        d.aktif = false;
        break;
      }
    }
    if (d.x < -180 || d.x > haritaGenislik + 180) d.aktif = false;
  }
  karDalgalari = karDalgalari.filter(d => d.aktif);

  for (let sd of sokDalgalari) {
    if (!sd.aktif) continue;
    sd.yaricap += sd.hiz;

    const oyuncuMerkezX = oyuncu.x + oyuncu.w / 2;
    const mesafeX = Math.abs(oyuncuMerkezX - sd.merkezX);
    const dalgaTemas = !sd.parrylendi && !sd.vurdu && Math.abs(mesafeX - sd.yaricap) < (sd.kalinlik / 2 + 18);

    if (dalgaTemas) {
      if (oyuncu.parrySuresi > 0) {
        sd.parrylendi = true;
        sesEfekti("parry_blok");
        parryEfektSuresi = 18;
      } else if (oyuncu.dokunulmazlik <= 0) {
        sd.vurdu = true;
        hasarAl(false, sd.merkezX, bossHasarMiktari());
        return;
      }
    }

    if (sd.yaricap > SANAL_W + 120) sd.aktif = false;
  }
  sokDalgalari = sokDalgalari.filter(sd => sd.aktif);

  const pxMerkez = oyuncu.x + oyuncu.w / 2;
  const pyMerkez = oyuncu.y + oyuncu.h / 2;
  for (let isin of isinlar) {
    if (!isin.aktif) continue;
    isin.sayac--;

    if (isin.faz === "uyari") {
      if (isin.sayac <= 0) {
        isin.faz = "aktif";
        isin.sayac = isin.aktifSure || 30;
        isin.maxSayac = isin.aktifSure || 30;
        sesEfekti("isin_patla");
      }
    } else if (isin.faz === "aktif") {
      const mesafe = noktaDogruMesafe(pxMerkez, pyMerkez, isin.x1, isin.y1, isin.x2, isin.y2);
      if (mesafe < isin.kalinlik * 0.36 + 10) {
        if (oyuncu.parrySuresi > 0) {
          sesEfekti("parry_blok");
          parryEfektSuresi = 14;
          oyuncu.dokunulmazlik = 35;
        } else if (oyuncu.dokunulmazlik <= 0) {
          hasarAl(false, (isin.x1 + isin.x2) / 2, bossHasarMiktari());
          return;
        }
      }
      if (isin.sayac <= 0) isin.aktif = false;
    }
  }
  isinlar = isinlar.filter(i => i.aktif);

  for (let ej of ejderhalar) {
    if (!ej.aktif) continue;
    ej.sayac--;

    if (ej.faz === "uyari") {
      if (ej.sayac <= 0) {
        ej.faz = "ates";
        ej.sayac = ej.aktifSure;
        ej.maxSayac = ej.aktifSure;
        sesEfekti("ejderha_ates");
      }
    } else if (ej.faz === "ates") {
      ej.geriTepme = Math.min(34, ej.geriTepme + 3.8);
      const ax = ej.x - Math.cos(ej.aci) * ej.geriTepme;
      const ay = ej.y - Math.sin(ej.aci) * ej.geriTepme;
      const bx = ax + Math.cos(ej.aci) * 1450;
      const by = ay + Math.sin(ej.aci) * 1450;

      const mesafe = noktaDogruMesafe(pxMerkez, pyMerkez, ax, ay, bx, by);
      if (mesafe < ej.kalinlik * 0.36 + 10) {
        if (oyuncu.parrySuresi > 0) {
          sesEfekti("parry_blok");
          parryEfektSuresi = 14;
          oyuncu.dokunulmazlik = 35;
        } else if (oyuncu.dokunulmazlik <= 0) {
          hasarAl(false, ax, bossHasarMiktari());
          return;
        }
      }
      if (ej.sayac <= 0) {
        ej.faz = "kaybol";
        ej.sayac = 12;
      }
    } else if (ej.faz === "kaybol") {
      ej.geriTepme += 2.6;
      if (ej.sayac <= 0) ej.aktif = false;
    }
  }
  ejderhalar = ejderhalar.filter(ej => ej.aktif);

  for (let i = 0; i < rakipler.length; i++) {
    for (let j = i + 1; j < rakipler.length; j++) {
      const r1 = rakipler[i];
      const r2 = rakipler[j];
      if (!r1.hayatta || !r2.hayatta) continue;
      if (Math.abs(r1.x - r2.x) < r1.w && Math.abs(r1.y - r2.y) < r1.h) {
        if (r1.x <= r2.x) { r1.x -= 1.2; r2.x += 1.2; }
        else { r1.x += 1.2; r2.x -= 1.2; }
      }
    }
  }

  for (let r of rakipler) {
    if (!r.hayatta) continue;
    if (r.hasarSuresi > 0) r.hasarSuresi--;
    if (r.atAnimSuresi > 0) r.atAnimSuresi--;

    const mesafe = oyuncu.x - r.x;
    let ucurumVar = false;

    if (r.tur === "boss3") {
      if (Math.abs(mesafe) < 820) {
        r.yon = mesafe > 0 ? 1 : -1;
        const hedefVx = Math.abs(mesafe) > 120 ? (mesafe > 0 ? r.hiz : -r.hiz) : 0;
        const onAyakX = hedefVx > 0 ? r.x + r.w + 4 : r.x - 4;
        ucurumVar = r.yerde && !noktadaBlokVarMi(onAyakX, r.y + r.h + 8);

        if (ucurumVar || r.hasarSuresi > 20) {
          r.vx = 0;
          r.animSayac = 0;
        } else {
          r.vx = hedefVx;
          if (Math.abs(r.vx) > 0.05) r.animSayac += 0.06;
        }

        r.atSayac--;
        if (r.atSayac <= 0) {
          r.atSayac = ayar.boss3AtSayac;
          r.atAnimSuresi = 24;
          const mermiYon = mesafe > 0 ? 1 : -1;
          mermiler.push({
            x: mermiYon > 0 ? r.x + r.w : r.x - 28,
            y: r.y + 34, w: 28, h: 28,
            vx: mermiYon * ayar.boss3KartopuHiz,
            tur: "kartopu", buyuk: false, aci: 0, aktif: true
          });
          sesEfekti("kartopu_at");
        }
      } else {
        r.vx = 0;
        r.animSayac = 0;
      }
    } else {
      if (r.hasarSuresi > 15) {
        r.vx *= 0.85;
        r.animSayac = 0;
      } else if (Math.abs(mesafe) < 560) {
        const hedefVx = mesafe > 0 ? r.hiz : -r.hiz;
        r.yon = mesafe > 0 ? 1 : -1;

        const onAyakX = hedefVx > 0 ? r.x + r.w + 4 : r.x - 4;
        ucurumVar = r.yerde && !noktadaBlokVarMi(onAyakX, r.y + r.h + 8);
        if (ucurumVar) {
          r.vx = 0;
          r.animSayac = 0;
        } else {
          r.vx = hedefVx;
          r.animSayac += 0.12;
        }

        if (mevcutSeviye === 1) {
          r.ziplamaSayac--;
          if (r.ziplamaSayac <= 0 && r.yerde && !ucurumVar) {
            r.vy = -7.2;
            r.yerde = false;
            r.ziplamaSayac = 180;
          }
        }
      } else {
        r.vx = 0;
        r.animSayac = 0;
      }
    }

    r.x += r.vx;
    for (let b of bloklar) {
      if (carpisma(r, b)) {
        if (r.vx > 0) r.x = b.x - r.w;
        if (r.vx < 0) r.x = b.x + b.w;
      }
    }

    r.vy += 0.58;
    r.y += r.vy;
    r.yerde = false;
    for (let b of bloklar) {
      if (carpisma(r, b)) {
        if (r.vy > 0) {
          r.y = b.y - r.h;
          r.vy = 0;
          r.yerde = true;
        }
      }
    }

    if (oyuncu.kafaVurusKilidi) continue;

    if (carpisma(oyuncu, r)) {
      const oncekiAlt = oyuncu.y + oyuncu.h - oyuncu.vy;
      const kafadanBasma = oyuncu.vy > 1.5 && oncekiAlt <= r.y + 34;

      if (kafadanBasma) {
        const geriYon = (oyuncu.x + oyuncu.w / 2) <= (r.x + r.w / 2) ? -1 : 1;

        oyuncu.y = r.y - oyuncu.h - 2;
        oyuncu.kafaVurusKilidi = true;
        oyuncu.dokunulmazlik = 35;
        geriTepmeSuresi = 45;
        oyuncu.vx = geriYon * 9.0;
        oyuncu.vy = -7.5;

        if (r.hasarSuresi <= 0) {
          r.hp--;
          r.hasarSuresi = 40;
          if (r.tur !== "boss3") r.vx = -geriYon * 4.5;
          sesEfekti("rakip_hasar");

          if (r.hp <= 0) {
            r.hayatta = false;
            seviyeOldurulenRakip++;

            if (mevcutSeviye === 0) {
              esyalar.push({ tur: "ayakkabi", x: r.x + 6, y: r.y + r.h - 46, w: 46, h: 46, alindi: false, salinim: 0 });
            } else if (mevcutSeviye === 1) {
              if (rakipler.length === 1) {
                esyalar.push({ tur: "kalkan", x: Math.max(KARE, r.x - 16), y: r.y + r.h - 46, w: 46, h: 46, alindi: false, salinim: 0 });
                esyalar.push({ tur: "harita", x: Math.min(haritaGenislik - KARE * 2, r.x + 36), y: r.y + r.h - 46, w: 46, h: 46, alindi: false, salinim: 0 });
              } else {
                const dusenTur = seviyeOldurulenRakip === 1 ? "kalkan" : "harita";
                esyalar.push({ tur: dusenTur, x: r.x + 6, y: r.y + r.h - 46, w: 46, h: 46, alindi: false, salinim: 0 });
              }
            } else if (mevcutSeviye === 2) {
              mermiler = [];
              esyalar.push({ tur: "migfer", x: r.x + 12, y: r.y + r.h - 48, w: 48, h: 48, alindi: false, salinim: 0 });
            }
          }
        }
      } else if (oyuncu.dokunulmazlik <= 0 && r.hasarSuresi <= 0) {
        hasarAl(false, r.x, 1);
        return;
      }
    }
  }

  for (let m of mermiler) {
    if (!m.aktif) continue;
    m.x += m.vx;
    m.aci = (m.aci || 0) + (m.vx > 0 ? 0.16 : -0.16);

    if (carpisma(oyuncu, m)) {
      m.aktif = false;
      if (oyuncu.parrySuresi > 0) {
        sesEfekti("parry_blok");
        parryEfektSuresi = 14;
      } else if (oyuncu.dokunulmazlik <= 0) {
        hasarAl(false, m.x, m.buyuk ? bossHasarMiktari() : 1);
        return;
      }
      continue;
    }

    for (let b of bloklar) {
      if (carpisma(m, b)) {
        m.aktif = false;
        break;
      }
    }
    if (m.x < -160 || m.x > haritaGenislik + 160) m.aktif = false;
  }
  mermiler = mermiler.filter(m => m.aktif);

  for (let e of esyalar) {
    if (e.alindi) continue;
    e.salinim += 0.08;
    if (carpisma(oyuncu, e)) {
      e.alindi = true;
      sesEfekti("esya");
      if (e.tur === "gizemli_tas") {
        gizemliTasAlindi = true;
        uiGuncelle();
      } else if (e.tur === "kilic") {
        kilicAlindi = true;
        uiGuncelle();
      } else if (e.tur === "kahve") {
        kahveAlindi = true;
        kahveHakki = 1;
        oyuncu.maxCan = seviye4OnKahveMaxCan + 2;
        oyuncu.can = oyuncu.maxCan;
        oyuncu.zirh = oyuncu.maxZirh;
        iyilesEfektSuresi = 20;
        bildirimMetni = "☕ Kahve Alındı! +2 Kalp & [E] ile 1 Kez Can Fulleyebilirsin!";
        bildirimSuresi = 220;
        uiGuncelle();
      } else if (e.tur === "ayakkabi") {
        ayakkabiAlindi = true;
        oyuncu.ziplama = -15.5;
        oyuncu.maxZirh += 1;
        oyuncu.zirh = oyuncu.maxZirh;
        uiGuncelle();
        seviyeSonuGoster();
      } else if (e.tur === "kalkan") {
        kalkanAlindi = true;
        oyuncu.maxZirh += 2;
        oyuncu.zirh = oyuncu.maxZirh;
        oyuncu.hiz = 4.7;
        seviye2KalkanAlindi = true;
        uiGuncelle();
        if (mevcutSeviye === 1 && seviye2KalkanAlindi && seviye2HaritaAlindi) {
          haritayiGosterVeGec(true);
        }
      } else if (e.tur === "harita") {
        haritaAlindi = true;
        seviye2HaritaAlindi = true;
        uiGuncelle();
        if (mevcutSeviye === 1 && seviye2KalkanAlindi && seviye2HaritaAlindi) {
          haritayiGosterVeGec(true);
        } else {
          haritayiGosterVeGec(false);
        }
      } else if (e.tur === "migfer") {
        migferAlindi = true;
        oyuncu.maxCan += 2;
        oyuncu.can += 2;
        uiGuncelle();
        seviyeSonuGoster();
      }
    }
  }

  if (magaraGirisi && carpisma(oyuncu, {
    x: magaraGirisi.x + 26, y: magaraGirisi.y + 30,
    w: magaraGirisi.w - 52, h: magaraGirisi.h - 30
  })) {
    seviyeSonuGoster();
    return;
  }

  if (seviyeVeri.bossOdasi) {
    kameraX = Math.max(0, (haritaGenislik - SANAL_W) / 2);
  } else {
    const gizliSinirX = seviyeVeri.gizliSolSinir ? seviyeVeri.gizliSolSinir * KARE : 0;
    const minKamera = oyuncu.x < gizliSinirX ? 0 : gizliSinirX;
    let hedefKamera = oyuncu.x - SANAL_W * 0.35;
    hedefKamera = Math.max(minKamera, Math.min(hedefKamera, haritaGenislik - SANAL_W));
    kameraX += (hedefKamera - kameraX) * 0.1;
  }

  for (let k of karlar) {
    k.y += k.hiz;
    k.x -= 0.35;
    if (k.y > SANAL_H) { k.y = 0; k.x = Math.random() * SANAL_W; }
    if (k.x < 0) k.x = SANAL_W;
  }
};
