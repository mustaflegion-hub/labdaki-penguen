# Labdaki Penguenin Macerası

**Canlı Site:** https://mustaflegion-hub.github.io/labdaki-penguen/  
**GitHub Deposu:** https://github.com/mustaflegion-hub/labdaki-penguen  
**Hazırlayan:** Mustafa Can Bakır

## Fikir
*Labdaki Penguenin Macerası*,M. Emre hocamızın sitesinde bulunan penguen fotoğraflarından yola çıkarak bu penguen için kısa bir hikâye kurguladım ve bunu bir oyuna dönüştürmek istedim ailesi kötü penguenler tarafından kaçırıldıktan sonra onları bulmak için yola çıkan 4 parkur bölümü ve 3 fazlı bir Final Boss savaşından oluşan tarayıcı tabanlı 2D pixel-art platform oyunudur. Hem hızlı refleks gerektiren klasik platform oyuncularına hem de hikâyeyi daha rahat deneyimlemek isteyenlere hitap etmek için **Kolay, Normal ve Zor** zorluk modlarıyla tasarlanmıştır. Sıradan tek ekranlı web oyunlarından farkı; her bölümde farklı arka plan ses ve görüntü bölüm ilerledikçe açılan ekipmanlar (ayakkabı, kalkan, miğfer, kılıç, kahve), gizli taşla açılan alternatif **Gizli Son**, mobil dokunmatik kontroller ve zorluk modlarına göre ayrılmış canlı skor tablosudur.

## İmza Etkileşimi
Oyunun akılda kalan imza etkileşimi, 2. bölümden itibaren açılan **[F] tuşuyla zamanlamalı Parry (Blok)** mekaniği ve **3 fazlı Final Boss savaşıdır**. Oyuncu buz sarkıtlarını, dev kartoplarını, şok dalgalarını ve mavi ışınları tam isabet anında bloklayarak hayatta kalır; boss yorulduğunda karşı saldırıya geçer ve boss yenildiğinde gövdesi gerçek zamanlı olarak piksellere ayrılıp havaya dağılır. Ayrıca gizli duvardan **Gizemli Taş**'ı bulan oyuncular boss odasında tamamen farklı bir sinematik sonla karşılaşır.

## Görsel Dil
* **Tarz ve Neden Bu Tarz:** Buz mağarası atmosferini nostaljik ama keskin bir hisle vermek için koyu soğuk tonlarda **2D Pixel Art** tarzı seçildi. Arayüz butonları bile üstünde kar birikintisi ve altında buz sarkıtı bulunan özel SVG efektleriyle aynı dünyaya bağlandı.
* **Renk Paleti:**
  * Gece Laciverti (Arka plan / Panel): `#0f172a` ve `#090f1d`
  * Buz Mavisi (Ana vurgu ve butonlar): `#38bdf8`
  * Kar Beyazı / Açık Buz (Metin ve parıltılar): `#e0f2fe` ve `#bae6fd`
  * Altın Sarısı (Uyarılar ve özel eşyalar): `#fde047`
  * Zorluk Vurguları: `#4ade80` (Kolay), `#facc15` (Normal), `#f87171` (Zor)
* **Yazı Tipi:** Başlıklar, HUD ve menülerde Türkçe karakter destekli **Pixelify Sans** (Google Fonts), yedek olarak `Courier New, monospace` kullanıldı.
* **Görsellerin Üretimi:**
  * **Kullanılan araç:** google flow
  * **Stil cümlesi:** 16-bit pixel art, soğuk mavi-lacivert ışıklandırma
  * **Örnek prompt:** bana pixel art mavimsi buzumsu ve karanlık hissetiren bir mağara görseli hazırla zemin düz olsun 

## Teknolojiler ve Kütüphaneler
* **HTML5 Canvas & Vanilla JavaScript (`game.js`, `levels.js`, `zorluk.js`, `duraklat.js`, `guvenlik.js`):** Harici oyun motoru kullanmadan 60 FPS sabit adımlı fizik, çarpışma algılama, kamera takibi, piksel dağılma animasyonları, ESC duraklatma menüsü.

