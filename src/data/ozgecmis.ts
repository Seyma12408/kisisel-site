/** Özgeçmiş verisi: hakkımda, hızlı bakış, terminal ve Bana sor buradan okur. */

export const iletisim = {
  eposta: 'iletisim@starseyma.com.tr',
  linkedin: 'https://linkedin.com/in/seyma-sen',
  github: 'https://github.com/Seyma12408/',
};

/** Kısa tanıtım: Bana sor ve Worker bilgisi buradan üretilir */
export const profil = {
  ad: 'Şeyma Şen',
  konum: 'Mersin',
  ozet: 'Mersin’de yaşayan bir bilgisayar mühendisliği son sınıf öğrencisi. ASP.NET Core ile backend ve yapay zekâ uygulamaları geliştiriyor.',
  tutku: 'Bilgisayar mühendisliğini bir tutku olarak görüyor.',
};

/** GitHub özeti, Aralık 2026 itibarıyla herkese açık repolardan */
export const github = {
  kullanici: 'Seyma12408',
  baslangic: '2024',
  acikRepo: 14,
  diller: 'En çok C# (5 repo), ardından HTML, CSS, Python ve JavaScript',
  sonCalismalar: 'Nesiller Portalı, Aslan Elektrik, SenYapi, LocalMind, MedixFlow ve FlightBooking',
};

export interface Sertifika {
  ad: string;
  kurum: string;
  yil: string;
  /** Süre gibi ek bilgi */
  not?: string;
  /** Rozet rengi */
  renk: string;
  /** Doğrulama bağlantısı varsa */
  url?: string;
}

export const sertifikalar: Sertifika[] = [
  { ad: 'AI Innovators Internship Program', kurum: 'Microsoft Türkiye', yil: '2026', renk: '#2478d4' },
  { ad: 'AI4Future İleri Seviye Programı', kurum: 'IBM ile Kodluyoruz', yil: '2026', renk: '#7a4fd0' },
  { ad: 'Yazılım ve Tasarım için Komut Mühendisliğine Giriş', kurum: 'Kodluyoruz', yil: '2026', not: '20 saat', renk: '#c8323c' },
];
export const sertifikaKurum = (s: Sertifika) => [s.kurum, s.not, s.yil].filter(Boolean).join(', ');

export interface Deneyim {
  rol: string;
  yer: string;
  /** Kısa zaman etiketi, ör. "Yaz 2026" */
  zaman: string;
  aciklama: string;
  /** Hâlâ devam ediyor mu */
  suren?: boolean;
  /** Bana sor için ayrıntı */
  detay?: string;
}

/** Yeniden eskiye */
export const deneyimler: Deneyim[] = [
  { rol: 'Gönüllü', yer: 'Kutvia', zaman: 'Eylül 2026’dan beri', aciklama: 'Eylül 2026’dan beri.', suren: true, detay: 'Eylül 2026’dan beri Kutvia’da gönüllü olarak çalışıyor.' },
  { rol: 'Yazılım ekibi üyesi', yer: 'Icaron TEKNOFEST takımı', zaman: 'Devam ediyor', aciklama: 'Takımca döner kanatlı bir insansız hava aracı geliştiriyoruz.', suren: true, detay: 'TEKNOFEST’te yer alan Icaron takımının yazılım ekibinde; takım döner kanatlı bir insansız hava aracı geliştiriyor.' },
  { rol: 'AI Innovators stajyeri', yer: 'Microsoft Türkiye', zaman: 'Yaz 2026', aciklama: 'LocalMind’ı geliştirdim: belge işleme, bilgi erişimi, yerel model bağlantısı ve cevap üretimi.', detay: 'RAG mimarisiyle, yüklenen belgeler üzerinden soru yanıtlayan LocalMind yerel asistanını geliştirdi. Belge işleme, bilgi erişimi, yerel LLM entegrasyonu ve cevap üretimini kurdu. Halüsinasyonu azaltma, veri gizliliği ve güvenilir cevap için prompt engineering yaptı.' },
  { rol: 'Backend stajyeri', yer: '2 Adam Yazılım', zaman: 'Temmuz ve ağustos 2026', aciklama: 'Adana Teknokent. MedixFlow ERP’de ürün, depo, lot ve stok modüllerine katkı verdim.', detay: 'Adana Teknokent’te. ASP.NET Core MVC ve Entity Framework Core ile geliştirilen MedixFlow ERP projesinde ürün, kategori, depo, raf, tedarikçi, lot ve stok modüllerine katkı verdi. Katmanlı mimari, DTO, CRUD, veri doğrulama, raporlama ve Git ile çalıştı.' },
];

export const egitim = {
  okul: 'Mersin Üniversitesi',
  bolum: 'Bilgisayar Mühendisliği',
  zaman: '2022’den beri',
  dersler: 'Nesne yönelimli programlama, veri yapıları, algoritmalar, veritabanı sistemleri ve yapay zekâ dersleri aldım.',
};

export const beceriler: [string, string[]][] = [
  ['Diller', ['C#', 'Python', 'Java', 'SQL']],
  ['Backend', ['ASP.NET Core MVC', 'Web API', 'EF Core', 'SQL Server', 'MongoDB', 'MariaDB']],
  ['Yapay zekâ', ['RAG', 'yerel LLM', 'ML.NET', 'AI Agents', 'OpenAI API']],
  ['Ön yüz', ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'jQuery', 'Razor']],
];
export const dil = { ad: 'İngilizce', seviye: 'Orta' };
export const ilgiler = ['Tenis', 'Yürüyüş', 'Bisiklet', 'Gezmek'];

/** Hızlı bakış ve eski görünüm için düz HTML */
export const deneyimHTML = deneyimler.map(d => `<div><b>${d.rol}, ${d.yer}</b><p>${d.suren && d.zaman.includes('beri') ? d.aciklama : (d.zaman === 'Devam ediyor' ? d.aciklama : d.zaman + '. ' + d.aciklama)}</p></div>`).join('');

export const beceriHTML = `<dl class="liste">${beceriler.map(([k, v]) => `<dt>${k}</dt><dd>${v.join(', ')}</dd>`).join('')}<dt>${dil.ad}</dt><dd>${dil.seviye}</dd></dl>`;
