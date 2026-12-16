/** Pencereden görünen Mersin sahili: gökyüzü, dağlar, şehir, deniz, gemi, drone ve fener.
 *  Verilen W x H alanına, (0,0) köşesinden çizer. Çağıran taraf çevirme ve kırpmayı yapar. */

export const mix = (a: string, b: string, t: number) =>
  'rgb(' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t)) + ')';

/** Tohumlu sözde rastgele: aynı i için hep aynı değer */
export const rnd = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };

/** [saat, gök üst, gök alt, deniz] */
const keys: [number, string, string, string][] = [[0, '0a1240', '26357a', '12205a'], [5, '27306f', 'a8637f', '2b3a72'], [7, '5d9fd6', 'ffd3a1', '3c7fae'], [12, '2583d6', 'b5e3f7', '1779b5'], [17, '3f8fd2', 'ffe1a6', '2a7fb0'], [19.5, '57408a', 'ff8d5c', '5b4a86'], [21.5, '101a52', '3a3f86', '16255f'], [24, '0a1240', '26357a', '12205a']];

/** 0 gündüz, 1 gece */
export const geceOrani = (hour: number) => Math.max(0, Math.min(1, hour < 12 ? (6.5 - hour) / 1.5 : (hour - 18.8) / 1.5));

export interface KiyiNoktalari { gemi: [number, number]; dron: [number, number]; fener: [number, number] }

