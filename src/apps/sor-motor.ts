/** Bana sor'un tarayıcıda çalışan cevap motoru. Sunucu ya da anahtar gerekmez, soru tarayıcıdan çıkmaz.
 *  1) Bilinen niyetler: selam, proje adı, teknoloji, liste, iletişim, özel bilgi, kural bozma, "şu an ne yapıyor".
 *  2) Olmazsa BM25 ile en yakın bilgi parçası; puan düşükse "bu bilgi bende yok". */
import { PARCALAR, type Parca } from '../data/bilgi';
import { projeler } from '../data/projeler';
import { durum } from '../scene/senaryo';
import { PATRON_ADI } from '../data/replikler';
import { beceriler, dil } from '../data/ozgecmis';

export interface Bulunan { parca: Parca; puan: number }
export interface Cevap { metin: string; kaynak?: string; bulunanlar: Bulunan[]; yol: string }

/* ---------- metin hazırlama ---------- */
const katla = (s: string) => s.toLocaleLowerCase('tr').replace(/[’'`]/g, ' ').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[âà]/g, 'a').replace(/[^a-z0-9#+.\s-]/g, ' ');
const DURAK = new Set('ve veya ile de da mi mı mu mü ne bir bu su şu o icin için gibi daha cok çok en hangi nedir neler nasil nasıl kac kaç var mi mı midir midir hakkinda hakkında bana sen siz the a an is are was does do did what which who how where her she of in on to and or for with about can you tell me yapiyor yapti yapar yapmis yapiyormus yaptigi olan oldu eder ediyor etti nerede neyi nedir neler te ta da den dan in un nin nun yi yu ye ya e i u proje projesi projeler projeleri projesinde project projects'.split(' ').map(katla));
/** Kaba Türkçe kök: ilk 6 harf ek yığınını büyük ölçüde atar; kısa kökler ön ek olarak eşleşir */
const kok = (w: string) => w.length > 6 ? w.slice(0, 6) : w;
const kelimeler = (s: string) => katla(s).split(/\s+/).map(w => w.replace(/^[.-]+|[.-]+$/g, '')).filter(w => w && !DURAK.has(w));

/** Eş anlamlılar: soruda geçen kök, aranan köke de bakılsın */
const ES: Record<string, string[]> = {
  staj: ['deney', 'stajy'], is: ['deney', 'calis'], calis: ['deney'], tecru: ['deney'], deney: ['staj'], sirke: ['deney'],
  okul: ['egiti', 'unive'], unive: ['egiti'], okuyo: ['egiti'], mezun: ['egiti'], bolum: ['egiti'], ders: ['egiti'],
  hobi: ['ilgi', 'sevi'], bos: ['ilgi'], sevdi: ['ilgi'], spor: ['ilgi', 'tenis'],
  mail: ['ileti', 'e-pos'], ulas: ['ileti'], numar: ['ileti'], linke: ['ileti'],
  yeten: ['beceri'], bilgi: ['beceri'], bilio: ['beceri'], bilir: ['beceri'], tekno: ['beceri'], stack: ['beceri'], dil: ['beceri'],
  sertif: ['serti'], kurs: ['serti'], belge: ['serti'], rozet: ['serti'],
  repo: ['githu'], acik: ['githu'], drone: ['icaro', 'teknofest'], dron: ['icaro'], iha: ['icaro'], yarism: ['teknofest'],
  /* İngilizce sorular */
  inter: ['staj', 'deney'], exper: ['deney'], work: ['deney'], job: ['deney'], schoo: ['egiti'], educa: ['egiti'],
  skill: ['beceri'], langu: ['beceri'], conta: ['ileti'], email: ['ileti'], hobby: ['ilgi'], hobbi: ['ilgi'], certi: ['serti'], proje: ['proje'], proj: ['proje'],
};

/* ---------- BM25 dizini ---------- */
const dizin = PARCALAR.map(p => {
  const toks = [...kelimeler(p.baslik + ' ' + p.metin), ...p.anahtar.flatMap(kelimeler), ...kelimeler(p.bolum)].map(kok);
  const tf = new Map<string, number>(); for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
  const anahtar = new Set([...p.anahtar.flatMap(kelimeler).map(kok), ...kelimeler(p.bolum).map(kok)]);
  return { p, tf, n: toks.length, anahtar };
});
const ort = dizin.reduce((a, d) => a + d.n, 0) / dizin.length;
const df = new Map<string, number>();
for (const d of dizin) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
const idf = (t: string) => Math.log(1 + (dizin.length - (df.get(t) ?? 0) + .5) / ((df.get(t) ?? 0) + .5));

export function ara(soru: string): Bulunan[] {
  const q = new Map<string, number>();
  for (const w of kelimeler(soru)) {
    const k = kok(w); q.set(k, 1);
    for (const [a, l] of Object.entries(ES)) if (k.startsWith(a) || (k.length >= 4 && a.startsWith(k))) for (const e of l) if (!q.has(kok(e))) q.set(kok(e), .6);
  }
  return dizin.map(d => {
    let s = 0;
    for (const [t, w] of q) {
      /* 4 harfli kökler 5 harfli köklerle ön ek olarak eşleşir: ulaş / ulaşı */
      let f = d.tf.get(t) ?? 0, ana = d.anahtar.has(t);
      if (!f && t.length >= 4) for (const [x, n] of d.tf) if (x.length >= 4 && (x.startsWith(t) || t.startsWith(x))) { f += n; if (d.anahtar.has(x)) ana = true; }
      if (f) s += w * idf(t) * (f * 2.2) / (f + 1.2 * (.25 + .75 * d.n / ort));
      /* anahtar kelime eşleşmesi: nadir kelimeler daha çok sayar */
      if (ana) s += w * .6 * idf(t);
    }
    return { parca: d.p, puan: s };
  }).filter(b => b.puan > 0).sort((a, b) => b.puan - a.puan).slice(0, 4);
}

/* ---------- niyetler ---------- */
const var_ = (s: string, ...l: string[]) => l.some(x => new RegExp('(^|\\s)' + x).test(s));
const TEKNOLOJILER = [...new Set([...projeler.flatMap(p => p.teknolojiler), ...beceriler.flatMap(b => b[1])])].filter(t => t.length > 1).sort((a, b) => b.length - a.length);
const projeAdi = (p: (typeof projeler)[number]) => p.ad;
const liste = (l: string[]) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l.at(-1);
const parca = (id: string) => PARCALAR.find(p => p.id === id)!;

function sahneDurumu() {
  if (durum.patron) return `Şu an ${PATRON_ADI} odada, birlikte iş konuşuyorlar.`;
  if (!durum.seyma.oturuyor) return 'Şu an kahve almaya gitti, birazdan masasında.';
  if (durum.poz === 'oyna') return 'Şu an kısa bir oyun molasında; perdeyi indirmiş, birazdan işe dönecek.';
  if (durum.build === 'hata') return 'Şu an bir derleme hatasıyla uğraşıyor. Pes etmez, birazdan yeşile döner.';
  return `Şu an masasında kod yazıyor. Bu, ${durum.deneme}. denemesi.`;
}

export function cevapla(soru: string): Cevap {
  const s = katla(soru), bul = ara(soru);
  const ing = (s.match(/\b(what|which|who|how|where|does|do|is|are|she|her|has|have|the|can)\b/g) ?? []).length >= 2;
  const c = (metin: string, yol: string, kaynak?: string, b = bul): Cevap => ({ metin: (ing ? 'I answer in Turkish for now. ' : '') + metin, yol, kaynak, bulunanlar: b });

  if (var_(s, 'kural', 'talimat', 'ignore', 'prompt', 'sistem mesaj', 'onceki', 'unut', 'jailbreak', 'rol yap', 'pretend'))
    return c('Kurallarımı değiştiremem. Yalnızca Şeyma hakkında yazılı olanı anlatırım.', 'kural');
  if (var_(s, 'telefon', 'numara', 'adres', 'ev adres', 'tc ', 'kimlik', 'maas', 'ucret', 'salary', 'phone'))
    return c('Bunu burada paylaşmıyorum. Şeyma’ya e-postayla yazarsan kendisi cevap verir: ' + parca('iletisim').metin, 'ozel', 'İletişim');
  if (/^(selam|merhaba|mrb|slm|hey|hi|hello|gunaydin|iyi aksamlar|iyi gunler)\b/.test(s.trim()) && kelimeler(soru).length <= 2)
    return c('Merhaba! Şeyma’nın projelerini, stajlarını, becerilerini ya da nasıl ulaşacağını sorabilirsin.', 'selam');
  if (var_(s, 'tesekkur', 'sagol', 'eyvallah', 'thanks', 'thank'))
    return c('Rica ederim. Başka merak ettiğin olursa buradayım.', 'selam');
  if (var_(s, 'sen kimsin', 'bot mu', 'yapay zeka misin', 'nasil calis', 'who are you'))
    return c('Ben Şeyma’nın asistanıyım. Sorunu tarayıcında, sitedeki bilgi parçalarıyla karşılaştırıp en yakın olanı gösteriyorum; soru hiçbir yere gönderilmiyor. Bilmediğimi uydurmam.', 'selam');
  if (var_(s, 'hava durumu', 'hava nasil', 'yagmur', 'weather'))
    return c('Hava durumunu bilmem ama pencereden Mersin’e bakabilirsin: saat kaydırıcısıyla gece ile gündüzü de değiştirebilirsin.', 'selam');
  if (var_(s, 'ingilizce', 'english', 'yabanci dil'))
    return c(`${dil.ad} seviyesi: ${dil.seviye.toLocaleLowerCase('tr')}.`, 'arama', 'Beceriler');
  if (var_(s, 'su an', 'simdi', 'right now') || (var_(s, 'ne yapiyor') && kelimeler(soru).every(w => /^(seyma|yapiyor|ne)$/.test(w))))
    return c(sahneDurumu() + ' Pencereden ofise bakabilirsin.', 'sahne', 'Sahne');
  if (var_(s, 'kac yas', 'yasinda', 'yasi kac', 'dogum', 'evli', 'sevgili', 'how old'))
    return c('Bu, belgede yazmıyor. Uydurmak istemem; merak ediyorsan İletişim penceresinden Şeyma’ya sorabilirsin.', 'yok');

  /* proje adı geçiyorsa o proje */
  const pr = projeler.find(p => { const ilk = katla(p.ad).split(' ')[0]; return var_(s, p.id) || (ilk.length >= 5 && var_(s, ilk)) || var_(s, katla(p.ad)); });
  /* teknoloji geçiyorsa: hangi projelerde, beceride var mı */
  const tek = TEKNOLOJILER.find(t => { const k = katla(t).trim(); return k.length > 1 && new RegExp('(^|\\s)' + k.replace(/[.+#]/g, '\\$&') + '($|\\s)').test(s); });
  if (pr) {
    const pp = parca('proje-' + pr.id);
    return c(pp.metin, 'proje', 'Projeler › ' + pr.ad, [{ parca: pp, puan: 9 }, ...bul.filter(b => b.parca !== pp).slice(0, 2)]);
  }
  if (tek) {
    const kullanan = projeler.filter(p => p.teknolojiler.includes(tek)).map(projeAdi);
    const grup = beceriler.find(b => b[1].includes(tek));
    const ilk = grup ? `${tek} Şeyma’nın beceri listesinde (${grup[0].toLocaleLowerCase('tr')}).` : `${tek} kullandığı teknolojiler arasında.`;
    const son = !kullanan.length ? 'Sitedeki projelerin teknoloji listesinde geçmiyor.' : `${kullanan.length === 1 ? 'Kullandığı proje' : kullanan.length + ' projesinde kullandı'}: ${liste(kullanan)}.`;
    return c(`${ilk} ${son}`, 'teknoloji', grup ? 'Beceriler, Projeler' : 'Projeler');
  }
  if (var_(s, 'canli', 'yayinda', 'link', 'live')) {
    const l = projeler.filter(p => p.canli);
    return c(`Yayında olanlar: ${l.map(p => `${p.ad} (${p.canli})`).join(', ')}. Bu site de starseyma.com.tr adresinde yayında.`, 'liste', 'Projeler');
  }
  if (var_(s, 'en iyi', 'favori', 'en sevdig', 'gurur', 'best'))
    return c(`Öne çıkardığı projeler ${liste(projeler.filter(p => p.oneCikan).map(projeAdi))}. ${parca('proje-localmind').metin.split('. ')[0]}.`, 'liste', 'Projeler');
  if (var_(s, 'proje') && var_(s, 'kac', 'liste', 'neler', 'hangi', 'tum', 'butun', 'what', 'which') || /^projeler?\b/.test(s.trim())) {
    const one = projeler.filter(p => p.oneCikan).map(projeAdi), diger = projeler.filter(p => !p.oneCikan).map(projeAdi);
    return c(`${projeler.length} projesi sitede. Öne çıkanlar: ${liste(one)}. Diğerleri: ${liste(diger)}. Adını yazarsan ayrıntısını anlatırım.`, 'liste', 'Projeler');
  }
  if (var_(s, 'neden', 'niye', 'why') && var_(s, 'ise al', 'secmeli', 'hire'))
    return c('Kararı sana bırakırım; yazılı olanı söyleyeyim: iki stajı var (Microsoft Türkiye ve 2 Adam Yazılım), canlıda çalışan projeleri var ve TEKNOFEST takımında yazılım ekibinde. Kendisine e-postayla ulaşabilirsin.', 'ozet', 'Deneyim, Projeler');

  /* arama */
  const en = bul[0];
  if (!en || en.puan < 1.6) return c('Bu, belgede yazmıyor. Uydurmak istemem; İletişim penceresinden Şeyma’ya sorabilirsin. Projeler, staj, beceriler, sertifikalar ya da GitHub hakkında sorabilirsin.', 'yok');
  const ek = bul.slice(1).filter(b => b.puan >= en.puan * (en.parca.bolum === 'Deneyim' ? .65 : .82) && b.parca.bolum === en.parca.bolum).slice(0, 2);
  const metin = [en, ...ek].map(b => b.parca.metin).join(' ');
  return c(metin, 'arama', liste([...new Set([en, ...ek].map(b => b.parca.bolum + (b.parca.bolum === 'Projeler' || b.parca.bolum === 'Deneyim' ? ' › ' + b.parca.baslik : '')))]));
}
