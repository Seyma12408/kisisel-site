import { $ } from '../core/dom';
import { apps, open, ic, type Uygulama } from '../desktop/pencere';
import { projeler } from '../data/projeler';
import { iletisim } from '../data/ozgecmis';
import { ask } from './sor';
import { hizli } from './hizli';
import { era } from '../eras/donem';
import { setHour, sahne } from '../scene/sahne';
import { kuleyiAc } from '../games/yukle';
import { molaIste, kahveIste, patronCagir } from '../scene/senaryo';

export const terminalApp: Uygulama = {
  n: 'Terminal',
  i: ic('<rect x="4" y="8" width="42" height="34" rx="4" fill="#10202b"/><path d="M12 18l8 7-8 7M24 33h13" fill="none" stroke="#5ff0a8" stroke-width="3.5"/>'),
  h: () => '<div id="tout" aria-live="polite">Komut yazarak gez. Başlamak için: yardim</div><form id="tform"><label for="tin">&gt;</label><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Komut"></form>',
};

const gecmis: string[] = []; let gi = 0;
const gizli = ['sudo', 'tantuni', 'whoami', 'ls', 'mola', 'kahve', 'patron', 'saka'];
const kisa = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

const komut: Record<string, (a: string) => string> = {
  yardim: () => 'projeler, ac <proje>, hakkimda, sertifika, sor <soru>, oyun, hizli, yil <1995|2007|2026>, saat <0-23>, iletisim, temizle',
  projeler: () => projeler.map(p => p.id.padEnd(11) + p.ozet).join('\n'),
  ac: a => { if (!apps[a]) return 'Böyle bir şey yok. Şunları açabilirsin: ' + Object.keys(apps).join(', '); open(a); return apps[a].n + ' açıldı.'; },
  hakkimda: () => komut.ac('ben'), sertifika: () => komut.ac('sertifika'),
  iletisim: () => [iletisim.eposta, kisa(iletisim.linkedin), kisa(iletisim.github)].join('\n'),
  sor: a => { if (!a) return 'Örnek: sor nerede staj yaptın'; open('sor'); ask(a); return 'Soruldu, cevap yandaki pencerede.'; },
  oyun: () => { kuleyiAc(); return 'Vinç hazır.'; }, hizli: () => { hizli(); return ''; },
  yil: a => ['1995', '2007', '2026'].includes(a) ? (era(a), a + ' yılındasın.') : '1995, 2007 ya da 2026 yaz.',
  saat: a => { const n = +a; if (a === '' || !(n >= 0 && n < 24)) return '0 ile 23 arasında bir saat yaz.'; sahne.manual = true; $<HTMLInputElement>('#hour').value = String(n); setHour(n); return 'Saat ' + $('#clock').textContent + ' oldu. Pencereden dışarı bak.'; },
  sudo: () => 'Burada yönetici benim. Ama istersen iletisim yaz, konuşalım.', tantuni: () => 'Mersin’e gelince haber ver.',
  mola: () => molaIste() ? 'Şeyma perdeyi indiriyor. Beş dakika.' : 'Bu ekranda perde yok. Telefonda mola verilmez.',
  kahve: () => { kahveIste(); return 'Şeyma kahveye gidiyor.'; },
  patron: () => patronCagir() ? 'Tolgahan Bey geliyor, toparlanın.' : 'Tolgahan Bey zaten burada.',
  saka: () => patronCagir(true) ? 'Tolgahan Bey bir soru sormaya geliyor.' : 'Tolgahan Bey zaten burada.',
  whoami: () => 'Meraklı bir ziyaretçi.', ls: () => komut.projeler(''),
};

function termYaz(t: string, c = '') {
  const o = $('#tout'), p = document.createElement('div'); p.textContent = t; if (c) p.className = c;
  o.append(p); o.scrollTop = o.scrollHeight;
}

export function calis(s: string) {
  s = s.trim(); if (!s) return;
  gecmis.push(s); gi = gecmis.length; termYaz('> ' + s, 'kom');
  const [k, ...a] = s.split(/\s+/), ad = k.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ş/g, 's');
  if (ad === 'temizle') return $('#tout').replaceChildren();
  const r = Object.hasOwn(komut, ad) ? komut[ad](ad === 'sor' ? a.join(' ') : (a[0] || '').toLowerCase()) : 'Bu komutu bilmiyorum. yardim yazabilirsin.';
  if (r) termYaz(r);
}

/** Geçmiş (yukarı/aşağı ok) ve Tab ile tamamlama */
export function terminalBaslat() {
  document.addEventListener('keydown', e => {
    const t = e.target as HTMLInputElement; if (t.id !== 'tin') return;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); gi = Math.max(0, Math.min(gecmis.length, gi + (e.key === 'ArrowUp' ? -1 : 1))); t.value = gecmis[gi] || ''; }
    if (e.key === 'Tab' && !e.shiftKey && t.value) {
      const p = t.value.split(' '), l = p.length > 1 ? Object.keys(apps) : Object.keys(komut).filter(x => !gizli.includes(x)), m = l.find(x => x.startsWith(p.at(-1)!));
      if (m) { e.preventDefault(); p[p.length - 1] = m; t.value = p.join(' '); }
    }
  });
}
