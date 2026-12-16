/** Oyun kodu yalnızca oyun açılınca indirilir; ilk açılış hafif kalır. */
export const kuleyiAc = () => import('./kule').then(m => m.oyunAc());
export const dronAc = () => import('./dron').then(m => m.ac());
export const deployAc = () => import('./deploy').then(m => m.ac());
export const sprintAc = () => import('./sprint').then(m => m.ac());

/** Oyunlar penceresi ve terminal için liste: [kimlik, ad, kısa anlatım, açıcı, rekor anahtarı] */
export const OYUNLAR: [string, string, string, () => Promise<void>, string][] = [
  ['kule', 'Konteyner kulesi', 'Vinç sallanır, doğru anda bırak. Tek tuş ya da dokunma.', kuleyiAc, 'kule'],
  ['dron', 'Drone teslimatı', 'Ok tuşlarıyla uç, paketi yanıp sönen çatıya yavaşça indir.', dronAc, 'dron'],
  ['deploy', 'Deploy gecesi', 'Yayın hattı dolarken sunucuya yürüyen böcekleri ez.', deployAc, 'deploy'],
  ['sprint', 'Sprint panosu', 'Tolgahan Bey’in isteklerini sütunlardan geçirip sprinti bitir.', sprintAc, 'sprint'],
];
