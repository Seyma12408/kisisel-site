/** Oyun kodu yalnızca oyun açılınca indirilir; ilk açılış hafif kalır. */
export const kuleyiAc = () => import('./kule').then(m => m.oyunAc());
