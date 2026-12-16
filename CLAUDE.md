# Şeyma Şen: kişisel site

Bu dosya projenin tarifidir. İşe başlamadan önce tamamını ve `index.html` dosyasını oku.

## Amaç
Ziyaretçinin unutmayacağı bir kişisel site. İki kişi için çalışmalı:
- **Meraklı ziyaretçi** gezer, oynar, gizli şeyler bulur.
- **İşe alım yapan kişi** 30 saniyede kim olduğumu, ne yaptığımı ve nasıl ulaşacağını görür.

Ben bilgisayar mühendisliği son sınıf öğrencisiyim. C#, ASP.NET Core, Python ve JavaScript biliyorum. Yayına alma sürecini öğrenmek istiyorum, bu yüzden build, deploy ve DNS adımlarında ne yaptığını ve nedenini kısaca anlat. Benimle Türkçe konuş.

## Mevcut durum
`index.html` çalışan ilk sürüm: tek dosyada HTML, CSS ve JavaScript. İçinde olanlar:
- Pencereleri açılan ve sürüklenen masaüstü
- Canvas ile çizilen, ziyaretçinin saatine göre değişen Mersin sahili
- 1995, 2007 ve 2026 görünümleri
- Projeler, Hakkımda, Sertifikalar, Bana sor, Terminal, İletişim
- Sahnede uçan, tıklanınca Icaron (TEKNOFEST takımım) penceresini açan drone
- Konteyner kulesi oyunu (simgeden veya arka plandaki gemiye tıklayınca)
- Hızlı bakış: işe alımcılar için sade sayfa
- `worker/`: "Bana sor" için Cloudflare Worker. Kod hazır, henüz yayınlanmadı.

Uydurma avı oyununu istemiyorum, geri ekleme.

Bu fikri ve görsel dili çok beğendim. Baştan tasarlama, üzerine ekle.

## Çalışma kuralları
- Aşamaları sırayla yap. Her aşamanın sonunda dur, nasıl deneyeceğimi söyle, onayımı bekle.
- Onayım olmadan push, deploy veya repo ayarı değişikliği yapma.
- Her aşama ayrı bir branch ve anlamlı commit olsun. Yayındaki site, yenisi hazır olana kadar çalışmaya devam etsin.
- Bilgi uydurma. Proje açıklamaları README'ye ve koda dayansın. Emin değilsen sor.
- Telefon numaramı siteye veya repoya koyma. CV'nin PDF'i eklenecekse önce numarasız sürümünü iste.
- API anahtarı, şifre ve bağlantı dizesi asla repoya veya tarayıcı koduna girmesin.

## Aşama 1: Projelerimi topla
1. `gh auth status` ile bak. Giriş yoksa `gh auth login` komutunu benim çalıştırmam gerektiğini söyle.
2. Herkese açık ve private bütün repoları listele, en son güncellenenler önce:
   `gh repo list Seyma12408 --limit 200 --json name,description,visibility,primaryLanguage,isFork,isArchived,pushedAt,url,homepageUrl`
   Son projelerimin çoğu canlıda. Canlı adresi `homepageUrl` veya README'de ara, açılıp açılmadığını dene, bulamazsan bana sor.
3. Her reponun README'sini, klasör yapısını ve ana kodunu incele. Şu tabloyu çıkar:
   repo, public/private, canlı adres, ne yapıyor, teknolojiler, durumu (tamam / eksik / emin değilim), gerekçe, siteye girsin mi.
   - **Eksik say:** boş veya yalnızca iskelet olan, ana özelliği yarım kalan, çalıştırılamayan projeler.
   - Fork'ları ve ders kopyalarını ayrı işaretle.
   - README'si olmayan ama çalışan projeyi eksik sayma, "README yazılmalı" diye not et.
4. **Dur ve tabloyu bana göster.** Siteye girecekleri ben onaylayacağım.
5. Private repolar için her birine şunlardan birini öner, kararı ben vereceğim. Görünürlüğü sen değiştirme.
   - **Public yap:** Kod bana ait, çalışıyor, README'si var, dosyalarda ve **bütün commit geçmişinde** gizli bilgi yok.
   - **Private kalsın, sitede göster:** Canlı ama kod paylaşılamaz. Sitede anlatım ve canlı bağlantı olur, kod bağlantısı olmaz.
   - **Hiç gösterme:** Eksik, ders kopyası veya başkasına ait.
   Private repolardan onayım olmadan siteye bilgi, kod veya ekran görüntüsü koyma. Müşteri, şirket veya gerçek kullanıcı verisi görürsen belirt.
6. Repolarda veya commit geçmişinde şifre, API anahtarı veya bağlantı dizesi görürsen bana dosya yolunu söyle, değerini yazma. Düzeltmeden önce anahtarın yenilenmesi gerektiğini hatırlat.
7. MedixFlow staj projesidir. Şirketin izni olduğunu onaylamadan kod bağlantısını ve ekran görüntüsünü koyma.

Onaylanan projeler `src/data/projects.json` içinde dursun: ad, tek cümlelik özet, çözdüğü sorun, benim katkım, teknolojiler, ekran görüntüsü, kod ve canlı bağlantısı, öne çıkan mı. Yeni proje eklemek yalnızca bu dosyaya kayıt eklemek olsun.

