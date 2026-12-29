// ภาพทั้งหมดวาดด้วยโค้ด สไตล์กระดาษตัด สีจากเครื่องดื่มไทย
import { GEO, RECIPES } from './data.js';

export const C = { plum: '#3b2338', plum2: '#553449', plum3: '#6d4660', milk: '#fff3da', paper: '#fbe6c2', kraft: '#e6c594', tea: '#e9743a', tea2: '#c4552a', pandan: '#4f9a6e', pandan2: '#3a7553', leaf: '#a9d3a3', pea: '#5a62b5', pea2: '#a9b0e6', pink: '#f3a0ae', pink2: '#fbd0d6', red: '#c93a4b', gold: '#f0b43c', wood: '#a8714c', wood2: '#7b4a33', steel: '#cfd6dc', steel2: '#98a4ae' };
const SKIN = ['#ffe0c2', '#f0be93', '#c98a5e', '#8f5b3d'];
const SH = 'rgba(59,35,56,.2)', TAU = Math.PI * 2;

export const box = (g, x, y, w, h, c, r = 0) => { g.fillStyle = c; g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); };
export const pb = (g, x, y, w, h, c, r = 2) => { box(g, x + 2, y + 3, w, h, SH, r); box(g, x, y, w, h, c, r); };
export const circ = (g, x, y, r, c, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry ?? r, 0, 0, TAU); g.fill(); };
export const poly = (g, p, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
export const line = (g, p, c, w = 1, cap = 'round') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
export const path = (g, d, c, sw) => { const p = new Path2D(d); if (sw) { g.strokeStyle = c; g.lineWidth = sw; g.lineCap = 'round'; g.stroke(p); } else { g.fillStyle = c; g.fill(p); } };
export const text = (g, t, x, y, s, c, o = {}) => { g.font = `${o.w || 700} ${s}px Kodchasan, Anuphan, sans-serif`; g.fillStyle = c; g.textAlign = o.a || 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, o.max); };
const at = (g, x, y, f, s = 1, sx = 1) => { g.save(); g.translate(x, y); g.scale(s * sx, s); f(); g.restore(); };

/* ───────── แก้ว ───────── */
export function cup(g, id, x, y, s = 1, o = {}) { // จุดอ้างอิง: กลางก้นแก้ว สูง ~22
  const d = RECIPES[id]; if (!d) return; const [a, b] = d.c, w = d.tags.includes('weird');
  at(g, x, y, () => {
    if (d.g === 'mug') {
      const mug = [C.pandan, C.tea, C.pea, '#d9778a'][id.length % 4], rim = shade(mug, .82);
      box(g, -11, -2, 22, 3, '#e9d6b4', 1.5);
      g.strokeStyle = rim; g.lineWidth = 2.6; g.beginPath(); g.arc(8, -8.5, 3.8, -1.4, 1.5); g.stroke();
      g.fillStyle = mug; g.beginPath(); g.moveTo(-9, -15); g.lineTo(9, -15); g.quadraticCurveTo(8.5, -2, 4, -2); g.lineTo(-4, -2); g.quadraticCurveTo(-8.5, -2, -9, -15); g.fill();
      box(g, -8.7, -10, 17.4, 2.2, 'rgba(255,255,255,.55)'); circ(g, 0, -15, 9, '#fffaf0', 2.8); circ(g, 0, -15, 7.6, a, 2.1); circ(g, 0, -15, 4.6, b, 1.3);
      if (w) { circ(g, 2, -17, 2.4, b); circ(g, -2.5, -16.6, 1.6, '#fff'); }
      if (o.steam !== undefined) for (const i of [-3, 3]) { const k = Math.sin(o.steam * 2.4 + i) * 2; path(g, `M${i} -20 q${2 + k} -4 0 -7 q${-2 - k} -3 0 -6`, 'rgba(255,255,255,.7)', 1.5); }
    } else if (d.g === 'coco') { // เสิร์ฟในลูกมะพร้าว
      line(g, [1, -14, 5, -30], C.red, 1.8); circ(g, 0, -9, 10.5, '#6fae62', 9.6); circ(g, 3, -7, 6.5, 'rgba(59,35,56,.12)', 6.5); circ(g, 0, -16, 8, '#fff6e0', 3.2); circ(g, 0, -16, 6.4, a, 2.4); circ(g, -1.5, -16.4, 2.6, b, 1);
      line(g, [-4, -15, -8, -27], C.wood2, 1.2); poly(g, [-15, -24, -9, -31, -2, -26], C.pink); poly(g, [-11, -25.300, -9, -31, -6, -25.900], C.milk);
    } else {
      line(g, [2, -8, 6, -29], C.tea, 1.8);
      g.beginPath(); g.moveTo(-8, -20); g.lineTo(8, -20); g.lineTo(5.6, 0); g.lineTo(-5.6, 0); g.closePath(); g.save(); g.clip();
      box(g, -9, -21, 18, 22, b); box(g, -9, -10, 18, 11, a); g.globalAlpha = .55; circ(g, 0, -10, 9, a, 3.4); g.globalAlpha = .5;
      for (const [i, j] of [[-3, -16], [3, -14], [0, -8]]) box(g, i - 2, j - 2, 4.4, 4.4, '#fff', 1); g.globalAlpha = 1; box(g, -7, -21, 2.4, 22, 'rgba(255,255,255,.35)'); g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.roundRect(-9, -22, 18, 3, 1.5); g.fill();
      if (w) { circ(g, -3, -23.5, 2.6, a); circ(g, 1, -24, 2, '#fff'); }
    }
  }, s);
}
export function giantCup(g, x, y, lvl, t, full) { // แก้วยักษ์บนหลังคา: ระดับกาแฟ = เงินค่าเช่าที่เก็บได้
  at(g, x, y, () => {
    box(g, -44, -8, 88, 10, C.plum, 3); box(g, 3, -85, 74, 0, SH);
    g.strokeStyle = C.tea2; g.lineWidth = 11; g.beginPath(); g.arc(42, -48, 18, -1.5, 1.6); g.stroke(); g.strokeStyle = C.tea; g.lineWidth = 7; g.stroke();
    const body = new Path2D('M-46 -88 L46 -88 Q46 -12 26 -8 L-26 -8 Q-46 -12 -46 -88Z');
    g.save(); g.translate(4, 4); g.fillStyle = SH; g.fill(body); g.restore(); g.fillStyle = C.milk; g.fill(body);
    g.save(); g.clip(body); const h = 74 * Math.min(1, lvl), top = -9 - h;
    g.fillStyle = C.wood2; g.beginPath(); g.moveTo(-50, 0); g.lineTo(-50, top); for (let i = -50; i <= 50; i += 5) g.lineTo(i, top + Math.sin(i * .09 + t * 2) * 1.8); g.lineTo(50, 0); g.fill();
    g.globalAlpha = .35; g.fillStyle = C.wood; g.fillRect(-50, top + 3, 100, 5); g.globalAlpha = 1;
    for (const k of [.25, .5, .75]) line(g, [-46, -9 - 74 * k, -36, -9 - 74 * k], 'rgba(59,35,56,.35)', 1.5); box(g, -36, -90, 7, 90, 'rgba(255,255,255,.35)'); g.restore();
    circ(g, 0, -88, 46, '#ffe9bf', 6); circ(g, 0, -88, 40, lvl > .97 ? C.wood2 : '#e9cf9d', 4);
    // หน้ายิ้ม
    circ(g, -13, -46, 3.4, C.plum); circ(g, 13, -46, 3.4, C.plum); circ(g, -22, -38, 5, C.pink, 3.4); circ(g, 22, -38, 5, C.pink, 3.4); path(g, full ? 'M-8 -40 Q0 -28 8 -40' : 'M-6 -38 Q0 -33 6 -38', lvl > .55 ? C.milk : C.plum, 2.6);
    if (lvl > .55) { circ(g, -13, -46, 3.4, C.milk); circ(g, 13, -46, 3.4, C.milk); }
    if (full) for (const i of [-20, 0, 20]) { const k = Math.sin(t * 2 + i) * 6; path(g, `M${i} -98 q${8 + k} -12 0 -22 q${-8 - k} -10 0 -20`, 'rgba(255,255,255,.75)', 5); }
  });
}

