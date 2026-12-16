/** Her proje için küçük bir kapak çizimi. 64x64 görünüm kutusu. Yeni proje çizim almazsa türüne göre seçilir. */
export interface Kapak { renk: string; svg: string }

const k = (renk: string, ic: string): Kapak => ({ renk, svg: `<svg viewBox="0 0 64 64" aria-hidden="true">${ic}</svg>` });

export const kapaklar: Record<string, Kapak> = {
  localmind: k('#19b5a5', '<path d="M10 8h26l8 8v38H10z" fill="#fff"/><path d="M36 8v8h8" fill="#cfeee9"/><path d="M16 24h22M16 31h22M16 38h14" stroke="#7fb9b0" stroke-width="3"/><path d="M32 40h26v16H44l-6 6v-6h-6z" fill="#0e7a6f"/><circle cx="39" cy="48" r="2" fill="#fff"/><circle cx="45" cy="48" r="2" fill="#fff"/><circle cx="51" cy="48" r="2" fill="#fff"/>'),
  flight: k('#2478d4', '<rect x="6" y="30" width="52" height="24" rx="4" fill="#fff"/><path d="M40 30v24" stroke="#2478d4" stroke-dasharray="3 3" stroke-width="2"/><path d="M12 38h20M12 45h14" stroke="#9db4c8" stroke-width="3"/><path d="M46 38h6M46 45h6" stroke="#9db4c8" stroke-width="3"/><path d="M14 20l30-10c3-1 6 0 6 3s-3 4-6 5L18 26l-6-1z" fill="#ffc83d"/><path d="M28 15l-6-6h-5l5 9z" fill="#ffc83d"/>'),
  medix: k('#e07a2e', '<path d="M8 10v46M56 10v46M8 24h48M8 40h48M8 55h48" stroke="#5b3a1d" stroke-width="3"/><rect x="12" y="13" width="12" height="11" fill="#ffc83d"/><rect x="26" y="16" width="10" height="8" fill="#fff"/><rect x="40" y="12" width="13" height="12" fill="#f2a93b"/><rect x="13" y="30" width="16" height="10" fill="#fff"/><rect x="33" y="29" width="10" height="11" fill="#ffc83d"/><rect x="12" y="46" width="10" height="9" fill="#f2a93b"/><rect x="25" y="44" width="14" height="11" fill="#fff"/><rect x="43" y="47" width="10" height="8" fill="#ffc83d"/>'),
  aslan: k('#f5b82e', '<circle cx="32" cy="32" r="24" fill="#14213d"/><path d="M35 10L20 36h11l-4 18 17-28H33z" fill="#ffc83d"/>'),
  nesiller: k('#d9568f', '<rect x="6" y="10" width="40" height="28" rx="3" fill="#fff"/><path d="M22 18v12l10-6z" fill="#d9568f"/><path d="M10 34h32" stroke="#f4c0d6" stroke-width="3"/><path d="M28 44c6-3 12-3 15 0 3-3 9-3 15 0v12c-6-3-12-3-15 0-3-3-9-3-15 0z" fill="#ffe3ee"/><path d="M43 44v12" stroke="#d9568f" stroke-width="2"/>'),
  esnaf: k('#22a08a', '<path d="M8 26h48v30H8z" fill="#fff"/><path d="M6 14h52l-2 12H8z" fill="#22a08a"/><path d="M6 14l4 12M18 14l2 12M30 14v12M42 14l-1 12M54 14l-3 12" stroke="#fff" stroke-width="3"/><rect x="14" y="34" width="14" height="22" fill="#9fded2"/><rect x="34" y="34" width="16" height="12" fill="#cfeee9"/>'),
  villa: k('#3aa17e', '<path d="M6 32L32 12l26 20" fill="none" stroke="#fff" stroke-width="4"/><path d="M12 30h40v24H12z" fill="#fff"/><rect x="18" y="36" width="10" height="9" fill="#8fd3ff"/><rect x="36" y="38" width="10" height="16" fill="#3aa17e"/><path d="M4 56h56" stroke="#14213d" stroke-width="3"/>'),
  senyapi: k('#c8323c', '<path d="M14 56V12h4v44M14 14h40M18 14l10 10" stroke="#ffc83d" stroke-width="4" fill="none"/><path d="M46 14v10" stroke="#fff" stroke-width="2"/><rect x="41" y="24" width="10" height="8" fill="#fff"/><path d="M28 56V36h26v20" fill="#fff"/><path d="M33 42h5M42 42h5M33 49h5M42 49h5" stroke="#c8323c" stroke-width="3"/>'),
  kutup: k('#7a4fd0', '<rect x="10" y="14" width="10" height="42" fill="#ffc83d"/><rect x="22" y="10" width="8" height="46" fill="#fff"/><rect x="32" y="18" width="10" height="38" fill="#e2473f"/><path d="M44 20l8-2 8 36-8 2z" fill="#22a08a"/><path d="M6 56h52" stroke="#14213d" stroke-width="3"/>'),
  shopsphere: k('#d9568f', '<path d="M12 22h40l-4 34H16z" fill="#fff"/><path d="M22 26v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#14213d" stroke-width="3"/><circle cx="22" cy="27" r="2.5" fill="#14213d"/><circle cx="42" cy="27" r="2.5" fill="#14213d"/>'),
  task: k('#4e9a3f', '<rect x="12" y="8" width="40" height="50" rx="4" fill="#fff"/><path d="M18 22l3 3 6-7M18 36l3 3 6-7M18 50l3 3 6-7" fill="none" stroke="#4e9a3f" stroke-width="3"/><path d="M32 22h14M32 36h14M32 50h10" stroke="#9db4c8" stroke-width="3"/>'),
  gotasker: k('#2c86cf', '<rect x="6" y="10" width="52" height="44" rx="5" fill="#10202b"/><path d="M14 24l8 6-8 6M26 38h14" fill="none" stroke="#5ff0a8" stroke-width="3.5"/><path d="M44 18h8" stroke="#ffc83d" stroke-width="3"/>'),
};

const turKapak: Record<string, Kapak> = {
  'Yapay zekâ': kapaklar.localmind,
  'Web API': kapaklar.gotasker,
};

export const kapak = (id: string, tur: string): Kapak => kapaklar[id] || turKapak[tur] || kapaklar.villa;
