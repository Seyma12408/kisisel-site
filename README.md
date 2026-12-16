# starseyma.com.tr

Kişisel sitem. Bir masaüstü gibi açılıyor: arkada Mersin denizine bakan bir ofis var, ben kod yazıyorum, Tolgahan Bey ara sıra yeni istekle geliyor. Pencerelerde projelerim, deneyimim ve sertifikalarım duruyor.

Canlı: https://starseyma.com.tr

## İçinde ne var
- Canvas ile çizilen ofis sahnesi. Saate göre gece ve gündüz oluyor. Telefonda simgeler alttaki şeride iniyor, ofis aradaki boşluğa sığıyor.
- Projeler, Hakkımda, Sertifikalar, İletişim ve işe alımcılar için Hızlı bakış pencereleri
- Bana sor: özgeçmişimden cevap veren, tarayıcıda çalışan küçük bir arama motoru. "Nasıl buldum?" görünümü hangi parçayı hangi puanla bulduğunu gösteriyor.
- Terminal: `yardim`, `ls`, `cat`, `git log`, `seymafetch`, `oyna dron` ve birkaç gizli komut
- Oyunlar: Konteyner kulesi, Drone teslimatı, Deploy gecesi, Sprint panosu. Hepsi yalnızca açılınca yükleniyor.

## Teknoloji
Vite ve TypeScript, framework yok. `worker/` klasöründe "Bana sor" için bir Cloudflare Worker var. Bilgisi, `npm run bilgi` ile sitedeki aynı veriden üretiliyor.

## Çalıştırma
```
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ klasörüne yayın dosyaları
```

## Klasörler
- `src/scene/`: ofis, deniz ve karakterler
- `src/desktop/`: pencereler ve simgeler
- `src/apps/`: her uygulama ayrı dosyada
- `src/games/`: oyunlar
- `src/data/`: projeler, özgeçmiş, replikler
