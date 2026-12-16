import type { Uygulama } from '../desktop/pencere';

/** Sahnedeki drone'a tıklayınca açılan gizli pencere */
export const icaronApp: Uygulama = {
  n: 'Icaron',
  h: () => `<h3>Beni buldun. Ben takımın drone’uyum.</h3><p>Şeyma, TEKNOFEST’e katılan Icaron takımının yazılım ekibinde. Takımca döner kanatlı bir insansız hava aracı geliştiriyorlar.</p><button class="btn" data-open="ben">Şeyma’yı tanı</button>`,
};
