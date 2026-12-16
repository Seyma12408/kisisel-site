/** Odadaki küçük hikâye: Şeyma kod yazar, derleme kırılır ve düzelir, kahve biter ve yenisi gelir,
 *  patron kapıdan girip iş ister, bazen eleştirir. Şeyma her seferinde devam eder.
 *  Tek bir üreteç (generator) sırayla olayları yürütür; çizim yalnızca Durum'u okur. */
import type { OturmaPozu } from './karakterler';
import { istekler, elestiriler, cevaplar, inatCevaplar, tiklamaCevaplari, hataSozleri, duzelttiSozleri, molaSozleri, sakalar, rastgele } from '../data/replikler';

export interface Balon { kim: 'seyma' | 'patron'; metin: string; bitis: number }

export interface Durum {
  poz: OturmaPozu;
  build: 'ok' | 'hata';
  /** Ekranda kayan kod satırı (ondalıklı) */
  kod: number;
  /** Kupadaki kahve, 1 dolu */
  kahve: number;
  /** Masada biriken boş bardaklar */
  bardak: number;
  deneme: number;
  ezilen: number;
  /** Kapının açıklığı 0-1 */
  kapi: number;
  seyma: { oturuyor: boolean; gorunur: boolean; p: number; yon: number; hareket: boolean; tasi?: 'kupa' | 'bos-kupa' };
  patron: { p: number; yon: number; hareket: boolean; gul?: boolean } | null;
  /** Projeksiyon perdesinin inme oranı 0-1 */
  oyun: number;
  balon: Balon[];
}

const kayitli = (ad: string, yedek: number) => { try { return Math.max(yedek, +(localStorage.getItem(ad) || 0)); } catch { return yedek; } };

export const durum: Durum = {
  poz: 'yaz', build: 'ok', kod: 0, kahve: .8, bardak: 2, deneme: kayitli('oda-deneme', 47), ezilen: 2, kapi: 0,
  seyma: { oturuyor: true, gorunur: true, p: 0, yon: -1, hareket: false },
  patron: null, balon: [], oyun: 0,
};

let simdi = 0, hiz = 1, sonPatron = -26;
let kahveIstendi: boolean = false, molaIstendi: boolean = false, sakaIstendi: boolean = false, patronIstendi: boolean = false, sonMola = -30;
/** Ekranda perde yoksa (telefon) mola verilmez */
export const ayar = { mola: true };

type Adim = number | (() => boolean);

const bekle = (sn: number): Adim => { const son = simdi + sn; return () => simdi >= son; };
/** sn saniyede f(0→1) */
const ilerle = (sn: number, f: (k: number) => void): Adim => {
  const bas = simdi; return () => { const k = Math.min(1, (simdi - bas) / sn); f(k); return k >= 1; };
};
const yumusak = (k: number) => k * k * (3 - 2 * k);

function soyle(kim: Balon['kim'], metin: string, sn: number) {
  durum.balon = durum.balon.filter(b => b.kim !== kim);
  durum.balon.push({ kim, metin, bitis: simdi + sn });
}

function* derlemeKirilir(): Generator<Adim> {
  durum.build = 'hata'; durum.poz = 'dusun';
  yield bekle(.6);
  soyle('seyma', rastgele(hataSozleri), 2.2);
  yield bekle(2.4);
  durum.poz = 'yaz'; hiz = 3.5;
  yield bekle(3);
  hiz = 1; durum.build = 'ok'; durum.poz = 'sevin'; durum.ezilen++; durum.deneme++;
  try { localStorage.setItem('oda-deneme', String(durum.deneme)); } catch { /* gizli sekme */ }
  soyle('seyma', rastgele(duzelttiSozleri), 1.6);
  yield bekle(1.6);
  durum.poz = 'yaz';
}

