const canvas = document.getElementById("oyunCanvas");
const ctx = canvas.getContext("2d");

const SANAL_W = 1280;
const SANAL_H = 720;
const KARE = 48;

const YEREL_BUYUTME = 1.95;
const YEREL_AYAK_KAYDIRMA = 0.21;

let audioCtx = null;
let seviyeMuzik = null;
let mevcutMuzikYolu = "";

// Boss ara videoları kontrolü
const bossVideoEkrani = document.getElementById("bossVideoEkrani");
const bossVideoPlayer = document.getElementById("bossVideo");
let bossVideoKuyruk = [];
let bossVideoIndex = 0;
let bossVideoBitince = null;
let videoOynuyor = false;
let bossGirisIzlendi = false;

function bossVideolariBaslat(kuyruk, bitinceCallback) {
  seviyeMuzigiDurdur();
  videoOynuyor = true;
  bossVideoKuyruk = kuyruk;
  bossVideoIndex = 0;
  bossVideoBitince = bitinceCallback;
  bossVideoEkrani.classList.remove("gizli");
  siradakiBossVideosu();
}

function siradakiBossVideosu() {
  if (bossVideoIndex >= bossVideoKuyruk.length) {
    bossVideoBitir();
    return;
  }
  bossVideoPlayer.src = bossVideoKuyruk[bossVideoIndex];
  bossVideoPlayer.currentTime = 0;
  bossVideoPlayer.play().catch(() => {
    bossVideoIndex++;
    siradakiBossVideosu();
  });
}

bossVideoPlayer.addEventListener("ended", () => {
  if (!videoOynuyor) return;
  bossVideoIndex++;
  siradakiBossVideosu();
});

bossVideoPlayer.addEventListener("error", () => {
  if (!videoOynuyor) return;
  bossVideoIndex++;
  siradakiBossVideosu();
});

window.bossVideosunuGec = function () {
  if (!videoOynuyor) return;
  bossVideoPlayer.pause();
  bossVideoIndex++;
  siradakiBossVideosu();
};

function bossVideoBitir() {
  bossVideoPlayer.pause();
  bossVideoEkrani.classList.add("gizli");
  videoOynuyor = false;
  const cb = bossVideoBitince;
  bossVideoBitince = null;
  if (cb) cb();
}

function sesHazirla() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  if (oyunAktif && !videoOynuyor && seviyeMuzik && seviyeMuzik.paused && mevcutMuzikYolu) {
    seviyeMuzik.play().catch(() => {});
  }
}

function sesEfekti(tur) {
  sesHazirla();
  if (!audioCtx) return;

  const simdi = audioCtx.currentTime;

  if (tur === "zipla") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, simdi);
    osc.frequency.exponentialRampToValueAtTime(520, simdi + 0.14);
    gain.gain.setValueAtTime(0.16, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.15);
  } else if (tur === "yuru") {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1100 + Math.random() * 350, simdi);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.07, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.045);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(simdi);
  } else if (tur === "rakip_hasar") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(420, simdi);
    osc.frequency.exponentialRampToValueAtTime(110, simdi + 0.16);
    gain.gain.setValueAtTime(0.18, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.17);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.17);
  } else if (tur === "boss_vurus") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320, simdi);
    osc.frequency.exponentialRampToValueAtTime(65, simdi + 0.32);
    gain.gain.setValueAtTime(0.26, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.34);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.34);
  } else if (tur === "boss_dagil") {
    // Boss'un piksellere ayrılıp havaya dağılma sesi
    const bufferSize = Math.floor(audioCtx.sampleRate * 2.2);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      data[i] = (Math.random() * 2 - 1) * (1 - t) * (0.4 + 0.6 * Math.sin(t * Math.PI));
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, simdi);
    filter.frequency.exponentialRampToValueAtTime(1900, simdi + 2.1);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.24, simdi);
    nGain.gain.exponentialRampToValueAtTime(0.001, simdi + 2.2);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(simdi);

    const notalar = [392, 349.23, 311.13, 261.63, 196];
    notalar.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, simdi + i * 0.22);
      gain.gain.setValueAtTime(0.14, simdi + i * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, simdi + i * 0.22 + 0.45);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(simdi + i * 0.22);
      osc.stop(simdi + i * 0.22 + 0.48);
    });
  } else if (tur === "boss_saldiri") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160, simdi);
    osc.frequency.exponentialRampToValueAtTime(95, simdi + 0.16);
    gain.gain.setValueAtTime(0.14, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.18);
  } else if (tur === "sarkit_dus") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1450, simdi);
    osc.frequency.exponentialRampToValueAtTime(320, simdi + 0.28);
    gain.gain.setValueAtTime(0.15, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.3);
  } else if (tur === "kar_dalgasi_ses") {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.42);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(520, simdi);
    filter.frequency.exponentialRampToValueAtTime(140, simdi + 0.4);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.28, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.42);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(simdi);
  } else if (tur === "kartopu_at") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, simdi);
    osc.frequency.exponentialRampToValueAtTime(95, simdi + 0.2);
    gain.gain.setValueAtTime(0.22, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.22);
  } else if (tur === "isin_topu_at") {
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc1.type = "sawtooth";
    osc2.type = "square";
    osc1.frequency.setValueAtTime(980, simdi);
    osc1.frequency.exponentialRampToValueAtTime(210, simdi + 0.26);
    osc2.frequency.setValueAtTime(1420, simdi);
    osc2.frequency.exponentialRampToValueAtTime(360, simdi + 0.26);
    gain.gain.setValueAtTime(0.16, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.28);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);
    osc1.start(simdi);
    osc2.start(simdi);
    osc1.stop(simdi + 0.28);
    osc2.stop(simdi + 0.28);
  } else if (tur === "ejderha_sarj") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(220, simdi);
    osc.frequency.exponentialRampToValueAtTime(980, simdi + 0.22);
    gain.gain.setValueAtTime(0.1, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.24);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.24);
  } else if (tur === "ejderha_ates") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(860, simdi);
    osc.frequency.exponentialRampToValueAtTime(95, simdi + 0.22);
    gain.gain.setValueAtTime(0.22, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.24);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.24);
  } else if (tur === "kahve_ic") {
    const notalar = [440, 554.37, 659.25, 880];
    notalar.forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, simdi + i * 0.06);
      gain.gain.setValueAtTime(0.18, simdi + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, simdi + i * 0.06 + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(simdi + i * 0.06);
      osc.stop(simdi + i * 0.06 + 0.17);
    });
  } else if (tur === "boss_zipla") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(90, simdi);
    osc.frequency.exponentialRampToValueAtTime(290, simdi + 0.26);
    gain.gain.setValueAtTime(0.24, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.28);
  } else if (tur === "boss_bumm") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(135, simdi);
    osc.frequency.exponentialRampToValueAtTime(28, simdi + 0.5);
    gain.gain.setValueAtTime(0.34, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.52);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.52);

    const bufferSize = Math.floor(audioCtx.sampleRate * 0.35);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(650, simdi);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(0.24, simdi);
    nGain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.35);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(audioCtx.destination);
    noise.start(simdi);
  } else if (tur === "isin_uyari") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(380, simdi);
    osc.frequency.exponentialRampToValueAtTime(880, simdi + 0.24);
    gain.gain.setValueAtTime(0.09, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.26);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.26);
  } else if (tur === "isin_patla") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(760, simdi);
    osc.frequency.exponentialRampToValueAtTime(140, simdi + 0.18);
    gain.gain.setValueAtTime(0.22, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.2);
  } else if (tur === "hasar_alma") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170, simdi);
    osc.frequency.linearRampToValueAtTime(75, simdi + 0.24);
    gain.gain.setValueAtTime(0.2, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.25);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.25);
  } else if (tur === "parry_ac") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(480, simdi);
    osc.frequency.exponentialRampToValueAtTime(860, simdi + 0.1);
    gain.gain.setValueAtTime(0.14, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.12);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.12);
  } else if (tur === "parry_blok") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(980, simdi);
    osc.frequency.exponentialRampToValueAtTime(1520, simdi + 0.14);
    gain.gain.setValueAtTime(0.22, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(simdi);
    osc.stop(simdi + 0.18);
  } else if (tur === "buz_kiril") {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.22);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1800, simdi);
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.24, simdi);
    gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.22);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(simdi);
  } else if (tur === "esya") {
    const notalar = [523.25, 659.25, 783.99, 1046.5];
    notalar.forEach((frekans, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(frekans, simdi + i * 0.07);
      gain.gain.setValueAtTime(0.15, simdi + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, simdi + i * 0.07 + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(simdi + i * 0.07);
      osc.stop(simdi + i * 0.07 + 0.15);
    });
  }
}

function seviyeMuzigiCal(yol) {
  if (!yol) {
    seviyeMuzigiDurdur();
    return;
  }
  if (mevcutMuzikYolu === yol && seviyeMuzik) {
    if (seviyeMuzik.paused) seviyeMuzik.play().catch(() => {});
    return;
  }

  seviyeMuzigiDurdur();
  mevcutMuzikYolu = yol;

  const kok = yol.replace(/\.[^.]+$/, "");
  const trKok = kok.replace("muzik", "müzik");
  const boslukKok = kok.replace(/(\d+)$/, " $1");
  const trBoslukKok = trKok.replace(/(\d+)$/, " $1");

  const adaylar = [
    yol,
    kok + ".mp3.mp3",
    boslukKok + ".mp3",
    trKok + ".mp3",
    trBoslukKok + ".mp3",
    kok.replace("muzik", "Muzik") + ".mp3",
    kok + ".wav",
    kok + ".ogg",
    kok + ".m4a",
    kok + ".mpeg",
    kok + ".mp4"
  ];
  let deneme = 0;

  const yeniSes = new Audio();
  yeniSes.loop = true;
  yeniSes.volume = 0.35;
  yeniSes.onerror = () => {
    deneme++;
    if (deneme < adaylar.length && seviyeMuzik === yeniSes) {
      yeniSes.src = adaylar[deneme];
      yeniSes.play().catch(() => {});
    }
  };
  yeniSes.src = adaylar[0];
  seviyeMuzik = yeniSes;
  yeniSes.play().catch(() => {});
}

function seviyeMuzigiDurdur() {
  if (seviyeMuzik) {
    seviyeMuzik.onerror = null;
    seviyeMuzik.pause();
    seviyeMuzik.currentTime = 0;
    seviyeMuzik = null;
  }
  mevcutMuzikYolu = "";
}

const resimler = {};

function boslukKirp(img) {
   return { kaynak: img, kirpildi: false };
  try {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const cctx = c.getContext("2d");
    cctx.drawImage(img, 0, 0);
    const data = cctx.getImageData(0, 0, c.width, c.height).data;

    let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
    let dolu = false;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        if (data[(y * c.width + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          dolu = true;
        }
      }
    }
    if (!dolu) return { kaynak: img, kirpildi: false };

    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    const kirpilmis = document.createElement("canvas");
    kirpilmis.width = w;
    kirpilmis.height = h;
    kirpilmis.getContext("2d").drawImage(c, minX, minY, w, h, 0, 0, w, h);
    return { kaynak: kirpilmis, kirpildi: true };
  } catch (e) {
    return { kaynak: img, kirpildi: false };
  }
}

function resimYukle(isim, kirp = true) {
  const uzantilar = ["png", "jpg","jpeg", "webp"];
  let idx = 0;
  const img = new Image();
  img.onload = () => {
    resimler[isim] = kirp ? boslukKirp(img) : { kaynak: img, kirpildi: false };
  };
  img.onerror = () => {
    idx++;
    if (idx < uzantilar.length) {
      img.src = `img/${isim}.${uzantilar[idx]}`;
    }
  };
  img.src = `img/${isim}.${uzantilar[0]}`;
}

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    [
      "penguen_dur", "penguen_yuru1", "penguen_yuru2", "penguen_zipla",
      "penguen_ayakkabi_dur", "penguen_ayakkabi_yuru1", "penguen_ayakkabi_yuru2", "penguen_ayakkabi_zipla",
      "penguen_kalkan_dur", "penguen_kalkan_yuru1", "penguen_kalkan_yuru2", "penguen_kalkan_zipla",
      "penguen_migfer_dur", "penguen_migfer_yuru1", "penguen_migfer_yuru2", "penguen_migfer_zipla",
      "penguen_kilic_dur", "penguen_kilic_yuru1", "penguen_kilic_yuru2", "penguen_kilic_zipla",
      "penguen_parry",
      "rakip1_dur", "rakip1_yuru1", "rakip1_yuru2",
      "boss3_dur", "boss3_yuru1", "boss3_yuru2", "boss3_at",
      "boss_final_dur", "boss_final_yukari", "boss_final_yer", "boss_final_one",
      "boss_final_p3_dur", "boss_final_p3_yukari", "boss_final_p3_yer", "boss_final_p3_one", "boss_final_p3_zipla",
      "sarkit", "ayakkabi", "kalkan", "harita", "migfer", "gizemli_tas", "kilic", "kahve"
    ].forEach(ad => resimYukle(ad, true));
   ["bg1", "bg2", "bg3", "bg4", "bg_boss", "bg5", "boss_bg"].forEach(ad => resimYukle(ad, false));
  }, 150);
});



