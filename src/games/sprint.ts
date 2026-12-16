/** Sprint panosu: Tolgahan Bey'in istekleri karta dönüşür. Karta tıkla ya da Enter'a bas, bir sonraki sütuna geçsin.
 *  Yapılıyor'da aynı anda en çok 2 iş olur. Testte hata çıkarsa iş geri döner. Süresi dolan iş can götürür. */
import { oyunAc, type Kabuk, type Oyun } from './kabuk';
import { istekler, PATRON_ADI } from '../data/replikler';

type Sutun = 0 | 1 | 2 | 3;
interface Kart { id: number; ad: string; sp: number; acil: boolean; sure: number; kalan: number; is: number; test: number; bug: boolean; sutun: Sutun; el: HTMLButtonElement }

const SUTUNLAR = ['Yapılacak', 'Yapılıyor', 'Test', 'Bitti'], WIP = 2, SPRINT = 90;
let k: Kabuk, kartlar: Kart[] = [], kutular: HTMLElement[] = [], sayac = 0;
let t = 0, can = 3, puan = 0, biten = 0, sonraki = 1.5;

const isim = (s: string) => s.replace(/^Şeyma,\s*/, '').replace(/^\p{Ll}/u, m => m.toLocaleUpperCase('tr'));

function kartYap() {
  const sp = [1, 2, 3, 5][Math.floor(Math.random() * 4)], acil = Math.random() < .25;
  const sure = (acil ? 18 : 30) + sp * 3;
  const el = document.createElement('button'); el.className = 'kart' + (acil ? ' acil' : '');
  const kart: Kart = { id: ++sayac, ad: isim(istekler[Math.floor(Math.random() * istekler.length)]), sp, acil, sure, kalan: sure, is: 0, test: 0, bug: false, sutun: 0, el };
  el.innerHTML = `<span class="kad"></span><span class="kalt"><span class="ksp">${sp} puan</span>${acil ? '<span class="kacil">Acil</span>' : ''}<span class="kdurum"></span></span><span class="kis"><i></i></span><span class="ksure"><i></i></span>`;
  el.querySelector('.kad')!.textContent = kart.ad;
  el.addEventListener('click', () => ilerlet(kart));
  kartlar.push(kart); kutular[0].append(el); guncelle(kart);
  k.ses(440, .05);
}

function tasi(kart: Kart, s: Sutun) {
  const odak = document.activeElement === kart.el;
  kart.sutun = s; kutular[s].append(kart.el); if (odak) kart.el.focus();
  sayilar();
}

function ilerlet(kart: Kart) {
  if (!k.oynuyor) return;
  if (kart.sutun === 0) {
    if (kartlar.filter(x => x.sutun === 1).length >= WIP) return k.duyur('Yapılıyor’da en çok 2 iş olur. Önce birini bitir.');
    tasi(kart, 1);
  } else if (kart.sutun === 1) {
    if (kart.is < 1) return k.duyur('Bu iş daha bitmedi.', 1.2);
    kart.test = 0; tasi(kart, 2);
  } else if (kart.sutun === 2) {
    if (kart.test < 1) return k.duyur('Test sürüyor.', 1.2);
    const p = kart.sp * 10 * (kart.acil ? 2 : 1) + Math.round(kart.kalan);
    puan += p; biten++; tasi(kart, 3); kart.el.disabled = true; k.ses(660, .12); k.ses(880, .16);
    k.duyur(`Bitti: +${p}`, 1.2);
    setTimeout(() => { kart.el.remove(); kartlar = kartlar.filter(x => x !== kart); sayilar(); }, 2500);
  }
  guncelle(kart);
}

