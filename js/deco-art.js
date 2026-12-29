// ภาพของแต่งร้าน (รายชื่อและราคาอยู่ใน deco.js) พิกัดเดียวกับฉากตึกใน view.js
import { C, SH, box, pb, circ, poly, line, path, text, cup } from './art.js';

const at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
const BW = 992;

/* ───────── สีตึก: [โครง, ฐาน, หลังคา, ขอบหลังคา] ───────── */
export const PAINT = {
  '': [C.plum, C.plum2, C.pandan2, C.pandan],
  tea: ['#d4662f', '#a04621', '#7b4a33', '#a8714c'],
  pandan: ['#3f8059', '#2c5c40', C.tea2, C.tea],
  pea: ['#5a62b5', '#3f468c', C.plum2, C.plum3],
  pink: ['#ea90a1', '#c4667a', '#a83248', '#c93a4b'],
  milk: ['#f6e8cb', '#d8c296', '#4a529e', C.pea2],
  gold: ['#e8b033', '#b67f17', '#b67f17', '#ffd97a'],
};
export function sparkle(g, floors, t) { // ตึกทอง: ประกายตามเสา
  for (let i = 0; i < 9; i++) { const k = Math.max(0, Math.sin(t * 1.7 + i * 2.1)), x = [92, 316, 540, 764, 988][i % 5], y = -20 - (i * 97) % (floors * 162), r = 9 * k; if (r > 1) poly(g, [x, y - r, x + r * .2, y - r * .2, x + r, y, x + r * .2, y + r * .2, x, y + r, x - r * .2, y + r * .2, x - r, y, x - r * .2, y - r * .2], '#fffbe6'); }
}

