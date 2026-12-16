import { ic, type Uygulama } from '../desktop/pencere';
import { OYUNLAR } from '../games/yukle';
import { esc } from '../core/dom';

const rekor = (ad: string) => { try { return +(localStorage.getItem(ad) || 0); } catch { return 0; } };

/** Oyunlar penceresi: dört oyun, en iyi skorlar. Oyun kodları ancak tıklanınca iner. */
export const oyunlarApp: Uygulama = {
  n: 'Oyunlar',
  i: ic('<path d="M6 5h40v5H6z" fill="#f5b82e"/><path d="M26 10v8" stroke="#fff" stroke-width="3"/><path d="M11 18h30v9H11z" fill="#7a4fd0"/><path d="M8 28h30v9H8z" fill="#22a08a"/><path d="M12 38h30v9H12z" fill="#e2473f"/>'),
  h: () => `<p>Ofisteki hayattan dört küçük oyun. En iyi skorun yalnızca bu tarayıcıda saklanır.</p><div class="oyunlist">${OYUNLAR.map(([id, ad, acik, , r]) => {
    const p = rekor(r);
    return `<button class="file" data-oyun="${id}"><b>${esc(ad)}</b><span>${esc(acik)}</span><small>${p ? 'En iyi: ' + p : 'Henüz oynamadın'}</small></button>`;
  }).join('')}</div><p class="note">Arka plandaki gemiye tıklarsan Konteyner kulesi, terminale <code>oyna dron</code> yazarsan Drone teslimatı açılır.</p>`,
};

export const oyunuAc = (id: string) => OYUNLAR.find(o => o[0] === id)?.[3]();
