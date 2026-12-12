# Otoyol Sürüşü (v0.1, temel sürüm)
## Çalıştırma
Klasörde `npm start` (veya `python -m http.server 8080`), sonra http://localhost:8080. Dosyaya çift tıklamak çalışmaz (ES modülleri). Test: `npm test` (Node 20+). Kurulum ve derleme gerekmez; Three.js `vendor/` içindedir.
## Siteye yükleme
Klasörü olduğu gibi statik barındırmaya yükleyin. Gömmek için: `<iframe src="/oyun/index.html" allow="fullscreen; autoplay"></iframe>`
## Değiştirme
- Trafik: `src/traffic.js` içinde `TYPES` (en, yükseklik, boy), `COL` (renk), `makeTraffic(n)` (sayı).
- Oyuncu aracı ve iç mekân: `src/main.js`, "cockpit" bölümü. Yeni araç için bu bölümü ve `P` boyutlarını değiştirin.
- Sürüş fiziği: `src/physics.js`. Sesler: `src/audio.js`.
- Grafik varsayılanları: `src/main.js` başındaki `set`. Tuşlar: `press` ve `tick` içindeki tuş kodları. Arayüz: `src/ui.css`.
## Eksikler
- Modeller basit geometrilerden üretilir; profesyonel 3D model, gerçek PBR dokuları ve yansıma haritası yok.
- Sesler sentezdir, kayıt değildir.
- Gamepad, tuş atama ekranı, yağmur, kaporta deformasyonu, ayrı kontrol türü seçimi ve ekran modu ayarı (yalnız Tam ekran düğmesi) yok.
- Yakıt, mesafeye göre sadeleştirilmiş hesaplanır; emniyet kemeri göstergesi sabittir.
- Görev ilerlemesi ve ayarlar kaydedilmez.
- Gerçek telefonlarda ve uzun süreli performans açısından test edilmedi.
