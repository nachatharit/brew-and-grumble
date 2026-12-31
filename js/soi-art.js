// ของประจำซอยที่เห็นในฉาก: พื้นถนนกับมุมขวาของร้าน (แทนรถเข็นลูกชิ้นของซอยแรก)
import { C, SH, box, pb, circ, line, path, poly, text, person } from './art.js';

const wheel = (g, x, y, r = 8) => { circ(g, x, y, r, C.plum); circ(g, x, y, r * .45, C.steel); };
export function ground(g, soi, t) {
  if (soi === 'gold') { box(g, 6, 12, 130, 46, '#a8323f'); box(g, 6, 12, 130, 3, C.gold); box(g, 6, 55, 130, 3, C.gold); }
  if (soi === 'rain') for (const [x, y, w] of [[-210, 44, 60], [250, 40, 74], [560, 48, 90], [890, 38, 58], [130, 112, 110], [700, 124, 130], [1180, 104, 90]]) { g.fillStyle = 'rgba(150,196,214,.62)'; g.beginPath(); g.ellipse(x, y, w, w * .11 + 3, 0, 0, Math.PI * 2); g.fill(); const k = (t * .6 + w * .13) % 1; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x + w * .2, y, 5 + k * w * .5, 1.5 + k * 5, 0, 0, Math.PI * 2); g.stroke(); }
}
const bear = (g, x, y, t) => { // หมีของร้านฝั่งตรงข้าม ถือแก้วเต้น
  const a = Math.sin(t * 5), B = '#a8714c', L = '#e9c79a'; circ(g, x, y + 1, 20, SH, 3); g.save(); g.translate(x, y - Math.abs(a) * 4); g.rotate(a * .09);
  box(g, -11, -12, 9, 13, B, 4); box(g, 2, -12, 9, 13, B, 4); circ(g, 0, -24, 17, B, 18); circ(g, 0, -22, 11, L, 12); line(g, [-14, -30, -24, -42 - a * 6], B, 8); line(g, [14, -30, 25, -44 + a * 6], B, 8);
  circ(g, -12, -60, 6, B); circ(g, 12, -60, 6, B); circ(g, 0, -50, 16, B); circ(g, 0, -45, 7, L, 5.5); circ(g, -6, -53, 2, C.plum); circ(g, 6, -53, 2, C.plum); circ(g, 0, -47, 2.4, C.plum, 1.8);
  pb(g, 19, -62 + a * 6, 13, 17, C.red, 2); text(g, '25', 25.5, -53 + a * 6, 8, C.milk); g.restore();
};
export function corner(g, soi, t) {
  const K = 1062;
  if (soi === 'gold') { // จุดรับรถ
    circ(g, K + 8, 58, 60, SH, 4); path(g, `M${K - 48} 48 Q${K - 50} 34 ${K - 30} 32 Q${K - 12} 14 ${K + 12} 16 Q${K + 32} 18 ${K + 40} 31 Q${K + 64} 34 ${K + 62} 48Z`, C.gold); path(g, `M${K - 22} 32 Q${K - 8} 19 ${K + 4} 20 L${K + 4} 32Z`, '#cfe6ea'); path(g, `M${K + 9} 20 Q${K + 24} 21 ${K + 31} 32 L${K + 9} 32Z`, '#cfe6ea'); box(g, K - 48, 41, 110, 3, '#a87b1e'); wheel(g, K - 28, 49, 9); wheel(g, K + 42, 49, 9);
    pb(g, K - 82, 6, 28, 48, '#a8323f', 3); box(g, K - 82, 6, 28, 4, C.gold, 2); text(g, 'รับรถ', K - 68, 24, 9, C.milk); circ(g, K - 71, 38, 4, C.gold); circ(g, K - 71, 38, 1.6, '#a8323f'); line(g, [K - 67, 38, K - 58, 38], C.gold, 2.4);
  }
  if (soi === 'rain') { // ท่าเรือหน้าร้าน กับกบ
    const b = Math.sin(t * 1.8) * 1.6; g.fillStyle = 'rgba(120,176,200,.8)'; g.beginPath(); g.ellipse(K, 54, 76, 11, 0, 0, Math.PI * 2); g.fill(); g.save(); g.translate(K, 50 + b); g.rotate(b * .012);
    line(g, [-6, -4, -6, -62], C.wood2, 3); path(g, 'M-46 -52 Q-6 -92 34 -52 Q24 -58 14 -52 Q4 -58 -6 -52 Q-16 -58 -26 -52 Q-36 -58 -46 -52Z', C.tea); path(g, 'M-26 -52 Q-20 -74 -6 -74 Q8 -74 14 -52 Q4 -58 -6 -52 Q-16 -58 -26 -52Z', C.milk);
    path(g, 'M-62 -16 Q-54 4 -34 5 L34 5 Q54 4 62 -16 Q30 -8 0 -8 Q-30 -8 -62 -16Z', C.wood2); path(g, 'M-58 -11 Q0 -1 58 -11', C.wood, 3); text(g, 'วินเรือ', 0, 0, 8.5, C.milk); g.restore();
    const h = Math.max(0, Math.sin(t * 1.1)) * 5, f = K - 74; circ(g, f, 50, 10, SH, 2.5); circ(g, f, 43 - h, 9, C.pandan, 7); circ(g, f - 4.5, 36 - h, 3.4, C.pandan); circ(g, f + 4.5, 36 - h, 3.4, C.pandan); circ(g, f - 4.5, 35.6 - h, 1.5, C.plum); circ(g, f + 4.5, 35.6 - h, 1.5, C.plum); path(g, `M${f - 4} ${43 - h} q4 3 8 0`, C.plum, 1.3); if (Math.sin(t * 2.3) > .5) text(g, 'อ๊บ', f, 22 - h, 10, C.plum);
  }
  if (soi === 'rival') { // ป้ายกับหมีที่ข้ามมาเต้นถึงหน้าร้าน
    circ(g, K + 22, 57, 34, SH, 3); line(g, [K + 22, 54, K + 22, 0], C.wood2, 4); pb(g, K - 14, -42, 74, 48, C.red, 4); g.strokeStyle = C.gold; g.lineWidth = 2; g.strokeRect(K - 10, -38, 66, 40); text(g, 'ฝั่งตรงข้าม', K + 23, -29, 8.5, C.milk); text(g, 'แก้วละ 25', K + 23, -14, 13, C.gold); text(g, 'ข้ามถนนเลย', K + 23, -2, 7.5, C.milk); bear(g, K - 38, 54, t);
  }
  if (soi === 'dorm') { // เครื่องซักผ้าหยอดเหรียญกับราวตากผ้า
    circ(g, K, 58, 56, SH, 4); for (const [i, x] of [[0, K - 46], [1, K + 4]]) { pb(g, x, -6, 42, 60, '#eef1f2', 4); box(g, x, -6, 42, 12, i ? C.pink : C.pea2, 4); circ(g, x + 8, 0, 2, C.plum); box(g, x + 26, -2, 11, 4, C.plum, 1); circ(g, x + 21, 29, 15, C.steel2); circ(g, x + 21, 29, 12, '#9fc7d6'); const a = t * (i ? 3 : 4.2); for (const [k, c] of [[0, C.red], [2.1, C.gold], [4.2, C.milk]]) circ(g, x + 21 + Math.cos(a + k) * 6, 29 + Math.sin(a + k) * 6, 3.8, c); }
    line(g, [K - 54, 52, K - 54, -58], C.steel2, 3); line(g, [K + 54, 52, K + 54, -58], C.steel2, 3); path(g, `M${K - 54} -56 Q${K} -46 ${K + 54} -56`, C.plum, 1.3); [[C.pea, 0], [C.milk, 1], [C.tea, 2], [C.pandan, 3]].forEach(([c, i]) => { const x = K - 40 + i * 26, s = Math.sin(t * 1.5 + i) * 1.6; poly(g, [x - 9, -52, x + 9, -52, x + 9 + s, -26, x - 9 + s, -26], c); poly(g, [x - 13, -50, x - 7, -52, x - 7, -42, x - 12, -42], c); poly(g, [x + 13, -50, x + 7, -52, x + 7, -42, x + 12, -42], c); });
  }
}