function guncelle(x: Kart) {
  const durum = x.sutun === 0 ? 'Başlamak için tıkla' : x.sutun === 1 ? (x.is >= 1 ? 'Hazır, teste gönder' : x.bug ? 'Hata düzeltiliyor' : 'Yazılıyor') : x.sutun === 2 ? (x.test >= 1 ? 'Geçti, bitir' : 'Test ediliyor') : 'Tamam';
  x.el.querySelector('.kdurum')!.textContent = durum;
  x.el.querySelector<HTMLElement>('.kis i')!.style.width = (x.sutun === 2 ? x.test : x.is) * 100 + '%';
  x.el.querySelector<HTMLElement>('.ksure i')!.style.width = Math.max(0, x.kalan / x.sure) * 100 + '%';
  x.el.classList.toggle('hazir', (x.sutun === 1 && x.is >= 1) || (x.sutun === 2 && x.test >= 1));
  x.el.classList.toggle('gec', x.kalan < 8 && x.sutun < 3);
  x.el.setAttribute('aria-label', `${x.ad}, ${x.sp} puan${x.acil ? ', acil' : ''}, ${SUTUNLAR[x.sutun]}: ${durum}, ${Math.ceil(x.kalan)} saniye`);
}

function sayilar() {
  kutular.forEach((b, i) => { const h = b.parentElement!.querySelector('h3 span')!; const n = kartlar.filter(x => x.sutun === i).length; h.textContent = i === 1 ? `${n}/${WIP}` : String(n); });
}

const oyun: Oyun = {
  ad: 'Sprint panosu', rekorAdi: 'sprint', dom: true,
  baslat(kk) {
    k = kk; kartlar = []; t = 0; can = 3; puan = 0; biten = 0; sonraki = 1.5;
    k.alan.innerHTML = `<div class="pano">${SUTUNLAR.map((s, i) => `<section class="sutun s${i}"><h3>${s} <span>0</span></h3><div class="kartlar"></div></section>`).join('')}</div>`;
    kutular = [...k.alan.querySelectorAll<HTMLElement>('.kartlar')];
    k.duyur(`${PATRON_ADI} iş gönderiyor. Karta tıkla ya da Enter’a bas, bir sonraki sütuna geçsin.`, 4);
  },
  adim(dt) {
    t += dt;
    k.hud(`Puan ${puan} · Biten ${biten} · Can ${'♥'.repeat(can)} · Sprint ${Math.max(0, Math.ceil(SPRINT - t))} sn`);
    sonraki -= dt;
    if (sonraki <= 0 && t < SPRINT - 8) {
      if (kartlar.filter(x => x.sutun === 0).length < 6) kartYap();
      else k.duyur(`${PATRON_ADI}: “Bu kadar iş birikmiş, hızlanalım!”`);
      sonraki = Math.max(3.2, 7 - t / 20) * (.7 + Math.random() * .6);
    }
    for (const x of [...kartlar]) {
      if (x.sutun === 3) continue;
      x.kalan -= dt;
      if (x.sutun === 1 && x.is < 1) x.is = Math.min(1, x.is + dt / (x.sp * 1.6 + (x.bug ? -1 : 1)));
      if (x.sutun === 2 && x.test < 1) {
        x.test = Math.min(1, x.test + dt / 1.6);
        if (x.test >= 1 && !x.bug && Math.random() < .3) { x.bug = true; x.is = .5; tasi(x, 1); k.duyur(`Testte hata çıktı: “${x.ad.slice(0, 30)}…” geri döndü.`, 2); k.ses(160, .2, 'square'); }
      }
      if (x.kalan <= 0) {
        can--; x.el.remove(); kartlar = kartlar.filter(y => y !== x); sayilar(); k.ses(110, .35, 'sawtooth');
        k.duyur(`${PATRON_ADI}: “Bu iş yetişmedi!”`, 2);
        if (can <= 0) return k.bitir('Sprint battı', `${biten} iş bitirdin. ${PATRON_ADI} toplantı istedi.`, puan);
        continue;
      }
      guncelle(x);
    }
    if (t >= SPRINT) k.bitir('Sprint bitti', `${biten} iş bitirdin. ${PATRON_ADI}: “Fena değil, gelecek sprint daha çok iş var.”`, puan);
  },
};

export const ac = () => oyunAc(oyun);