export function giantBottle(g, x, y, lvl, t, label) { // ขวดยักษ์บนหลังคาสาขาหาด: ม้วนกระดาษข้างใน = ลายเซ็นที่เก็บได้
  at(g, x, y, () => {
    box(g, -44, -8, 88, 10, C.plum, 3); const body = new Path2D('M-15 -132 L15 -132 L15 -112 Q17 -100 34 -92 Q42 -88 42 -78 L42 -18 Q42 -8 32 -8 L-32 -8 Q-42 -8 -42 -18 L-42 -78 Q-42 -88 -34 -92 Q-17 -100 -15 -112Z');
    g.save(); g.translate(4, 4); g.fillStyle = SH; g.fill(body); g.restore(); g.fillStyle = 'rgba(205,236,230,.92)'; g.fill(body);
    g.save(); g.clip(body); const n = Math.round(Math.min(1, lvl) * 54); for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), px = -34 + (i % 6) * 13.6 + (r % 2) * 4, py = -15 - r * 9.6, a = ((i * 73) % 60 - 30) / 60; g.save(); g.translate(px, py); g.rotate(a); box(g, -8, -4, 16, 8, i % 3 ? C.milk : '#fff', 3); circ(g, -8, 0, 2.2, C.kraft, 4); box(g, -1.4, -4, 2.8, 8, [C.red, C.pea, C.pandan][i % 3]); g.restore(); } box(g, -34, -120, 7, 114, 'rgba(255,255,255,.4)'); g.restore();
    g.strokeStyle = '#7fb5ae'; g.lineWidth = 2.5; g.stroke(body); pb(g, -12, -146, 24, 18, C.wood, 3); box(g, -17, -133, 34, 5, '#7fb5ae', 2);
    pb(g, -37, -52, 74, 28, C.milk, 3); text(g, 'ลายเซ็น', 0, -44, 9, C.tea2); text(g, label, 0, -32.500, 11, C.plum, { max: 68 });
    if (lvl >= 1) for (let i = 0; i < 8; i++) { const k = (t * .4 + i / 8) % 1, a = i * .785; g.globalAlpha = 1 - k; circ(g, Math.cos(a) * 30 * k, -146 - 50 * k - 10 * Math.sin(a), 3, i % 2 ? C.gold : C.pink); g.globalAlpha = 1; }
  });
}

export function trophy(g, x, y, n, t) { // ถ้วยบ่นทองคำบนหลังคา: ปากบ่นอยู่กลางถ้วย
  at(g, x, y, () => {
    pb(g, -26, -14, 52, 14, C.plum, 3); text(g, n > 1 ? `แชมป์ ${n} สมัย` : 'แชมป์', 0, -7, 8, C.gold, { max: 46 }); box(g, -5, -30, 10, 18, '#d99a1e'); box(g, -13, -19, 26, 6, C.gold, 3);
    for (const d of [-1, 1]) { g.strokeStyle = '#d99a1e'; g.lineWidth = 5; g.beginPath(); g.arc(d * 25, -58, 11, 0, Math.PI * 2); g.stroke(); }
    const b = new Path2D('M-27 -76 L27 -76 Q28 -34 0 -28 Q-28 -34 -27 -76Z'); g.save(); g.translate(3, 3); g.fillStyle = SH; g.fill(b); g.restore(); g.fillStyle = C.gold; g.fill(b); box(g, -30, -80, 60, 7, '#ffd97a', 3); box(g, -20, -70, 5, 26, 'rgba(255,255,255,.45)', 3);
    path(g, 'M-13 -62 l7 3 M13 -62 l-7 3', C.plum, 2.6); path(g, 'M-7 -46 q7 -6 14 0', C.plum, 2.8); circ(g, -8, -55, 2.2, C.plum); circ(g, 8, -55, 2.2, C.plum);
    for (let i = 0; i < 3; i++) { const k = (t * .3 + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI); circ(g, -22 + i * 22, -88 - i % 2 * 8, 2.4, '#fff3b0'); g.globalAlpha = 1; }
  });
}

