import { $$ } from '../core/dom';
import { ic, type Uygulama } from '../desktop/pencere';
import { cevapla, ara, type Bulunan } from './sor-motor';

/* Yapay zekâ: worker klasörünü yayınlayınca verilen adresi buraya yaz.
   Örnek: 'https://seyma-asistan.KULLANICI.workers.dev'
   Boşken ya da Worker cevap vermezse sorular tarayıcıdaki arama motoruyla cevaplanır. */
export const ASISTAN_URL: string = '';

const ONERILER = ['Nerede staj yaptı?', 'LocalMind nedir?', 'Hangi projelerde MongoDB kullandı?', 'Hangi sertifikaları var?', 'Yayında olan projeleri neler?', 'Şeyma şu an ne yapıyor?', 'TEKNOFEST’te ne yapıyor?', 'GitHub’da neler var?', 'Nasıl ulaşırım?', 'Hangi dilleri biliyor?', 'Boş zamanlarında ne yapar?', 'Aslaneroğlu Elektrik nedir?'];
const oneriSec = () => [...ONERILER].sort(() => Math.random() - .5).slice(0, 4);

export const sorApp: Uygulama = {
  n: 'Bana sor',
  i: ic('<path d="M5 7h40v28H23L12 45V35H5z" fill="#19b5a5"/><circle cx="16" cy="21" r="3" fill="#fff"/><circle cx="25" cy="21" r="3" fill="#fff"/><circle cx="34" cy="21" r="3" fill="#fff"/>'),
  sinif: 'genis',
  h: () => `<div id="log" aria-live="polite"><p>Merhaba, Şeyma’nın asistanıyım. Projeleri, stajları, becerileri, sertifikaları, GitHub’ı ya da şu an ne yaptığını sorabilirsin. Bilmediğimi uydurmam.</p></div><div class="row oneri">${oneriSec().map(q => `<button class="btn alt" data-q="${q}">${q}</button>`).join('')}</div><form id="ask"><input aria-label="Sorun" placeholder="Bir şey sor" maxlength="300" autocomplete="off"><button class="btn">Sor</button></form><p class="note">${ASISTAN_URL ? 'Cevapları yapay zekâ yazar, hata yapabilir. Soruların Cloudflare üzerinde işlenir.' : 'Cevaplar tarayıcında, sitedeki bilgilerden bulunur. Soru hiçbir yere gönderilmez. Her cevabın altında nasıl bulduğumu görebilirsin.'}</p>`,
};

const sohbet: { role: 'user' | 'assistant'; content: string }[] = [];
let mesgul = false;

/** Metni bağlantılarıyla birlikte güvenli biçimde ekler */
function metinEkle(el: HTMLElement, t: string) {
  for (const parca of t.split(/(https?:\/\/[^\s,)]+[^\s,.)])/)) {
    if (/^https?:\/\//.test(parca)) { const a = document.createElement('a'); a.href = parca; a.target = '_blank'; a.rel = 'noopener'; a.textContent = parca.replace(/^https?:\/\//, ''); el.append(a); }
    else el.append(parca);
  }
}

function baloncuk(t: string, c = '', src = '') {
  const p = document.createElement('p'); metinEkle(p, t); if (c) p.className = c;
  if (src) { const s = document.createElement('small'); s.textContent = src; p.append(s); }
  const l = $$('#log'); if (l) { l.append(p); l.scrollTop = l.scrollHeight; }
  return p;
}

/** "Nasıl buldum": soru, bulunan parçalar ve benzerlik puanları */
function nasil(p: HTMLElement, soru: string, yol: string, bul: Bulunan[]) {
  const d = document.createElement('details'); d.className = 'nasil';
  const s = document.createElement('summary'); s.textContent = 'Nasıl buldum?'; d.append(s);
  const acik: Record<string, string> = { arama: 'Soruyu kelimelere ayırıp köklerini aldım, her bilgi parçasıyla BM25 puanı hesapladım ve en yüksek olanı seçtim.', proje: 'Soruda bir proje adı geçti; o projenin parçasını getirdim.', teknoloji: 'Soruda bir teknoloji adı geçti; onu kullanan projeleri saydım.', liste: 'Liste isteyen bir soru; projeler dosyasından derledim.', yok: 'Hiçbir parça yeterince benzemedi (eşik 1,6), bu yüzden uydurmadım.', ozel: 'Özel bilgi soruldu; paylaşmıyorum.', kural: 'Kuralları değiştirme isteği; uygulamadım.', selam: 'Sohbet cümlesi; aramaya gerek yok.', sahne: 'Arka plandaki ofisin şu anki durumuna baktım.', ozet: 'Birkaç bölümden kısa özet çıkardım.', yz: 'Cevabı yapay zekâ yazdı; aşağıdakiler tarayıcıdaki aramanın bulduğu en yakın parçalar.' };
  const a = document.createElement('p'); a.textContent = acik[yol] ?? ''; d.append(a);
  const q = document.createElement('p'); q.innerHTML = '<b>Soru:</b> '; q.append(soru); d.append(q);
  if (bul.length) {
    const max = Math.max(...bul.map(b => b.puan));
    const ol = document.createElement('ol');
    for (const b of bul.slice(0, 3)) {
      const li = document.createElement('li');
      li.innerHTML = `<span class="pb"><i style="width:${Math.round(b.puan / max * 100)}%"></i></span><b></b> <span class="pp"></span>`;
      li.querySelector('b')!.textContent = b.parca.bolum + ' › ' + b.parca.baslik;
      li.querySelector('.pp')!.textContent = b.puan.toFixed(2);
      ol.append(li);
    }
    d.append(ol);
  }
  p.append(d);
}

function yerel(q: string, not = '') {
  const c = cevapla(q);
  const p = baloncuk(c.metin, '', c.kaynak ? 'Kaynak: ' + c.kaynak + not : not.replace(/^\.\s*/, ''));
  nasil(p, q, c.yol, c.bulunanlar);
}

export async function ask(q: string) {
  q = q.trim().slice(0, 300); if (!q || mesgul) return;
  baloncuk(q, 'me'); if (!ASISTAN_URL) return yerel(q);
  mesgul = true; sohbet.push({ role: 'user', content: q });
  const b = baloncuk('Düşünüyor…', 'bekle');
  try {
    const y = await fetch(ASISTAN_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mesajlar: sohbet.slice(-6) }), signal: AbortSignal.timeout(25000) });
    const d = await y.json(); b.remove();
    if (y.status === 429) { sohbet.pop(); yerel(q, '. Çok hızlı sordun; bu cevabı tarayıcı buldu.'); }
    else {
      if (!y.ok || !d.cevap) throw 0;
      sohbet.push({ role: 'assistant', content: d.cevap });
      const m = (d.cevap as string).match(/^([\s\S]*?)\n+\s*(Kaynak:.*)\s*$/);
      const p = baloncuk(m ? m[1] : d.cevap, '', m ? m[2] : '');
      nasil(p, q, 'yz', ara(q));
    }
  } catch { b.remove(); sohbet.pop(); yerel(q, '. Yapay zekâya ulaşılamadı, bu cevabı tarayıcı buldu.'); }
  finally { mesgul = false; }
}
