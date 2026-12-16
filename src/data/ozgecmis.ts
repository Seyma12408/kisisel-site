/** Özgeçmiş verisi: hakkımda, hızlı bakış, terminal ve Bana sor buradan okur. */

export const iletisim = {
  eposta: 'seymasen6301@gmail.com',
  linkedin: 'https://linkedin.com/in/seyma-sen',
  github: 'https://github.com/Seyma12408/',
};

export interface Sertifika {
  ad: string;
  kurum: string;
  /** Rozet rengi */
  renk: string;
  /** Doğrulama bağlantısı varsa */
  url?: string;
}

export const sertifikalar: Sertifika[] = [
  { ad: 'AI Innovators Internship Program', kurum: 'Microsoft Türkiye, 2026', renk: '#2478d4' },
  { ad: 'AI4Future İleri Seviye Programı', kurum: 'IBM ile Kodluyoruz, 2026', renk: '#7a4fd0' },
  { ad: 'Yazılım ve Tasarım için Komut Mühendisliğine Giriş', kurum: 'Kodluyoruz, 20 saat, 2026', renk: '#c8323c' },
];

export const deneyimHTML = `<div><b>Gönüllü, Kutvia</b><p>Eylül 2026’dan beri.</p></div><div><b>Yazılım ekibi üyesi, Icaron TEKNOFEST takımı</b><p>Takımca döner kanatlı bir insansız hava aracı geliştiriyoruz.</p></div><div><b>AI Innovators stajyeri, Microsoft Türkiye</b><p>Yaz 2026. LocalMind’ı geliştirdim: belge işleme, bilgi erişimi, yerel model bağlantısı ve cevap üretimi.</p></div><div><b>Backend stajyeri, 2 Adam Yazılım</b><p>Temmuz ve ağustos 2026, Adana Teknokent. MedixFlow ERP’de ürün, depo, lot ve stok modüllerine katkı verdim.</p></div>`;

export const beceriHTML = `<dl class="liste"><dt>Diller</dt><dd>C#, Python, Java, SQL</dd><dt>Backend</dt><dd>ASP.NET Core MVC, Web API, EF Core, SQL Server, MongoDB, MariaDB</dd><dt>Yapay zekâ</dt><dd>RAG, yerel LLM, ML.NET, AI Agents, OpenAI API</dd><dt>Ön yüz</dt><dd>HTML, CSS, JavaScript, Bootstrap, jQuery, Razor</dd><dt>İngilizce</dt><dd>Orta</dd></dl>`;