/* ───────── ป้ายร้าน กว้าง 208 ยืนบนหลังคาที่ระดับ Y ───────── */
const NAME = [192, 186]; // กึ่งกลางป้ายกับความกว้างที่ชื่อร้านใช้ได้
const SIGN = {
  '': (g, n, Y, o) => { pb(g, 88, Y - 84, 208, 50, C.tea2, 6); box(g, 92, Y - 80, 200, 42, C.milk, 4); text(g, n, NAME[0], Y - 58, 23, C.plum, { max: NAME[1] }); for (let i = 0; i < 11; i++) circ(g, 98 + i * 18.8, Y - 84, 2.8, o.lit && (i + Math.floor(o.t * 2)) % 2 ? '#fff3b0' : C.gold); },
  chalk: (g, n, Y) => { pb(g, 88, Y - 86, 208, 52, C.wood, 3); box(g, 94, Y - 80, 196, 40, '#35493f'); box(g, 100, Y - 76, 60, 9, 'rgba(255,255,255,.07)', 4); box(g, 210, Y - 52, 70, 8, 'rgba(255,255,255,.07)', 4); text(g, n, NAME[0], Y - 61, 22, '#f7f3e6', { max: 176 }); path(g, `M150 ${Y - 47} q10 -5 20 0 t20 0 t20 0 t20 0`, C.pink2, 1.8); box(g, 262, Y - 38, 16, 4, '#fff', 1); box(g, 244, Y - 38, 11, 4, C.gold, 1); },
  neon: (g, n, Y, o) => {
    const on = o.lit && !(!o.still && o.t % 7 < .5 && Math.sin(o.t * 47) > 0); pb(g, 88, Y - 86, 208, 54, '#2a1a3a', 8); g.save(); if (on) { g.shadowColor = '#ff5c9a'; g.shadowBlur = 14; }
    g.strokeStyle = on ? '#ff8fb8' : '#c77d9d'; g.lineWidth = 2.6; g.beginPath(); g.roundRect(94, Y - 80, 196, 42, 8); g.stroke(); text(g, n, NAME[0], Y - 58, 23, on ? '#ffd9e8' : '#e9a9c2', { max: 172 }); if (on) { g.shadowColor = '#5ce1ff'; } path(g, `M282 ${Y - 94} h16 l-2 14 h-12z M298 ${Y - 91} q7 1 -1 8`, on ? '#a8f0ff' : '#7fb3bf', 2.2); g.restore();
  },
  led: (g, n, Y, o) => {
    pb(g, 84, Y - 88, 216, 56, C.steel2, 4); box(g, 89, Y - 83, 206, 46, '#17121c', 2); g.save(); g.beginPath(); g.rect(89, Y - 83, 206, 46); g.clip();
    if (o.still) text(g, n, NAME[0], Y - 59, 26, '#ffb52e', { max: 196 });
    else { const m = `${n}   ★   กาแฟร้อน บ่นฟรี   ★   เลี้ยวซ้ายเจอเลย (ถ้ามาจากทางขวา)`; g.font = '700 26px Kodchasan, Anuphan, sans-serif'; const w = g.measureText(m).width; text(g, m, 295 - (o.t * 62) % (w + 206), Y - 59, 26, ['#ffb52e', '#ff5a4d', '#7de36b'][Math.floor(o.t / 4) % 3], { a: 'left' }); }
    g.strokeStyle = 'rgba(23,18,28,.42)'; g.lineWidth = 1; g.beginPath(); for (let x = 90; x < 295; x += 3.4) { g.moveTo(x, Y - 83); g.lineTo(x, Y - 37); } for (let y = -82; y < -37; y += 3.4) { g.moveTo(89, Y + y); g.lineTo(295, Y + y); } g.stroke(); g.restore();
  },
  carve: (g, n, Y) => {
    path(g, `M140 ${Y - 86} q10 -20 34 -14 q8 -16 18 -16 q10 0 18 16 q24 -6 34 14z`, '#d99a1e'); circ(g, 192, Y - 98, 7, '#c93a4b'); circ(g, 190, Y - 100, 2.4, '#ffd0d0');
    pb(g, 84, Y - 90, 216, 58, C.gold, 8); box(g, 90, Y - 84, 204, 46, '#7c1f2e', 5); g.strokeStyle = '#ffd97a'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(94, Y - 80, 196, 38, 3); g.stroke(); for (const x of [84, 300]) for (const y of [-90, -32]) circ(g, x, Y + y, 6, '#d99a1e');
    text(g, n, NAME[0] + 1.4, Y - 58.6, 24, '#4d101b', { max: 180 }); text(g, n, NAME[0], Y - 60, 24, '#ffd97a', { max: 180 });
  },
};
export function shopSign(g, id, name, Y, o) { line(g, [102, Y, 102, Y - 40], C.plum, 4); line(g, [282, Y, 282, Y - 40], C.plum, 4); SIGN[id](g, name, Y, o); }

/* ───────── ผ้าใบหน้าประตู: [สีสลับ, สีสลับ, ราว] ───────── */
const AWN = { '': [C.tea, C.milk, C.tea2], rose: [C.pink, '#fffaf0', '#d9778a'], leaf: [C.pandan, C.milk, C.pandan2], check: ['#c93a4b', '#b52f40', '#7c1f2e'], vinyl: ['#ffd23f', '#ffd23f', '#c93a4b'], velvet: ['#a8263b', '#8a1c2f', C.gold] };
export function awning(g, id) {
  const [a, b, rail] = AWN[id]; at(g, -10, -98, () => {
    poly(g, [4, 0, 80, 0, 92, 26, -6, 26], SH); for (let i = 0; i < 7; i++) { const x = 4 + i * 10.8, w = -6 + i * 14; g.fillStyle = i % 2 ? b : a; g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 10.9, -4); g.lineTo(w + 14, 20); g.arc(w + 7, 20, 7, 0, Math.PI); g.closePath(); g.fill(); }
    if (id === 'check') { for (const [y, c, w] of [[1, '#fffaf0', 2.4], [7, C.pea, 1.6], [12.5, '#fffaf0', 2.4], [18.5, C.pea, 1.6]]) line(g, [4 - (y + 4) * .42, y, 80 + (y + 4) * .5, y], c, w); for (let i = 0; i < 8; i++) line(g, [4 + i * 10.8, -4, -6 + i * 14, 20], i % 2 ? C.pea : '#fffaf0', 1.6); }
    if (id === 'vinyl') { text(g, 'หมูกระทะ 199', 42, 5, 11.5, '#c93a4b', { max: 76 }); text(g, 'เปิดแล้ววันนี้!', 42, 17, 9, C.pandan2, { max: 82 }); for (const x of [6, 78]) circ(g, x, -1, 1.8, '#fff'); }
    if (id === 'velvet') { for (let i = 0; i < 7; i++) circ(g, 1 + i * 14, 27, 2.6, C.gold); path(g, 'M-6 20 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0', '#ffd97a', 1.8); }
    box(g, 2, -8, 78, 5, rail, 2);
  });
}