/* ───────── คน ───────── */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export function person(g, L, x, y, o = {}) { // จุดอ้างอิง: กลางเท้า สูง ~62
  if (L.cat) return cat(g, x, y, 0, { s: 2.1, sit: 1, t: o.t || 0 });
  const sk = SKIN[L.skin], d = o.dir || 1, ph = o.ph || 0, w = o.walk ? Math.sin(ph) : 0, t = o.t || 0, sit = o.sit;
  at(g, x, y + (sit ? 3 : 0) - (o.walk ? Math.abs(Math.cos(ph)) * 1.8 : 0), () => {
    if (!sit && !o.noShadow) circ(g, 0, 0 + (o.walk ? Math.abs(Math.cos(ph)) * 1.8 : 0), 11, SH, 2.6);
    // ขา
    if (sit) { line(g, [-2, -15, 9, -14], shade(L.bot, .85), 6.5); line(g, [10, -13, 10, -4], shade(L.bot, .85), 5.5); line(g, [10, -2, 13, -2], C.plum, 4); } else for (const i of [-1, 1]) { const k = w * i * 5; line(g, [i * 3.6, -16, i * 3.6 + k, -3], i < 0 ? shade(L.bot, .85) : L.bot, 6); line(g, [i * 3.6 + k, -2, i * 3.6 + k + 2.5, -2], C.plum, 4); }
    const br = sit ? 0 : Math.sin(t * 2 + (o.seed || 0)) * .5;
    if (L.acc === 'bag') box(g, -13, -36, 9, 17, C.pea, 4);
    line(g, [-7, -34, -10 - w * 3, -22], shade(L.top, .82), 5.5); circ(g, -10 - w * 3, -20.5, 2.6, sk);
    if ([3, 6].includes(L.hair)) { g.fillStyle = L.hc; g.beginPath(); L.hair === 3 ? g.roundRect(-12, -53, 21, 30, 9) : g.ellipse(-12, -44 + Math.sin(t * 3) * .6, 5, 11, .3, 0, TAU); g.fill(); }
    // ตัว
    const T = new Path2D(); T.moveTo(-8.5, -33 + br); T.quadraticCurveTo(-8, -38 + br, -3, -38 + br); T.lineTo(3, -38 + br); T.quadraticCurveTo(8, -38 + br, 8.5, -33 + br); T.lineTo(10, -14); T.quadraticCurveTo(0, -11.5, -10, -14); T.closePath();
    g.fillStyle = L.top; g.fill(T); g.save(); g.clip(T); if (L.pat === 'stripe') for (let i = -34; i < -12; i += 6) box(g, -11, i, 22, 2.4, 'rgba(255,255,255,.55)'); if (L.pat === 'dots') for (let i = 0; i < 12; i++) circ(g, -8 + (i % 4) * 5.4 + (i / 4 | 0) % 2 * 2.6, -33 + (i / 4 | 0) * 7, 1.2, 'rgba(255,255,255,.7)'); box(g, 5, -40, 8, 30, 'rgba(59,35,56,.1)'); g.restore();
    if (L.acc === 'apron') { box(g, -6.5, -31, 13, 18, C.pandan, 3); line(g, [-6, -31, -4, -38], C.pandan, 1.6); line(g, [6, -31, 4, -38], C.pandan, 1.6); box(g, -3.5, -23, 7, 5, C.pandan2, 1.5); }
    if (L.acc === 'tie') poly(g, [-1.6, -37, 1.6, -37, 2.4, -26, 0, -23, -2.4, -26], C.red);
    if (L.acc === 'pearl') for (let i = -2; i < 3; i++) circ(g, i * 2.3, -35.5 + (2 - Math.abs(i)) * .8, 1.3, '#fff');
    if (L.acc === 'camera') { line(g, [-5, -37, 0, -27, 5, -37], C.plum, 1.2); box(g, -5, -29, 10, 7, C.plum, 1.5); circ(g, 0, -25.5, 2.4, C.pea2); }
    line(g, [-2.5, -39, 2.5, -39], shade(sk, .88), 5);
    // หัว
    const hy = -49 + br; circ(g, -11, hy + 1, 2.4, sk, 3); circ(g, 11, hy + 1, 2.4, shade(sk, .93), 3); circ(g, 0, hy, 11.5, sk, 11);
    const ex = 1.8, bl = (t * .7 + (o.seed || 0)) % 4 < .12, m = o.mood || 0;
    if (L.acc !== 'shades') for (const i of [-4.2, 4.2]) bl || m > 0 ? path(g, `M${i + ex - 1.6} ${hy + 1.2} q1.6 -2 3.2 0`, C.plum, 1.5) : circ(g, i + ex, hy + 1, 1.5, C.plum, 1.9);
    if (m < 0) { line(g, [-5 + ex, hy - 3.4, -1.6 + ex, hy - 2], C.plum, 1.3); line(g, [6 + ex, hy - 3.4, 2.6 + ex, hy - 2], C.plum, 1.3); }
    circ(g, -6.4 + ex, hy + 4.4, 2.1, 'rgba(233,100,90,.32)', 1.5); circ(g, 7 + ex * .6, hy + 4.4, 2.1, 'rgba(233,100,90,.32)', 1.5);
    path(g, m > 0 ? `M${ex - 2.6} ${hy + 4.4} q2.6 3.4 5.2 0` : m < 0 ? `M${ex - 2.2} ${hy + 6.4} q2.2 -2.4 4.4 0` : `M${ex - 1.8} ${hy + 5} q1.8 1.4 3.6 0`, C.plum, 1.4);
    if (L.acc === 'fake') { g.save(); g.translate(ex, hy + 4.4); g.rotate(-.14); path(g, 'M-8 .8 q3.6 -5 8 -1.200 q4.400 -3.800 8 1.200 q-4 3 -8 .6 q-4 2.400 -8 -.6', C.plum); g.restore(); }
    if (L.acc === 'mustache') path(g, `M${ex - 5} ${hy + 4.6} q2.5 -3 5 -.6 q2.5 -2.4 5 .6 q-2.6 1.4 -5 0 q-2.4 1.4 -5 0`, L.hc);
    // ผม
    g.fillStyle = L.hc; const H = d2 => g.fill(new Path2D(d2)), Y = hy;
    switch (L.hair) {
      case 0: H(`M-11.6 ${Y - 1} Q-13 ${Y - 13} 0 ${Y - 13} Q13 ${Y - 13} 11.6 ${Y - 1} L9.6 ${Y - 5} Q0 ${Y - 8.5} -9 ${Y - 5}Z`); break;
      case 1: H(`M-12 ${Y + 9} Q-15 ${Y - 14} 0 ${Y - 13.6} Q15 ${Y - 14} 12.6 ${Y + 9} L9 ${Y + 8} L9.4 ${Y - 3} L-7 ${Y - 4} L-8.6 ${Y + 8}Z`); break;
      case 2: circ(g, -2, Y - 15.5, 5.4, L.hc); g.fillStyle = L.hc; H(`M-12 ${Y + 1} Q-13 ${Y - 13.5} 0 ${Y - 13.2} Q13 ${Y - 13.5} 12 ${Y + 1} Q8 ${Y - 8} -2 ${Y - 7} Q-9 ${Y - 6} -12 ${Y + 1}Z`); break;
      case 3: H(`M-12.4 ${Y + 6} Q-14 ${Y - 14} 1 ${Y - 13.4} Q14 ${Y - 12} 12 ${Y + 2} Q8 ${Y - 8} 0 ${Y - 8} Q-8 ${Y - 6} -9 ${Y + 5}Z`); break;
      case 4: for (const [a, b, r] of [[-9, -6, 6], [-5, -11, 6.4], [2, -12, 6.6], [8, -8, 6], [-12, 0, 4.4], [12, -1, 4.2]]) circ(g, a, Y + b, r, L.hc); break;
      case 5: H(`M-12 ${Y - 1} Q-13 ${Y - 14} 2 ${Y - 13.6} Q14 ${Y - 13} 12 ${Y - 1} Q9 ${Y - 7} -4 ${Y - 8} Q-8 ${Y - 5} -12 ${Y - 1}Z`); break;
      case 6: H(`M-12 ${Y} Q-13 ${Y - 14} 0 ${Y - 13.4} Q13 ${Y - 14} 12 ${Y} Q6 ${Y - 9} -1 ${Y - 5} Q-6 ${Y - 8} -12 ${Y}Z`); break;
      case 7: circ(g, -11, Y - 1, 3.4, L.hc, 5); circ(g, 11, Y - 1, 3.2, L.hc, 5); break;
      case 8: H(`M-12 ${Y - 3} Q-12 ${Y - 14.5} 0 ${Y - 14.5} Q12 ${Y - 14.5} 12 ${Y - 3}Z`); box(g, 2, Y - 5, 16, 3.4, shade(L.hc, .75), 1.7); break;
      case 9: g.fillStyle = L.top; H(`M-13.4 ${Y + 6} Q-15 ${Y - 16} 0 ${Y - 16} Q15 ${Y - 16} 13.4 ${Y + 2} L11 ${Y - 5} L-6 ${Y - 5} L-8 ${Y + 7}Z`); box(g, -6, Y - 7, 19, 3, C.plum, 1.5); circ(g, -5, Y - 11, 2.4, C.milk); break;
      case 10: { const c = L.top === '#fff3da' ? C.pea2 : shade(L.top, .85); g.fillStyle = c; g.fill(new Path2D(`M0 ${Y - 14} Q-15 ${Y - 14} -14 ${Y + 2} Q-14 ${Y + 14} -9 ${Y + 19} L9 ${Y + 19} Q14 ${Y + 14} 14 ${Y + 2} Q15 ${Y - 14} 0 ${Y - 14}Z M1 ${Y - 8} Q10 ${Y - 8} 10 ${Y + 1} Q9 ${Y + 9.4} 1 ${Y + 9.4} Q-7.6 ${Y + 9.4} -8.4 ${Y + 1} Q-8 ${Y - 8} 1 ${Y - 8}Z`), 'evenodd'); break; }
      case 11: for (const [a, b, r] of [[-10, -4, 5.6], [-7, -10, 6], [0, -13, 6.4], [7, -10, 6], [10.4, -4, 5.4], [-12, 2, 4.4], [12, 2, 4.2]]) circ(g, a, Y + b, r, L.hc); circ(g, -3, Y - 14, 2, 'rgba(255,255,255,.18)'); break;
    }
    if (L.acc === 'glasses') { g.strokeStyle = C.plum; g.lineWidth = 1.2; for (const i of [-4.2, 4.2]) { g.beginPath(); g.arc(i + ex, Y + 1, 3.7, 0, TAU); g.stroke(); } }
    if (L.acc === 'shades') { box(g, -8 + ex, Y - 2, 7.6, 5.4, C.plum, 2.2); box(g, .8 + ex, Y - 2, 7.6, 5.4, C.plum, 2.2); line(g, [-10, Y - 1, 10, Y - 1], C.plum, 1.3); }
    if (L.acc === 'headphones') { g.strokeStyle = C.tea; g.lineWidth = 2.6; g.beginPath(); g.arc(0, Y, 13.4, Math.PI * 1.03, Math.PI * 1.97); g.stroke(); box(g, -15.4, Y - 3, 5, 9, C.tea, 2.4); box(g, 10.6, Y - 3, 5, 9, C.tea2, 2.4); }
    if (L.acc === 'bow') { poly(g, [3, Y - 13, 11, Y - 18, 11, Y - 8], C.red); poly(g, [3, Y - 13, -4, Y - 18, -4, Y - 8], C.red); circ(g, 3.4, Y - 13, 2.2, C.gold); }
    if (L.acc === 'snorkel') { box(g, -7, Y - 13, 17, 7, '#2f9aa0', 3); box(g, -5, Y - 11.6, 13, 4.2, '#dff3f5', 2); path(g, `M-12 ${Y + 6} V${Y - 18}`, C.gold, 2.6); }
    if (L.acc === 'ring') { const y = sit ? -21 : -23; g.lineWidth = 6.5; for (let i = 0; i < 8; i++) { g.strokeStyle = i % 2 ? '#fff' : L.top === C.red ? '#2f9aa0' : C.red; g.beginPath(); g.ellipse(0, y, 13, 5, 0, i * TAU / 8, (i + 1) * TAU / 8); g.lineCap = 'butt'; g.stroke(); } }
    if (L.acc === 'flower') for (let i = 0; i < 5; i++) circ(g, -8 + i * 4, Y - 11 - (i % 2) * 2, 2.6, i % 2 ? C.pink : '#fff');
    // แขนหน้า + แก้ว
    if (o.cup) { line(g, [7, -33, 12, -26], L.top, 5.5); cup(g, o.cup, 14, -21, .62); circ(g, 13, -25, 2.7, sk); } else if (o.work) { const k = Math.sin(t * 13) * 2; line(g, [7, -33, 13, -25 + k], L.top, 5.5); circ(g, 14, -24 + k, 2.7, sk); } else { line(g, [7, -34, 10 + w * 3, -22], L.top, 5.5); circ(g, 10 + w * 3, -20.5, 2.6, sk); }
    if (o.umb) { line(g, [10, -22, 10, -76], C.plum, 1.6); g.fillStyle = [C.red, C.pea, C.pandan, C.gold][(L.skin + L.hair) % 4]; g.beginPath(); g.moveTo(-16, -70); g.quadraticCurveTo(10, -100, 36, -70); g.quadraticCurveTo(28, -75, 19, -70); g.quadraticCurveTo(10, -75, 1, -70); g.quadraticCurveTo(-7, -75, -16, -70); g.fill(); }
  }, o.s || 1, d);
}
export function cat(g, x, y, i, o = {}) {
  const c = ['#e9943a', '#4b3a46', '#f5efe6'][i % 3], c2 = ['#fff3da', '#fff3da', '#e9943a'][i % 3], t = o.t || 0, tail = Math.sin(t * 2 + i) * 4;
  at(g, x, y, () => {
    circ(g, 0, 0, 11, SH, 2.4);
    if (o.sleep) { circ(g, 0, -5, 11, c, 6 + Math.sin(t * 1.5) * .4); circ(g, -8, -6, 5.6, c, 5); poly(g, [-12, -9, -11, -15, -7, -10.6], c); poly(g, [-7, -10.6, -4, -14.6, -3.4, -9], c); path(g, 'M-11 -5.6 q1 1 2 0 M-7.4 -5.6 q1 1 2 0', C.plum, 1); path(g, 'M10 -3 q2 5 -8 3', c, 3.4); return; }
    path(g, `M9 -5 q${8 + tail} -2 ${6 + tail} -13`, c, 3.6); if (!o.sit) for (const k of [-6, -2, 4, 8]) line(g, [k, -5, k + (o.walk ? Math.sin(t * 12 + k) * 2.4 : 0), -.5], c, 3); circ(g, 1, -8, 10, c, o.sit ? 8 : 5.6); if (i % 3 !== 1) for (const k of [-1, 3, 7]) line(g, [k, -13, k + .6, -9.4], shade(c, .8), 1.5);
    circ(g, -8, -13, 6.4, c, 5.8); poly(g, [-13.6, -15, -13, -22, -8.4, -17.6], c); poly(g, [-7.6, -17.8, -3.4, -22, -2.6, -15], c); circ(g, -10, -11, 3, c2, 2.2); circ(g, -11, -14, 1, C.plum, 1.4); circ(g, -6.4, -14, 1, C.plum, 1.4); circ(g, -9.4, -11.8, .9, C.pink);
  }, o.s || 1, o.dir ? -o.dir : 1);
}
const plant = (g, x, y, s = 1, k = 0) => at(g, x, y, () => { const c = [C.pandan, '#6fae62', C.pandan2][k % 3]; for (const a of [-.9, -.45, 0, .45, .9]) { g.save(); g.translate(0, -10); g.rotate(a); circ(g, 0, -11, 3.4, a > 0 ? shade(c, .85) : c, 11); g.restore(); } poly(g, [-8, -13, 8, -13, 6, 0, -6, 0], [C.tea, C.pea, C.pink][k % 3]); box(g, -9, -14, 18, 3.4, shade([C.tea, C.pea, C.pink][k % 3], .85), 1); }, s);
const lamp = (g, x, h, c = C.tea) => { line(g, [x, 0, x, h], C.plum, 1.4); g.save(); const gr = g.createRadialGradient(x, h + 12, 2, x, h + 12, 44); gr.addColorStop(0, 'rgba(255,226,150,.55)'); gr.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = gr; g.fillRect(x - 46, h - 4, 92, 70); g.restore(); path(g, `M${x - 11} ${h + 9} Q${x - 9} ${h - 2} ${x} ${h - 2} Q${x + 9} ${h - 2} ${x + 11} ${h + 9}Z`, c); circ(g, x, h + 9.6, 4, '#ffe9a8', 2.6); };
const win = (g, x, y, w, h, cur) => { pb(g, x - 3, y - 3, w + 6, h + 6, C.milk, 2); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#a8dbe0'); gr.addColorStop(1, '#e3f1df'); g.fillStyle = gr; g.fillRect(x, y, w, h); poly(g, [x, y + h, x, y + h - 9, x + w * .3, y + h - 15, x + w * .6, y + h - 7, x + w, y + h - 13, x + w, y + h], C.leaf); poly(g, [x + 6, y + h, x + 16, y, x + 23, y, x + 13, y + h], 'rgba(255,255,255,.35)'); box(g, x + w / 2 - 1, y, 2, h, C.milk); box(g, x, y + h / 2 - 1, w, 2, C.milk); if (cur) for (const s of [0, 1]) path(g, s ? `M${x + w + 6} ${y - 5} L${x + w - 9} ${y - 5} Q${x + w - 9} ${y + h * .6} ${x + w + 6} ${y + h + 4}Z` : `M${x - 6} ${y - 5} L${x + 9} ${y - 5} Q${x + 9} ${y + h * .6} ${x - 6} ${y + h + 4}Z`, cur); };
const frame = (g, x, y, w, h, c, f) => { pb(g, x, y, w, h, C.wood2, 1); box(g, x + 2.4, y + 2.4, w - 4.8, h - 4.8, c); f && f(); };
const stool = (g, x, c) => { box(g, x - 7, 126, 14, 4, c, 2); line(g, [x - 4, 130, x - 5.5, 145], shade(c, .75), 2.4); line(g, [x + 4, 130, x + 5.5, 145], shade(c, .75), 2.4); };
const chair = (g, x, dir, c) => { box(g, x - 8, 127, 16, 4.4, c, 2); line(g, [x - dir * 8, 129, x - dir * 10, 104], c, 4); line(g, [x - 6, 131, x - 6, 145], shade(c, .7), 2.4); line(g, [x + 6, 131, x + 6, 145], shade(c, .7), 2.4); };
const table = (g, x, w, h, c) => { box(g, x - w / 2 + 2, 148 - h + 3, w, 5, SH, 2); box(g, x - w / 2, 148 - h, w, 5, c, 2.4); box(g, x - 2, 152 - h, 4, h - 7, shade(c, .7)); box(g, x - 10, 143, 20, 3.4, shade(c, .6), 1.6); };
const bulbs = (g, y, w = 216) => { path(g, `M0 ${y} Q${w * .25} ${y + 16} ${w * .5} ${y + 2} Q${w * .75} ${y + 16} ${w} ${y}`, C.plum, 1.2); for (let i = 1; i < 12; i++) { const k = i / 12, yy = y + 11 * Math.sin((k * 2 % 1) * Math.PI) * .8 + 1.5; circ(g, k * w, yy + 2, 5, 'rgba(255,220,130,.35)'); circ(g, k * w, yy + 2, 2.2, '#ffe08a'); } };
const ISLE = [[-20, 0, -14, -26, -4, -34, 8, -30, 14, -12, 24, 0], [-26, 0, -20, -16, -8, -20, 0, -40, 9, -44, 16, -22, 28, -14, 32, 0], [-34, 0, -22, -11, -4, -15, 14, -12, 34, 0]]; // เกาะหินปูน
const seaBack = (g, hz, w = 216) => { const a = g.createLinearGradient(0, 0, 0, hz); a.addColorStop(0, '#9fd6dc'); a.addColorStop(1, '#fdeccb'); g.fillStyle = a; g.fillRect(0, 0, w, hz); for (const [x, k, s] of [[w * .16, 0, .7], [w * .4, 1, .62], [w * .86, 2, .8]]) at(g, x, hz, () => poly(g, ISLE[k], k % 2 ? '#7fb8a4' : '#93c6ae'), s); const b = g.createLinearGradient(0, hz, 0, 146); b.addColorStop(0, '#58b9c0'); b.addColorStop(1, '#2f9aa0'); g.fillStyle = b; g.fillRect(0, hz, w, 146 - hz); for (let i = 0; i < 12; i++) line(g, [(i * 47) % w, hz + 5 + i * 11 % 40, (i * 47) % w + 10, hz + 5 + i * 11 % 40], 'rgba(255,255,255,.5)', 1.3); };
const squid = (g, x, y, s = 1, c = '#d08a78') => at(g, x, y, () => { for (const k of [-3, -1, 1, 3]) line(g, [k, 13, k * 1.5, 22], shade(c, .85), 1.5); path(g, 'M0 -2 Q7 6 5 14 L-5 14 Q-7 6 0 -2Z', c); poly(g, [0, -3, -7, 4, 0, 6, 7, 4], shade(c, .92)); circ(g, -2, 12, 1, C.plum); circ(g, 2, 12, 1, C.plum); }, s);
const croissant = (g, x, y, s = 1) => at(g, x, y, () => { path(g, 'M-7 0 Q-7 -7 0 -7 Q7 -7 7 0 Q4 -3 0 -3 Q-4 -3 -7 0Z', '#d98f45'); line(g, [-3, -6, -2, -3.4], '#a8632f', 1); line(g, [2, -6, 2, -3.4], '#a8632f', 1); }, s);

/* ───────── ห้อง: back = หลังคน, front = หน้าคน ───────── */
const ROOM = {
  counter: { wall: '#fbe0b4', low: C.leaf, floor: ['#e9d6b4', '#d9bf93'],
    back(g, lv) {
      for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) box(g, i * 20 + 1, 88 + j * 17, 18.4, 15.4, (i + j) % 2 ? '#bfe0b6' : '#b2d8aa', 2);
      pb(g, 10, 14, 84, 52, C.wood2, 3); box(g, 13, 17, 78, 46, '#35493f', 1); text(g, 'วันนี้ชง', 52, 26, 9, C.gold); for (let i = 0; i < 4; i++) { line(g, [20, 36 + i * 7, 48 + (i * 13) % 18, 36 + i * 7], 'rgba(255,243,218,.75)', 1.6); line(g, [74, 36 + i * 7, 84, 36 + i * 7], C.tea, 1.6); }
      for (const [y, n] of [[42, 7], [68, 6]]) { box(g, 108, y + 3, 100, 4, SH); box(g, 106, y, 102, 4, C.wood, 1); for (let i = 0; i < n; i++) { const x = 113 + i * 14, k = (i + y) % 5; k === 0 ? plant(g, x + 1, y, .55, i) : k === 4 ? cup(g, 'latte', x, y, .6) : (pb(g, x - 4.5, y - 14, 9, 14, ['', '#7b4a33', C.pandan, C.pink][k], 2), box(g, x - 5, y - 16, 10, 3.4, C.milk, 1)); } }
      lamp(g, 126, 8, C.pandan); if (lv > 1) lamp(g, 164, 8, C.tea); if (lv > 2) { lamp(g, 200, 8, C.red); pb(g, 150, 8, 0, 0, C.milk); }
    },
    front(g, lv) {
      box(g, 105, 120, 108, 28, SH, 3); box(g, 102, 118, 108, 30, C.tea2, 3); for (let i = 0; i < 9; i++) box(g, 106 + i * 11.6, 124, 8, 22, i % 2 ? '#d5652f' : C.tea, 2); box(g, 98, 113, 114, 7, C.wood, 3); box(g, 98, 113, 114, 2.4, '#c48a5f', 1);
      const M = x => { pb(g, x, 97, 24, 16, C.steel, 3); box(g, x + 2, 99, 20, 4, C.red, 1.5); box(g, x + 4, 105, 6, 2.6, C.plum); box(g, x + 14, 105, 6, 2.6, C.plum); box(g, x + 1, 110, 22, 3, C.steel2, 1); }; M(187); if (lv > 1) M(157); if (lv > 2) M(127);
      pb(g, 101, 101, 13, 9, C.plum, 2); box(g, 103, 103, 9, 5, C.leaf, 1); line(g, [107.5, 110, 107.5, 113], C.plum, 3);
    } },
  seats: { wall: '#fbd3c8', low: '#f3b3ae', floor: ['#c98f63', '#b67d54'],
    back(g, lv) {
      win(g, 84, 26, 48, 44, C.tea); lamp(g, 61, 22); lamp(g, 155, 22);
      if (lv > 1) { frame(g, 16, 34, 28, 34, C.pea2, () => { circ(g, 30, 48, 6, C.gold); poly(g, [19, 65, 28, 53, 35, 60, 41, 55, 41, 65], C.pandan); }); frame(g, 172, 38, 30, 24, C.leaf, () => croissant(g, 187, 54, 1.2)); } if (lv > 2) { plant(g, 108, 146, 1.1, 1); box(g, 18, 84, 30, 3, C.wood); for (let i = 0; i < 5; i++) box(g, 20 + i * 5, 74 + i % 2 * 2, 4, 10 - i % 2 * 2, [C.red, C.pea, C.gold, C.pandan, C.pink][i]); }
      chair(g, 38, 1, C.pandan); chair(g, 84, -1, C.pandan); chair(g, 132, 1, C.pea); if (lv > 1) chair(g, 178, -1, C.pea);
      if (lv > 2) for (const [x, d] of [[38, 1], [84, -1], [132, 1], [178, -1]]) { box(g, x - 8, 123, 16, 5, C.gold, 2.5); box(g, x - d * 9 - 2, 106, 4, 18, C.gold, 2); }
    },
    front(g) { table(g, 61, 34, 32, C.milk); table(g, 155, 34, 32, C.milk); } },
  work: { wall: '#cdd3f2', low: '#aab3e4', floor: ['#8d95cc', '#7f87c2'],
    back(g, lv) {
      pb(g, 10, 22, 70, 46, C.wood2, 2); box(g, 12, 24, 66, 42, '#5f3a29'); for (const y of [44, 65]) { box(g, 11, y, 68, 2.6, C.wood); for (let i = 0; i < 12; i++) { const h = 11 + (i * 7 + y) % 6; box(g, 14 + i * 5.2, y - h, 4.2, h, [C.red, C.pandan, C.gold, C.milk, C.pea, C.pink][(i * 5 + y) % 6]); } }
      pb(g, 92, 24, 40, 15, C.milk, 3); text(g, 'เบาๆ นะ', 112, 32, 8.5, C.plum); win(g, 148, 24, 42, 38, null); if (lv > 1) { frame(g, 94, 48, 36, 20, '#fff', () => { path(g, 'M98 62 l7 -5 l6 3 l8 -8 l7 2', C.tea, 1.8); }); } if (lv > 2) plant(g, 208, 146, 1, 0);
      for (let i = 0; i < (lv > 2 ? 4 : 3); i++) chair(g, 22 + i * 50, 1, C.plum2);
    },
    front(g, lv) { for (let i = 0; i < (lv > 2 ? 4 : 3); i++) { const x = 36 + i * 50; box(g, x + 1, 117, 27, 5, SH, 2); box(g, x - 1, 114, 27, 5, C.wood, 2); line(g, [x + 2, 119, x + 2, 146], C.wood2, 2.6); line(g, [x + 23, 119, x + 23, 146], C.wood2, 2.6); poly(g, [x + 6, 113, x + 20, 113, x + 24, 101, x + 10, 101], C.steel); circ(g, x + 16, 107, 1.6, '#fff'); if (lv > 1) { line(g, [x + 1, 114, x - 1, 100, x + 5, 95], C.tea, 1.6); poly(g, [x + 2, 93, x + 9, 95, x + 5, 101], C.tea); } } } },
  bakery: { wall: '#ffe6a6', low: '#f7cf7c', floor: ['#fff3da', '#f0dcb4'],
    back(g, lv) {
      for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) box(g, i * 20, 86 + j * 9, 20, 9, 'rgba(255,255,255,.28)');
      pb(g, 12, 60, 62, 86, C.steel, 4); box(g, 18, 66, 50, 9, C.plum, 2); for (let i = 0; i < 4; i++) circ(g, 25 + i * 12, 70.5, 2.6, i ? C.milk : C.red); for (const y of [80, 113]) { box(g, 18, y, 50, 28, C.plum, 3); const gr = g.createLinearGradient(0, y, 0, y + 28); gr.addColorStop(0, '#f59a34'); gr.addColorStop(1, '#ffd27a'); g.fillStyle = gr; g.beginPath(); g.roundRect(21, y + 3, 44, 20, 2); g.fill(); for (let i = 0; i < 3; i++) croissant(g, 30 + i * 13, y + 20, .8); box(g, 22, y + 1, 42, 2.4, C.steel2, 1); }
      box(g, 32, 26, 22, 34, C.steel2); poly(g, [18, 60, 68, 60, 56, 44, 30, 44], C.steel);
      pb(g, 88, 34, 56, 112, C.wood2, 2); for (let j = 0; j < 4; j++) { const y = 60 + j * 26; box(g, 91, y - 23, 50, 22, '#5f3a29'); box(g, 90, y, 52, 3, C.wood); for (let i = 0; i < 3; i++) j % 2 ? (box(g, 95 + i * 16, y - 10, 12, 10, '#c97f3d', 4), line(g, [98 + i * 16, y - 8, 104 + i * 16, y - 5], '#f3cf92', 1.4)) : croissant(g, 101 + i * 16, y, .95); }
      lamp(g, 178, 16, C.pandan); pb(g, 154, 54, 48, 20, C.red, 3); text(g, 'อบใหม่', 178, 64.5, 11, C.milk); if (lv > 1) { box(g, 152, 88, 52, 3, C.wood); for (let i = 0; i < 4; i++) { box(g, 155 + i * 12, 76, 8, 12, [C.pink, C.milk, C.leaf, C.gold][i], 2); } }
    },
    front(g, lv) { pb(g, 148, 112, 62, 34, C.pink, 4); box(g, 151, 115, 56, 17, 'rgba(255,255,255,.65)', 2); box(g, 146, 108, 66, 5, C.milk, 2); for (let i = 0; i < 4; i++) i % 2 ? (box(g, 155 + i * 13, 122, 10, 9, '#6b3b2a', 2), circ(g, 160 + i * 13, 121, 2.2, C.red)) : croissant(g, 160 + i * 13, 130, .8); if (lv > 2) { box(g, 172, 92, 14, 14, C.pink2, 3); box(g, 169, 98, 20, 9, '#fff', 3); circ(g, 179, 90, 2.8, C.red); } } },
  toilet: { wall: '#cfeee4', low: '#a7dccd', floor: ['#eaf6f0', '#cfe6dd'],
    back(g, lv) {
      for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) box(g, i * 20 + 1, 72 + j * 17, 18.4, 15.4, (i * 3 + j) % 7 ? '#bfe6da' : '#8fd0bd', 2);
      for (const [x, c, m] of [[36, C.pea, 0], [92, C.tea, 1]]) { pb(g, x - 3, 50, 52, 97, C.milk, 3); box(g, x, 53, 46, 94, c, 2); box(g, x + 5, 60, 36, 34, 'rgba(255,255,255,.18)', 2); box(g, x + 5, 100, 36, 40, 'rgba(255,255,255,.12)', 2); circ(g, x + 39, 100, 2.6, C.gold); circ(g, x + 23, 70, 4, C.milk); m ? poly(g, [x + 23, 74, x + 31, 90, x + 15, 90], C.milk) : box(g, x + 18, 76, 10, 14, C.milk, 2); }
      pb(g, 64, 22, 54, 16, C.plum, 3); text(g, 'สุขาอยู่หนใจ', 91, 30.5, 8, C.gold);
      pb(g, 158, 48, 42, 42, C.milk, 21); circ(g, 179, 69, 18, '#dff3f5'); poly(g, [168, 78, 180, 55, 185, 57, 173, 82], 'rgba(255,255,255,.7)'); if (lv > 1) for (let i = 0; i < 8; i++) circ(g, 179 + Math.cos(i * .785) * 21, 69 + Math.sin(i * .785) * 21, 2.4, '#ffe9a8');
    },
    front(g, lv) { pb(g, 154, 112, 50, 9, '#fff', 4); poly(g, [162, 121, 196, 121, 190, 146, 168, 146], '#e6f3f1'); path(g, 'M179 111 v-9 q0 -4 6 -4', C.steel2, 3); if (lv > 2) plant(g, 196, 112, .6, 2); if (lv > 1) box(g, 160, 103, 6, 9, C.pink, 2); plant(g, 14, 146, .9, 0); } },
  photo: { wall: '#fbd0d6', low: '#f7bcc6', floor: ['#fff', '#f6dfe3'],
    back(g, lv) {
      g.save(); g.beginPath(); g.rect(40, 0, 130, 146); g.clip(); for (const [r, c] of [[62, C.tea], [51, C.gold], [40, C.leaf], [29, C.pea2]]) { circ(g, 105, 92, r, c); box(g, 105 - r, 92, r * 2, 56, c); } circ(g, 105, 92, 18, '#fff7f4'); box(g, 87, 92, 36, 56, '#fff7f4'); g.restore();
      text(g, 'ถ่ายก่อน', 105, 16, 13, '#fff'); text(g, 'ถ่ายก่อน', 105, 15, 13, C.red); if (lv > 1) for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); circ(g, 105 + Math.cos(a) * 66, 92 + Math.sin(a) * 66, 6, i % 2 ? '#fff' : C.pink); circ(g, 105 + Math.cos(a) * 66, 92 + Math.sin(a) * 66, 2.2, C.gold); }
      line(g, [190, 146, 190, 70], C.plum, 2.6); line(g, [190, 128, 180, 146], C.plum, 2); line(g, [190, 128, 200, 146], C.plum, 2); g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(190, 58, 15, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,230,160,.8)'; g.lineWidth = 2; g.stroke(); box(g, 186.4, 50, 7, 13, C.plum, 1.4);
      if (lv > 2) { circ(g, 24, 52, 13, C.pink, 15); circ(g, 15, 66, 10, C.gold, 12); circ(g, 33, 68, 10, C.pea2, 12); line(g, [24, 67, 24, 140], C.plum, 1); line(g, [15, 78, 24, 140, 33, 80], C.plum, 1); }
    },
    front(g) { plant(g, 26, 147, 1.2, 1); circ(g, 105, 145, 34, 'rgba(201,58,75,.25)', 4); } },
  cat: { wall: '#ddd0ee', low: '#c8b6e2', floor: ['#e9c79a', '#d8b382'],
    back(g, lv) {
      win(g, 86, 22, 50, 40, C.pink); line(g, [186, 146, 186, 44], '#d9b98c', 9); for (const [x, y, w] of [[168, 44, 36], [176, 84, 34], [160, 116, 34]]) { box(g, x + 2, y + 3, w, 7, SH, 3); box(g, x, y, w, 7, C.tea, 3); } pb(g, 176, 122, 0, 0, C.tea); circ(g, 196, 96, 3, C.red); line(g, [196, 91, 196, 93], C.plum, 1);
      for (const [x, y] of [[14, 40], [42, 58]]) { box(g, x, y + 3, 30, 5, SH, 2); box(g, x, y, 30, 5, C.wood, 2); } if (lv > 1) { frame(g, 20, 72, 24, 20, C.gold, () => cat(g, 33, 90, 1, { s: .6, sit: 1 })); } if (lv > 2) lamp(g, 68, 12, C.pea);
      for (let i = 0; i < (lv > 2 ? 4 : 3); i++) circ(g, [44, 92, 142, 184][i], 141, 15, [C.pink, C.leaf, C.gold, C.pea2][i], 6);
    },
    front(g, lv) { table(g, 68, 30, 22, C.wood); if (lv > 2) table(g, 163, 26, 22, C.wood); else table(g, 160, 22, 22, C.wood); circ(g, 112, 145, 7, C.steel2, 3); circ(g, 112, 143.6, 5.6, '#c97f3d', 1.8); } },
  garden: { wall: '#bfe6e2', low: '#a9d3a3', floor: ['#b98a5e', '#a87a50'],
    back(g, lv) {
      const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, '#9fd6dc'); gr.addColorStop(1, '#f3efcf'); g.fillStyle = gr; g.fillRect(0, 0, 216, 120); circ(g, 176, 34, 13, '#fff0b8'); for (const [x, r, c] of [[20, 26, '#7fbf83'], [60, 20, '#93cc92'], [108, 28, '#7fbf83'], [158, 22, '#93cc92'], [200, 27, '#7fbf83']]) circ(g, x, 112, r, c);
      for (let i = 0; i < 13; i++) box(g, i * 18, 92, 11, 56, i % 2 ? '#fff3da' : '#f3e2be', 2); box(g, 0, 98, 216, 5, C.paper); box(g, 0, 0, 216, 7, C.wood); for (let i = 0; i < 9; i++) box(g, 8 + i * 25, 0, 5, 14, C.wood2, 1); for (let i = 0; i < 16; i++) circ(g, 6 + i * 14, 11 + i * 5 % 9, 6, i % 3 ? C.pandan : '#6fae62', 5); for (let i = 0; i < 5; i++) circ(g, 20 + i * 44, 20 + i % 2 * 5, 3, C.pink);
      if (lv > 1) bulbs(g, 24); if (lv > 2) { poly(g, [96, 146, 120, 146, 116, 132, 100, 132], C.steel); circ(g, 108, 131, 15, C.steel, 4); circ(g, 108, 130, 12, '#8fd0dc', 2.6); line(g, [108, 129, 108, 116], '#dff3f5', 2.4); path(g, 'M108 116 q-7 2 -8 12 M108 116 q7 2 8 12', '#dff3f5', 1.6); }
      chair(g, 40, 1, C.milk); chair(g, 88, -1, C.milk); chair(g, 136, 1, C.milk); if (lv > 1) chair(g, 180, -1, C.milk);
    },
    front(g) { table(g, 64, 32, 30, C.pandan); table(g, 158, 30, 30, C.pandan); plant(g, 8, 148, 1.15, 0); plant(g, 209, 148, 1.15, 2); plant(g, 111, 149, .8, 1); } },
  stage: { wall: '#4d2f55', low: '#42274a', floor: ['#6d4660', '#5e3b53'],
    back(g, lv) {
      for (let i = 0; i < 7; i++) path(g, `M${122 + i * 14} 6 q8 60 0 118 l14 0 q-8 -60 0 -118Z`, i % 2 ? '#a82f40' : C.red); path(g, 'M118 4 h98 v12 q-12 12 -24 0 q-12 12 -25 0 q-12 12 -25 0 q-12 12 -24 0Z', C.gold); bulbs(g, 18, 120); if (lv > 1) { frame(g, 14, 48, 26, 26, C.plum, () => { circ(g, 27, 61, 9, '#1f1420'); circ(g, 27, 61, 3, C.tea); }); frame(g, 48, 44, 26, 26, C.plum, () => { circ(g, 61, 57, 9, '#1f1420'); circ(g, 61, 57, 3, C.leaf); }); } text(g, 'ดนตรีสด (มั้ง)', 58, 97, 9, C.gold);
      pb(g, 120, 122, 96, 26, C.wood2, 2); box(g, 120, 122, 96, 5, C.wood, 1); if (lv > 2) { pb(g, 192, 92, 20, 30, C.plum, 2); circ(g, 202, 100, 5, C.steel2); circ(g, 202, 113, 7, C.steel2); }
      for (let i = 0; i < (lv > 1 ? 3 : 2); i++) stool(g, 30 + i * 36, C.tea);
    },
    front(g, lv) { for (let i = 0; i < (lv > 1 ? 3 : 2); i++) { table(g, 47 + i * 36, 15, 32, C.pink); } } },
  roast: { wall: '#eeb48c', low: '#de9a6e', floor: ['#8a5a45', '#7b4e3b'],
    back(g, lv) {
      for (let j = 0; j < 6; j++) for (let i = -1; i < 9; i++) box(g, i * 28 + (j % 2) * 14 + 1, j * 13 + 1, 26, 11, 'rgba(196,85,42,.16)', 1);
      path(g, 'M92 74 V24 Q92 10 108 10 H216', C.steel2, 11); path(g, 'M90 74 V24 Q90 8 108 8 H216', '#dfe5e9', 3); pb(g, 50, 66, 88, 52, C.tea, 12); circ(g, 62, 92, 21, C.plum); circ(g, 62, 92, 17, C.steel); circ(g, 62, 92, 12, '#4a2a22'); box(g, 100, 78, 28, 14, C.plum, 2); circ(g, 108, 85, 4, C.milk); circ(g, 120, 85, 4, C.milk); line(g, [108, 85, 110, 82], C.red, 1.2); poly(g, [78, 48, 116, 48, 106, 68, 88, 68], C.steel2); line(g, [64, 118, 60, 146], C.plum, 5); line(g, [126, 118, 130, 146], C.plum, 5);
      box(g, 158, 58, 52, 4, C.wood2); for (let i = 0; i < 4; i++) { pb(g, 160 + i * 12, 42, 10, 16, [C.milk, C.pandan, C.pink, C.pea][i], 2); } if (lv > 1) { pb(g, 158, 74, 50, 16, C.plum, 2); text(g, 'คั่วเข้มทุกเรื่อง', 183, 82.5, 6.6, C.gold); }
    },
    front(g, lv) { circ(g, 44, 128, 26, C.plum, 6); circ(g, 44, 126, 23, C.steel2, 4.6); circ(g, 44, 126, 20, '#5b332a', 3.4); line(g, [44, 132, 44, 146], C.plum, 5); const sack = (x, s) => at(g, x, 147, () => { path(g, 'M-15 0 Q-20 -18 -11 -26 L11 -26 Q20 -18 15 0Z', C.kraft); path(g, 'M-11 -26 q11 -6 22 0 q-11 6 -22 0', '#4a2a22'); text(g, 'เมล็ด', 0, -11, 7.5, C.wood2); }, s); sack(164, 1); sack(194, 1.1); if (lv > 2) sack(178, .8); } },
  /* ── สาขาหาด ── */
  deck: { wall: '#bfe6e2', low: '#3fa9b4', floor: ['#c98f63', '#b67d54'],
    back(g, lv) {
      seaBack(g, 78); circ(g, 178, 34, 12, '#fff0b8'); poly(g, [128, 72, 136, 78, 160, 78, 166, 72], C.tea); line(g, [147, 72, 147, 50], C.plum, 1.6); poly(g, [149, 51, 149, 69, 162, 69], C.milk);
      for (let i = 0; i < 16; i++) box(g, i * 14 + 2, 98, 5, 48, i % 2 ? '#fff3da' : '#f3e2be', 1); box(g, 0, 93, 216, 6, C.wood, 1); box(g, 0, 93, 216, 2, '#c48a5f'); box(g, 0, 0, 216, 8, C.kraft); for (let i = 0; i < 27; i++) poly(g, [i * 8, 6, i * 8 + 9, 6, i * 8 + 4, 15 + i % 3 * 3], i % 2 ? '#d9b478' : C.kraft);
      if (lv > 1) bulbs(g, 20);
      chair(g, 38, 1, C.milk); chair(g, 84, -1, C.milk); chair(g, 132, 1, C.milk); if (lv > 1) chair(g, 178, -1, C.milk);
      if (lv > 2) { line(g, [206, 146, 200, 112], C.plum, 2.4); line(g, [194, 146, 200, 112], C.plum, 2.4); g.save(); g.translate(200, 108); g.rotate(-.3); box(g, -16, -5, 30, 9, C.gold, 3); box(g, -20, -4, 6, 7, C.plum, 2); g.restore(); }
    },
    front(g, lv) { if (lv > 2) for (const [x, c] of [[61, C.red], [155, C.pea]]) { line(g, [x, 118, x, 38], C.wood2, 2.4); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? C.milk : c; g.beginPath(); g.moveTo(x, 28); g.lineTo(x - 36 + i * 12, 46); g.quadraticCurveTo(x - 30 + i * 12, 52, x - 24 + i * 12, 46); g.closePath(); g.fill(); } circ(g, x, 28, 2.4, C.plum); } table(g, 61, 34, 32, '#58b5b8'); table(g, 155, 34, 32, '#58b5b8'); } },
  hammock: { wall: '#f6dba6', low: '#ecc986', floor: ['#e9cf9d', '#dbbd86'],
    back(g, lv) {
      for (let i = 0; i < 18; i++) { box(g, i * 12, 0, 1.4, 146, 'rgba(123,74,51,.16)'); box(g, i * 12 + 3, (i * 37) % 90 + 10, 6, 1.4, 'rgba(123,74,51,.22)'); }
      g.save(); g.beginPath(); g.roundRect(34, 26, 92, 52, 4); g.clip(); g.translate(34, 0); seaBack(g, 62, 92); g.restore(); g.strokeStyle = C.wood; g.lineWidth = 5; g.beginPath(); g.roundRect(34, 26, 92, 52, 4); g.stroke();
      pb(g, 142, 28, 58, 30, C.wood2, 3); text(g, 'ห้ามรีบ', 171, 39, 11, C.gold); text(g, 'ปรับ 20 บ.', 171, 50, 7.5, C.milk);
      for (let i = 0; i < 27; i++) poly(g, [i * 8, 0, i * 8 + 9, 0, i * 8 + 4, 12 + i % 3 * 4], i % 2 ? C.pandan : '#6fae62');
      for (const x of lv > 1 ? [24, 80, 136, 192] : [24, 80, 136]) { box(g, x - 3 + 2, 72, 6, 76, SH, 2); box(g, x - 3, 70, 6, 76, C.wood, 2); box(g, x - 3, 82, 6, 5, C.wood2); box(g, x - 9, 143, 18, 4, '#d3b27a', 2); }
      if (lv > 2) { lamp(g, 108, 14, C.tea); plant(g, 209, 146, .8, 1); }
    },
    front(g, lv) {
      for (let i = 0; i < (lv > 1 ? 3 : 2); i++) { const x = 52 + i * 56, c = [C.tea, '#2f9aa0', C.pink][i]; line(g, [x - 26, 85, x - 17, 114], C.plum, 1.4); line(g, [x + 26, 85, x + 17, 114], C.plum, 1.4); path(g, `M${x - 21} 104 Q${x - 14} 130 ${x} 130 Q${x + 14} 130 ${x + 21} 104 Q${x + 20} 141 ${x} 142 Q${x - 20} 141 ${x - 21} 104Z`, c); path(g, `M${x - 18} 122 Q${x} 142 ${x + 18} 122`, 'rgba(255,255,255,.55)', 2.4); if (lv > 2) for (let j = -2; j < 3; j++) line(g, [x + j * 5, 141 - Math.abs(j), x + j * 5, 146 - Math.abs(j)], c, 1.6); box(g, x + 19, 104, 19, 3.6, C.wood2, 1.4); }
    } },
  shower: { wall: '#bfe3ef', low: '#8fd0dc', floor: ['#e9d6b4', '#d9bf93'],
    back(g, lv) {
      for (let i = 0; i < 11; i++) for (let j = 0; j < 8; j++) box(g, i * 20 + 1, 10 + j * 17, 18.4, 15.4, (i * 3 + j * 2) % 7 ? '#aedbe8' : '#7cc3d2', 2);
      path(g, 'M8 40 H122', C.steel2, 4); for (const x of [59, 115]) { path(g, `M${x} 40 v10`, C.steel2, 4); poly(g, [x - 10, 58, x + 10, 58, x + 5, 49, x - 5, 49], C.steel); }
      for (const [x, c] of [[36, C.tea], [92, C.pea]]) { pb(g, x, 80, 46, 56, c, 2); for (let i = 1; i < 5; i++) box(g, x + i * 9.2, 80, 1.4, 56, 'rgba(255,255,255,.35)'); circ(g, x + 40, 108, 2.4, C.gold); box(g, x - 3, 70, 3, 77, C.wood2); box(g, x + 46, 70, 3, 77, C.wood2); }
      pb(g, 142, 24, 64, 30, C.milk, 3); text(g, 'ฝากทรายไว้', 174, 34, 9, C.plum); text(g, 'ที่นี่ ไม่คืน', 174, 45, 8.5, C.tea2);
      if (lv > 1) { line(g, [146, 66, 204, 66], C.plum, 1.4); for (let i = 0; i < 3; i++) box(g, 150 + i * 18, 66, 14, 26, [C.pink, C.milk, C.gold][i], 2); } if (lv > 2) { pb(g, 8, 8, 34, 24, '#eef1f2', 4); circ(g, 18, 20, 5, C.tea); box(g, 27, 15, 10, 3, C.red, 1); }
    },
    front(g, lv) { path(g, 'M178 142 V104 q0 -7 9 -7 v5', C.steel2, 4); circ(g, 178, 112, 4, C.red); poly(g, [150, 134, 206, 134, 200, 147, 156, 147], '#58b5b8'); circ(g, 178, 134, 28, '#dff3f5', 4); path(g, 'M20 147 q14 -13 30 0Z', C.kraft); if (lv > 1) { circ(g, 206, 143, 7, C.pea, 3); plant(g, 12, 147, .9, 0); } } },
  grill: { wall: '#ffd9a8', low: '#f2b37a', floor: ['#8a5a45', '#7b4e3b'],
    back(g, lv) {
      for (let j = 0; j < 7; j++) for (let i = -1; i < 9; i++) box(g, i * 28 + (j % 2) * 14 + 1, j * 13 + 1, 26, 11, 'rgba(201,58,75,.1)', 1);
      path(g, 'M6 30 Q60 42 112 30', C.plum, 1.4); for (let i = 0; i < 5; i++) squid(g, 18 + i * 20, 36 + Math.sin(i / 4 * Math.PI) * 5, 1, '#e9b7a0');
      poly(g, [30, 74, 116, 74, 96, 50, 50, 50], C.steel); box(g, 62, 0, 22, 51, C.steel2); box(g, 28, 73, 90, 5, C.steel2, 2);
      pb(g, 138, 20, 66, 36, C.red, 4); text(g, 'หมึกย่าง', 171, 33, 13, C.milk); text(g, 'ไม้ละ 60', 171, 47, 9, C.gold); if (lv > 1) { box(g, 140, 82, 66, 4, C.wood); for (let i = 0; i < 5; i++) pb(g, 143 + i * 12, 67, 8, 15, [C.red, C.pandan, C.gold, C.tea, C.milk][i], 2); } if (lv > 2) bulbs(g, 6);
    },
    front(g, lv) {
      pb(g, 26, 112, 96, 24, C.plum, 4); box(g, 30, 126, 88, 5, C.tea); for (let i = 0; i < 9; i++) circ(g, 35 + i * 10, 128, 3.4, i % 2 ? '#ffb04a' : C.red, 2); line(g, [36, 136, 32, 147], C.plum, 4); line(g, [112, 136, 116, 147], C.plum, 4); box(g, 24, 109, 100, 3.4, C.steel2, 1);
      for (let i = 0; i < 2 + lv; i++) { line(g, [34 + i * 18, 108, 50 + i * 18, 104], C.kraft, 1.6); g.save(); g.translate(40 + i * 18, 107); g.rotate(1.35); squid(g, 0, -8, .8, '#d08a78'); g.restore(); }
      pb(g, 142, 116, 66, 31, C.tea2, 3); box(g, 138, 111, 74, 6, C.wood, 2); box(g, 150, 98, 12, 13, C.red, 2); box(g, 153, 94, 6, 5, C.milk, 1); for (let i = 0; i < 3; i++) line(g, [180 + i * 8, 111, 184 + i * 8, 95], C.kraft, 1.6);
    } },
  surf: { wall: '#ffe6a6', low: '#58b5b8', floor: ['#e9cf9d', '#dbbd86'],
    back(g, lv) {
      path(g, 'M0 86 Q14 70 28 84 T56 84 T84 84 T112 84 T140 84 T168 84 T196 84 T224 84 V146 H0Z', '#58b5b8'); path(g, 'M0 86 Q14 70 28 84 T56 84 T84 84 T112 84 T140 84 T168 84 T196 84 T224 84', '#fff', 2.6);
      const B = [C.red, C.milk, C.pandan, C.gold, C.pink, C.pea]; for (let i = 0; i < 3 + lv; i++) { const x = 20 + i * 21, c = B[i]; circ(g, x + 2, 90, 9, SH, 55); circ(g, x, 88, 9, c, 55); line(g, [x, 36, x, 140], i % 2 ? C.tea : 'rgba(255,255,255,.75)', 2.4); if (i % 3 === 0) box(g, x - 8, 98, 16, 6, 'rgba(255,255,255,.7)'); } box(g, 6, 120, 21 * (3 + lv) + 4, 5, C.wood2, 2);
      pb(g, 148, 16, 58, 40, C.plum, 3); text(g, 'คลื่นวันนี้', 177, 27, 8.5, C.milk); text(g, '30 ซม.', 177, 42, 15, C.gold);
      if (lv > 1) { g.strokeStyle = C.red; g.lineWidth = 6; g.beginPath(); g.arc(198, 70, 8, 0, TAU); g.stroke(); } if (lv > 2) { pb(g, 152, 62, 30, 20, C.wood2, 2); poly(g, [161, 66, 173, 66, 170, 75, 164, 75], C.gold); box(g, 163, 76, 8, 3, C.gold); }
    },
    front(g, lv) { pb(g, 146, 114, 64, 33, C.tea, 3); for (let i = 0; i < 5; i++) box(g, 150 + i * 12, 119, 8, 24, i % 2 ? C.milk : C.tea2, 2); box(g, 141, 109, 73, 6, C.wood, 2); pb(g, 150, 95, 22, 14, C.milk, 2); text(g, '90 บ.', 161, 102.4, 7.5, C.red); } },
};
export const SEAT_FACE = (k, i) => k === 'work' || k === 'stage' || k === 'hammock' ? 1 : i % 2 ? -1 : 1;
export const TABLE_H = { seats: 32, work: 34, cat: 22, garden: 30, stage: 32, deck: 32, hammock: 44 };

