/** Odadaki konuşmalar. Yeni replik eklemek için listeye bir satır yazman yeterli. */

/** Balonlarda görünen ad */
export const PATRON_ADI = 'Tolgahan Bey';

/** Patronun getirdiği işler */
export const istekler = [
  'Şeyma, şu butonu biraz sola alır mısın?',
  'Müşteri logoyu büyütmek istiyor. Biraz daha. Biraz daha.',
  'Bu sayfa yarına yetişir mi?',
  'Admin paneline bir rapor ekleyelim, Excel’e de aktarsın.',
  'Giriş sayfası telefonda kayıyor, bakar mısın?',
  'Bu API neden iki saniye sürüyor?',
  'Mobilde menü açılmıyor diyorlar.',
  'Teklif formuna dosya yükleme ekleyelim.',
  'Siteyi akşam yayına alalım mı?',
  'Veritabanı yedeği alındı mı?',
  'Bu formu bir de İngilizce yapalım.',
  'Müşteri “biraz daha modern olsun” dedi.',
  'Stok raporu yanlış topluyor gibi.',
  'Yeni bir müşteri var, yarın sunum yapacağız.',
];

/** Arada gelen eleştiriler. Kırıcı değil, iş üstünde. */
export const elestiriler = [
  'Bu hâli olmamış, bir daha dene.',
  'Bu kadar mı sürdü?',
  'Yazılar çok küçük kalmış.',
  'Test etmeden mi gönderdin?',
  'Aynı hatayı ikinci kez görüyorum.',
  'Renkleri hiç beğenmedim.',
  'Dün çalışıyordu, bugün neden çalışmıyor?',
];

/** Şeyma'nın cevapları: pes etmez */
export const cevaplar = [
  'Hallederim.',
  'Yarın sabah hazır.',
  'Tamam, hemen bakıyorum.',
  'Testini de yazacağım.',
  'Bir saate gönderiyorum.',
  'Not aldım, sıraya koydum.',
];

/** Eleştiriye cevap: yine pes etmez */
export const inatCevaplar = [
  'Haklısınız, baştan yazıyorum.',
  'Bir deneme daha. Bu sefer olacak.',
  'Hatayı buldum, düzeltiyorum.',
  'Olacak. Kahve aldım bile.',
  'Bu sefer önce test, sonra gönderiyorum.',
  'Tamam, daha iyisini yapacağım.',
];

/** Şeyma'ya tıklayınca */
export const tiklamaCevaplari = [
  'Şu an kodun ortasındayım. Sorun varsa Bana sor’a yaz.',
  'Bir bug kaldı, sonra bakıyorum.',
  'Projelerime bakmak istersen ekrana tıkla.',
  'Kahvem bitmek üzere ama bu iş bitecek.',
];

/** Build kırılınca kendi kendine */
export const hataSozleri = [
  'Hmm. Neden?',
  'Bir dakika…',
  'Bunu daha önce görmüştüm.',
];
export const duzelttiSozleri = ['Oldu!', 'İşte bu.', 'Yeşil!'];

/** Projeksiyonda oyun molası */
export const molaSozleri = ['Beş dakika mola.', 'Bir el oynayıp dönüyorum.', 'Kafamı dağıtayım, sonra bu hatayı çözerim.'];

/** Şakalaşma: patron sorar, Şeyma bilmese de "tabii ki" der, birlikte gülerler */
export const sakalar = [
  { soru: 'Şeyma, Kubernetes biliyorsun değil mi?', cevap: 'Biliyorum tabii ki! …Akşama kadar.', tepki: 'Hahaha, akşam sınav yapıyorum.' },
  { soru: 'Regex’i ezbere yazabiliyor musun?', cevap: 'Tabii ki! Bir sekmede açık durması yeter.', tepki: 'Hahaha, benimki de açık.' },
  { soru: 'Rust biliyor musun?', cevap: 'Biliyorum tabii ki. Bu gece öğreneceğim kadar.', tepki: 'Hahaha, sabah sunumu sen yaparsın.' },
  { soru: 'Kuantum bilgisayarda çalışır mı bu kod?', cevap: 'Tabii ki! Hem çalışıyor hem çalışmıyor.', tepki: 'Hahaha, tam bizim sunucu.' },
  { soru: 'COBOL bilen var mı burada?', cevap: 'Ben biliyorum tabii ki! …Adını biliyorum.', tepki: 'Hahaha, o da bir başlangıç.' },
  { soru: 'Bu hatayı yapay zekâ mı yaptı, sen mi?', cevap: 'Yapay zekâ tabii ki. Ben sadece onayladım.', tepki: 'Hahaha, ikinizi de toplantıya alıyorum.' },
  { soru: 'Vim’den çıkmayı biliyor musun?', cevap: 'Biliyorum tabii ki! …Bilgisayarı kapatıyorum.', tepki: 'Hahaha, ben de öyle yapıyorum.' },
];

export const rastgele = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