/* ───────── ไฟประดับ ───────── */
const FAIR = [C.red, C.gold, '#6fc48f', C.pea2, C.pink];
export function lights(g, id, floors, t, dark) { // สายไฟใต้หลังคาและใต้พื้นทุกชั้น วาดทับหน้าห้อง
  if (id === 'beam') return;
  for (let f = 0; f < floors; f++) {
    const y = -f * 162 - 153;
    if (id === 'paper') { for (let i = 0; i < 5; i++) { const x = [92, 316, 540, 764, 988][i], c = [C.red, C.gold, C.tea][(i + f) % 3]; if (dark > .1) circ(g, x, y + 27, 32, `rgba(255,190,110,${.3 * dark})`); g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.1 + i + f) * .07); line(g, [0, 0, 0, 10], C.plum, 1.4); g.scale(1.3, 1.3); circ(g, 0, 21, 12, c, 11); for (const q of [-6, 0, 6]) { g.strokeStyle = 'rgba(59,35,56,.22)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 21, Math.abs(q) || .1, 11, 0, 0, 7); g.stroke(); } box(g, -5, 9, 10, 3, C.plum, 1); box(g, -5, 30.500, 10, 3, C.plum, 1); line(g, [0, 33, 0, 40], C.gold, 2); if (dark > .1) circ(g, 0, 21, 7, `rgba(255,245,200,${.55 * dark})`); g.restore(); } continue; }
    for (let i = 0; i < 8; i++) {
      const x = i * 124; path(g, `M${x} ${y} q62 24 124 0`, C.plum3, 1.3);
      for (let j = 0; j < 5; j++) { const k = (j + .5) / 5, n = i * 5 + j, X = x + 124 * k, Z = y + 48 * k * (1 - k) + 3, fair = id === 'fair', on = !fair || (n + f + Math.floor(t * 3)) % 3; if (dark > .1 && on) circ(g, X, Z, 12, fair ? 'rgba(255,220,150,.22)' : `rgba(255,205,110,${.34 * dark})`); circ(g, X, Z, 4.6, fair ? FAIR[(n + f) % 5] : dark > .1 ? '#fff2c4' : '#ffe3a1'); if (fair && !on) circ(g, X, Z, 4.6, 'rgba(59,35,56,.4)'); }
    }
  }
}
export function beams(g, Y, t, dark) { // ไฟส่องฟ้า วาดก่อนของอื่นบนหลังคา
  for (const [x, d] of [[522, -1], [950, 1]]) { if (dark > .05) { const a = d * .16 + Math.sin(t * .45 + d) * .3, L = 620, X = x + Math.sin(a) * L, Z = Y - 14 - Math.cos(a) * L, gr = g.createLinearGradient(x, Y - 14, X, Z); gr.addColorStop(0, `rgba(255,244,196,${.62 * dark})`); gr.addColorStop(1, 'rgba(255,244,196,0)'); const c = Math.cos(a), s = Math.sin(a); poly(g, [x - 7 * c, Y - 14 - 7 * s, x + 7 * c, Y - 14 + 7 * s, X + 62 * c, Z + 62 * s, X - 62 * c, Z - 62 * s], gr); }
    box(g, x - 12, Y - 5, 24, 6, C.plum, 2); circ(g, x, Y - 13, 11, C.steel2); circ(g, x, Y - 17, 8, dark > .05 ? '#fff6cf' : C.steel, 4); }
}

/* ───────── ของบนหลังคา ยืนที่ x 840 ───────── */
const ROOF = {
  '': g => { line(g, [-60, 0, -60, -34], C.plum, 2.4); line(g, [60, 0, 60, -34], C.plum, 2.4); path(g, 'M-60 -33 Q0 -24 60 -33', C.plum, 1.2); for (let i = 0; i < 4; i++) box(g, -46 + i * 25, -29, 17, 19 + i % 2 * 4, [C.pandan, C.milk, C.pink, C.pandan][i], 2); },
  luck: (g, t) => {
    const W = '#fffaf0'; pb(g, -36, -16, 72, 17, C.red, 3); text(g, 'เชิญจ้า', 0, -6.500, 11, C.gold); g.translate(0, -9);
    at(g, 25, -50, () => { g.rotate(.12 + Math.sin(t * 2.4) * .3); box(g, -7, -38, 14, 44, W, 7); circ(g, 0, -37, 9, W); for (const x of [-4, 0, 4]) circ(g, x, -41, 1.7, C.pink); circ(g, 0, -35, 3, C.pink, 2.4); });
    circ(g, 2, -34, 29, SH, 27); circ(g, 0, -36, 28, W, 27); poly(g, [-23, -74, -21, -101, -5, -88], W); poly(g, [23, -74, 21, -101, 5, -88], C.tea); poly(g, [-19, -82, -18, -95, -9, -88], C.pink); circ(g, 0, -73, 25, W, 21); path(g, 'M6 -93 q18 2 19 18 q-12 0 -19 -18', C.tea);
    path(g, 'M-14 -74 q4 -6 8 0 M6 -74 q4 -6 8 0', C.plum, 2.4); circ(g, 0, -69, 2.4, C.pink); path(g, 'M-5 -65 q2.500 3 5 0 q2.500 3 5 0', C.plum, 1.8); circ(g, -16, -67, 4, C.pink2, 3); circ(g, 16, -67, 4, C.pink2, 3); for (const d of [-1, 1]) for (const y of [-70, -66]) line(g, [d * 20, y, d * 31, y + (y + 68) * .8], C.plum3, 1.2);
    box(g, -19, -56, 38, 6, C.red, 3); circ(g, 0, -50, 5, C.gold); circ(g, 0, -48.500, 1.4, C.plum); circ(g, -3, -27, 11, '#d99a1e', 15); circ(g, -4, -28, 10, C.gold, 14); text(g, '฿', -4, -27, 15, '#a86a00'); circ(g, -19, -32, 8.500, W, 7); circ(g, -15, -13, 11, W, 6); circ(g, 15, -13, 11, W, 6);
  },
  dino: g => { // ผู้รับเหมายืนยันว่าเป็นยีราฟ
    const G = '#9cb84f', K = '#738f34'; path(g, 'M-34 -52 Q-62 -44 -72 -18 Q-50 -30 -30 -28Z', G); for (const x of [-22, 16]) box(g, x, -34, 13, 34, K, 4); path(g, 'M18 -42 Q42 -62 35 -102', G, 19); circ(g, -4, -42, 38, G, 23); for (const x of [-34, 4]) box(g, x, -34, 14, 34, G, 4); for (const x of [-31, 7]) box(g, x, -4, 8, 4, C.milk, 2);
    line(g, [34, -114, 32, -126], K, 3); line(g, [42, -114, 43, -126], K, 3); circ(g, 32, -127, 3.4, C.wood2); circ(g, 43, -127, 3.4, C.wood2); circ(g, 43, -107, 18, G, 11.500); circ(g, 40, -110, 4.6, '#fff'); circ(g, 41.500, -110, 2.3, C.plum); path(g, 'M46 -101 q7 2 12 -4', C.plum, 2); circ(g, 57, -109, 1.3, C.plum);
    for (const [x, y, r] of [[-22, -50, 6.500], [-4, -56, 5.500], [12, -46, 6], [-10, -36, 6], [28, -62, 4.500], [36, -80, 4], [34, -94, 3.200], [-46, -38, 4]]) circ(g, x, y, r, C.wood, r * .8); path(g, 'M-14 -26 l5 -5 l-3 -5 l6 -4', 'rgba(59,35,56,.45)', 1.4);
    at(g, -52, -4, () => { g.rotate(-.05); pb(g, -20, -12, 40, 16, '#fffaf0', 2); text(g, 'ยีราฟ', 0, -3.6, 10.500, C.plum); });
  },
  duck: (g, t, clock) => { // ลมรั่ว ช่วงเย็นแฟบลง
    const d = Math.max(0, Math.min(1, (clock - 15.5) / 3.5)), Yl = '#ffd34d', Y2 = '#eeb52c'; box(g, -66, -13, 17, 13, C.steel2, 2); circ(g, -57.500, -6.500, 4.5, C.plum); path(g, 'M-50 -5 q8 3 14 -3', C.plum3, 4);
    g.save(); g.scale(1 + d * .1 + Math.sin(t * 1.6) * .012, 1 - d * .24 + Math.sin(t * 1.6) * .016); poly(g, [-30, -38, -54, -52, -42, -26], Yl); circ(g, 2, -26, 42, SH, 27); circ(g, 0, -27, 41, Yl, 27); path(g, 'M-39 -20 Q0 8 39 -20 Q30 0 0 0 Q-30 0 -39 -20Z', Y2); path(g, 'M-22 -36 q18 -10 32 2 q-8 18 -26 12z', Y2);
    g.translate(15, -48); g.rotate(d * .34); circ(g, 2, -18, 23, Yl, 22); path(g, 'M20 -19 q20 -5 22 3 q-6 9 -23 6z', C.tea); path(g, 'M21 -13 q10 3 20 -3', C.tea2, 1.8); circ(g, 9, -25, 3.8, C.plum); circ(g, 10.300, -26.300, 1.2, '#fff'); if (d > .5) line(g, [4, -30, 14, -28.500], C.plum, 2); circ(g, 0, -14, 4.500, '#ffb070', 3); path(g, 'M-6 -39 q4 -7 8 -1', Y2, 3); box(g, -10, -28, 5, 12, 'rgba(255,255,255,.5)', 3); g.restore();
  },
  wheel: (g, t, clock, dark) => { // กระเช้าคือแก้วกาแฟแปดใบ
    const R = 47, H = -66, a = t * .28; circ(g, 0, 0, 44, SH, 4); pb(g, -40, -7, 80, 8, C.plum, 2); for (const x of [-32, 32]) line(g, [0, H, x, -4], C.tea2, 5); g.strokeStyle = C.pea; g.lineWidth = 4; g.beginPath(); g.arc(0, H, R, 0, 7); g.stroke(); g.strokeStyle = C.pea2; g.lineWidth = 2; g.beginPath(); g.arc(0, H, R - 14, 0, 7); g.stroke();
    for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, x = Math.cos(q) * R, y = H + Math.sin(q) * R; line(g, [0, H, x, y], C.pea2, 2); }
    for (let i = 0; i < 16; i++) { const q = a + i * Math.PI / 8, x = Math.cos(q) * R, y = H + Math.sin(q) * R; if (dark > .1) circ(g, x, y, 6, `rgba(255,214,120,${.35 * dark})`); circ(g, x, y, 2.3, dark > .1 && (i + Math.floor(t * 3)) % 2 ? '#fff6cf' : C.gold); }
    for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, x = Math.cos(q) * R, y = H + Math.sin(q) * R; cup(g, ['thaitea', 'americano', 'esyen', 'thaitea'][i % 4], x, y + 14, .72); }
    circ(g, 0, H, 9, C.red); circ(g, 0, H, 4, C.gold);
  },
};
export const roofTop = (g, id, Y, t, clock, dark) => at(g, 840, Y, () => ROOF[id](g, t, clock, dark));
