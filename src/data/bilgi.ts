/** Bana sor'un bildiği her şey. Tek kaynak: projects.json ve ozgecmis.ts.
 *  Site bu parçalarla tarayıcıda arama yapar; `npm run bilgi` aynı metni Worker için worker/src/bilgi.js'e yazar.
 *  Buraya yazılan her şey herkese açıktır: telefon, adres gibi özel bilgi ekleme. */
import { projeler } from './projeler';
import { profil, github, iletisim, sertifikalar, deneyimler, egitim, beceriler, dil, ilgiler } from './ozgecmis';

export interface Parca {
  id: string;
  /** Bölüm adı, kaynakta görünür */
  bolum: string;
  baslik: string;
  metin: string;
  /** Aramada ek ağırlık alan kelimeler */
  anahtar: string[];
}

const birlestir = (l: string[]) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l.at(-1);

function parcalar(): Parca[] {
  const p: Parca[] = [];
  p.push({ id: 'profil', bolum: 'Profil', baslik: 'Kimdir', metin: `${profil.ozet} ${profil.tutku}`, anahtar: ['kim', 'kimdir', 'tanıt', 'kendin', 'nereli', 'nerede', 'yaşıyor', 'mersin', 'who', 'about'] });
  p.push({ id: 'egitim', bolum: 'Eğitim', baslik: egitim.okul, metin: `${egitim.okul}, ${egitim.bolum} bölümünde okuyor; 2022’de başladı, son sınıfta. ${egitim.dersler.replace('aldım', 'aldı')}`, anahtar: ['okul', 'üniversite', 'bölüm', 'okuyor', 'mezun', 'sınıf', 'ders', 'eğitim', 'university', 'school', 'education'] });
  for (const d of deneyimler) {
    p.push({ id: 'deneyim-' + d.yer, bolum: 'Deneyim', baslik: `${d.rol}, ${d.yer}`, metin: `${d.yer}: ${d.rol}, ${d.zaman}. ${d.detay ?? d.aciklama}`, anahtar: [...(d.rol.includes('stajyer') ? ['staj', 'stajyer', 'internship', 'intern'] : []), 'deneyim', 'çalıştı', 'çalışıyor', 'experience', 'work', ...d.yer.toLocaleLowerCase('tr').split(/\s+/)] });
  }
  p.push({ id: 'icaron', bolum: 'Takım', baslik: 'Icaron', metin: 'TEKNOFEST’te yer alan Icaron takımının yazılım ekibinde. Takım döner kanatlı bir insansız hava aracı (İHA) geliştiriyor. Sahnede pencereden görünen drone bu takımı anlatıyor.', anahtar: ['teknofest', 'icaron', 'iha', 'drone', 'dron', 'takım', 'yarışma', 'team'] });
  p.push({ id: 'ilgi', bolum: 'İlgi alanları', baslik: 'Boş zaman', metin: `Boş zamanlarında ${birlestir(ilgiler.map(i => i.toLocaleLowerCase('tr')))} seviyor.`, anahtar: ['hobi', 'boş', 'zaman', 'sever', 'seviyor', 'spor', 'tenis', 'hobby', 'hobbies'] });
  for (const x of projeler) {
    const baglanti = [x.canli && `Canlı adres: ${x.canli}`, x.kod ? `Kod: ${x.kod}` : 'Kodu herkese açık değil.'].filter(Boolean).join(' ');
    p.push({
      id: 'proje-' + x.id, bolum: 'Projeler', baslik: x.ad,
      metin: `${x.ad} (${x.tur}): ${x.ozet} ${x.sorun ? 'Çözdüğü sorun: ' + x.sorun + ' ' : ''}Şeyma’nın kendi anlatımıyla katkısı: “${x.katki}” Teknolojiler: ${x.teknolojiler.join(', ')}. ${baglanti}`,
      anahtar: [x.ad.toLocaleLowerCase('tr'), x.id, ...x.teknolojiler.map(t => t.toLocaleLowerCase('tr')), ...x.etiketler.map(t => t.toLocaleLowerCase('tr'))],
    });
  }
  p.push({ id: 'beceri', bolum: 'Beceriler', baslik: 'Teknik beceriler', metin: beceriler.map(([k, v]) => `${k}: ${v.join(', ')}.`).join(' ') + ` ${dil.ad}: ${dil.seviye.toLocaleLowerCase('tr')}. Git, GitHub, Swagger, AutoMapper, Dependency Injection, LINQ ve katmanlı mimariyle çalışıyor.`, anahtar: ['beceri', 'dil', 'teknoloji', 'biliyor', 'bilir', 'yetenek', 'stack', 'skills', 'languages', 'ingilizce', 'english'] });
  p.push({ id: 'sertifika', bolum: 'Sertifikalar', baslik: 'Sertifikalar', metin: sertifikalar.map(s => `${s.kurum}: ${s.ad}${s.not ? ', ' + s.not : ''}, ${s.yil}.`).join(' '), anahtar: ['sertifika', 'belge', 'kurs', 'program', 'eğitim', 'certificate', 'certificates', 'microsoft', 'ibm', 'kodluyoruz'] });
  p.push({ id: 'iletisim', bolum: 'İletişim', baslik: 'Ulaşmak için', metin: `E-posta: ${iletisim.eposta}. LinkedIn: ${iletisim.linkedin.replace('https://', '')}. GitHub: ${iletisim.github.replace('https://', '').replace(/\/$/, '')}.`, anahtar: ['iletişim', 'ulaş', 'mail', 'eposta', 'e-posta', 'linkedin', 'github', 'contact', 'email', 'hire', 'işe'] });
  p.push({ id: 'github', bolum: 'GitHub', baslik: 'GitHub', metin: `GitHub kullanıcı adı ${github.kullanici}. ${github.baslangic}’ten beri GitHub’da; ${github.acikRepo} herkese açık reposu var. ${github.diller}. Son çalıştığı repolar: ${github.sonCalismalar}.`, anahtar: ['github', 'repo', 'kod', 'açık', 'commit', 'repository'] });
  p.push({ id: 'site', bolum: 'Bu site', baslik: 'Bu site', metin: 'Bu siteyi Şeyma, Vite ve TypeScript ile framework kullanmadan yazdı. Arka plandaki ofis canvas ile çiziliyor ve ziyaretçinin saatine göre gece ile gündüz değişiyor. Site starseyma.com.tr adresinde, Cloudflare arkasında yayında.', anahtar: ['site', 'sayfa', 'nasıl', 'yapıldı', 'vite', 'typescript', 'canvas', 'website'] });
  p.push({ id: 'sahne', bolum: 'Bu site', baslik: 'Odadakiler', metin: 'Sahnedeki Tolgahan Bey, Şeyma’nın patronu; sahnede onun izniyle yer alıyor. Arada iş ister, bazen eleştirir, bazen şakalaşırlar. Şeyma her seferinde işe devam eder.', anahtar: ['tolgahan', 'patron', 'oda', 'ofis', 'adam', 'sahne', 'kahve'] });
  return p;
}

export const PARCALAR = parcalar();

/** Worker'ın talimatına giren düz metin */
export function bilgiMetni() {
  const gruplar = new Map<string, string[]>();
  for (const x of PARCALAR) gruplar.set(x.bolum, [...(gruplar.get(x.bolum) ?? []), x.metin]);
  return [...gruplar].map(([b, l]) => `[${b}]\n${l.join('\n')}`).join('\n\n');
}