export function kiyi(c: CanvasRenderingContext2D, W: number, H: number, ms: number, hour: number, piksel: boolean): KiyiNoktalari {
  const t = ms / 1000; let k = 0; while (keys[k + 1][0] <= hour) k++;
  const a = keys[k], b = keys[k + 1], m = (hour - a[0]) / (b[0] - a[0]), top = mix(a[1], b[1], m), low = mix(a[2], b[2], m), sea = mix(a[3], b[3], m);
  const night = geceOrani(hour), sl = H * .68;
  const mt = (d: string, n: string) => mix(d, n, night);
  const ridge = (base: number, amp: number, f: number, seed: number, col: string) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= W + 8; x += 8) { const u = x / Math.max(W, 700) * f + seed; c.lineTo(x, base - amp * (.5 + .28 * Math.sin(u * 2.1) + .16 * Math.sin(u * 5.3) + .07 * Math.sin(u * 13))); }
    c.lineTo(W, H); c.fill();
  };

  let g = c.createLinearGradient(0, 0, 0, sl); g.addColorStop(0, top); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (night) for (let i = 0; i < 130; i++) { c.globalAlpha = night * (.45 + .45 * Math.sin(t * 1.3 + i)); c.fillStyle = '#fff'; const r = piksel ? 5 : 1 + rnd(i + 9) * 1.6; c.fillRect(rnd(i) * W, rnd(i + 300) * sl * .8, r, r); }
  c.globalAlpha = 1;
  const day = hour > 5.5 && hour < 20.2, p = day ? (hour - 5.5) / 14.7 : ((hour + 24 - 20.2) % 24) / 9.3, ox = W * (.12 + .78 * p), oy = sl - Math.sin(p * Math.PI) * sl * .78 + 20, or = Math.min(W, H) * (day ? .075 : .055);
  g = c.createRadialGradient(ox, oy, or * .5, ox, oy, or * 5); g.addColorStop(0, day ? '#fff3c499' : '#dfe8ff55'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, W, sl);
  c.fillStyle = day ? '#fff2bd' : '#eef2ff'; c.beginPath(); c.arc(ox, oy, or, 0, 7); c.fill();
  c.globalAlpha = .85 - night * .6; c.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) { const s = W / 1300 * .5 + .6, x = ((rnd(i + 50) * 1.3 * W + t * (5 + i * 2)) % (W + 400)) - 200, y = sl * (.16 + .13 * i); c.beginPath(); for (const [dx, dy, r] of [[0, 0, 26], [32, -13, 34], [70, -4, 28], [102, 4, 18]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); } c.fill(); }
  c.globalAlpha = 1;
  ridge(sl, H * .3, 5, 1.2, mt('8fb0d6', '2a3570')); ridge(sl, H * .19, 7, 4, mt('5f89b8', '1f2a60'));
  /* şehir */
  const n = Math.ceil(W / 34);
  for (let i = 0; i < n; i++) {
    const h = (18 + rnd(i + 70) * rnd(i + 71) * 110) * Math.min(1, H / 760), x = i * 34, w = 24 + rnd(i + 7) * 9;
    c.fillStyle = mt(['f4efe6', 'f0d9c0', 'dfe8ee'][i % 3], ['18204e', '1c2557', '141b45'][i % 3]); c.fillRect(x, sl - h, w, h);
    for (let r = 0; r < h / 11 - 1; r++) for (let q = 0; q < 3; q++) { const on = night > .3 && rnd(i * 31 + r * 7 + q) > .45; c.fillStyle = on ? '#ffd67a' : mt('9db4c8', '27316a'); c.fillRect(x + 4 + q * 7, sl - h + 5 + r * 11, 4, 5); }
  }
  g = c.createLinearGradient(0, sl, 0, H); g.addColorStop(0, sea); g.addColorStop(1, mt('0b4f86', '070d30')); c.fillStyle = g; c.fillRect(0, sl, W, H - sl);
  for (let i = 0; i < 70; i++) { const u = rnd(i + 400), y = sl + 4 + u * u * (H - sl), near = i < 34, x = near ? ox + (rnd(i + 500) - .5) * or * (2.4 + u * 5) + Math.sin(t + i) * 6 : (rnd(i + 600) * W + Math.sin(t * .5 + i) * 14), w = 12 + u * 46; c.globalAlpha = near ? .5 : .17; c.fillStyle = near ? (day ? '#fff0b8' : '#dfe6ff') : '#fff'; c.fillRect(x - w / 2, y, w, 1.5 + u * 2.5); }
  c.globalAlpha = 1;
  /* gemi */
  const sx = ((t * 9 + W * .35) % (W + 320)) - 160, sy = sl + 22 + Math.sin(t) * 1.5;
  c.fillStyle = mt('c8323c', '5a2036'); c.beginPath(); c.moveTo(sx - 90, sy - 13); c.lineTo(sx + 98, sy - 13); c.lineTo(sx + 80, sy + 9); c.lineTo(sx - 80, sy + 9); c.fill();
  for (let i = 0; i < 14; i++) { c.fillStyle = mt(['f2a93b', '2f7fc1', '3aa17e', 'e9e4da'][i % 4], '343c74'); c.fillRect(sx - 44 + (i % 7) * 18, sy - 23 - (i > 6 ? 10 : 0), 17, 9); }
  c.fillStyle = mt('ffffff', '8089b5'); c.fillRect(sx - 80, sy - 45, 26, 32); c.fillStyle = night > .3 ? '#ffd67a' : '#2d4a6b'; c.fillRect(sx - 76, sy - 40, 18, 5);
  /* drone: pencerenin önünden geçer */
  const z = .95, dx = W * (.5 + .36 * Math.sin(t * .16)), dy = sl * (.42 + .06 * Math.sin(t * .7));
  c.save(); c.translate(dx, dy); c.rotate(Math.cos(t * .16) * .1); c.scale(z, z);
  c.strokeStyle = mt('26344f', 'aeb9e6'); c.lineWidth = 5; c.beginPath(); c.moveTo(-40, -9); c.lineTo(40, -9); c.moveTo(-13, 8); c.lineTo(-19, 21); c.moveTo(13, 8); c.lineTo(19, 21); c.moveTo(-27, 21); c.lineTo(-11, 21); c.moveTo(11, 21); c.lineTo(27, 21); c.stroke();
  c.fillStyle = mt('e2473f', 'c24a5c'); c.beginPath(); c.ellipse(0, -2, 23, 13, 0, 0, 7); c.fill(); c.fillStyle = '#14213d'; c.beginPath(); c.arc(0, 5, 6, 0, 7); c.fill(); c.fillStyle = '#8fd3ff'; c.fillRect(-2, 3, 3, 3);
  for (const x of [-40, 40]) { c.fillStyle = mt('26344f', 'aeb9e6'); c.fillRect(x - 4, -19, 8, 12); c.fillStyle = '#ffffff88'; c.beginPath(); c.ellipse(x, -20, 25 * Math.abs(Math.cos(t * 19)) + 5, 3, 0, 0, 7); c.fill(); }
  c.fillStyle = Math.sin(t * 5) > 0 ? '#5ff08a' : '#1e6b42'; c.fillRect(-25, -4, 5, 5); c.restore();
  /* fener */
  const fx = W * .9, fy = sl + 46, fh = Math.min(150, H * .2);
  if (night > .1) { const an = Math.PI + Math.sin(t * .45) * .5; c.save(); c.translate(fx, fy - fh); c.rotate(an); g = c.createLinearGradient(0, 0, W * .75, 0); g.addColorStop(0, '#ffe9a0aa'); g.addColorStop(1, '#ffe9a000'); c.globalAlpha = night; c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.lineTo(W * .75, -70); c.lineTo(W * .75, 70); c.lineTo(0, 4); c.fill(); c.restore(); c.globalAlpha = 1; }
  c.fillStyle = mt('6b7482', '20264c'); c.beginPath(); c.ellipse(fx, fy + 6, 78, 17, 0, 0, 7); c.fill();
  for (let i = 0; i < 5; i++) { const y0 = i / 5, y1 = (i + 1) / 5, w0 = 19 - 8 * y0, w1 = 19 - 8 * y1; c.fillStyle = i % 2 ? mt('d8343f', '7a2a48') : mt('ffffff', '98a0c8'); c.beginPath(); c.moveTo(fx - w0, fy - fh * y0); c.lineTo(fx + w0, fy - fh * y0); c.lineTo(fx + w1, fy - fh * y1); c.lineTo(fx - w1, fy - fh * y1); c.fill(); }
  c.fillStyle = night > .1 ? '#fff0b0' : '#5c7288'; c.fillRect(fx - 8, fy - fh - 13, 16, 13); c.fillStyle = mt('a8202c', '5a2036'); c.beginPath(); c.moveTo(fx - 13, fy - fh - 13); c.lineTo(fx, fy - fh - 27); c.lineTo(fx + 13, fy - fh - 13); c.fill();
  return { gemi: [sx, sy], dron: [dx, dy], fener: [fx, fy - fh / 2] };
}