function resimHazir(isim) {
  const r = resimler[isim];
  if (!r || !r.kaynak) return false;
  return r.kaynak instanceof HTMLCanvasElement
    ? r.kaynak.width > 0
    : (r.kaynak.complete && r.kaynak.naturalWidth > 0);
}

// tip: 0 = Lvl1, 1 = Lvl2, 2 = Lvl3, 3 = Lvl4 (Full Buz), 4 = Boss Odası (Siyah Buz)
function blokDokusuOlustur(karliMi, tip = 0) {
  const c = document.createElement("canvas");
  c.width = KARE;
  c.height = KARE;
  const g = c.getContext("2d");

  if (tip === 4) {
    const grad = g.createLinearGradient(0, 0, KARE, KARE);
    grad.addColorStop(0, "#05070e");
    grad.addColorStop(0.5, "#0d1324");
    grad.addColorStop(1, "#02040a");
    g.fillStyle = grad;
    g.fillRect(0, 0, KARE, KARE);

    g.fillStyle = "rgba(30, 58, 95, 0.35)";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(24, 0);
    g.lineTo(0, 24);
    g.closePath();
    g.fill();

    g.fillStyle = "rgba(56, 189, 248, 0.14)";
    g.beginPath();
    g.moveTo(KARE, 8);
    g.lineTo(KARE, 36);
    g.lineTo(18, KARE);
    g.lineTo(6, KARE);
    g.closePath();
    g.fill();

    g.strokeStyle = "rgba(125, 211, 252, 0.28)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(10, 12);
    g.lineTo(22, 24);
    g.lineTo(16, 38);
    g.moveTo(32, 10);
    g.lineTo(42, 22);
    g.stroke();

    g.fillStyle = "rgba(0, 0, 0, 0.7)";
    g.fillRect(0, KARE - 2, KARE, 2);
    g.fillRect(KARE - 2, 0, 2, KARE);

    if (karliMi) {
      g.fillStyle = "#1e293b";
      g.fillRect(0, 0, KARE, 8);
      g.fillStyle = "#38bdf8";
      g.fillRect(0, 0, KARE, 3);
      g.fillStyle = "rgba(224, 242, 254, 0.65)";
      g.fillRect(0, 0, KARE, 1);
    }
    return c;
  }

  if (tip === 3) {
    const grad = g.createLinearGradient(0, 0, KARE, KARE);
    grad.addColorStop(0, "#0284c7");
    grad.addColorStop(0.5, "#38bdf8");
    grad.addColorStop(1, "#0369a1");
    g.fillStyle = grad;
    g.fillRect(0, 0, KARE, KARE);

    g.fillStyle = "rgba(224, 242, 254, 0.35)";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(26, 0);
    g.lineTo(0, 26);
    g.closePath();
    g.fill();

    g.fillStyle = "rgba(186, 230, 253, 0.28)";
    g.beginPath();
    g.moveTo(KARE, 10);
    g.lineTo(KARE, 38);
    g.lineTo(20, KARE);
    g.lineTo(6, KARE);
    g.closePath();
    g.fill();

    g.strokeStyle = "rgba(255, 255, 255, 0.45)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(8, 14);
    g.lineTo(18, 24);
    g.lineTo(14, 34);
    g.moveTo(30, 12);
    g.lineTo(40, 22);
    g.stroke();

    g.fillStyle = "rgba(7, 89, 133, 0.35)";
    g.fillRect(0, KARE - 3, KARE, 3);
    g.fillRect(KARE - 2, 0, 2, KARE);

    if (karliMi) {
      g.fillStyle = "#bae6fd";
      g.fillRect(0, 0, KARE, 10);
      g.fillStyle = "#f0f9ff";
      g.fillRect(0, 0, KARE, 5);
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, KARE, 2);

      const sarkmalar = [
        { x: 4, w: 6, h: 15 },
        { x: 18, w: 8, h: 13 },
        { x: 34, w: 6, h: 16 }
      ];
      for (let s of sarkmalar) {
        g.fillStyle = "#e0f2fe";
        g.fillRect(s.x, 5, s.w, s.h - 5);
      }
    }
    return c;
  }

  if (tip === 2) {
    g.fillStyle = "#1b334a";
    g.fillRect(0, 0, KARE, KARE);

    const taslar = [
      { x: 0, y: 0, w: 22, h: 22, renk: "#24435e" },
      { x: 24, y: 0, w: 24, h: 22, renk: "#203b54" },
      { x: 0, y: 24, w: 12, h: 22, renk: "#1f3952" },
      { x: 14, y: 24, w: 24, h: 22, renk: "#284b69" },
      { x: 40, y: 24, w: 8, h: 22, renk: "#1f3952" }
    ];

    for (let t of taslar) {
      g.fillStyle = t.renk;
      g.fillRect(t.x, t.y, t.w, t.h);
      g.fillStyle = "rgba(186, 230, 253, 0.18)";
      g.fillRect(t.x, t.y, t.w, 2);
      g.fillStyle = "rgba(10, 24, 38, 0.45)";
      g.fillRect(t.x, t.y + t.h - 2, t.w, 2);
    }

    g.fillStyle = "rgba(125, 211, 252, 0.32)";
    g.fillRect(4, 10, 10, 4);
    g.fillRect(8, 14, 6, 3);
    g.fillRect(28, 30, 12, 5);
    g.fillRect(32, 35, 6, 3);
    g.fillStyle = "rgba(224, 242, 254, 0.42)";
    g.fillRect(5, 10, 6, 2);
    g.fillRect(29, 30, 7, 2);
    g.fillRect(18, 28, 4, 2);

    if (karliMi) {
      g.fillStyle = "#38bdf8";
      g.fillRect(0, 0, KARE, 12);
      g.fillStyle = "#bae6fd";
      g.fillRect(0, 0, KARE, 8);
      g.fillStyle = "#f0f9ff";
      g.fillRect(0, 0, KARE, 4);

      const sarkmalar = [
        { x: 3, w: 7, h: 15 },
        { x: 16, w: 5, h: 12 },
        { x: 27, w: 9, h: 16 },
        { x: 40, w: 6, h: 13 }
      ];
      for (let s of sarkmalar) {
        g.fillStyle = "#7dd3fc";
        g.fillRect(s.x, 7, s.w, s.h - 7);
        g.fillStyle = "#e0f2fe";
        g.fillRect(s.x + 1, 6, s.w - 2, s.h - 9);
      }
    }
    return c;
  }

  const palet = tip === 1
    ? {
        zemin: "#0b0f17",
        tas1: "#181f2b",
        tas2: "#131924",
        tas3: "#151b26",
        tas4: "#1d2533",
        ustIsik: "#2c374a",
        altGolge: "#05080d",
        parilti: "#3a4861"
      }
    : {
        zemin: "#1b2736",
        tas1: "#293c52",
        tas2: "#24354a",
        tas3: "#233347",
        tas4: "#2d4159",
        ustIsik: "#3e5875",
        altGolge: "#111a26",
        parilti: "#4d6d8f"
      };

  g.fillStyle = palet.zemin;
  g.fillRect(0, 0, KARE, KARE);

  const taslar = [
    { x: 2, y: 12, w: 20, h: 14, renk: palet.tas1 },
    { x: 25, y: 12, w: 21, h: 14, renk: palet.tas2 },
    { x: 2, y: 29, w: 14, h: 16, renk: palet.tas3 },
    { x: 19, y: 29, w: 27, h: 16, renk: palet.tas4 }
  ];

  for (let t of taslar) {
    g.fillStyle = t.renk;
    g.fillRect(t.x, t.y, t.w, t.h);
    g.fillStyle = palet.ustIsik;
    g.fillRect(t.x, t.y, t.w, 2);
    g.fillStyle = palet.altGolge;
    g.fillRect(t.x, t.y + t.h - 2, t.w, 2);
  }

  g.fillStyle = palet.parilti;
  g.fillRect(7, 16, 4, 2);
  g.fillRect(34, 34, 5, 2);

  if (karliMi) {
    g.fillStyle = "#7dd3fc";
    g.fillRect(0, 0, KARE, 11);
    g.fillStyle = "#e0f2fe";
    g.fillRect(0, 0, KARE, 8);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, KARE, 4);

    const sarkmalar = [
      { x: 2, w: 8, h: 13 },
      { x: 14, w: 6, h: 11 },
      { x: 24, w: 10, h: 14 },
      { x: 38, w: 7, h: 12 }
    ];
    for (let s of sarkmalar) {
      g.fillStyle = "#bae6fd";
      g.fillRect(s.x, 7, s.w, s.h - 7);
      g.fillStyle = "#e0f2fe";
      g.fillRect(s.x + 1, 6, s.w - 2, s.h - 8);
    }
  }
  return c;
}

const blokDokulari = [
  { karli: blokDokusuOlustur(true, 0), derin: blokDokusuOlustur(false, 0) },
  { karli: blokDokusuOlustur(true, 1), derin: blokDokusuOlustur(false, 1) },
  { karli: blokDokusuOlustur(true, 2), derin: blokDokusuOlustur(false, 2) },
  { karli: blokDokusuOlustur(true, 3), derin: blokDokusuOlustur(false, 3) },
  { karli: blokDokusuOlustur(true, 4), derin: blokDokusuOlustur(false, 4) }
];

let oyunAktif = false;
let seviyeBitti = false;
let animasyonId = null;
let mevcutSeviye = 0;
let olumSayisi = 0;

let ayakkabiAlindi = false;
let kalkanAlindi = false;
let haritaAlindi = false;
let migferAlindi = false;
let gizemliTasAlindi = false;
let kilicAlindi = false;
let kahveAlindi = false;
let kahveHakki = 0;

let seviye2KalkanAlindi = false;
let seviye2HaritaAlindi = false;
let seviyeBasiMaxZirh = 0;
let seviyeBasiMaxCan = 3;
let seviye4OnKahveMaxCan = 5;
let seviyeOldurulenRakip = 0;
let haritaZamanlayici = null;
let kameraX = 0;
let haritaGenislik = 0;

let bloklar = [];
let sahteBloklar = [];
let buzEngeller = [];
let magaraGirisi = null;
let engelSayac = 0;
let bildirimMetni = "";
let bildirimSuresi = 0;
let ekranSallanti = 0;

let rakipler = [];
let finalBoss = null;
let bossOlumPikselleri = [];
let esyalar = [];
let mermiler = [];
let sarkitlar = [];
let karDalgalari = [];
let isinlar = [];
let ejderhalar = [];
let sokDalgalari = [];
let sarkitSayac = 137;
let bossArenada = false;

const DUVAR_W = 48;
let duvarAktif = false;
let duvarX = 0;

let geriTepmeSuresi = 0;
let hasarEfektSuresi = 0;
let parryEfektSuresi = 0;
let iyilesEfektSuresi = 0;
let yuruSesSayac = 0;
let baslangicX = 100;
let baslangicY = 400;

let sonZaman = 0;
let birikenZaman = 0;
const SABIT_ADIM = 1000 / 60;

const oyuncu = {
  x: 100, y: 400,
  w: 54, h: 82,
  vx: 0, vy: 0,
  hiz: 4.1,
  ziplama: -12.8,
  yerde: false,
  yon: 1,
  can: 3,
  maxCan: 3,
  zirh: 0,
  maxZirh: 0,
  dokunulmazlik: 0,
  kafaVurusKilidi: false,
  parrySuresi: 0,
  parryBekleme: 0,
  animSayac: 0
};

const karlar = Array.from({ length: 70 }, () => ({
  x: Math.random() * SANAL_W,
  y: Math.random() * SANAL_H,
  r: Math.random() * 2.5 + 1,
  hiz: Math.random() * 1.1 + 0.5
}));