let grain;
function paperGrain(g, w, h) { if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 160; const q = grain.getContext('2d'); for (let i = 0; i < 2600; i++) { q.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.10)' : 'rgba(59,35,56,.05)'; q.fillRect(Math.random() * 160, Math.random() * 160, 1 + Math.random() * 1.6, 1); } } g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h); }
const cache = new Map(); export const clearCache = () => cache.clear();
export function roomLayer(k, lv, which, scale) {
  const id = `${k}${lv}${which}${scale}`; let c = cache.get(id); if (c) return c;
  c = document.createElement('canvas'); c.width = GEO.RW * scale; c.height = GEO.RH * scale; const g = c.getContext('2d'); g.scale(scale, scale); const a = ROOM[k];
  if (which === 'back') {
    box(g, 0, 0, 216, 150, a.wall); box(g, 0, 86, 216, 60, a.low); box(g, 0, 84, 216, 3, 'rgba(255,255,255,.45)'); a.back(g, lv);
    box(g, 0, 145, 216, 5, a.floor[0]); for (let i = 0; i < 8; i++) box(g, i * 27, 145, 13, 5, a.floor[1]);
    const s = g.createLinearGradient(0, 0, 0, 16); s.addColorStop(0, 'rgba(59,35,56,.32)'); s.addColorStop(1, 'rgba(59,35,56,0)'); g.fillStyle = s; g.fillRect(0, 0, 216, 16); const l = g.createLinearGradient(0, 0, 10, 0); l.addColorStop(0, 'rgba(59,35,56,.22)'); l.addColorStop(1, 'rgba(59,35,56,0)'); g.fillStyle = l; g.fillRect(0, 0, 10, 150); paperGrain(g, 216, 150);
  } else a.front(g, lv);
  cache.set(id, c); return c;
}
export function hall(g, f, top, t) { // โถงบันได กว้าง STAIR
  const W = GEO.STAIR; box(g, 0, 0, W, 150, f ? '#f7d9a8' : '#fbe6c2'); box(g, 0, 86, W, 60, f ? '#efc68a' : C.leaf); box(g, 0, 84, W, 3, 'rgba(255,255,255,.5)');
  if (!f) { pb(g, 9, 44, 50, 104, C.wood2, 3); box(g, 13, 48, 42, 98, '#bfe3df', 2); poly(g, [18, 146, 36, 48, 45, 48, 27, 146], 'rgba(255,255,255,.4)'); box(g, 33, 48, 2.4, 98, C.wood2); circ(g, 30, 100, 2, C.gold); circ(g, 38.6, 100, 2, C.gold); pb(g, 19, 62, 30, 13, C.red, 3); text(g, 'เปิดอยู่', 34, 68.8, 7.6, C.milk); box(g, 12, 145, 44, 4, C.red, 1); }
  else { win(g, 14, 30, 30, 34, null); frame(g, 60, 34, 22, 26, C.pink, () => cup(g, 'thaitea', 71, 57, .7)); }
  if (!top) {
    poly(g, [14, 146, 30, 146, 88, -4, 72, -4], C.plum2); for (let i = 0; i < 11; i++) { const y = 146 - (i + 1) * 13.2, x = 13 + (146 - y) * .387; box(g, x, y, 19, 5, C.wood, 1); box(g, x, y + 4, 19, 2, C.wood2, 1); }
    line(g, [12, 112, 66, -28], C.wood2, 3); for (let i = 0; i < 4; i++) { const y = 126 - i * 32; line(g, [18 + (146 - y) * .387 - 5, y, 18 + (146 - y) * .387 - 5, y - 28], C.wood2, 1.8); } } else if (f) plant(g, 74, 146, 1.2, 0); else plant(g, 78, 146, 1.2, 1);
  box(g, 0, 145, W, 5, '#c98f63'); const s = g.createLinearGradient(0, 0, 0, 14); s.addColorStop(0, 'rgba(59,35,56,.3)'); s.addColorStop(1, 'rgba(59,35,56,0)'); g.fillStyle = s; g.fillRect(0, 0, W, 14);
}
export function portrait(L, bg, mood) { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); if (bg) { box(g, 0, 0, 160, 160, bg); circ(g, 80, 176, 92, 'rgba(255,255,255,.35)'); } L.cat ? cat(g, 88, 146, 0, { s: 4.6, sit: 1 }) : person(g, L, 80, 242, { s: 3.6, noShadow: 1, mood, t: 1 }); return c.toDataURL(); }
const cupURLs = {}; export function cupURL(id) { if (cupURLs[id]) return cupURLs[id]; const c = document.createElement('canvas'); c.width = 120; c.height = 150; const g = c.getContext('2d'); cup(g, id, 58, RECIPES[id].g === 'mug' ? 118 : 136, RECIPES[id].g === 'mug' ? 4.5 : 4.2); return cupURLs[id] = c.toDataURL(); }
const roomURLs = {}; export function roomURL(k, lv = 1) { const id = k + lv; if (roomURLs[id]) return roomURLs[id]; const c = document.createElement('canvas'); c.width = 540; c.height = 375; const g = c.getContext('2d'); g.scale(2.5, 2.5); g.drawImage(roomLayer(k, lv, 'back', 3), 0, 0, 216, 150); g.drawImage(roomLayer(k, lv, 'front', 3), 0, 0, 216, 150); return roomURLs[id] = c.toDataURL(); }
export { plant, shade, SH, ISLE };
