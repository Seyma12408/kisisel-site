import { $, $$, root } from '../core/dom';
import { apps, open, shut, ic, type Uygulama } from '../desktop/pencere';
import { projeler } from '../data/projeler';
import { iletisim, profil, egitim, deneyimler, sertifikalar, beceriler, dil, ilgiler, github } from '../data/ozgecmis';
import { ask } from './sor';
import { hizli } from './hizli';
import { era } from '../eras/donem';
import { setHour, sahne } from '../scene/sahne';
import { OYUNLAR } from '../games/yukle';
import { molaIste, kahveIste, patronCagir, durum } from '../scene/senaryo';
import { PATRON_ADI } from '../data/replikler';

/** Terminal: komutlarla siteyi gez. Projeler ve oyunlar listeden okunur, yenisi eklenince komutlar onu da kapsar. */

let yol: string[] = [];
const istem = () => root.dataset.era === '1995' ? 'C:\\SEYMA' + (yol.length ? '\\' + yol.join('\\').toUpperCase() : '') + '>' : `seyma@ofis:${yol.length ? '~/' + yol.join('/') : '~'}$`;

export const terminalApp: Uygulama = {
  n: 'Terminal',
  i: ic('<rect x="4" y="8" width="42" height="34" rx="4" fill="#10202b"/><path d="M12 18l8 7-8 7M24 33h13" fill="none" stroke="#5ff0a8" stroke-width="3.5"/>'),
  sinif: 'genis',
  h: () => `<div id="tout" aria-live="polite">${root.dataset.era === '1995' ? 'ŞeymaDOS 6.22\nKomut listesi için: yardim' : 'Komut yazarak gez. Başlamak için: yardim\nİpucu: Tab tamamlar, yukarı ok önceki komutu getirir.'}</div><form id="tform"><label for="tin" id="tistem">${istem()}</label><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Komut"></form>`,
};

/* ---------- sanal dosya sistemi ---------- */
type Dugum = { [ad: string]: Dugum | (() => string) };
const kisa = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const satir = (...l: (string | false | undefined)[]) => l.filter(Boolean).join('\n');

function agac(): Dugum {
  const pr: Dugum = {};
  for (const p of projeler) pr[p.id + '.md'] = () => satir(`# ${p.ad}`, p.ozet, '', p.sorun && 'Sorun: ' + p.sorun, 'Katkım: ' + p.katki, 'Teknolojiler: ' + p.teknolojiler.join(', '), p.canli && 'Canlı: ' + p.canli, p.kod ? 'Kod: ' + p.kod : 'Kod: paylaşılmıyor', '', `Pencerede açmak için: ac ${p.id}`);
  const oy: Dugum = {};
  for (const [id, ad, acik] of OYUNLAR) oy[id + '.exe'] = () => `${ad}: ${acik}\nÇalıştırmak için: oyna ${id}`;
  return {
    'hakkimda.txt': () => satir(profil.ozet, profil.tutku, '', `${egitim.okul}, ${egitim.bolum} (${egitim.zaman})`, `İlgi alanları: ${ilgiler.join(', ')}`),
    'deneyim.txt': () => deneyimler.map(d => `${d.zaman.padEnd(24)} ${d.rol}, ${d.yer}`).join('\n'),
    'beceriler.txt': () => [...beceriler.map(([k, v]) => `${k.padEnd(11)} ${v.join(', ')}`), `${dil.ad.padEnd(11)} ${dil.seviye}`].join('\n'),
    'sertifikalar.txt': () => sertifikalar.map(s => `${s.yil}  ${s.ad} (${s.kurum})`).join('\n'),
    'iletisim.txt': () => [iletisim.eposta, kisa(iletisim.linkedin), kisa(iletisim.github)].join('\n'),
    projeler: pr,
    oyunlar: oy,
    '.gizli': { 'not.txt': () => `Deneme sayısı: ${durum.deneme}. Masadaki boş bardak: ${durum.bardak}.\nPes etmek yok.` },
  };
}

/** Göreli ya da mutlak yolu parçalara çevirir */
function parcala(arg: string) {
  const y = arg.startsWith('/') || arg.startsWith('~') ? [] : [...yol];
  for (const p of arg.replace(/^[~/]+/, '').split(/[/\\]/).filter(Boolean)) {
    if (p === '..') y.pop(); else if (p !== '.') y.push(p.toLowerCase());
  }
  return y;
}
function bul(arg: string): Dugum | (() => string) | undefined {
  let d: Dugum | (() => string) = agac();
  for (const p of parcala(arg)) {
    if (typeof d === 'function') return;
    const dd: Dugum = d, ad = Object.keys(dd).find(x => x.toLowerCase() === p);
    if (!ad) return;
    d = dd[ad];
  }
  return d;
}
const listele = (d: Dugum, gizli = false) => Object.keys(d).filter(x => gizli || !x.startsWith('.')).map(x => typeof d[x] === 'function' ? x : x + '/').join('  ');