## Aşama 2: Kodu düzenle
- Vite ve TypeScript'e geç. React gibi bir framework ekleme, gerek yok.
- Önerilen yapı:
  - `src/scene/`: sahil ve hava
  - `src/desktop/`: pencereler, simgeler, alt çubuk
  - `src/apps/`: her uygulama ayrı dosyada
  - `src/eras/`: 1995, 2007, 2026 stilleri
  - `src/data/`: projeler ve özgeçmiş
- Geçişten sonra site öncekiyle aynı görünmeli ve çalışmalı. Önce bunu doğrula, sonra yeni özellik ekle.

## Aşama 3: Projeleri denenebilir yap
Ekran görüntüsü yerine, öne çıkan projelerin tarayıcıda çalışan küçük bir örneği olsun. Örnek verilerin demo olduğu belli olsun.
- **FlightBooking:** Harfleri dönen havalimanı panosu. Ziyaretçi uçuş seçer, koltuk seçer, kendi adına biniş kartı alır.
- **MedixFlow:** Raflı küçük bir depo. Son kullanma tarihi en yakın lotu önce çıkarma mantığını oynayarak gösterir.
- **LocalMind:** "Bana sor" uygulamasının kendisi (Aşama 4).
- Diğerleri: iyi bir pencere, ekran görüntüsü ve kısa anlatım yeterli. Projeler penceresine teknolojiye göre filtre ekle.

## Aşama 4: "Bana sor"u canlıya bağla
Bu aşamayı diğerlerinden önce de yapabiliriz.
1. `worker/src/index.js` ve `bilgi.js` dosyalarını bana kısaca açıkla.
2. `worker` klasöründe `npx wrangler login` komutunu ben çalıştıracağım. Ardından `npx wrangler deploy` için onayımı al.
3. Çıkan `workers.dev` adresini `index.html` içindeki `ASISTAN_URL` değişkenine yaz.
4. Siteyi yerel sunucuda aç (çift tıklanan dosya değil, `http://localhost` adresi gerekir) ve 10 soru dene: CV'de olan, olmayan, konu dışı, İngilizce ve kuralları bozmaya çalışan sorular. Uydurma varsa talimatı düzelt.
5. Ücretli plana geçirme. Günlük ücretsiz sınır dolunca site hazır cevaplara dönmeli, bunu da dene.
6. Yeni proje veya sertifika eklendiğinde hem siteyi hem `bilgi.js` dosyasını güncelle. İkisini tek kaynaktan üretmek daha iyi.

## Aşama 5: Oyun ve sürprizler
1. **Konteyner kulesi** çalışıyor. Oynayıp hissini iyileştir, kuralını değiştirmeden önce sor.
2. **Terminal** çalışıyor. Yeni projeler gelince komutları otomatik kapsamalı.
3. **Canlı hava:** Mersin'de yağmur varsa sahnede de yağsın. Anahtarsız bir servis kullan (ör. Open-Meteo, koşullarını kontrol et). Servis cevap vermezse sahne normal çalışsın.
4. **Keşif defteri:** 8 gizli şey. Ör. deniz fenerine tıklamak, gece yarısı gelmek, kulede uzaya çıkmak.
5. **Ses:** Varsayılan kapalı. Açılırsa dalga ve martı sesleri.

## Aşama 6: Hızlı bakış
"Hızlı bakış" penceresi hazır. Bunu ayrı bir sayfaya da dönüştür ve numarasız CV bağlantısını ekle. `/hizli/` adresi olsun ki başvurularda doğrudan paylaşabileyim. JavaScript kapalıyken de okunmalı, yazdırınca düzgün çıkmalı.

## Aşama 7: Yayın
- GitHub Pages, repo adı `seyma12408.github.io`. Artık build olduğu için Pages kaynağı **GitHub Actions** olmalı. Workflow dosyasını yaz ve satır satır ne yaptığını anlat.
- Paylaşım görseli, sayfa açıklaması, `sitemap.xml`, `robots.txt` ve özel 404 sayfası ekle.
- Domain aldıysam DNS kayıtlarını GitHub'ın güncel dokümanından doğrulayarak yazdır, ardından HTTPS'i zorunlu yap.

## Tasarım sınırları
- Sade Türkçe, birinci ağızdan. Slogan ve abartılı sıfat yok.
- Etki sahneden ve etkileşimden gelsin. Her yere kayarak beliren kutular, mor geçişler ve genel amaçlı kart ızgaraları ekleme.
- Bilinen şirketlerin logolarını, simgelerini veya oyun karakterlerini kopyalama. 1995 ve 2007 görünümleri dönemi hatırlatsın, belirli bir ürünü taklit etmesin.

## Her aşamada kontrol
- 360 px telefon, tablet ve geniş ekranda dene. Taşma ve üst üste binme olmasın.
- Klavyeyle tam kullanılabilsin, odak görünsün, Escape pencereyi kapatsın.
- `prefers-reduced-motion` açıkken hareket dursun.
- İlk açılış hafif olsun: model, ses ve oyunlar yalnızca açılınca yüklensin. Sekme görünmüyorken animasyon dursun.
- Konsolda hata olmasın, üç dönemin hepsinde dene.
