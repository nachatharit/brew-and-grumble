// รูปร้านสำหรับแชร์: ฉากจริงทั้งตึก กับใบออเดอร์ที่มีคำบ่น
import { placeOf } from './data.js';
import { DECO } from './deco.js';
import { C, SH, box, circ, line, poly, text, person, cat } from './art.js';

const W = 540, Z = W / 1215, SOFT = '#7a5f72'; // 1215 = กว้างพอให้เห็นป้ายซอยถึงรถเข็นลูกชิ้น
const thai = new Intl.Segmenter('th', { granularity: 'word' }), N = n => n.toLocaleString('th-TH');
export const SITE = 'nachatharit.github.io/brew-and-grumble';

function wrap(g, t, w) { // ภาษาไทยไม่มีเว้นวรรค ต้องตัดตามคำ
  const out = ['']; for (const { segment } of thai.segment(t)) { const i = out.length - 1; if (out[i] && g.measureText(out[i] + segment).width > w) out.push(segment.trimStart()); else out[i] += segment; } return out;
}
export function decoView(cv, view, sim, slot, id) { // ลองของแต่งบนร้านจริงก่อนซื้อ ของที่มีไฟดูตอนค่ำ
  const s = sim.s, w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), R = -(s.floors - 1) * 162 - 175, g = cv.getContext('2d'); cv.width = w * dpr; cv.height = h * dpr;
  const [x, y, z] = { wall: [330, R + 105, w / 760], sign: [192, R - 54, w / 262], awn: [44, -62, w / 230], light: [420, R + 30, w / 560], roof: [840, R - 60, h / 158] }[slot];
  const v = Object.assign(Object.create(view), { g, W: w, H: h, dpr, goal: null, photo: true, cam: { x, y, z }, clamp() {} }), day = { ...s, clock: DECO[id]?.glow ? 19.8 : 11, weather: 'sun', deco: { ...s.deco, [slot]: id } };
  v.draw(Object.create(sim, { s: { value: day }, night: { value: 0 } }), 0);
}
export function shopCard(view, sim, post) {
  const s = sim.s, H = Math.max(W, 675 - (4 - s.floors) * 72), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = W * 2; cv.height = H * 2; // 4:5 ถึงจัตุรัส ลงโซเชียลแล้วไม่โดนครอป
  // ยืมตัววาดของเกมไปวาดลงผืนอื่นด้วยกล้องอีกตัว กล้องและเวลาบนจอจริงไม่ขยับ ร้านปิดก็เปิดไฟให้
  const v = Object.assign(Object.create(view), { g, W, H, dpr: 2, goal: null, photo: true, cam: { x: 512, y: (245 - H / 2) / Z, z: Z }, clamp() {} });
  v.draw(sim.night > 0 ? Object.create(sim, { night: { value: 0 } }) : sim, 0); g.setTransform(2, 0, 0, 2, 0, 0);

  g.save(); g.translate(84, 35); g.rotate(-.044); box(g, -61, -17, 128, 41, SH, 9); box(g, -65, -21, 130, 42, C.milk, 9); box(g, -61, -17, 122, 34, C.tea, 6); text(g, 'ชงไปบ่นไป', 0, 1, 20, C.milk); g.restore();

  const x = 18, y = H - 186, w = W - 36, h = 154, zig = d => { const p = [x + d, y + d, x + w + d, y + d]; for (let i = 0; i <= 42; i++) p.push(x + w + d - i * w / 42, y + h + d + (i % 2 ? 6 : 0)); return p; };
  poly(g, zig(4), 'rgba(20,10,24,.35)'); poly(g, zig(0), C.milk);
  text(g, s.shop, x + 20, y + 28, 25, C.plum, { a: 'left', max: 370 }); text(g, `★ ${s.stars.toFixed(1)}`, x + w - 20, y + 28, 22, '#a86a00', { a: 'right' });
  text(g, `${placeOf(s).replace('สาขา', '')} · วันที่ ${N(s.day)} · ${s.floors} ชั้น ${Object.keys(s.rooms).length} ห้อง · ชงแล้ว ${N(s.stats.cups)} แก้ว`, x + 20, y + 53, 13, SOFT, { a: 'left', w: 600, max: w - 40 });
  g.setLineDash([5, 5]); line(g, [x + 20, y + 69, x + w - 20, y + 69], C.kraft, 1.6); g.setLineDash([]);

  const p = post || { n: 'แมวหน้าร้าน', t: 'ยังไม่มีใครบ่นเลย น่าสงสัยมาก', look: { cat: 1 }, why: 1 }, fx = x + 47, fy = y + 111;
  g.save(); g.beginPath(); g.arc(fx, fy, 27, 0, 7); g.clip(); box(g, fx - 27, fy - 27, 54, 54, p.why ? C.pink2 : C.leaf); p.look.cat ? cat(g, fx + 3, fy + 22, 0, { s: 1.5, sit: 1 }) : person(g, p.look, fx, fy + 55, { s: 1.22, noShadow: 1, t: 1 }); g.restore();
  text(g, `${p.n}${p.why ? 'บ่นว่า' : 'บอกว่า'}`, fx + 40, y + 89, 12.5, SOFT, { a: 'left', w: 600 });
  g.font = '700 17px Kodchasan, Anuphan, sans-serif'; const q = wrap(g, `“${p.t}”`, w - 115); q.forEach((l, i) => text(g, l, fx + 40, y + (q.length > 1 ? 109 : 116) + i * 23, 17, C.plum, { a: 'left' }));
  text(g, `เล่นฟรีที่ ${SITE}`, W / 2, H - 13, 12.5, C.milk, { w: 600 });
  return cv;
}