/* ---------- yardımcılar ---------- */
const ozet = (s: string) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h.toString(16).padStart(8, '0').slice(0, 7); };
const acilis = performance.now();

function seymafetch() {
  const dk = Math.floor((performance.now() - acilis) / 60000);
  const sol = [' ┌──────────┐', ' │  Ş    Ş  │', ' │    ──    │', ' │  ╲____╱  │', ' └──────────┘'];
  const sag = [
    'seyma@ofis', '──────────',
    'Rol: Bilgisayar müh. son sınıf, backend ve yapay zekâ',
    `Konum: ${profil.konum}`,
    `Okul: ${egitim.okul}`,
    `Diller: ${beceriler[0][1].join(', ')}`,
    `Backend: ${beceriler[1][1].slice(0, 4).join(', ')}`,
    `Projeler: ${projeler.length} · Staj: ${deneyimler.filter(d => d.rol.includes('stajyer')).length} · Sertifika: ${sertifikalar.length}`,
    `GitHub: ${github.kullanici} (${github.acikRepo} açık repo)`,
    `Dönem: ${root.dataset.era} · Deneme: ${durum.deneme} · Kahve: ${durum.bardak} bardak`,
    `Bu sitede: ${dk} dk`,
  ];
  return sag.map((s, i) => (sol[i] ?? '').padEnd(15) + s).join('\n');
}

function gitLog() {
  const olay: [string, string][] = [
    ['Aralık 2026', 'starseyma.com.tr: ofis sahnesi, oyunlar ve Bana sor'],
    ...deneyimler.map(d => [d.zaman, `${d.yer}: ${d.rol}`] as [string, string]),
    ['2026', `${sertifikalar.length} sertifika programı tamamlandı`],
    [github.baslangic, 'GitHub hesabı açıldı, ilk repolar'],
    ['2022', `${egitim.okul} ${egitim.bolum} başladı`],
  ];
  return olay.map(([z, m], i) => `commit ${ozet(m)}${i === 0 ? ' (HEAD -> main)' : ''}  ${z}\n    ${m}`).join('\n');
}

const MAN: Record<string, string> = {
  ls: 'Dosyaları listeler. ls -a gizlileri de gösterir.', cd: 'Klasör değiştirir: cd projeler, cd ..', cat: 'Dosyayı gösterir: cat hakkimda.txt',
  ac: 'Pencere açar: ac projeler, ac localmind', oyna: 'Oyun açar: oyna dron', sor: 'Bana sor’a soru gönderir: sor LocalMind nedir',
  yil: 'Dönemi değiştirir: yil 1995', saat: 'Sahnenin saatini değiştirir: saat 21', git: 'Zaman çizelgesi: git log',
};

const GORUNUR = ['yardim', 'ls', 'cd', 'cat', 'tree', 'pwd', 'projeler', 'ac', 'oyunlar', 'oyna', 'sor', 'git', 'seymafetch', 'iletisim', 'hizli', 'yil', 'saat', 'tarih', 'gecmis', 'man', 'temizle'];

