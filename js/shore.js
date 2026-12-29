// ฉากสาขาหาดหวานน้อย: อ่าว หาดทราย เรือ และน้ำขึ้นน้ำลง (view.js เรียกใช้)
import { tideAt } from './sim.js';
import { C, SH, box, pb, circ, poly, line, path, text, person, plant, ISLE } from './art.js';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const CHEF = { skin: 2, hair: 8, hc: '#fffaf0', top: '#fffaf0', bot: C.plum, acc: 'apron' }, KID = { skin: 3, hair: 4, hc: '#6b3f2a', top: '#2f9aa0', bot: C.gold, acc: 'none' };

export function bay(v, gy, sky, dark) { // ทะเลไกลกับเกาะหินปูน หลังตึก
  const { g, W, cam: c, t } = v, k = .55 + c.z * .45, hz = gy - 118 * k, X = p => W / 2 - c.x * c.z * p;
  for (const [x, s, i, p] of [[-420, 2.6, 1, .16], [-60, 1.8, 0, .16], [330, 3, 1, .16], [640, 2.2, 2, .16], [980, 2.8, 0, .16], [-250, 3.4, 2, .24], [150, 3.6, 0, .24], [520, 4, 1, .24], [860, 3.4, 2, .24]]) {
    const near = p > .2; g.save(); g.translate(X(p) + x * k, hz + 1); g.scale(s * k, s * k); poly(g, ISLE[i], mix(mix(near ? '#5fa58f' : '#93c6ae', sky[1], near ? .22 : .5), '#241c3e', dark * .55)); g.restore();
  }
  const a = g.createLinearGradient(0, hz, 0, gy + 20); a.addColorStop(0, mix(mix('#7fd0cf', sky[2], .35), '#241c3e', dark * .6)); a.addColorStop(1, mix('#3fa9b4', '#241c3e', dark * .6)); g.fillStyle = a; g.fillRect(0, hz, W, gy - hz + 20);
  for (let i = 0; i < 26; i++) { const y = hz + 5 + (i * 29.7) % (112 * k), w = 8 + (y - hz) * .22, x = ((i * 173.3 + X(.3) + Math.sin(t * .5 + i) * 6) % (W + 80) + W + 80) % (W + 80) - 40; line(g, [x, y, x + w, y], `rgba(255,255,255,${.35 - dark * .15})`, 1.5); }
}
const palm = (g, x, h, lean, t) => {
  const tx = x + lean, sway = Math.sin(t * .8 + x) * 4; path(g, `M${x} 14 Q${x + lean * .2} ${-h * .5} ${tx} ${-h}`, '#8f6a4b', 13); path(g, `M${x + 3} 14 Q${x + lean * .2 + 3} ${-h * .5} ${tx + 2} ${-h}`, '#a8815c', 5);
  for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6, r = 92 - Math.abs(i - 3) * 5, ex = tx + Math.cos(a) * r + sway, ey = -h + Math.sin(a) * r * .55 + 34 + Math.abs(i - 3) * 9, mx = tx + Math.cos(a) * r * .55, my = -h + Math.sin(a) * r * .75 - 14; path(g, `M${tx} ${-h} Q${mx} ${my} ${ex} ${ey} Q${mx + 4} ${my + 26} ${tx} ${-h}Z`, i % 2 ? C.pandan : C.pandan2); }
  for (const [a, b] of [[-7, 5], [6, 7], [0, 12]]) circ(g, tx + a, -h + b, 6.5, '#8a5a3a');
};
export function sand(g, t) {
  box(g, -900, 6, 3200, 850, '#f3dfb2'); box(g, -900, 6, 3200, 5, '#fff0cc'); for (let i = 0; i < 60; i++) { const x = -880 + i * 53, y = 18 + (i * 37) % 52; path(g, `M${x} ${y} q10 -4 20 0 t20 0`, 'rgba(168,113,76,.2)', 1.6); }
  box(g, -900, 76, 3200, 790, '#dcc18c'); for (let i = 0; i < 22; i++) { const x = -800 + i * 137, y = 24 + (i * 53) % 40; i % 3 ? circ(g, x, y, 3.2, i % 2 ? C.pink2 : '#fff', 2.2) : poly(g, [x, y - 5, x + 2, y - 1, x + 6, y, x + 2, y + 2, x, y + 6, x - 2, y + 2, x - 6, y, x - 2, y - 1], C.tea); }
  palm(g, -74, 330, -26, t); palm(g, 1092, 300, 30, t + 2); palm(g, 1150, 220, 40, t + 4); for (let i = 0; i < 4; i++) circ(g, 1046 + i * 26, 0, 24, i % 2 ? C.pandan : C.pandan2, 17);
}
export function shoreFront(v, s, t, dt, dark) {
  const g = v.g;
  line(g, [-36, 56, -36, -58], C.wood2, 5); pb(g, -86, -76, 80, 28, '#2f9aa0', 3); g.strokeStyle = C.milk; g.lineWidth = 1.4; g.strokeRect(-83, -73, 74, 22); text(g, 'หาดหวานน้อย', -46, -61.5, 11, C.milk, { max: 70 });
  pb(g, 108, 20, 30, 34, C.plum2, 2); poly(g, [106, 54, 111, 22, 135, 22, 140, 54], C.wood2); box(g, 112, 25, 22, 25, '#35493f', 1); text(g, 'ถอดรองเท้า', 123, 32, 5.4, C.gold); text(g, 'บ่นได้', 123, 42, 6.5, C.milk); plant(g, 84, 52, 1.05, 2);
  // ปราสาททราย ปูเจ้าที่ เก้าอี้ผ้าใบ
  const cx = s.line.bench ? 560 : 222; circ(g, cx, 62, 27, SH, 4); for (const [x, h] of [[-15, 15], [15, 15], [0, 25]]) { box(g, cx + x - 8, 61 - h, 16, h, '#e0bd7c'); for (const q of [-6, 0, 6]) box(g, cx + x + q - 2, 57 - h, 4, 5, '#e0bd7c'); box(g, cx + x + 3, 61 - h, 5, h, 'rgba(59,35,56,.1)'); } box(g, cx - 3, 50, 6, 11, C.wood2, 3); line(g, [cx, 32, cx, 18], C.plum, 1.4); poly(g, [cx, 18, cx + 11, 22, cx, 26], C.red);
  const kx = 318 + Math.sin(t * .35) * 34, st = Math.abs(Math.cos(t * .35)) > .25 ? Math.sin(t * 16) * 2 : 0; for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) line(g, [kx + d * 6, 60, kx + d * (12 + i * 2.4), 57 + i * 2, kx + d * (13 + i * 2.6), 64 + (i % 2 ? st : -st) * .5], C.tea2, 1.8); circ(g, kx + d * 14, 50 + st * .4, 4, C.red, 3.4); line(g, [kx + d * 8, 57, kx + d * 13, 52], C.red, 2.4); line(g, [kx + d * 3, 54, kx + d * 3, 48], C.plum, 1.3); circ(g, kx + d * 3, 47.500, 1.6, C.plum); } circ(g, kx, 58, 10, C.red, 6.4);
  const U = 452; circ(g, U, 74, 40, SH, 5); line(g, [U, 74, U - 5, -6], C.wood2, 3); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? C.milk : C.tea; g.beginPath(); g.moveTo(U - 6, -20); g.lineTo(U - 54 + i * 16, 8); g.quadraticCurveTo(U - 46 + i * 16, 14, U - 38 + i * 16, 8); g.fill(); } poly(g, [U + 8, 68, U + 44, 68, U + 58, 44, U + 52, 42, U + 40, 62, U + 8, 62], C.pea); line(g, [U + 12, 68, U + 12, 75], C.wood2, 3); line(g, [U + 42, 68, U + 42, 75], C.wood2, 3);
  // ป้ายโรงแรม
  const K = 1062; line(g, [K - 42, 58, K - 42, -40], C.steel2, 6); line(g, [K + 42, 58, K + 42, -40], C.steel2, 6); pb(g, K - 64, -96, 128, 84, s.saved ? C.pandan2 : C.plum, 4); box(g, K - 60, -92, 120, 76, s.saved ? '#fff3da' : '#dfe5e9', 2);
  if (s.saved) { text(g, 'หาดนี้ของทุกคน', K, -78, 13, C.pandan2); circ(g, K, -42, 20, C.pandan, 13); for (const [a, b] of [[-19, -10], [19, -10], [-16, 9], [16, 9]]) circ(g, K + a, -42 + b, 7, '#8fb04b', 4); circ(g, K + 26, -44, 7, '#8fb04b', 6); circ(g, K + 28, -46, 1.3, C.plum); for (const q of [-8, 0, 8]) line(g, [K + q, -52, K + q, -33], C.pandan2, 1.6); } else { text(g, 'เร็วๆ นี้', K - 20, -80, 9, C.tea2); text(g, 'โรงแรม', K - 20, -64, 13, C.plum); text(g, '60 ชั้น', K - 20, -48, 13, C.plum); text(g, '(บังแดดทั้งหาด)', K - 20, -30, 6.6, C.plum3); box(g, K + 26, -88, 22, 70, C.pea2, 1); for (let i = 0; i < 24; i++) box(g, K + 28.500 + i % 3 * 6.400, -85 + Math.floor(i / 3) * 8, 4, 5, '#fff'); }
  // น้ำ: ชั้นใสทับหาด ชั้นลึก แล้วเรือ
  const z = v.cam.z, x0 = v.cam.x - v.W / 2 / z - 20, x1 = v.cam.x + v.W / 2 / z + 20, y0 = 90 - 116 * tideAt(s) + (v.calm ? 0 : Math.sin(t * .8) * 4);
  const wave = (y, c, foam) => { g.beginPath(); g.moveTo(x0, 900); for (let x = x0; x <= x1 + 12; x += 12) g.lineTo(x, y + Math.sin(x * .028 + t * 1.2 + y) * 2.4 + Math.sin(x * .011 - t * .7) * 3); g.lineTo(x1 + 12, 900); g.closePath(); g.fillStyle = c; g.fill(); if (foam) { g.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) g.lineTo(x, y + Math.sin(x * .028 + t * 1.2 + y) * 2.4 + Math.sin(x * .011 - t * .7) * 3); g.strokeStyle = `rgba(255,255,255,${foam})`; g.lineWidth = 3.4; g.stroke(); } };
  wave(y0, 'rgba(120,208,207,.5)', .85); wave(y0 + 22, 'rgba(63,169,180,.62)', .35); wave(Math.max(y0 + 40, 60), '#2f9aa0', .22);
  v.carT -= dt; if (v.carT < 0) { v.carT = 9 + Math.random() * 10; const d = Math.random() < .5 ? 1 : -1; v.cars.push({ x: d > 0 ? -360 : 1330, d, k: Math.random() < .6 ? 0 : 1, v: 55 + Math.random() * 40 }); }
  for (const a of v.cars) { a.x += a.d * a.v * dt; g.save(); g.translate(a.x, (a.d > 0 ? 138 : 116) + Math.sin(t * 2 + a.v) * 2); g.scale(a.d, 1); a.k ? banana(g, t) : longtail(g, t); g.restore(); }
  v.cars = v.cars.filter(a => a.x > -420 && a.x < 1450);
}
function longtail(g, t) {
  path(g, 'M-74 -14 Q-20 2 40 -6 Q66 -12 82 -46 L88 -44 Q78 6 44 8 L-56 8 Q-70 4 -74 -14Z', C.wood2); path(g, 'M-73 -10 Q-20 5 42 -2 Q66 -8 82 -40', C.gold, 2.4); for (let i = 0; i < 4; i++) path(g, `M83 ${-42 + i * 4} q${8 + i} ${8 + Math.sin(t * 6 + i) * 3} 3 20`, [C.red, C.gold, C.pandan, C.pink][i], 2.4);
  for (const x of [-34, 26]) line(g, [x, -8, x, -52], C.wood, 2.4); poly(g, [-44, -50, 36, -50, 32, -58, -40, -58], C.pea); line(g, [-60, -18, -104, 6], C.steel2, 3); person(g, { ...KID, hair: 8, hc: C.red }, -56, -8, { s: .82, noShadow: 1, t }); person(g, { skin: 1, hair: 3, hc: '#4b3a3a', top: C.pink, bot: C.plum, acc: 'shades' }, 0, -2, { sit: 1, s: .8, noShadow: 1, mood: 1, t }); for (let i = 0; i < 7; i++) circ(g, -66 + i * 24, 9, 9, 'rgba(255,255,255,.55)', 2.6);
}
function banana(g, t) {
  line(g, [52, -6, 170, -2], C.plum, 1.4); for (let i = 0; i < 3; i++) person(g, { skin: i, hair: i * 2, hc: '#2d2430', top: C.tea, bot: C.pea, acc: 'none' }, -30 + i * 27, -6 + Math.sin(t * 5 + i) * 2, { sit: 1, s: .78, noShadow: 1, mood: i === 1 ? -1 : 1, t }); path(g, 'M-62 -20 Q-46 2 0 1 Q46 2 60 -20 Q56 12 0 12 Q-56 12 -62 -20Z', C.gold); path(g, 'M-52 -4 Q0 12 52 -6', '#c98a1a', 2); for (let i = 0; i < 6; i++) circ(g, -56 + i * 22, 11, 9, 'rgba(255,255,255,.6)', 2.8);
}
export function thatch(g, R, BW) { for (let l = 0; l < 2; l++) for (let i = 0; i < 74; i++) { const x = -20 + i * 14.2 + l * 7; poly(g, [x - 9, R - 14 + l * 9, x + 9, R - 14 + l * 9, x + 6, R + 3 + l * 6 + i % 3 * 2, x - 5, R + 2 + l * 6 + i % 4], (i + l) % 3 ? '#cfa765' : '#b98a4e'); } box(g, -12, R - 16, BW + 24, 5, C.wood2, 2); }
export function shoreLife(g, r, x, y, t) { // ชีวิตในห้องของสาขาหาด
  if (r.k === 'grill') { person(g, CHEF, x + 74 + Math.sin(t * .5) * 24, y - 1, { t, work: 1, dir: Math.cos(t * .5) > 0 ? 1 : -1 }); for (let i = 0; i < 6; i++) { const k = (t * .3 + i / 6) % 1; circ(g, x + 38 + i * 15 + Math.sin(k * 6 + i) * 6, y - 42 - k * 62, 5 + k * 11, `rgba(120,110,130,${.3 * (1 - k)})`); } }
  if (r.k === 'surf') person(g, KID, x + 188, y - 1, { t, dir: Math.sin(t * .4) > 0 ? 1 : -1, mood: 1 });
  if (r.k === 'shower') for (let i = 0; i < 16; i++) { const k = (t * 1.4 + i / 16) % 1, c = i % 2 ? 115 : 59; line(g, [x + c - 8 + (i * 5) % 17, y - 87 + k * 22, x + c - 8 + (i * 5) % 17, y - 82 + k * 22], 'rgba(255,255,255,.75)', 1.5); }
}
export function signFx(g, x, y) { g.save(); g.translate(x, y); g.rotate(-.25); box(g, -9, -5, 20, 11, SH, 3); box(g, -10, -6, 20, 11, '#fff', 3); path(g, 'M-6 1 q3 -6 5 -1 t5 -1 t3 1', C.pea, 1.5); box(g, -12, -6, 4, 11, C.kraft, 2); g.restore(); }