* **Firebase Firestore (`firebase-app-compat.js` & `firebase-firestore-compat.js` v10.12.2):** Oyunu bitiren oyuncuların ölüm sayısını ve Gizemli Son durumunu Kolay/Normal/Zor sekmelerine ayırarak gerçek zamanlı çevrimiçi skor tablosunda saklar; veritabanı kurallarıyla sahte kayıt ve silme işlemlerini engeller.
* **Web Audio API:** Harici ses dosyasına ihtiyaç duymadan zıplama, karda yürüme, parry bloklama, buz kırılması ve boss saldırı efektlerini tarayıcı içinde anlık olarak sentezler ve genel ses çubuğuna bağlar.

## Yapay Zekâ ile Nasıl Çalıştım
* **Kullandığım araçlar:** Google Gemini (oyun mimarisi, kodlama, hata ayıklama, güvenlik ve zorluk dengelemesi), Visual Studio Code, GitHub Pages ve Firebase Console.
* **En çok işe yarayan üç prompt:**
  1. Mevcut `game.js` kodunu bozmadan harici modüllerle (`zorluk.js`, `duraklat.js`, `guvenlik.js`) Kolay/Normal/Zor parkurları, ESC ses menüsü ve hile koruması eklemek.
  2. Final Boss yenildiğinde karakter görselini gerçek zamanlı piksellere ayırıp yukarı doğru dağıtan animasyonu Canvas üzerinde yazdırmak.
  3. Firebase Firestore üzerinde zorluk modlarına göre ayrılmış benzersiz isimli skor tablosu kurmak.

* **Ajanın yanlış yaptığı ve benim düzelttiğim bir şey:** 4. bölümde miğfer giyiliyken `[F]` (Parry) tuşuna basıldığında karakterin miğferi kayboluyordu ve buz sarkıtları oyuncuyu geri iterek parkurdan düşürüyordu. Test sırasında bunları fark edip sarkıt geri itmesini kapattırdım ve parry sırasında miğferin korunmasını sağladım onun dışında boss savaşlarını aşırı zor şekilde yapılmıştı teker teker zorlukları söyleyip nasıl daha basit hale getirilebilceni ayarladım.

* **İlk hâlden son hâle yaptığım en önemli tasarım değişikliği ve nedeni:** İlk sürümde oyun tek ve oldukça zor bir parkur düzenine sahipti; test edenlerin takılmaması için 3 ayrı zorluk modu (Kolay/Normal/Zor), mobil cihazlar için büyütülmüş dokunmatik butonlar ve ESC ile açılan genel ses kontrol menüsü eklendi.

* **Yapay zekânın önerdiği ama kabul etmediğim bir şey ve nedeni:**  Başlangıçta tüm oyunu tek büyük dosyada yeniden yazma veya mobilde ağır videoları tamamen kaldırma önerisi yerine, mevcut çalışan game.js yapısını koruyup ek özellikleri ayrı JS dosyalarıyla bağlamayı tercih ettim

## Zorluklar ve Öğrendiklerim
* Büyük medya dosyalarının mobil cihazlarda yüklenme hızını doğrudan etkilediğini görerek seslerde `preload="none"` kullanımını ve mobil dokunmatik ekran uyumluluğunu (`pointer` olayları, `@media` kırılımları) öğrendim.
* Firebase Web SDK'sında ES Module (`import`) ile klasik `<script>` kullanımının farkını yaşayarak çözdüm ve istemci tarafında çalışan oyunlarda veritabanı güvenliğinin **Firestore Security Rules** ile sağlanması gerektiğini öğrendim.
* Git ve GitHub Pages üzerinden sürüm takibi yaparken dosya adlarının büyük/küçük harf duyarlılığının canlı yayında kritik olduğunu deneyimledim.

## Kaynaklar ve Lisanslar
* **Yazı Tipi:** Pixelify Sans — Google Fonts (SIL Open Font License 1.1)
* **Veritabanı SDK:** Firebase JavaScript SDK v10.12.2 — Google (Apache-2.0 License)
* **Görseller ve Videolar:** Proje için özel olarak üretildi.
* **Müzikler:**  Pixabay Music (Pixabay Content License - ücretsiz ve açık kullanım) ve OpenGameArt (CC0 / CC-BY açık lisanslı oyun müzikleri) üzerinden temin edildi.