function* kahveyeGider(): Generator<Adim> {
  const s = durum.seyma;
  s.oturuyor = false; s.p = 0; s.yon = -1; s.tasi = 'bos-kupa'; s.hareket = true;
  yield ilerle(3, k => s.p = k);
  s.hareket = false;
  yield ilerle(.5, k => durum.kapi = yumusak(k));
  s.gorunur = false;
  yield ilerle(.5, k => durum.kapi = 1 - yumusak(k));
  yield bekle(2.5);
  yield ilerle(.5, k => durum.kapi = yumusak(k));
  s.gorunur = true; s.tasi = 'kupa'; s.yon = 1; s.hareket = true;
  yield ilerle(3, k => { s.p = 1 - k; if (k > .3) durum.kapi = Math.max(0, 1 - (k - .3) * 3); });
  durum.kapi = 0; s.hareket = false; s.tasi = undefined; s.oturuyor = true;
  durum.kahve = 1; durum.bardak = durum.bardak >= 8 ? 1 : durum.bardak + 1;
  durum.poz = 'sevin';
  yield bekle(1);
  durum.poz = 'yaz';
}

function* patronGelir(): Generator<Adim> {
  yield ilerle(.6, k => durum.kapi = yumusak(k));
  const p: NonNullable<Durum['patron']> = { p: 0, yon: 1, hareket: true };
  durum.patron = p;
  yield ilerle(2.4, k => { p.p = k; if (k > .4) durum.kapi = Math.max(0, 1 - (k - .4) * 2.5); });
  p.hareket = false;
  if (sakaIstendi || Math.random() < .4) {
    /* şakalaşma: soru gelir, Şeyma bilmese de "tabii ki" der, ikisi de güler */
    sakaIstendi = false;
    const s = rastgele(sakalar);
    soyle('patron', s.soru, 3);
    yield bekle(1);
    durum.poz = 'don';
    yield bekle(2.2);
    soyle('seyma', s.cevap, 2.8);
    yield bekle(3);
    soyle('patron', s.tepki, 2.6);
    p.gul = true; durum.poz = 'gul';
    yield bekle(1.2);
    soyle('seyma', rastgele(['Hahaha', 'Hehe, öğrenirim.', 'Hahaha, söz akşama hallederim.']), 1.8);
    yield bekle(1.8);
    p.gul = false;
  } else {
  soyle('patron', rastgele(istekler), 3.6);
  yield bekle(1.2);
  durum.poz = 'don';
  yield bekle(2.6);
  soyle('seyma', rastgele(cevaplar), 2.4);
  yield bekle(2.6);
  }
  if (Math.random() < .3) {
    soyle('patron', rastgele(elestiriler), 3);
    yield bekle(3.2);
    soyle('seyma', rastgele(inatCevaplar), 2.8);
    yield bekle(3);
  }
  durum.poz = 'yaz';
  p.yon = -1; p.hareket = true;
  yield ilerle(.5, k => durum.kapi = yumusak(k));
  yield ilerle(2.4, k => p.p = 1 - k);
  durum.patron = null;
  yield ilerle(.6, k => durum.kapi = 1 - yumusak(k));
  sonPatron = simdi;
}