function boyutuAyarla() {
  const oran = Math.min(window.innerWidth / SANAL_W, window.innerHeight / SANAL_H);
  canvas.width = Math.floor(SANAL_W * oran);
  canvas.height = Math.floor(SANAL_H * oran);
  ctx.setTransform(oran, 0, 0, oran, 0, 0);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", boyutuAyarla);

const tuslar = {};
let ziplamaBasildi = false;

window.addEventListener("keydown", e => {
  sesHazirla();
  if ((e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") && !tuslar[e.code]) {
    ziplamaBasildi = true;
  }
  if (e.code === "KeyF" && !tuslar[e.code] && oyunAktif && !seviyeBitti && !videoOynuyor) {
    if (kalkanAlindi && oyuncu.parrySuresi <= 0 && oyuncu.parryBekleme <= 0) {
      oyuncu.parrySuresi = 60;
      oyuncu.parryBekleme = 180;
      sesEfekti("parry_ac");
      uiGuncelle();
    }
  }
  if (e.code === "KeyE" && !tuslar[e.code] && oyunAktif && !seviyeBitti && !videoOynuyor) {
    if (kahveHakki > 0 && oyuncu.can < oyuncu.maxCan) {
      kahveHakki--;
      oyuncu.can = oyuncu.maxCan;
      iyilesEfektSuresi = 24;
      sesEfekti("kahve_ic");
      bildirimMetni = "☕ Kahve İçildi! Canlar Fullendi!";
      bildirimSuresi = 120;
      uiGuncelle();
    }
  }
  tuslar[e.code] = true;
  if (e.code === "KeyT" && oyunAktif) tamEkranYap();
   if (e.code === "KeyR" && !e.repeat && oyunAktif && !seviyeBitti && !videoOynuyor && !SEVIYELER[mevcutSeviye].bossOdasi) {
    hasarsizBasaDon();
  }
});
window.addEventListener("keyup", e => tuslar[e.code] = false);
window.addEventListener("pointerdown", sesHazirla);

function tamEkranYap() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

function carpisma(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function noktaDogruMesafe(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function noktadaBlokVarMi(px, py) {
  for (let b of bloklar) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return true;
  }
  return false;
}

function kalpGoster(deger, tamSimge, yarimSimge) {
  const guvenli = Math.max(0, deger);
  const tam = Math.floor(guvenli);
  const yarim = (guvenli - tam) >= 0.49 ? 1 : 0;
  return tamSimge.repeat(tam) + (yarim ? yarimSimge : "");
}

function uiGuncelle() {
  document.getElementById("canGostergesi").innerText = kalpGoster(oyuncu.can, "❤️", "💔");

  const zirhSatiri = document.getElementById("zirhSatiri");
  const zirhGostergesi = document.getElementById("zirhGostergesi");
  if (oyuncu.zirh > 0) {
    zirhSatiri.classList.remove("gizli");
    zirhGostergesi.innerText = kalpGoster(oyuncu.zirh, "🛡️", "🔹");
  } else {
    zirhSatiri.classList.add("gizli");
    zirhGostergesi.innerText = "";
  }

  const parrySatiri = document.getElementById("parrySatiri");
  const parryGostergesi = document.getElementById("parryGostergesi");
  if (kalkanAlindi) {
    parrySatiri.classList.remove("gizli");
    if (oyuncu.parrySuresi > 0) {
      parryGostergesi.innerText = "🛡️ AKTİF";
      parryGostergesi.style.color = "#38bdf8";
    } else if (oyuncu.parryBekleme > 0) {
      const kalanSn = (oyuncu.parryBekleme / 60).toFixed(1);
      parryGostergesi.innerText = `⏳ ${kalanSn}s`;
      parryGostergesi.style.color = "#facc15";
    } else {
      parryGostergesi.innerText = "HAZIR";
      parryGostergesi.style.color = "#4ade80";
    }
  } else {
    parrySatiri.classList.add("gizli");
  }

  const kahveSatiri = document.getElementById("kahveSatiri");
  const kahveGostergesi = document.getElementById("kahveGostergesi");
  if (kahveAlindi) {
    kahveSatiri.classList.remove("gizli");
    if (kahveHakki > 0) {
      kahveGostergesi.innerText = `HAZIR (${kahveHakki})`;
      kahveGostergesi.style.color = "#fde047";
    } else {
      kahveGostergesi.innerText = "KULLANILDI";
      kahveGostergesi.style.color = "#94a3b8";
    }
  } else {
    kahveSatiri.classList.add("gizli");
  }

  document.getElementById("olumGostergesi").innerText = olumSayisi;
  document.getElementById("seviyeAdi").innerText = SEVIYELER[mevcutSeviye].ad;

  const liste = [];
  if (gizemliTasAlindi) liste.push("💎 Gizemli Taş");
  if (ayakkabiAlindi) liste.push("🥾 Ayakkabı");
  if (kalkanAlindi) liste.push("🛡️ Kalkan");
  if (haritaAlindi) liste.push("🗺️ Harita");
  if (migferAlindi) liste.push("🪖 Miğfer");
  if (kilicAlindi) liste.push("⚔️ Kılıç");
  if (kahveAlindi) liste.push("☕ Kahve");
  document.getElementById("esyaGostergesi").innerText = liste.length > 0 ? liste.join(", ") : "Yok";
}

function haritaOverlayKapat() {
  if (haritaZamanlayici) {
    clearTimeout(haritaZamanlayici);
    haritaZamanlayici = null;
  }
  document.getElementById("haritaOverlay").classList.add("gizli");
}

function haritayiGosterVeGec(gececekMi) {
  haritaOverlayKapat();
  const overlay = document.getElementById("haritaOverlay");
  const altYazi = document.getElementById("haritaAltYazi");
  const gorsel = document.getElementById("haritaGorsel");
  gorsel.style.display = "block";
  gorsel.src = "img/harita.png";

  if (gececekMi) {
    seviyeBitti = true;
    altYazi.innerText = "Kalkan ve Harita toplandı! 3 saniye sonra bölüm bilgisi açılıyor...";
    overlay.classList.remove("gizli");
    haritaZamanlayici = setTimeout(() => {
      overlay.classList.add("gizli");
      seviyeSonuGoster();
    }, 3000);
  } else {
    altYazi.innerText = "Harita alındı! Bölümü bitirmek için yerdeki Kalkanı da almalısın.";
    overlay.classList.remove("gizli");
    haritaZamanlayici = setTimeout(() => {
      overlay.classList.add("gizli");
    }, 3000);
  }
}

function seviyeSonuGoster(ozelBaslik = null, ozelMesaj = null, sonrakiGizle = false) {
  seviyeBitti = true;
  const veri = SEVIYELER[mevcutSeviye];
  document.getElementById("seviyeSonuBaslik").innerText = ozelBaslik || veri.bitisBaslik;
  document.getElementById("seviyeSonuMesaj").innerText = ozelMesaj || veri.bitisMesaj;

  const sonrakiBtn = document.getElementById("sonrakiSeviyeBtn");
  sonrakiBtn.innerText = veri.sonrakiButonMetni || "SONRAKİ BÖLÜM ▶";
  if (!sonrakiGizle && mevcutSeviye + 1 < SEVIYELER.length) {
    sonrakiBtn.classList.remove("gizli");
  } else {
    sonrakiBtn.classList.add("gizli");
  }
  document.getElementById("seviyeSonuEkrani").classList.remove("gizli");
}

function seviyeyiYukle(index, tamamenSifirla = false, olumdenYeniden = false, kahvedenBasla = false) {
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
  sarkitSayac = veri.sarkitAralik || 137;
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
  haritaGenislik = veri.harita[0].length * KARE;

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

  for (let s = 0; s < veri.harita.length; s++) {
    for (let k = 0; k < veri.harita[s].length; k++) {
      const ch = veri.harita[s][k];
      const x = k * KARE;
      const y = s * KARE;
      if (ch === "#") {
        const ustteBlokVar = s > 0 && (veri.harita[s - 1][k] === "#" || veri.harita[s - 1][k] === "G");
        bloklar.push({ x, y, w: KARE, h: KARE, karli: !ustteBlokVar });
      }
      if (ch === "G") {
        const ustteBlokVar = s > 0 && (veri.harita[s - 1][k] === "#" || veri.harita[s - 1][k] === "G");
        sahteBloklar.push({ x, y, w: KARE, h: KARE, karli: !ustteBlokVar });
      }
      if (ch === "I" && !kahvedenBasla) {
        buzEngeller.push({ x, y, w: KARE, h: KARE });
      }
      if (ch === "T" && !gizemliTasAlindi) {
        esyalar.push({
          tur: "gizemli_tas",
          x: x + 2, y: y + 2, w: 44, h: 44,
          alindi: false, salinim: 0
        });
      }
      if (ch === "K" && !kilicAlindi) {
        esyalar.push({
          tur: "kilic",
          x: x + 2, y: y - 4, w: 48, h: 48,
          alindi: false, salinim: 0
        });
      }
      if (ch === "C") {
        kahveX = x;
        kahveY = y;
        if (!kahveAlindi) {
          esyalar.push({
            tur: "kahve",
            x: x + 2, y: y + 4, w: 44, h: 44,
            alindi: false, salinim: 0
          });
        }
      }
      if (ch === "M") {
        magaraGirisi = {
          x: x - 18,
          y: y + KARE - 146,
          w: 112,
          h: 146
        };
      }
      if (ch === "P") {
        baslangicX = x;
        baslangicY = y + KARE - oyuncu.h;
        oyuncu.x = baslangicX;
        oyuncu.y = baslangicY;
      }
      if (ch === "E") {
        const rakipH = 80;
        const canDegeri = veri.rakipCan || 1;
        rakipler.push({
          tur: "normal",
          x, y: y + KARE - rakipH, w: 56, h: rakipH,
          vx: 0, vy: 0, hiz: index === 0 ? 1.7 : 1.95,
          yon: -1, yerde: false, hayatta: true, animSayac: 0,
          hp: canDegeri, maxHp: canDegeri, hasarSuresi: 0,
          ziplamaSayac: index === 1 ? 120 + (rakipler.length * 60) : 0
        });
      }
      if (ch === "B") {
        const bossH = 100;
        const canDegeri = veri.rakipCan || 10;
        rakipler.push({
          tur: "boss3",
          x, y: y + KARE - bossH, w: 70, h: bossH,
          vx: 0, vy: 0, hiz: 0.45,
          yon: -1, yerde: false, hayatta: true, animSayac: 0,
          hp: canDegeri, maxHp: canDegeri, hasarSuresi: 0,
          atSayac: 100, atAnimSuresi: 0
        });
      }
      if (ch === "F") {
        const fW = 152;
        const fH = 204;
        const tabanY = y + KARE - fH;
        finalBoss = {
          x, y: tabanY, tabanY, w: fW, h: fH,
          yon: -1,
          kalp: 3,
          maxKalp: 3,
          phase: 1,
          phaseSuresi: 2400,
          phaseMaxSure: 2400,
          durum: "bekle",
          durumSayac: 100,
          ziplaBekleme: 0,
          aktifSaldiri: null,
          sonSaldiri: null,
          son10Uyarildi: false,
          yorgunSayac: 0,
          parlamaSayac: 0,
          olumSayac: 0,
          olumMaxSure: 240,
          olumKare: "boss_final_dur",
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
}

window.sonrakiSeviyeyeGec = function () {
  if (mevcutSeviye + 1 < SEVIYELER.length) {
    seviyeyiYukle(mevcutSeviye + 1, false, false, false);
  }
};

function bossHasarMiktari() {
  if (!finalBoss) return 1;
  if (finalBoss.phase >= 3) return 2.5;
  if (finalBoss.phase === 2) return 2;
  return 1;
}

function hasarAl(cukuraDustu = false, rakipX = null, miktar = 1) {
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
    oyuncu.x = baslangicX;
    oyuncu.y = baslangicY;
    oyuncu.vx = 0;
    oyuncu.vy = 0;
    oyuncu.dokunulmazlik = 70;
    bossArenada = false;
    duvarX = 0;
    sarkitSayac = veri.sarkitAralik || 137;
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
      for (let s = 0; s < veri.harita.length; s++) {
        for (let k = 0; k < veri.harita[s].length; k++) {
          if (veri.harita[s][k] === "I") {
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
    geriTepmeSuresi = 18;
    const itmeYonu = rakipX !== null && oyuncu.x < rakipX ? -1 : 1;
    oyuncu.vx = itmeYonu * 7.5;
    oyuncu.vy = -6.5;
  }
}

function isinOlustur(rastgeleYonMu = false, kalinlik = 72, uyariSure = 52, aktifSure = 30) {
  const zeminY = finalBoss ? finalBoss.tabanY + finalBoss.h : SANAL_H - KARE * 2;
  const solDuvar = KARE;
  const sagDuvar = SANAL_W - KARE;
  const tavanY = KARE;

  if (!rastgeleYonMu) {
    const hedefX = Math.max(solDuvar + 50, Math.min(oyuncu.x + oyuncu.w / 2, finalBoss.x - 50));
    isinlar.push({
      x1: hedefX, y1: tavanY,
      x2: hedefX, y2: zeminY,
      kalinlik,
      faz: "uyari",
      sayac: uyariSure,
      maxSayac: uyariSure,
      aktifSure,
      aktif: true
    });
    return;
  }

  const tur = Math.floor(Math.random() * 5);
  let x1, y1, x2, y2;
  const px = oyuncu.x + oyuncu.w / 2 + (Math.random() - 0.5) * 260;
  const py = oyuncu.y + oyuncu.h / 2 + (Math.random() - 0.5) * 180;

  if (tur === 0) {
    x1 = Math.max(solDuvar + 40, Math.min(px + (Math.random() - 0.5) * 260, sagDuvar - 40));
    y1 = tavanY;
    x2 = Math.max(solDuvar + 40, Math.min(px, sagDuvar - 40));
    y2 = zeminY;
  } else if (tur === 1) {
    x1 = Math.max(solDuvar + 40, Math.min(px, sagDuvar - 40));
    y1 = zeminY;
    x2 = Math.max(solDuvar + 40, Math.min(px + (Math.random() - 0.5) * 260, sagDuvar - 40));
    y2 = tavanY;
  } else if (tur === 2) {
    x1 = solDuvar;
    y1 = Math.max(tavanY + 50, Math.min(py + (Math.random() - 0.5) * 180, zeminY - 35));
    x2 = sagDuvar;
    y2 = Math.max(tavanY + 50, Math.min(py + (Math.random() - 0.5) * 180, zeminY - 35));
  } else if (tur === 3) {
    x1 = sagDuvar;
    y1 = Math.max(tavanY + 50, Math.min(py + (Math.random() - 0.5) * 180, zeminY - 35));
    x2 = solDuvar;
    y2 = Math.max(tavanY + 50, Math.min(py + (Math.random() - 0.5) * 180, zeminY - 35));
  } else {
    const solUst = Math.random() < 0.5;
    x1 = solUst ? solDuvar : sagDuvar;
    y1 = tavanY + Math.random() * 140;
    x2 = solUst ? sagDuvar : solDuvar;
    y2 = zeminY - Math.random() * 140;
  }

  isinlar.push({
    x1, y1, x2, y2,
    kalinlik,
    faz: "uyari",
    sayac: uyariSure,
    maxSayac: uyariSure,
    aktifSure,
    aktif: true
  });
}

function rastgeleEjderhaOlustur() {
  const zeminY = finalBoss ? finalBoss.tabanY + finalBoss.h : SANAL_H - KARE * 2;
  const kenar = Math.floor(Math.random() * 4);
  let ex, ey;

  if (kenar === 0) {
    ex = 120 + Math.random() * 980;
    ey = KARE + 52;
  } else if (kenar === 1) {
    ex = KARE + 56;
    ey = 120 + Math.random() * (zeminY - 220);
  } else if (kenar === 2) {
    ex = SANAL_W - KARE - 56;
    ey = 120 + Math.random() * (zeminY - 220);
  } else {
    ex = Math.random() < 0.5 ? (KARE + 75) : (SANAL_W - KARE - 75);
    ey = KARE + 75;
  }

  const hedefX = oyuncu.x + oyuncu.w / 2 + (Math.random() - 0.5) * 260;
  const hedefY = oyuncu.y + oyuncu.h / 2 + (Math.random() - 0.5) * 160;
  const bakisAci = Math.atan2(hedefY - ey, hedefX - ex);

  ejderhalar.push({
    x: ex,
    y: ey,
    aci: bakisAci,
    faz: "uyari",
    sayac: 24,
    maxSayac: 24,
    aktifSure: 12,
    kalinlik: 38,
    geriTepme: 0,
    aktif: true
  });
  sesEfekti("ejderha_sarj");
}

// Boss yenildiğinde gövdesini piksellere ayırıp havaya doğru solarak uçuran efekt
function bossOlumPikselleriOlustur(boss, kareAdi) {
  bossOlumPikselleri = [];
  const adim = 6;
  const resimObj = resimHazir(kareAdi) ? resimler[kareAdi] : (resimHazir("boss_final_dur") ? resimler["boss_final_dur"] : null);

  if (resimObj) {
    try {
      const resim = resimObj.kaynak;
      const rW = resim.width || resim.naturalWidth;
      const rH = resim.height || resim.naturalHeight;
      const oran = rW / rH;
      const cizimH = resimObj.kirpildi ? boss.h : boss.h * 1.18;
      const ayakOffset = resimObj.kirpildi ? 0 : cizimH * 0.05;
      const cizimW = cizimH * oran;
      const offsetX = (boss.w - cizimW) / 2;
      const offsetY = boss.h - cizimH + ayakOffset;

      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.ceil(cizimW));
      c.height = Math.max(1, Math.ceil(cizimH));
      const cctx = c.getContext("2d");
      cctx.imageSmoothingEnabled = false;

      if (boss.yon === -1) {
        cctx.translate(c.width, 0);
        cctx.scale(-1, 1);
      }
      cctx.drawImage(resim, 0, 0, c.width, c.height);

      const data = cctx.getImageData(0, 0, c.width, c.height).data;
      for (let gy = 0; gy < c.height; gy += adim) {
        for (let gx = 0; gx < c.width; gx += adim) {
          const idx = (gy * c.width + gx) * 4;
          const a = data[idx + 3];
          if (a > 35) {
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const yukseklikOrani = gy / c.height;
            bossOlumPikselleri.push({
              x: boss.x + offsetX + gx,
              y: boss.y + offsetY + gy,
              boyut: adim,
              renk: `rgb(${r},${g},${b})`,
              gecikme: Math.max(0, Math.floor(yukseklikOrani * 115 + (Math.random() - 0.5) * 18)),
              vx: (Math.random() - 0.5) * 1.5,
              vy: -(0.7 + Math.random() * 1.6),
              salinim: Math.random() * Math.PI * 2,
              alpha: 1,
              solmaHizi: 0.007 + Math.random() * 0.008
            });
          }
        }
      }
      if (bossOlumPikselleri.length > 0) return;
    } catch (e) {
      // Yerel dosya (file://) CORS kısıtı olursa aşağıdaki renkli piksel paletine geçer
    }
  }

  const palet = ["#0f172a", "#1e293b", "#38bdf8", "#bae6fd", "#e2e8f0", "#ef4444"];
  for (let gy = 0; gy < boss.h; gy += adim) {
    for (let gx = 0; gx < boss.w; gx += adim) {
      const yukseklikOrani = gy / boss.h;
      bossOlumPikselleri.push({
        x: boss.x + gx,
        y: boss.y + gy,
        boyut: adim,
        renk: palet[Math.floor(Math.random() * palet.length)],
        gecikme: Math.max(0, Math.floor(yukseklikOrani * 115 + (Math.random() - 0.5) * 18)),
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(0.7 + Math.random() * 1.6),
        salinim: Math.random() * Math.PI * 2,
        alpha: 1,
        solmaHizi: 0.007 + Math.random() * 0.008
      });
    }
  }
}

function finalBossGuncelle() {
  if (!finalBoss || !finalBoss.aktif) return;

  // Boss yenildi: yavaşça piksellere ayrılıp havaya solarak uçma sekansı
  if (finalBoss.durum === "oluyor") {
    finalBoss.olumSayac++;

    for (let p of bossOlumPikselleri) {
      if (finalBoss.olumSayac >= p.gecikme && p.alpha > 0) {
        p.salinim += 0.09;
        p.x += p.vx + Math.sin(p.salinim) * 0.55;
        p.y += p.vy;
        p.vy -= 0.015; // Havaya doğru hızlanarak süzül
        p.alpha = Math.max(0, p.alpha - p.solmaHizi);
      }
    }

    if (finalBoss.olumSayac >= finalBoss.olumMaxSure) {
      finalBoss.aktif = false;
      bossOlumPikselleri = [];
      bossVideolariBaslat(["video/oyun_sonu.mp4"], () => {
        seviyeSonuGoster(
          "🏆 TEBRİKLER! OYUN BİTTİ!",
          `Final Boss'u yenerek aileni kurtardın ve oyunu tamamladın!\nToplam Ölüm Sayın: ${olumSayisi}`,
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
    if (finalBoss.durumSayac <= 0) {
      finalBoss.durum = "zipla_asagi";
    }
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
        yaricap: 24,
        hiz: 11.5,
        kalinlik: 54,
        parrylendi: false,
        vurdu: false,
        aktif: true
      });

      finalBoss.ziplaBekleme = 300;
      finalBoss.durum = "saldiri_bitis";
      finalBoss.durumSayac = 28;
    }
    return;
  }

  if (finalBoss.durum !== "yorgun") {
    finalBoss.phaseSuresi--;

    const son10SnEjderhaModu = p === 3 && finalBoss.phaseSuresi <= 600 && finalBoss.phaseSuresi > 0;
    if (son10SnEjderhaModu && !finalBoss.son10Uyarildi) {
      finalBoss.son10Uyarildi = true;
      finalBoss.durumSayac = 12;
      bildirimMetni = "🐉 SON 10 SANİYE! EJDERHA IŞIN YAĞMURU!";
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
      finalBoss.durumSayac--;
      if (finalBoss.durumSayac <= 0) {
        rastgeleEjderhaOlustur();
        if (Math.random() < 0.45) rastgeleEjderhaOlustur();
        finalBoss.durumSayac = 26;
      }
    } else {
      finalBoss.durumSayac--;
      if (finalBoss.durum === "bekle" && finalBoss.durumSayac <= 0) {
        let secim;

        if (p === 3 && finalBoss.ziplaBekleme <= 0 && finalBoss.sonSaldiri !== "zipla_vur") {
          secim = "zipla_vur";
        } else {
          const secenekler = p === 3
            ? ["sarkit", "dalga", "isin_topu", "isin"]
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
        finalBoss.durumSayac = p === 3 ? 18 : (p === 2 ? 26 : 36);
        sesEfekti("boss_saldiri");
      } else if (finalBoss.durum === "hazirlik" && finalBoss.durumSayac <= 0) {
        if (finalBoss.aktifSaldiri === "sarkit") {
          const sW = p === 3 ? 98 : (p === 2 ? 82 : 64);
          const sH = p === 3 ? 172 : (p === 2 ? 146 : 118);
          const vy = p === 3 ? 9.8 : (p === 2 ? 8.4 : 6.6);
          sarkitlar.push({
            x: Math.max(KARE + 10, Math.min(oyuncu.x + oyuncu.w / 2 - sW / 2, SANAL_W - KARE - sW - 10)),
            y: KARE, w: sW, h: sH, vy, siyah: true, aktif: true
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
            isinOlustur(true, 42, 22, 12);
            isinOlustur(true, 38, 28, 12);
          } else {
            isinOlustur(false, 72, 52, 30);
          }
          sesEfekti("isin_uyari");
        }

        finalBoss.durum = "saldiri_bitis";
        finalBoss.durumSayac = p === 3 ? 16 : (p === 2 ? 22 : 32);
      } else if (finalBoss.durum === "saldiri_bitis" && finalBoss.durumSayac <= 0) {
        finalBoss.durum = "bekle";
        finalBoss.aktifSaldiri = null;
        finalBoss.durumSayac = p === 3
          ? (24 + Math.floor(Math.random() * 15))
          : (p === 2 ? (62 + Math.floor(Math.random() * 28)) : (130 + Math.floor(Math.random() * 40)));
      }
    }
  } else {
    finalBoss.yorgunSayac--;
    finalBoss.parlamaSayac++;
    if (finalBoss.yorgunSayac <= 0) {
      finalBoss.durum = "bekle";
      finalBoss.durumSayac = p === 3 ? 28 : (p === 2 ? 55 : 75);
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
        // Boss hemen yok olmaz: yavaşça piksellere ayrılıp havaya solarak uçar!
        finalBoss.durum = "oluyor";
        finalBoss.olumSayac = 0;
        finalBoss.olumMaxSure = 240; // ~4 saniye dağılma & yükselme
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
            ? "🔥 PHASE 2! HASARLAR 2 CAN + IŞIN SKİLİ AÇILDI!"
            : "⚔️ Yarım kalp gitti! Phase 2 devam ediyor!";
          bildirimSuresi = 210;
        } else {
          finalBoss.phaseSuresi = phaseDegisti ? 2700 : 1800;
          finalBoss.phaseMaxSure = finalBoss.phaseSuresi;
          finalBoss.durumSayac = 50;
          finalBoss.ziplaBekleme = 80;
          if (phaseDegisti) {
            seviyeMuzigiCal("audio/muzik_boss3.mp3");
          }
          bildirimMetni = phaseDegisti
            ? "💀 PHASE 3 (FİNAL)! HASARLAR 2.5 CAN + IŞIN TOPU + ŞOK DALGASI!"
            : "⚔️ Yarım kalp kaldı! Son bir gayret!";
          bildirimSuresi = 220;
        }
      }
    } else if (oyuncu.dokunulmazlik <= 0) {
      hasarAl(false, finalBoss.x, bossHasarMiktari());
    }
  }
}

function guncelle() {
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
    if (oyuncu.x >= arenaX) {
      bossArenada = true;
    }

    if (duvarAktif && engelSayac <= 0) {
      if (!bossArenada && duvarX + DUVAR_W < arenaX) {
        duvarX += seviyeVeri.duvarHiz || 2.2;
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
        sarkitSayac = seviyeVeri.sarkitAralik || 137;
        sarkitlar.push({
          x: oyuncu.x + oyuncu.w / 2 - 12 + (oyuncu.vx * 10),
          y: -44,
          w: 24,
          h: 44,
          vy: mevcutSeviye === 3 ? 6.5 : 5.5,
          siyah: false,
          aktif: true
        });
      }
    }
  }

  for (let s of sarkitlar) {
    if (!s.aktif) continue;
    s.y += s.vy;
    if (s.vy < (s.siyah ? 14.5 : 10.5)) s.vy += 0.16;

    if (carpisma(oyuncu, s)) {
      s.aktif = false;
      if (oyuncu.parrySuresi > 0) {
        sesEfekti("parry_blok");
        parryEfektSuresi = 14;
      } else if (oyuncu.dokunulmazlik <= 0) {
        hasarAl(false, s.x, s.siyah ? bossHasarMiktari() : 1);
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
      if (isin.sayac <= 0) {
        isin.aktif = false;
      }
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
        if (r1.x <= r2.x) {
          r1.x -= 1.2;
          r2.x += 1.2;
        } else {
          r1.x += 1.2;
          r2.x -= 1.2;
        }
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
          r.atSayac = 120;
          r.atAnimSuresi = 24;
          const mermiYon = mesafe > 0 ? 1 : -1;
          mermiler.push({
            x: mermiYon > 0 ? r.x + r.w : r.x - 28,
            y: r.y + 34,
            w: 28,
            h: 28,
            vx: mermiYon * 6.8,
            tur: "kartopu",
            buyuk: false,
            aci: 0,
            aktif: true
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
              esyalar.push({
                tur: "ayakkabi",
                x: r.x + 6, y: r.y + r.h - 46, w: 46, h: 46,
                alindi: false, salinim: 0
              });
            } else if (mevcutSeviye === 1) {
              const dusenTur = seviyeOldurulenRakip === 1 ? "kalkan" : "harita";
              esyalar.push({
                tur: dusenTur,
                x: r.x + 6, y: r.y + r.h - 46, w: 46, h: 46,
                alindi: false, salinim: 0
              });
            } else if (mevcutSeviye === 2) {
              mermiler = [];
              esyalar.push({
                tur: "migfer",
                x: r.x + 12, y: r.y + r.h - 48, w: 48, h: 48,
                alindi: false, salinim: 0
              });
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
    x: magaraGirisi.x + 26,
    y: magaraGirisi.y + 30,
    w: magaraGirisi.w - 52,
    h: magaraGirisi.h - 30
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
}

function orantiliCiz(resimObj, x, y, kutuW, kutuH, yon, bossMu = false) {
  const resim = resimObj.kaynak;
  const rW = resim.width || resim.naturalWidth;
  const rH = resim.height || resim.naturalHeight;
  const oran = rW / rH;

  let cizimH, ayakOffset;
  if (bossMu) {
    if (resimObj.kirpildi) {
      cizimH = kutuH;
      ayakOffset = 0;
    } else {
      cizimH = kutuH * 1.18;
      ayakOffset = cizimH * 0.05;
    }
  } else if (resimObj.kirpildi) {
    cizimH = kutuH + 8;
    ayakOffset = 3;
  } else {
    cizimH = kutuH * YEREL_BUYUTME;
    ayakOffset = cizimH * YEREL_AYAK_KAYDIRMA;
  }

  const cizimW = cizimH * oran;
  const offsetX = (kutuW - cizimW) / 2;
  const offsetY = kutuH - cizimH + ayakOffset;

  ctx.save();
  if (yon === -1) {
    ctx.translate(x + kutuW - offsetX, y + offsetY);
    ctx.scale(-1, 1);
    ctx.drawImage(resim, 0, 0, cizimW, cizimH);
  } else {
    ctx.drawImage(resim, x + offsetX, y + offsetY, cizimW, cizimH);
  }
  ctx.restore();
}

// ==========================================
// PIXEL ART SKILL ÇİZİMLERİ
// ==========================================

function pRect(x, y, w, h, renk) {
  ctx.fillStyle = renk;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}

function cizSarkit(s) {
  if (s.siyah && resimHazir("siyah_sarkit")) {
    orantiliCiz(resimler["siyah_sarkit"], s.x, s.y, s.w, s.h, 1);
    return;
  }
  if (!s.siyah && resimHazir("sarkit")) {
    orantiliCiz(resimler["sarkit"], s.x, s.y, s.w, s.h, 1);
    return;
  }

  const px = s.siyah ? 6 : 4;
  const cx = Math.floor(s.x + s.w / 2);
  const katman = Math.max(5, Math.floor(s.h / px));

  ctx.save();
  for (let i = 1; i <= 4; i++) {
    pRect(cx - px * (i % 2 ? 2 : 1), s.y - i * px * 2, px, px, s.siyah ? "rgba(56,189,248,0.45)" : "rgba(224,242,254,0.6)");
    pRect(cx + px, s.y - i * px * 2 - px, px, px, "rgba(255,255,255,0.35)");
  }

  const ana = s.siyah ? "#090d16" : "#38bdf8";
  const koyu = s.siyah ? "#020617" : "#0284c7";
  const acik = s.siyah ? "#38bdf8" : "#e0f2fe";
  const parlak = s.siyah ? "#bae6fd" : "#ffffff";

  for (let i = 0; i < katman; i++) {
    const oran = 1 - i / katman;
    const gen = Math.max(px, Math.floor((s.w * oran) / px) * px);
    const sx = cx - Math.floor(gen / 2);
    const sy = s.y + i * px;

    pRect(sx - px * 0.5, sy, gen + px, px, koyu);
    pRect(sx, sy, gen, px, ana);
    if (gen >= px * 2) {
      pRect(sx, sy, Math.max(px, Math.floor(gen * 0.35)), px, acik);
    }
    if (i % 2 === 0 && gen >= px * 3) {
      pRect(sx + px * 0.5, sy, px, px, parlak);
    }
  }
  ctx.restore();
}

function cizKarDalgasi(d) {
  if (resimHazir("kar_dalgasi")) {
    orantiliCiz(resimler["kar_dalgasi"], d.x, d.y, d.w, d.h, d.vx > 0 ? 1 : -1);
    return;
  }

  const px = 6;
  const sutunSayisi = Math.floor(d.w / px);
  const animFaz = Math.floor(d.anim || 0);

  ctx.save();
  if (d.vx > 0) {
    ctx.translate(Math.floor(d.x + d.w), Math.floor(d.y));
    ctx.scale(-1, 1);
  } else {
    ctx.translate(Math.floor(d.x), Math.floor(d.y));
  }

  for (let i = 0; i < sutunSayisi; i++) {
    const t = i / sutunSayisi;
    let yukseklikOrani = Math.sin(t * Math.PI) * 0.95;
    if (t < 0.28) yukseklikOrani = Math.pow(t / 0.28, 0.65) * 0.95;
    const titresim = ((i + animFaz) % 3 === 0) ? px : 0;
    const colH = Math.max(px * 2, Math.floor((d.h * yukseklikOrani) / px) * px - titresim);
    const colY = d.h - colH;

    pRect(i * px, colY, px, colH, "#0369a1");
    pRect(i * px, colY, px, Math.max(px, colH - px * 2), "#38bdf8");
    pRect(i * px, colY, px, Math.max(px, Math.floor(colH * 0.55)), "#bae6fd");
    pRect(i * px, colY, px, px * 2, "#ffffff");
  }

  for (let k = 0; k < 6; k++) {
    const kx = ((k * 17 + animFaz * 5) % Math.max(10, d.w - 12));
    const ky = ((k * 13 + animFaz * 3) % Math.max(10, Math.floor(d.h * 0.45)));
    pRect(kx, ky, px, px, k % 2 === 0 ? "#ffffff" : "#bae6fd");
  }

  ctx.restore();
}

function cizIsinTopu(m) {
  if (resimHazir("isin_topu")) {
    orantiliCiz(resimler["isin_topu"], m.x, m.y, m.w, m.h, m.vx > 0 ? 1 : -1);
    return;
  }

  const px = 6;
  const cx = Math.floor(m.x + m.w / 2);
  const cy = Math.floor(m.y + m.h / 2);
  const r = Math.floor(m.w / 2);
  const nabiz = Math.floor(Date.now() / 70) % 2;

  ctx.save();
  const izYon = m.vx > 0 ? -1 : 1;
  for (let i = 1; i <= 5; i++) {
    const izX = cx + izYon * (r + i * px * 2.2);
    const izH = Math.max(px * 2, Math.floor((m.h * (1 - i * 0.16)) / px) * px);
    pRect(izX - px, cy - izH / 2, px * 2, izH, i % 2 === 0 ? "rgba(56,189,248,0.65)" : "rgba(168,85,247,0.55)");
  }

  const adim = Math.floor(r / px);
  for (let gx = -adim; gx <= adim; gx++) {
    for (let gy = -adim; gy <= adim; gy++) {
      const dist = Math.hypot(gx, gy);
      if (dist <= adim + 0.3) {
        let renk = "#1d4ed8";
        if (dist < adim * 0.38) renk = "#ffffff";
        else if (dist < adim * 0.65) renk = "#7dd3fc";
        else if (dist < adim * 0.86) renk = nabiz ? "#38bdf8" : "#818cf8";
        pRect(cx + gx * px, cy + gy * px, px, px, renk);
      }
    }
  }

  for (let i = 0; i < 6; i++) {
    const aci = (m.aci || 0) * 1.6 + (i * Math.PI) / 3;
    const sx = cx + Math.cos(aci) * (r + px * 1.2);
    const sy = cy + Math.sin(aci) * (r + px * 1.2);
    pRect(sx - px / 2, sy - px / 2, px, px, i % 2 === 0 ? "#e0f2fe" : "#c084fc");
  }
  ctx.restore();
}

function cizKartopu(m) {
  if (m.tur === "isin_topu") {
    cizIsinTopu(m);
    return;
  }
  if (m.buyuk && resimHazir("buyuk_kartopu")) {
    orantiliCiz(resimler["buyuk_kartopu"], m.x, m.y, m.w, m.h, m.vx > 0 ? 1 : -1);
    return;
  }
  if (!m.buyuk && resimHazir("kartopu")) {
    orantiliCiz(resimler["kartopu"], m.x, m.y, m.w, m.h, m.vx > 0 ? 1 : -1);
    return;
  }

  const px = m.buyuk ? 6 : 4;
  const cx = Math.floor(m.x + m.w / 2);
  const cy = Math.floor(m.y + m.h / 2);
  const r = Math.floor(m.w / 2);
  const adim = Math.max(3, Math.floor(r / px));

  ctx.save();
  if (m.buyuk) {
    const izYon = m.vx > 0 ? -1 : 1;
    for (let i = 1; i <= 4; i++) {
      pRect(cx + izYon * (r + i * px * 2), cy + ((i % 2 ? -1 : 1) * px * 2), px, px, "rgba(224,242,254,0.75)");
      pRect(cx + izYon * (r + i * px * 2.5), cy, px, px, "rgba(125,211,252,0.55)");
    }
  }

  for (let gx = -adim; gx <= adim; gx++) {
    for (let gy = -adim; gy <= adim; gy++) {
      const dist = Math.hypot(gx, gy);
      if (dist <= adim + 0.25) {
        let renk = "#e0f2fe";
        if (dist > adim - 0.85) renk = "#0284c7";
        else if (gx + gy > adim * 0.45) renk = "#7dd3fc";
        else if (gx < -adim * 0.15 && gy < -adim * 0.15) renk = "#ffffff";
        pRect(cx + gx * px, cy + gy * px, px, px, renk);
      }
    }
  }

  const dx = Math.cos(m.aci || 0) * (r * 0.45);
  const dy = Math.sin(m.aci || 0) * (r * 0.45);
  pRect(cx + dx, cy + dy, px, px, "#38bdf8");
  ctx.restore();
}

function cizSokDalgasi(sd) {
  ctx.save();
  const zeminY = finalBoss ? finalBoss.tabanY + finalBoss.h : SANAL_H - KARE * 2;
  const dalgaSol = Math.floor(sd.merkezX - sd.yaricap);
  const dalgaSag = Math.floor(sd.merkezX + sd.yaricap);
  const px = 6;

  const cizPikselDuvar = (x) => {
    pRect(x - sd.kalinlik / 2, KARE, sd.kalinlik, zeminY - KARE, "rgba(220, 38, 38, 0.62)");
    pRect(x - sd.kalinlik * 0.28, KARE, sd.kalinlik * 0.56, zeminY - KARE, "rgba(250, 204, 21, 0.9)");
    pRect(x - px / 2, KARE, px, zeminY - KARE, "#ffffff");

    for (let i = 0; i < 4; i++) {
      pRect(x - px * 2 + i * px, zeminY - px * (2 + (i % 2)), px, px * 2, "#fef08a");
    }
  };

  cizPikselDuvar(dalgaSol);
  cizPikselDuvar(dalgaSag);

  pRect(dalgaSol, zeminY - px, dalgaSag - dalgaSol, px, "rgba(254, 240, 138, 0.85)");
  ctx.restore();
}

function cizMaviIsin(isin) {
  ctx.save();
  ctx.lineCap = "butt";

  if (isin.faz === "uyari") {
    const ilerleme = 1 - isin.sayac / isin.maxSayac;
    const nabiz = 0.16 + Math.abs(Math.sin(Date.now() * 0.02)) * 0.18;
    const alpha = 0.16 + ilerleme * 0.24 + nabiz;

    ctx.strokeStyle = `rgba(125, 211, 252, ${alpha})`;
    ctx.lineWidth = Math.max(8, Math.floor((isin.kalinlik * 0.8) / 4) * 4);
    ctx.beginPath();
    ctx.moveTo(isin.x1, isin.y1);
    ctx.lineTo(isin.x2, isin.y2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(224, 242, 254, ${0.5 + ilerleme * 0.45})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(isin.x1, isin.y1);
    ctx.lineTo(isin.x2, isin.y2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    const titresim = (Math.floor(Date.now() / 50) % 2 === 0) ? 4 : -4;
    const w = Math.max(12, Math.floor((isin.kalinlik + titresim) / 4) * 4);

    ctx.strokeStyle = "rgba(29, 78, 216, 0.68)";
    ctx.lineWidth = w + 16;
    ctx.beginPath();
    ctx.moveTo(isin.x1, isin.y1);
    ctx.lineTo(isin.x2, isin.y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(56, 189, 248, 0.96)";
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(isin.x1, isin.y1);
    ctx.lineTo(isin.x2, isin.y2);
    ctx.stroke();

    ctx.strokeStyle = "#f0f9ff";
    ctx.lineWidth = Math.max(6, Math.floor((w * 0.34) / 4) * 4);
    ctx.beginPath();
    ctx.moveTo(isin.x1, isin.y1);
    ctx.lineTo(isin.x2, isin.y2);
    ctx.stroke();
  }

  ctx.restore();
}

function cizEjderha(ej) {
  const ax = ej.x - Math.cos(ej.aci) * ej.geriTepme;
  const ay = ej.y - Math.sin(ej.aci) * ej.geriTepme;
  const bx = ax + Math.cos(ej.aci) * 1450;
  const by = ay + Math.sin(ej.aci) * 1450;

  if (ej.faz === "uyari" || ej.faz === "ates") {
    cizMaviIsin({
      x1: ax, y1: ay, x2: bx, y2: by,
      kalinlik: ej.kalinlik,
      faz: ej.faz === "uyari" ? "uyari" : "aktif",
      sayac: ej.sayac,
      maxSayac: ej.maxSayac
    });
  }

  ctx.save();
  ctx.translate(Math.floor(ax), Math.floor(ay));
  ctx.rotate(ej.aci);
  if (ej.faz === "kaybol") {
    ctx.globalAlpha = Math.max(0, ej.sayac / 12);
  }

  const p = 8;
  const hazirlikOrani = ej.faz === "uyari" ? (1 - ej.sayac / ej.maxSayac) : 1;
  const ceneAciklik = ej.faz === "ates" ? p * 3.2 : (ej.faz === "uyari" ? p * 1.4 * hazirlikOrani : p * 1.2);
  const ustCeneKalk = ej.faz === "ates" ? -p * 0.9 : 0;

  pRect(-p * 7, -p * 6 + ustCeneKalk, p * 5, p * 2, "#020617");
  pRect(-p * 6, -p * 5 + ustCeneKalk, p * 4, p, "#38bdf8");
  pRect(-p * 8, -p * 7 + ustCeneKalk, p * 3, p * 2, "#020617");
  pRect(-p * 7, -p * 6 + ustCeneKalk, p * 2, p, "#bae6fd");

  pRect(-p * 6, p * 2 + ceneAciklik * 0.5, p * 4, p * 2, "#020617");
  pRect(-p * 5, p * 2.5 + ceneAciklik * 0.5, p * 3, p, "#0284c7");

  pRect(-p * 5, -p * 5 + ustCeneKalk, p * 9, p * 5, "#020617");
  pRect(-p * 4, -p * 4 + ustCeneKalk, p * 7, p * 3, "#e0f2fe");
  pRect(-p * 3, -p * 4 + ustCeneKalk, p * 5, p, "#ffffff");

  pRect(p * 3, -p * 4 + ustCeneKalk, p * 5, p * 4, "#020617");
  pRect(p * 3, -p * 3 + ustCeneKalk, p * 4, p * 2, "#bae6fd");
  pRect(p * 5.5, -p * 2.8 + ustCeneKalk, p, p * 0.8, "#020617");

  pRect(p * 2, ustCeneKalk, p, p * 1.4, "#ffffff");
  pRect(p * 4, ustCeneKalk, p, p * 1.6, "#ffffff");
  pRect(p * 6, ustCeneKalk, p, p * 1.2, "#ffffff");

  pRect(-p * 3, p * 0.5 + ceneAciklik, p * 10, p * 3, "#020617");
  pRect(-p * 2, p * 1 + ceneAciklik, p * 8, p * 1.8, "#cbd5e1");
  pRect(p * 1.5, -p * 0.5 + ceneAciklik, p, p * 1.2, "#ffffff");
  pRect(p * 3.5, -p * 0.7 + ceneAciklik, p, p * 1.4, "#ffffff");
  pRect(p * 5.5, -p * 0.4 + ceneAciklik, p, p * 1.1, "#ffffff");

  if (ej.faz === "uyari" || ej.faz === "ates") {
    const icY = ustCeneKalk + p * 0.2;
    const icH = Math.max(p, ceneAciklik + p * 0.8);
    pRect(p * 0.5, icY, p * 4, icH, ej.faz === "ates" ? "#38bdf8" : "rgba(56,189,248,0.65)");
    if (ej.faz === "ates") {
      pRect(p * 1.5, icY + p * 0.3, p * 3, Math.max(p * 0.6, icH - p * 0.6), "#ffffff");
    }
  }

  pRect(-p * 0.5, -p * 3.5 + ustCeneKalk, p * 3, p * 2.2, "#020617");
  pRect(p * 0.3, -p * 3 + ustCeneKalk, p * 1.8, p * 1.3, ej.faz === "ates" ? "#ffffff" : "#38bdf8");

  ctx.restore();
}

function bossKalpMetni(kalp, maxKalp) {
  const tam = Math.floor(kalp);
  const yarim = (kalp - tam) >= 0.49 ? 1 : 0;
  const bos = Math.max(0, maxKalp - tam - yarim);
  return "❤️".repeat(tam) + (yarim ? "💔" : "") + "🖤".repeat(bos);
}

function ciz() {
  ctx.clearRect(0, 0, SANAL_W, SANAL_H);

  ctx.save();
  if (ekranSallanti > 0) {
    const siddet = ekranSallanti * 0.75;
    ctx.translate((Math.random() - 0.5) * siddet, (Math.random() - 0.5) * siddet);
  }

  const seviyeVeri = SEVIYELER[mevcutSeviye];
  let bgAd = seviyeVeri.arkaPlan;
  if (seviyeVeri.bossOdasi && !resimHazir(bgAd)) {
    if (resimHazir("bg5")) bgAd = "bg5";
    else if (resimHazir("boss_bg")) bgAd = "boss_bg";
  }

  if (resimHazir(bgAd)) {
    const bgResim = resimler[bgAd].kaynak;
    if (seviyeVeri.bossOdasi) {
      ctx.drawImage(bgResim, 0, 0, SANAL_W, SANAL_H);
    } else {
      const kayma = Math.floor(kameraX * 0.35);
      const ilkParca = Math.floor(kayma / SANAL_W);
      for (let i = ilkParca; i <= ilkParca + 1; i++) {
        const drawX = i * SANAL_W - kayma;
        ctx.save();
        if (i % 2 !== 0) {
          ctx.translate(drawX + SANAL_W + 1, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(bgResim, 0, 0, SANAL_W + 2, SANAL_H);
        } else {
          ctx.drawImage(bgResim, drawX - 1, 0, SANAL_W + 2, SANAL_H);
        }
        ctx.restore();
      }
    }
  } else {
    ctx.fillStyle = seviyeVeri.bossOdasi ? "#060812" : "#1e293b";
    ctx.fillRect(0, 0, SANAL_W, SANAL_H);
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  for (let k of karlar) {
    ctx.beginPath();
    ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(-Math.floor(kameraX), 0);

  const doku = blokDokulari[mevcutSeviye] || blokDokulari[0];
  for (let b of bloklar) {
    if (b.x + b.w < kameraX || b.x > kameraX + SANAL_W) continue;
    ctx.drawImage(b.karli ? doku.karli : doku.derin, b.x, b.y);
  }

  if (magaraGirisi && magaraGirisi.x + magaraGirisi.w >= kameraX && magaraGirisi.x <= kameraX + SANAL_W) {
    const mx = magaraGirisi.x;
    const my = magaraGirisi.y;
    const mw = magaraGirisi.w;
    const mh = magaraGirisi.h;
    const cx = mx + mw / 2;

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx, my + 56, mw / 2 + 6, Math.PI, 0);
    ctx.lineTo(mx + mw + 6, my + mh);
    ctx.lineTo(mx - 6, my + mh);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, my + 56, mw / 2 + 2, Math.PI, 0);
    ctx.lineTo(mx + mw + 2, my + mh);
    ctx.moveTo(mx - 2, my + mh);
    ctx.lineTo(mx - 2, my + 56);
    ctx.stroke();

    const icGrad = ctx.createRadialGradient(cx, my + 86, 6, cx, my + 86, 58);
    icGrad.addColorStop(0, "#020617");
    icGrad.addColorStop(0.7, "#050914");
    icGrad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = icGrad;
    ctx.beginPath();
    ctx.arc(cx, my + 60, mw / 2 - 12, Math.PI, 0);
    ctx.lineTo(mx + mw - 12, my + mh);
    ctx.lineTo(mx + 12, my + mh);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#bae6fd";
    const disler = [cx - 26, cx - 8, cx + 10, cx + 26];
    for (let dx of disler) {
      ctx.beginPath();
      ctx.moveTo(dx - 5, my + 24);
      ctx.lineTo(dx + 5, my + 24);
      ctx.lineTo(dx, my + 42);
      ctx.closePath();
      ctx.fill();
    }

    const parilti = 0.45 + Math.sin(Date.now() * 0.005) * 0.35;
    ctx.fillStyle = `rgba(239, 68, 68, ${parilti})`;
    ctx.fillRect(cx - 12, my + 78, 6, 4);
    ctx.fillRect(cx + 6, my + 78, 6, 4);
  }

  for (let b of buzEngeller) {
    if (b.x + b.w < kameraX || b.x > kameraX + SANAL_W) continue;
    ctx.fillStyle = "rgba(186, 230, 253, 0.78)";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
    if (engelSayac < 180) {
      ctx.strokeStyle = "#0369a1";
      ctx.beginPath();
      ctx.moveTo(b.x + 6, b.y + 8);
      ctx.lineTo(b.x + 26, b.y + 24);
      ctx.lineTo(b.x + 14, b.y + 42);
      ctx.stroke();
    }
  }

  const gizliSinirX = seviyeVeri.gizliSolSinir ? seviyeVeri.gizliSolSinir * KARE : 0;
  ctx.save();
  if (oyuncu.x < gizliSinirX) ctx.globalAlpha = 0.45;
  for (let b of sahteBloklar) {
    if (b.x + b.w < kameraX || b.x > kameraX + SANAL_W) continue;
    ctx.drawImage(b.karli ? doku.karli : doku.derin, b.x, b.y);
  }
  ctx.restore();

  if (duvarAktif && duvarX + DUVAR_W + 24 > kameraX) {
    const sagKenar = duvarX + DUVAR_W;
    ctx.fillStyle = "rgba(12, 74, 110, 0.78)";
    ctx.fillRect(Math.min(kameraX, duvarX), 0, Math.max(0, sagKenar - Math.min(kameraX, duvarX)), SANAL_H);
    ctx.fillStyle = "rgba(56, 189, 248, 0.9)";
    ctx.fillRect(sagKenar - 14, 0, 14, SANAL_H);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(sagKenar - 4, 0, 4, SANAL_H);

    if (seviyeVeri.duvarSivri) {
      for (let sy = 0; sy < SANAL_H; sy += 36) {
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.moveTo(sagKenar, sy);
        ctx.lineTo(sagKenar + 24, sy + 18);
        ctx.lineTo(sagKenar, sy + 36);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(sagKenar, sy + 6);
        ctx.lineTo(sagKenar + 16, sy + 18);
        ctx.lineTo(sagKenar, sy + 22);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  for (let e of esyalar) {
    if (e.alindi) continue;
    const yukariAsagi = Math.sin(e.salinim) * 6;
    if (resimHazir(e.tur)) {
      orantiliCiz(resimler[e.tur], e.x, e.y + yukariAsagi, e.w, e.h, 1);
    } else if (e.tur === "gizemli_tas") {
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2 + yukariAsagi;
      ctx.fillStyle = "rgba(192, 132, 252, 0.35)";
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#a855f7";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18);
      ctx.lineTo(cx + 13, cy);
      ctx.lineTo(cx, cy + 18);
      ctx.lineTo(cx - 13, cy);
      ctx.closePath();
      ctx.fill();
    } else if (e.tur === "kilic") {
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2 + yukariAsagi;
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(cx - 4, cy - 22, 8, 30);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx - 14, cy + 6, 28, 6);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(cx - 3, cy + 12, 6, 12);
    } else if (e.tur === "kahve") {
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2 + yukariAsagi;
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.fillRect(cx - 6, cy - 22, 3, 8);
      ctx.fillRect(cx + 3, cy - 25, 3, 10);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(cx - 12, cy - 10, 22, 22);
      ctx.fillStyle = "#78350f";
      ctx.fillRect(cx - 10, cy - 8, 18, 5);
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + 10, cy - 5, 7, 12);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(cx - 16, cy + 12, 30, 4);
    } else {
      ctx.fillStyle = e.tur === "kalkan" ? "#38bdf8" : (e.tur === "migfer" ? "#a855f7" : "#facc15");
      ctx.fillRect(e.x, e.y + yukariAsagi, e.w, e.h);
    }
  }

  for (let isin of isinlar) cizMaviIsin(isin);
  for (let ej of ejderhalar) cizEjderha(ej);
  for (let sd of sokDalgalari) cizSokDalgasi(sd);
  for (let s of sarkitlar) cizSarkit(s);
  for (let d of karDalgalari) cizKarDalgasi(d);
  for (let m of mermiler) cizKartopu(m);

  // Boss yenildiğinde piksellere ayrılıp havaya solarak uçma çizimi
  if (finalBoss && finalBoss.aktif && finalBoss.durum === "oluyor") {
    const erimeOrani = Math.min(1, finalBoss.olumSayac / 118);

    // Kalan boss gövdesi yukarıdan aşağıya doğru yavaşça eriyerek kaybolur
    if (erimeOrani < 1) {
      const kesmeY = finalBoss.y + finalBoss.h * erimeOrani;
      const titremeX = (Math.random() - 0.5) * 4 * (1 - erimeOrani);

      ctx.save();
      ctx.beginPath();
      ctx.rect(finalBoss.x - 80, kesmeY, finalBoss.w + 160, finalBoss.y + finalBoss.h - kesmeY + 30);
      ctx.clip();
      ctx.globalAlpha = Math.max(0.15, 1 - erimeOrani * 0.5);
      ctx.filter = "brightness(1.35) drop-shadow(0 0 12px rgba(186,230,253,0.75))";

      if (resimHazir(finalBoss.olumKare)) {
        orantiliCiz(resimler[finalBoss.olumKare], finalBoss.x + titremeX, finalBoss.y, finalBoss.w, finalBoss.h, finalBoss.yon, true);
      } else if (resimHazir("boss_final_dur")) {
        orantiliCiz(resimler["boss_final_dur"], finalBoss.x + titremeX, finalBoss.y, finalBoss.w, finalBoss.h, finalBoss.yon, true);
      } else {
        ctx.fillStyle = "#111827";
        ctx.fillRect(finalBoss.x + titremeX, finalBoss.y, finalBoss.w, finalBoss.h);
      }
      ctx.restore();
    }

    // Ayrılıp havaya doğru solarak uçan pikseller
    ctx.save();
    for (let p of bossOlumPikselleri) {
      if (finalBoss.olumSayac >= p.gecikme && p.alpha > 0.01) {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.renk;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.boyut, p.boyut);
      }
    }
    ctx.restore();
  } else if (finalBoss && finalBoss.aktif && finalBoss.kalp > 0) {
    let bossKare = "boss_final_dur";
    const p3 = finalBoss.phase === 3;
    const sicriyor = finalBoss.durum === "zipla_yukari" || finalBoss.durum === "zipla_hava" || finalBoss.durum === "zipla_asagi";

    if (finalBoss.durum === "yorgun" && resimHazir("boss_final_yorul")) {
      bossKare = "boss_final_yorul";
    } else if (p3) {
      if ((finalBoss.durum === "zipla_yukari" || finalBoss.durum === "zipla_hava") && resimHazir("boss_final_p3_zipla")) {
        bossKare = "boss_final_p3_zipla";
      } else if ((finalBoss.durum === "zipla_asagi" || finalBoss.aktifSaldiri === "zipla_vur" || finalBoss.aktifSaldiri === "dalga") && resimHazir("boss_final_p3_yer")) {
        bossKare = "boss_final_p3_yer";
      } else if ((finalBoss.aktifSaldiri === "sarkit" || finalBoss.aktifSaldiri === "isin") && resimHazir("boss_final_p3_yukari")) {
        bossKare = "boss_final_p3_yukari";
      } else if (finalBoss.aktifSaldiri === "isin_topu" && resimHazir("boss_final_p3_one")) {
        bossKare = "boss_final_p3_one";
      } else if (resimHazir("boss_final_p3_dur")) {
        bossKare = "boss_final_p3_dur";
      } else if (finalBoss.aktifSaldiri === "sarkit" || finalBoss.aktifSaldiri === "isin") {
        bossKare = "boss_final_yukari";
      } else if (finalBoss.aktifSaldiri === "dalga" || finalBoss.aktifSaldiri === "zipla_vur") {
        bossKare = "boss_final_yer";
      } else if (finalBoss.aktifSaldiri === "isin_topu") {
        bossKare = "boss_final_one";
      }
    } else {
      if (finalBoss.aktifSaldiri === "sarkit" || finalBoss.aktifSaldiri === "isin") {
        bossKare = "boss_final_yukari";
      } else if (finalBoss.aktifSaldiri === "dalga") {
        bossKare = "boss_final_yer";
      } else if (finalBoss.aktifSaldiri === "kartopu") {
        bossKare = "boss_final_one";
      }
    }

    const bcx = finalBoss.x + finalBoss.w / 2;
    const bcy = finalBoss.y + finalBoss.h / 2;

    if (finalBoss.durum === "yorgun") {
      const auraNabiz = 0.25 + Math.abs(Math.sin(finalBoss.parlamaSayac * 0.12)) * 0.35;
      const auraGrad = ctx.createRadialGradient(bcx, bcy, 20, bcx, bcy, finalBoss.h * 0.72);
      auraGrad.addColorStop(0, `rgba(255, 255, 255, ${auraNabiz})`);
      auraGrad.addColorStop(0.6, `rgba(186, 230, 253, ${auraNabiz * 0.5})`);
      auraGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(bcx, bcy, finalBoss.h * 0.72, 0, Math.PI * 2);
      ctx.fill();
    } else if (sicriyor) {
      const kirmiziGrad = ctx.createRadialGradient(bcx, bcy, 18, bcx, bcy, finalBoss.h * 0.75);
      kirmiziGrad.addColorStop(0, "rgba(239, 68, 68, 0.55)");
      kirmiziGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = kirmiziGrad;
      ctx.beginPath();
      ctx.arc(bcx, bcy, finalBoss.h * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    const beyazParla = finalBoss.durum === "yorgun" && Math.floor(finalBoss.parlamaSayac / 10) % 2 === 0;
    const yorgunNefesY = finalBoss.durum === "yorgun" ? Math.sin(finalBoss.parlamaSayac * 0.18) * 3 : 0;

    ctx.save();
    if (beyazParla) {
      ctx.filter = "brightness(1.85) drop-shadow(0 0 14px rgba(255,255,255,0.85))";
    } else if (sicriyor) {
      ctx.filter = "drop-shadow(0 0 22px rgba(239,68,68,0.95))";
    } else if (finalBoss.phase === 3) {
      ctx.filter = "drop-shadow(0 0 16px rgba(239,68,68,0.8))";
    } else if (finalBoss.phase === 2) {
      ctx.filter = "drop-shadow(0 0 12px rgba(56,189,248,0.65))";
    }

    if (resimHazir(bossKare)) {
      orantiliCiz(resimler[bossKare], finalBoss.x, finalBoss.y + yorgunNefesY, finalBoss.w, finalBoss.h, finalBoss.yon, true);
    } else if (resimHazir("boss_final_dur")) {
      orantiliCiz(resimler["boss_final_dur"], finalBoss.x, finalBoss.y + yorgunNefesY, finalBoss.w, finalBoss.h, finalBoss.yon, true);
    } else {
      ctx.fillStyle = beyazParla ? "#e2e8f0" : "#111827";
      ctx.fillRect(finalBoss.x, finalBoss.y + yorgunNefesY, finalBoss.w, finalBoss.h);
      ctx.strokeStyle = beyazParla ? "#ffffff" : (finalBoss.phase === 3 ? "#ef4444" : "#38bdf8");
      ctx.lineWidth = 4;
      ctx.strokeRect(finalBoss.x, finalBoss.y + yorgunNefesY, finalBoss.w, finalBoss.h);

      ctx.fillStyle = finalBoss.durum === "yorgun" ? "#facc15" : (finalBoss.phase === 2 ? "#38bdf8" : "#ef4444");
      ctx.fillRect(finalBoss.x + 32, finalBoss.y + 42 + yorgunNefesY, 16, 8);
      ctx.fillRect(finalBoss.x + 68, finalBoss.y + 42 + yorgunNefesY, 16, 8);
    }
    ctx.restore();

    if (finalBoss.durum === "yorgun") {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const aci = finalBoss.parlamaSayac * 0.08 + (i * Math.PI * 2) / 3;
        const yx = bcx + Math.cos(aci) * 46;
        const yy = finalBoss.y - 10 + Math.sin(aci) * 10;
        pRect(yx - 4, yy - 4, 8, 8, "#fde047");
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px 'Pixelify Sans', monospace";
      ctx.textAlign = "center";
      ctx.shadowColor = "#0284c7";
      ctx.shadowBlur = 10;
      ctx.fillText("⚡ YORULDU! ŞİMDİ VUR!", bcx, finalBoss.y - 28);
      ctx.restore();
    }
  }

  for (let r of rakipler) {
    if (!r.hayatta) continue;

    if (r.hasarSuresi % 6 < 3) {
      let kare, yedekDur, yedekYuru;
      if (r.tur === "boss3") {
        yedekDur = "boss3_dur";
        yedekYuru = "boss3_yuru1";
        if (r.atAnimSuresi > 0 && resimHazir("boss3_at")) {
          kare = "boss3_at";
        } else if (Math.abs(r.vx) > 0.05) {
          kare = Math.floor(r.animSayac) % 2 === 0 ? "boss3_yuru1" : "boss3_yuru2";
        } else {
          kare = "boss3_dur";
        }
      } else {
        yedekDur = "rakip1_dur";
        yedekYuru = "rakip1_yuru1";
        kare = Math.abs(r.vx) > 0.1
          ? (Math.floor(r.animSayac) % 2 === 0 ? "rakip1_yuru1" : "rakip1_yuru2")
          : "rakip1_dur";
      }

      if (resimHazir(kare)) {
        orantiliCiz(resimler[kare], r.x, r.y, r.w, r.h, r.yon);
      } else if (resimHazir(yedekDur)) {
        orantiliCiz(resimler[yedekDur], r.x, r.y, r.w, r.h, r.yon);
      } else if (resimHazir(yedekYuru)) {
        orantiliCiz(resimler[yedekYuru], r.x, r.y, r.w, r.h, r.yon);
      } else {
        ctx.fillStyle = r.tur === "boss3" ? "#7e22ce" : "#ef4444";
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
    }

    if (r.maxHp > 1) {
      const barW = r.tur === "boss3" ? 76 : 46;
      const barH = r.tur === "boss3" ? 9 : 7;
      const barX = r.x + (r.w - barW) / 2;
      const barY = r.y - 18;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
      ctx.fillStyle = r.tur === "boss3" ? "#c084fc" : "#ef4444";
      ctx.fillRect(barX, barY, (r.hp / r.maxHp) * barW, barH);
    }
  }

  if (oyuncu.dokunulmazlik % 8 < 4) {
    let durum = "dur";
    if (!oyuncu.yerde) {
      durum = "zipla";
    } else if (oyuncu.vx !== 0) {
      durum = Math.floor(oyuncu.animSayac) % 2 === 0 ? "yuru1" : "yuru2";
    }

    let cizilecek = null;
    if (oyuncu.parrySuresi > 0 && resimHazir("penguen_parry")) {
      cizilecek = "penguen_parry";
    } else if (kilicAlindi && resimHazir("penguen_kilic_" + durum)) {
      cizilecek = "penguen_kilic_" + durum;
    } else if (migferAlindi && resimHazir("penguen_migfer_" + durum)) {
      cizilecek = "penguen_migfer_" + durum;
    } else if (kalkanAlindi && resimHazir("penguen_kalkan_" + durum)) {
      cizilecek = "penguen_kalkan_" + durum;
    } else if (ayakkabiAlindi && resimHazir("penguen_ayakkabi_" + durum)) {
      cizilecek = "penguen_ayakkabi_" + durum;
    } else if (resimHazir("penguen_" + durum)) {
      cizilecek = "penguen_" + durum;
    } else if (resimHazir("penguen_dur")) {
      cizilecek = "penguen_dur";
    }

    if (cizilecek) {
      orantiliCiz(resimler[cizilecek], oyuncu.x, oyuncu.y, oyuncu.w, oyuncu.h, oyuncu.yon);
    } else {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(oyuncu.x, oyuncu.y, oyuncu.w, oyuncu.h);
    }

    if (oyuncu.parrySuresi > 0) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(oyuncu.x + oyuncu.w / 2, oyuncu.y + oyuncu.h / 2, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
  ctx.restore();

  if (finalBoss && finalBoss.aktif && finalBoss.durum !== "oluyor" && !videoOynuyor) {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(SANAL_W / 2 - 220, 16, 440, 62);
    ctx.strokeStyle = finalBoss.phase === 3 ? "#ef4444" : (finalBoss.phase === 2 ? "#60a5fa" : "#38bdf8");
    ctx.lineWidth = 2;
    ctx.strokeRect(SANAL_W / 2 - 220, 16, 440, 62);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 20px 'Pixelify Sans', monospace";
    ctx.textAlign = "center";
    const kalpler = bossKalpMetni(finalBoss.kalp, finalBoss.maxKalp);
    ctx.fillText(`FİNAL BOSS (PHASE ${finalBoss.phase})  ${kalpler}`, SANAL_W / 2, 42);

    const barX = SANAL_W / 2 - 190;
    const barY = 54;
    const barW = 380;
    const barH = 12;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(barX, barY, barW, barH);

    if (finalBoss.durum === "yorgun") {
      const oran = finalBoss.yorgunSayac / 300;
      ctx.fillStyle = "#fde047";
      ctx.fillRect(barX, barY, barW * oran, barH);
    } else {
      const oran = Math.max(0, Math.min(1, finalBoss.phaseSuresi / (finalBoss.phaseMaxSure || 2400)));
      ctx.fillStyle = finalBoss.phase === 3 ? "#ef4444" : (finalBoss.phase === 2 ? "#3b82f6" : "#38bdf8");
      ctx.fillRect(barX, barY, barW * oran, barH);
    }
    ctx.restore();
  }

  if (bildirimSuresi > 0 && bildirimMetni) {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(SANAL_W / 2 - 380, 155, 760, 52);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.strokeRect(SANAL_W / 2 - 380, 155, 760, 52);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 21px 'Pixelify Sans', monospace";
    ctx.textAlign = "center";
    ctx.fillText(bildirimMetni, SANAL_W / 2, 188);
    ctx.restore();
  }

  if (hasarEfektSuresi > 0) {
    ctx.fillStyle = `rgba(239, 68, 68, ${(hasarEfektSuresi / 18) * 0.35})`;
    ctx.fillRect(0, 0, SANAL_W, SANAL_H);
  }
  if (parryEfektSuresi > 0) {
    ctx.fillStyle = `rgba(56, 189, 248, ${(parryEfektSuresi / 14) * 0.28})`;
    ctx.fillRect(0, 0, SANAL_W, SANAL_H);
  }
  if (iyilesEfektSuresi > 0) {
    ctx.fillStyle = `rgba(74, 222, 128, ${(iyilesEfektSuresi / 24) * 0.28})`;
    ctx.fillRect(0, 0, SANAL_W, SANAL_H);
  }
}

function oyunDongusu(simdi) {
  if (!oyunAktif) return;
  if (!sonZaman) sonZaman = simdi;
  let fark = simdi - sonZaman;
  sonZaman = simdi;
  if (fark > 100) fark = 100;

  birikenZaman += fark;
  while (birikenZaman >= SABIT_ADIM) {
    guncelle();
    birikenZaman -= SABIT_ADIM;
  }

  ciz();
  animasyonId = requestAnimationFrame(oyunDongusu);
}

window.oyunuBaslat = function () {
    if (window.matchMedia("(pointer: coarse)").matches && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
  sesHazirla();
  girisMuzik.pause();
  girisMuzik.currentTime = 0;
  menuMuzik.pause();
  menuMuzik.currentTime = 0;
  arkaPlanVideo.pause();
  anaMenu.classList.add("gizli");
  document.getElementById("oyunEkrani").classList.remove("gizli");
  boyutuAyarla();
  olumSayisi = 0;
  oyunAktif = true;
  sonZaman = 0;
  birikenZaman = 0;
  seviyeyiYukle(0, true, false, false);
  cancelAnimationFrame(animasyonId);
  animasyonId = requestAnimationFrame(oyunDongusu);
};

window.menuyeDon = function () {
  oyunAktif = false;
  if (videoOynuyor) {
    bossVideoPlayer.pause();
    bossVideoEkrani.classList.add("gizli");
    videoOynuyor = false;
  }
  haritaOverlayKapat();
  seviyeMuzigiDurdur();
  cancelAnimationFrame(animasyonId);
  document.getElementById("oyunEkrani").classList.add("gizli");
  anaMenu.classList.remove("gizli");
  arkaPlanVideo.play();
  menuMuzik.currentTime = 0;
  menuMuzik.play().catch(() => {});
};
// ==========================================
// MOBİL DOKUNMATİK KONTROLLER VE EKRAN AYARI
// ==========================================
function mobilButonlariGuncelle() {
  const btnParry = document.getElementById("btnParry");
  const btnKahve = document.getElementById("btnKahve");

  if (btnParry) {
    if (kalkanAlindi) {
      btnParry.classList.remove("gizli");
      btnParry.classList.toggle("pasif", oyuncu.parryBekleme > 0 && oyuncu.parrySuresi <= 0);
    } else {
      btnParry.classList.add("gizli");
    }
  }

  if (btnKahve) {
    if (kahveAlindi) {
      btnKahve.classList.remove("gizli");
      btnKahve.classList.toggle("pasif", kahveHakki <= 0);
    } else {
      btnKahve.classList.add("gizli");
    }
  }
}

const _orijinalUiGuncelle = uiGuncelle;
uiGuncelle = function () {
  _orijinalUiGuncelle();
  mobilButonlariGuncelle();
};

function mobilBasiliTusBagla(id, tusKodu) {
  const btn = document.getElementById(id);
  if (!btn) return;

  const bas = (e) => {
    e.preventDefault();
    sesHazirla();
    tuslar[tusKodu] = true;
    btn.classList.add("basili");
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
  };

  const birak = (e) => {
    e.preventDefault();
    tuslar[tusKodu] = false;
    btn.classList.remove("basili");
  };

  btn.addEventListener("pointerdown", bas);
  btn.addEventListener("pointerup", birak);
  btn.addEventListener("pointercancel", birak);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}

function mobilTekTikBagla(id, islem) {
  const btn = document.getElementById(id);
  if (!btn) return;

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    sesHazirla();
    btn.classList.add("basili");
    islem();
  });

  const birak = () => btn.classList.remove("basili");
  btn.addEventListener("pointerup", birak);
  btn.addEventListener("pointercancel", birak);
  btn.addEventListener("pointerleave", birak);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}

mobilBasiliTusBagla("btnSol", "ArrowLeft");
mobilBasiliTusBagla("btnSag", "ArrowRight");

mobilTekTikBagla("btnZipla", () => {
  ziplamaBasildi = true;
});

mobilTekTikBagla("btnParry", () => {
  if (oyunAktif && !seviyeBitti && !videoOynuyor && kalkanAlindi && oyuncu.parrySuresi <= 0 && oyuncu.parryBekleme <= 0) {
    oyuncu.parrySuresi = 60;
    oyuncu.parryBekleme = 180;
    sesEfekti("parry_ac");
    uiGuncelle();
  }
});

mobilTekTikBagla("btnKahve", () => {
  if (oyunAktif && !seviyeBitti && !videoOynuyor && kahveHakki > 0 && oyuncu.can < oyuncu.maxCan) {
    kahveHakki--;
    oyuncu.can = oyuncu.maxCan;
    iyilesEfektSuresi = 24;
    sesEfekti("kahve_ic");
    bildirimMetni = "☕ Kahve İçildi! Canlar Fullendi!";
    bildirimSuresi = 120;
    uiGuncelle();
  }
});

function hasarsizBasaDon() {
  const veri = SEVIYELER[mevcutSeviye];
  if (veri.bossOdasi) return;

  oyuncu.x = baslangicX;
  oyuncu.y = baslangicY;
  oyuncu.vx = 0;
  oyuncu.vy = 0;
  oyuncu.dokunulmazlik = 45;
  oyuncu.kafaVurusKilidi = false;
  geriTepmeSuresi = 0;
  bossArenada = false;
  duvarX = 0;
  sarkitSayac = veri.sarkitAralik || 137;
  sarkitlar = [];
  mermiler = [];
  karDalgalari = [];
  isinlar = [];
  ejderhalar = [];
  sokDalgalari = [];

  if (veri.engelSure && !kilicAlindi) {
    engelSayac = veri.engelSure;
    duvarAktif = false;
    buzEngeller = [];
    for (let s = 0; s < veri.harita.length; s++) {
      for (let k = 0; k < veri.harita[s].length; k++) {
        if (veri.harita[s][k] === "I") {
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
}

window.mobilYenile = function () {
  if (oyunAktif && !seviyeBitti && !videoOynuyor && !SEVIYELER[mevcutSeviye].bossOdasi) {
    hasarsizBasaDon();
  }
};

window.addEventListener("orientationchange", () => {
  setTimeout(boyutuAyarla, 150);
});

window.addEventListener("blur", () => {
  tuslar["ArrowLeft"] = false;
  tuslar["ArrowRight"] = false;
});
document.addEventListener("fullscreenchange", () => setTimeout(boyutuAyarla, 100));