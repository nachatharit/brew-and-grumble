// ของแก้คิวหน้าร้านที่เห็นในฉาก: ม้านั่งบนทางเท้า กับจุดสั่งเองหน้าเคาน์เตอร์
import { C, SH, box, pb, circ, line, text, cup } from './art.js';

const QR = ['1101011', '1100011', '0010100', '1011001', '0100110', '1101011', '1100101'];
const qr = (g, x, y, p) => QR.forEach((r, j) => [...r].forEach((c, i) => +c && box(g, x + i * p, y + j * p, p + .2, p + .2, C.plum)));

export function bench(g, lv, t) { // ที่นั่งตรงกับตำแหน่งคิวคนที่ 12 เป็นต้นไป
  if (!lv) return; const seat = (x, w) => { box(g, x + 2, 33, w, 5, SH, 2); for (const k of [6, w - 10]) { box(g, x + k, 26, 4, 12, C.wood2, 1); } box(g, x, 6, w, 5, C.wood, 2); box(g, x, 13, w, 4, C.wood, 2); for (const k of [5, w - 9]) box(g, x + k, 4, 4, 20, C.wood2, 1); box(g, x - 2, 21, w + 4, 6, '#c48a5f', 2); };
  seat(138, 66); if (lv < 2) return; seat(210, 82);
  line(g, [314, 38, 314, -8], C.plum, 3); box(g, 307, 36, 14, 4, C.plum, 2); pb(g, 295, -28, 38, 24, C.pea, 4); box(g, 299, -18, 30, 11, C.plum, 2); text(g, 'บัตรคิว', 314, -22.5, 6.5, C.milk); text(g, String(847 + Math.floor(t / 9) % 90), 314, -12, 9, C.gold);
}
export function order(g, lv, x, y, t) { // x, y = มุมซ้ายล่างของห้องเคาน์เตอร์
  if (lv === 1) { box(g, x + 100, y - 40, 17, 3, C.wood2, 1); pb(g, x + 98, y - 66, 21, 27, '#fffaf0', 3); box(g, x + 98, y - 66, 21, 6, C.tea, 2); text(g, 'สั่งเลย', x + 108.5, y - 62.8, 4.6, C.milk); qr(g, x + 102, y - 57.5, 1.9); }
  if (lv === 2) { box(g, x + 97, y - 5, 26, 5, C.plum, 2); box(g, x + 105, y - 32, 10, 28, C.steel2, 1); pb(g, x + 95, y - 82, 30, 52, C.plum, 5); box(g, x + 98, y - 78, 24, 40, '#fff3da', 3); box(g, x + 98, y - 78, 24, 8, C.tea, 3); text(g, 'แตะสั่ง', x + 110, y - 73.6, 5.6, C.milk); cup(g, ['thaitea', 'latte', 'americano'][Math.floor(t / 2) % 3], x + 110, y - 48, .78); box(g, x + 101, y - 45.5, 18, 5, C.pandan, 2); circ(g, x + 110, y - 34, 1.4, C.gold); }
}