function* molaVerir(): Generator<Adim> {
  soyle('seyma', rastgele(molaSozleri), 2.2);
  yield ilerle(1.4, k => durum.oyun = yumusak(k));
  durum.poz = 'oyna';
  yield bekle(4);
  soyle('seyma', rastgele(['Son bölüm!', 'Az kaldı…', 'Bu rekor olacak.']), 2);
  yield bekle(3.5);
  if (Math.random() < .45) {
    yield ilerle(.6, k => durum.kapi = yumusak(k));
    const p: NonNullable<Durum['patron']> = { p: 0, yon: 1, hareket: true };
    durum.patron = p;
    yield ilerle(1.4, k => { p.p = k * .55; if (k > .5) durum.kapi = 1 - (k - .5) * 2; });
    p.hareket = false;
    soyle('patron', rastgele(['Mola mı? Bitince şu raporu bekliyorum.', 'Beni de bir el alırsın, ama önce deploy.', 'Rekoru kırınca odama gel.']), 3);
    yield bekle(3.2);
    soyle('seyma', rastgele(['Bu bölümü geçince, söz.', 'İki dakikaya masadayım.', 'Rapor yarım saate hazır.']), 2.4);
    yield bekle(2.4);
    p.yon = -1; p.hareket = true;
    yield ilerle(.4, k => durum.kapi = yumusak(k));
    yield ilerle(1.4, k => p.p = .55 * (1 - k));
    durum.patron = null;
    yield ilerle(.5, k => durum.kapi = 1 - yumusak(k));
    sonPatron = simdi;
  } else yield bekle(2);
  durum.poz = 'sevin';
  soyle('seyma', rastgele(['Kazandım. İşe dönüyorum.', 'Tamam, kafam açıldı.']), 1.8);
  yield bekle(1.2);
  yield ilerle(1.2, k => durum.oyun = 1 - yumusak(k));
  durum.poz = 'yaz'; sonMola = simdi;
}

function* yonetmen(): Generator<Adim> {
  yield bekle(2);
  for (;;) {
    durum.poz = 'yaz';
    const son = simdi + 5 + Math.random() * 5;
    yield () => simdi >= son || kahveIstendi || molaIstendi || patronIstendi;
    if (molaIstendi && ayar.mola) { molaIstendi = !1; yield* molaVerir(); }
    else if (kahveIstendi || durum.kahve < .08) { kahveIstendi = !1; yield* kahveyeGider(); }
    else if (patronIstendi || simdi - sonPatron > 32 + Math.random() * 14) { patronIstendi = false; yield* patronGelir(); }
    else if (ayar.mola && simdi - sonMola > 45 && Math.random() < .45) yield* molaVerir();
    else if (Math.random() < .5) yield* derlemeKirilir();
  }
}

const akis = yonetmen();
let adim: Adim | undefined;

/** Her karede çağrılır. dt saniye. */
export function ilerlet(dt: number) {
  simdi += Math.min(dt, .1);
  if (durum.seyma.oturuyor && durum.poz === 'yaz') durum.kod += Math.min(dt, .1) * 2.2 * hiz;
  if (durum.seyma.oturuyor) durum.kahve = Math.max(0, durum.kahve - Math.min(dt, .1) / 70);
  durum.balon = durum.balon.filter(b => b.bitis > simdi);
  for (let i = 0; i < 4; i++) {
    if (adim === undefined) adim = akis.next().value as Adim;
    const bitti = typeof adim === 'number' ? true : adim();
    if (!bitti) break;
    adim = undefined;
  }
}

/** Ziyaretçi Şeyma'ya tıklayınca */
export function seymayaTikla() {
  if (durum.balon.some(b => b.kim === 'seyma')) return;
  soyle('seyma', durum.patron ? rastgele(cevaplar) : rastgele(tiklamaCevaplari), 3);
}

/** Ziyaretçi patrona tıklayınca */
export function patronaTikla() {
  soyle('patron', rastgele(['Sen kimsin? Neyse, Şeyma bunu da halleder.', 'Toplantıdayız, birazdan.', 'Bu site de mi Şeyma’nın? Fena değil.']), 3);
}

/** Kupaya tıklayınca Şeyma bir sonraki fırsatta kahveye gider */
export function kahveIste() {
  kahveIstendi = true;
  if (!durum.balon.some(b => b.kim === 'seyma')) soyle('seyma', 'İyi fikir, birazdan.', 2);
}

/** Terminalden ya da perdeden: Şeyma bir sonraki fırsatta oyun molası verir */
export function molaIste() {
  if (!ayar.mola) return false;
  molaIstendi = true; return true;
}

/** Terminalden: patronu çağırır. saka ise şakalaşırlar. */
export function patronCagir(saka = false) {
  if (durum.patron) return false;
  patronIstendi = true; sakaIstendi = saka; return true;
}