const komut: Record<string, (a: string, ham: string) => string> = {
  yardim: () => satir(
    'Gezinme:   ls, cd <klasör>, cat <dosya>, tree, pwd',
    'Site:      projeler, ac <pencere|proje>, sor <soru>, iletisim, hizli',
    'Oyun:      oyunlar, oyna <kule|dron|deploy|sprint>',
    'Bilgi:     seymafetch, git log, tarih',
    'Sahne:     yil <1995|2007|2026>, saat <0-23>',
    'Diğer:     gecmis, man <komut>, temizle',
    root.dataset.era === '1995' ? 'DOS:       dir, type, cls, ver' : 'Birkaç gizli komut daha var.'),
  ls: a => { const gizli = a.includes('-a'), hedef = a.replace(/-a\s*/, '').trim(), d = bul(hedef || '.'); if (!d) return `ls: ${hedef}: böyle bir yer yok`; return typeof d === 'function' ? hedef : listele(d, gizli); },
  cd: a => { if (!a || a === '~' || a === '/') { yol = []; return ''; } const d = bul(a); if (!d) return `cd: ${a}: böyle bir klasör yok`; if (typeof d === 'function') return `cd: ${a}: bu bir dosya. cat ${a} dene.`; yol = parcala(a); return ''; },
  cat: a => { if (!a) return 'cat: hangi dosya? Örnek: cat hakkimda.txt'; const d = bul(a); if (!d) return `cat: ${a}: böyle bir dosya yok`; return typeof d === 'function' ? d() : `cat: ${a}: bu bir klasör. ls ${a} dene.`; },
  pwd: () => '/home/seyma' + (yol.length ? '/' + yol.join('/') : ''),
  tree: () => {
    const ciz = (d: Dugum, on: string): string[] => Object.keys(d).filter(x => !x.startsWith('.')).flatMap((x, i, l) => { const son = i === l.length - 1, v = d[x]; return [on + (son ? '└── ' : '├── ') + x, ...(typeof v === 'function' ? [] : ciz(v, on + (son ? '    ' : '│   ')))]; });
    return ['.', ...ciz(agac(), '')].join('\n');
  },
  projeler: () => projeler.map(p => p.id.padEnd(11) + p.ozet).join('\n'),
  ac: a => { if (!a) return 'Ne açayım? Örnek: ac projeler'; if (!apps[a]) return 'Böyle bir şey yok. Şunları açabilirsin: ' + Object.keys(apps).join(', '); open(a); return apps[a].n + ' açıldı.'; },
  hakkimda: () => komut.ac('ben', ''), sertifika: () => komut.ac('sertifika', ''),
  iletisim: () => komut.cat('/iletisim.txt', ''),
  sor: (_, ham) => { if (!ham) return 'Örnek: sor nerede staj yaptı'; open('sor'); ask(ham); return 'Soruldu, cevap Bana sor penceresinde.'; },
  oyunlar: () => OYUNLAR.map(([id, ad, acik]) => `${id.padEnd(8)}${ad}: ${acik}`).join('\n') + '\n\nAçmak için: oyna <ad>',
  oyna: a => { const o = OYUNLAR.find(x => x[0] === a); if (!o) return 'Hangi oyun? ' + OYUNLAR.map(x => x[0]).join(', '); o[3](); return o[1] + ' açılıyor.'; },
  oyun: () => komut.oyunlar('', ''),
  hizli: () => { hizli(); return ''; },
  yil: a => ['1995', '2007', '2026'].includes(a) ? (era(a), a + ' yılındasın.') : '1995, 2007 ya da 2026 yaz.',
  saat: a => { const n = +a; if (a === '' || !(n >= 0 && n < 24)) return '0 ile 23 arasında bir saat yaz.'; sahne.manual = true; $<HTMLInputElement>('#hour').value = String(n); setHour(n); return 'Saat ' + $('#clock').textContent + ' oldu. Pencereden dışarı bak.'; },
  git: a => a.startsWith('log') ? gitLog() : a.startsWith('status') ? `Dalda: main\nDeğişiklik: Şeyma hâlâ kod yazıyor (deneme ${durum.deneme}).` : a.startsWith('push') ? 'Push için Şeyma’nın onayı gerekir. Kuralı böyle.' : 'Desteklenenler: git log, git status',
  seymafetch: () => seymafetch(), neofetch: () => seymafetch(),
  tarih: () => new Date().toLocaleString('tr-TR', { dateStyle: 'full', timeStyle: 'short' }),
  gecmis: () => gecmis.map((g, i) => `${String(i + 1).padStart(3)}  ${g}`).join('\n'),
  man: a => MAN[a] ?? (a ? `${a} için kılavuz yok. yardim yaz.` : 'Hangi komut? Örnek: man ls'),
  echo: (_, ham) => ham,
  /* 1995 için DOS karşılıkları */
  dir: a => komut.ls(a, ''), type: a => komut.cat(a, ''), ver: () => 'ŞeymaDOS 6.22 (Mersin sürümü)',
  /* gizli komutlar */
  sudo: () => 'Burada yönetici Şeyma. Ama istersen iletisim yaz, konuşalım.', tantuni: () => 'Mersin’e gelince haber ver.',
  whoami: () => 'Meraklı bir ziyaretçi.',
  mola: () => molaIste() ? 'Şeyma perdeyi indiriyor. Beş dakika.' : 'Bu ekranda perde yok. Telefonda mola verilmez.',
  kahve: () => { kahveIste(); return 'Şeyma kahveye gidiyor.'; },
  patron: () => patronCagir() ? `${PATRON_ADI} geliyor, toparlanın.` : `${PATRON_ADI} zaten burada.`,
  saka: () => patronCagir(true) ? `${PATRON_ADI} bir soru sormaya geliyor.` : `${PATRON_ADI} zaten burada.`,
  rm: a => a.includes('-rf') ? `Bunu yapmayalım. ${PATRON_ADI} kızar.` : 'rm: burada hiçbir şey silinmez.',
  vim: () => 'Vim açıldı. Çıkmak için :q yaz… şaka, burada vim yok.', nano: () => komut.vim('', ''),
  exit: () => { const w = $$('#tout')?.closest<HTMLElement>('.win'); if (w) setTimeout(() => shut(w), 300); return 'Görüşürüz.'; },
  merhaba: () => 'Merhaba! yardim yazarak başlayabilirsin.', selam: () => komut.merhaba('', ''),
  '42': () => 'Evet ama soru neydi?',
  ping: a => `PING ${a || 'starseyma.com.tr'}: Mersin’den selam, 1 ms.`,
  hava: () => 'Pencereye bak: saat kaydırıcısıyla gece ile gündüzü değiştirebilirsin.',
};

const gecmis: string[] = []; let gi = 0;
const normal = (s: string) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o');

function termYaz(t: string, c = '') {
  const o = $('#tout'), p = document.createElement('div'); p.textContent = t; if (c) p.className = c;
  o.append(p); o.scrollTop = o.scrollHeight;
}

export function calis(s: string) {
  s = s.trim(); if (!s) return;
  gecmis.push(s); gi = gecmis.length; termYaz(istem() + ' ' + s, 'kom');
  const [k, ...a] = s.split(/\s+/), ad = normal(k), ham = a.join(' ');
  if (ad === 'temizle' || ad === 'clear' || ad === 'cls') { $('#tout').replaceChildren(); return; }
  const r = Object.hasOwn(komut, ad) ? komut[ad](ad === 'sor' || ad === 'echo' ? ham : normal(ham), ham) : `${k}: bu komutu bilmiyorum. yardim yazabilirsin.`;
  if (r) termYaz(r);
  const l = $$('#tistem'); if (l) l.textContent = istem();
}

/** Tab ile tamamlama: önce komut, sonra komuta göre argüman (dosya, pencere, oyun, yıl) */
function tamamla(deger: string): string | null {
  const p = deger.split(' ');
  if (p.length === 1) {
    const l = GORUNUR.filter(x => x.startsWith(normal(p[0])));
    if (l.length === 1) return l[0] + ' ';
    if (l.length) termYaz(l.join('  '));
    return null;
  }
  const k = normal(p[0]), son = p.at(-1)!;
  let aday: string[] = [];
  if (['ls', 'cd', 'cat', 'dir', 'type'].includes(k)) {
    const i = son.lastIndexOf('/'), on = i >= 0 ? son.slice(0, i + 1) : '', bas = son.slice(i + 1).toLowerCase(), d = bul(on || '.');
    if (d && typeof d !== 'function') aday = Object.keys(d).filter(x => x.toLowerCase().startsWith(bas) && (bas.startsWith('.') || !x.startsWith('.'))).map(x => on + x + (typeof d[x] === 'function' ? '' : '/'));
  } else if (k === 'ac') aday = Object.keys(apps).filter(x => x.startsWith(son));
  else if (k === 'oyna') aday = OYUNLAR.map(x => x[0]).filter(x => x.startsWith(son));
  else if (k === 'yil') aday = ['1995', '2007', '2026'].filter(x => x.startsWith(son));
  else if (k === 'git') aday = ['log', 'status'].filter(x => x.startsWith(son));
  else if (k === 'man') aday = Object.keys(MAN).filter(x => x.startsWith(son));
  if (aday.length === 1) { p[p.length - 1] = aday[0]; return p.join(' '); }
  if (aday.length > 1) termYaz(aday.join('  '));
  return null;
}

/** Geçmiş (yukarı/aşağı ok), Tab ile tamamlama, Ctrl+L temizler */
export function terminalBaslat() {
  document.addEventListener('keydown', e => {
    const t = e.target as HTMLInputElement; if (t.id !== 'tin') return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); gi = Math.max(0, Math.min(gecmis.length, gi + (e.key === 'ArrowUp' ? -1 : 1))); t.value = gecmis[gi] || ''; }
    if (e.key === 'Tab' && !e.shiftKey && t.value) { e.preventDefault(); const y = tamamla(t.value); if (y !== null) t.value = y; }
    if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); $('#tout').replaceChildren(); }
  });
}
