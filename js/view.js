// กล้อง + วาดโลกทุกเฟรม
import { GEO, REGS, TYPES, ROOMS, SIGN_GOAL, LINE, SOIS } from './data.js';
import { roomX, rentAll, dueling, duelScore } from './sim.js';
import { RIVALS } from './cup.js';
import { PAINT, sparkle, shopSign, awning, lights, beams, roofTop } from './deco-art.js';
import { C, SH, box, pb, circ, poly, line, path, text, cup, giantCup, giantBottle, trophy, person, cat, plant, roomLayer, hall, shade, SEAT_FACE, TABLE_H } from './art.js';
import { bench, order } from './line-art.js';
import { ground, corner } from './soi-art.js';
import { mix, bay, sand, shoreFront, shoreLife, thatch, signFx } from './shore.js';

const FH = GEO.RH + GEO.SLAB, BW = roomX(GEO.COLS), yOf = f => -f * FH;
const SKY = [[6, '#7fc3c9', '#fbd9ae', '#ffeccb'], [9, '#6fbfc4', '#b4e0d6', '#f3f0d2'], [15.5, '#6fbfc4', '#a9dcd6', '#eef2d4'], [17.6, '#7c86c4', '#f3a98c', '#ffd79a'], [19.3, '#3c3566', '#8a5a8e', '#ea9274'], [20.6, '#241c3e', '#3f2f5e', '#7a5278'], [30, '#1d1733', '#33284f', '#5b4068']];
const skyAt = h => { let i = 0; while (i < SKY.length - 2 && SKY[i + 1][0] <= h) i++; const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map(j => mix(a[j], b[j], k)); };
let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
const CITY = [0, 1].map(l => Array.from({ length: 26 }, (_, i) => ({ x: i * (l ? 120 : 96) - 500 + rnd() * 30, w: 60 + rnd() * 50, h: (l ? 90 : 190) + rnd() * (l ? 110 : 190), k: Math.floor(rnd() * 4), wn: Array.from({ length: 30 }, () => rnd() < .55) })));

export class View {
  constructor(cv, onTap) {
    this.cv = cv; this.g = cv.getContext('2d'); this.cam = { x: 0, y: 0, z: 1 }; this.fx = []; this.says = new Map(); this.t = 0; this.cars = []; this.carT = 4; this.floors = 1; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.bottom = innerWidth < 700 ? 215 : 88; this.resize(); this.home();
    this.input(onTap);
  }
  resize() { const d = this.dpr = Math.min(devicePixelRatio || 1, 2.5); this.W = this.cv.clientWidth; this.H = this.cv.clientHeight; this.cv.width = this.W * d; this.cv.height = this.H * d; this.low = this.W >= 560 && this.H < 480; } // low = มือถือแนวนอน เงื่อนไขเดียวกับใน style.css
  // เช็คทุกเฟรม เพราะ Safari รันเกมก่อน CSS โหลดเสร็จ ขนาดแรกที่วัดได้เลยผิด และไม่มี event resize ตามมา
  sync() { const w = this.W; if (this.cv.clientWidth === w && this.cv.clientHeight === this.H) return; this.resize(); if (w !== this.W) this.home(); } // แถบเบราว์เซอร์มือถือขยับแค่ความสูง ไม่ต้องย้ายกล้อง
  baseY(z) { return 118 - (this.H / 2 - (this.low ? 30 : this.bottom || 88)) / z; }
  home() { const tall = this.W < 700 && !this.low, z = tall ? Math.max(.74, this.W / 500) : Math.max(.6, Math.min(1.3, this.W / 1180, (this.H - (this.low ? 150 : 250)) / (this.floors * FH + 228))); this.goal = { x: tall ? this.W / 2 / z - 38 : this.low ? Math.min(BW / 2, (this.W / 2 - 62) / z) : BW / 2, y: this.baseY(z), z }; this.wide = false; if (!this.ready) { Object.assign(this.cam, this.goal); this.goal = null; this.ready = 1; } }
  fit() { if (this.wide) return this.home(); const z = Math.min((this.W - (this.low ? 140 : 16)) / (BW + 70), (this.H - (this.low ? 150 : 260)) / (this.floors * FH + 200)); this.goal = { x: BW / 2, y: this.baseY(z), z }; this.wide = true; }
  spot(slot) { // พากล้องไปดูของแต่งที่เพิ่งติด
    if (slot === 'wall' || slot === 'light') { this.wide = false; return this.fit(); } const z = Math.max(this.cam.z, this.W < 700 ? .9 : 1);
    this.goal = { x: { sign: 192, awn: 70, roof: 840, bench: 210, scan: 204 }[slot], y: ['awn', 'bench', 'scan'].includes(slot) ? this.baseY(z) : yOf(this.floors - 1) - GEO.RH + 60, z }; this.wide = false;
  }
  focus(key) { const [f, c] = key.split(',').map(Number), z = Math.max(this.cam.z, this.W < 700 ? .8 : 1); this.goal = { x: roomX(c) + 108, y: Math.min(this.baseY(z), yOf(f) - 40), z }; this.wide = false; }
  clamp() {
    const c = this.cam, z = c.z = Math.max(.24, Math.min(2.4, c.z)), hw = this.W / 2 / z, lo = -190 + hw, hi = BW + 150 - hw; c.x = lo > hi ? BW / 2 : Math.max(lo, Math.min(hi, c.x));
    const bot = this.baseY(z), top = Math.min(bot, yOf(this.floors - 1) - 290 + (this.H / 2 - (this.low ? 60 : 150)) / z); c.y = Math.max(top, Math.min(bot, c.y));
  }
  input(onTap) {
    const P = new Map(); let start, drag = false, slop = 5, d0 = 0, z0 = 1; // slop: นิ้วสั่นได้กี่ px ก่อนนับเป็นลากจอ
    const cv = this.cv, c = this.cam;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (e.isPrimary) P.clear(); P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { start = [e.clientX, e.clientY]; drag = false; slop = e.pointerType === 'mouse' ? 5 : 14; } this.goal = null; if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = c.z; drag = true; } });
    cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; drag ||= Math.hypot(e.clientX - start[0], e.clientY - start[1]) > slop; p[0] = e.clientX; p[1] = e.clientY; if (P.size === 1 && drag) { c.x -= dx / c.z; c.y -= dy / c.z; } else if (P.size === 2) { const [a, b] = [...P.values()]; this.zoomAt(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } this.clamp(); });
    const up = e => { if (P.size === 1 && !drag && e.type === 'pointerup') onTap((start[0] - this.W / 2) / c.z + c.x, (start[1] - this.H / 2) / c.z + c.y); P.delete(e.pointerId); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.goal = null; this.zoomAt(c.z * Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); this.clamp(); }, { passive: false });
  }
  zoomAt(z, sx, sy) { const c = this.cam; z = Math.max(.24, Math.min(2.4, z)); const wx = (sx - this.W / 2) / c.z + c.x, wy = (sy - this.H / 2) / c.z + c.y; c.z = z; c.x = wx - (sx - this.W / 2) / z; c.y = wy - (sy - this.H / 2) / z; }
  pop(x, f, t, c = C.gold) { this.fx.push({ x, y: yOf(f) - 66, t, c, a: 0 }); if (this.fx.length > 30) this.fx.shift(); }
  say(id, t) { this.says.set(id, { t, a: 2.6 }); }

  draw(sim, dt) {
    const { g, cam: c, W, H } = this, s = sim.s; this.t += dt; const t = this.t; this.floors = s.floors; this.track(sim);
    if (this.goal) { const k = this.calm ? 1 : 1 - Math.exp(-dt * 9), o = this.goal; c.x += (o.x - c.x) * k; c.y += (o.y - c.y) * k; c.z += (o.z - c.z) * k; if (Math.abs(c.z - o.z) < .001 && Math.abs(c.x - o.x) < .3 && Math.abs(c.y - o.y) < .3) this.goal = null; }
    this.clamp();
    const hr = sim.night > 0 ? 21 + (3.2 - sim.night) * 1.2 : s.clock, sky = skyAt(hr), rain = s.weather === 'rain'; if (rain) sky.forEach((q, i) => { sky[i] = mix(q, '#7f8fa3', .55); });
    const dark = Math.max(0, Math.min(1, (hr - 17.6) / 2.6));
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const gr = g.createLinearGradient(0, 0, 0, H * .82); gr.addColorStop(0, sky[0]); gr.addColorStop(.55, sky[1]); gr.addColorStop(1, sky[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    this.sky(hr, dark, rain, sky, s.loc === 'beach');
    g.setTransform(this.dpr * c.z, 0, 0, this.dpr * c.z, this.dpr * (W / 2 - c.x * c.z), this.dpr * (H / 2 - c.y * c.z));
    this.street(s, dark, t);
    this.building(sim, dark, t);
    this.people(sim, t, rain); if (s.deco.light) lights(g, s.deco.light, s.floors, this.calm ? 0 : t, dark);
    this.front(s, t, dt, dark);
    if (dark > 0) { g.fillStyle = `rgba(36,24,62,${dark * .32})`; g.fillRect(-900, 12, 3200, 600); g.fillRect(-900, 0, 900, 12); }
    this.bubbles(sim, dt, t);
    if (rain) { g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.strokeStyle = 'rgba(235,245,255,.42)'; g.lineWidth = 1.3; g.beginPath(); const n = Math.min(110, W / 7); for (let i = 0; i < n; i++) { const x = (i * 97.3 + t * 40) % (W + 40), y = (i * 211.7 + t * (this.calm ? 200 : 780)) % (H + 30); g.moveTo(x, y - 26); g.lineTo(x - 5, y - 10); } g.stroke(); }
  }
  sky(hr, dark, rain, sky, sea) {
    const { g, W, H, cam: c, t } = this, gy = H / 2 - c.y * c.z, z = c.z;
    if (!rain) { const k = (hr - 6) / 13; if (k < 1.05) { const x = W * (.1 + k * .8), y = H * .64 - Math.sin(Math.max(0, Math.min(1, k)) * Math.PI) * H * .42; circ(g, x, y, 44, 'rgba(255,240,190,.28)'); circ(g, x, y, 26, k > .85 ? '#ffb070' : '#fff0b8'); } }
    if (dark > .75) { g.globalAlpha = (dark - .75) * 4; circ(g, W * .78, H * .25, 20, '#ffeec2'); circ(g, W * .78 - 8, H * .25 - 5, 17, sky[0]); for (let i = 0; i < 34; i++) circ(g, (i * 137.5) % W, (i * 71.3) % (H * .42) + 40, i % 3 ? .9 : 1.5, '#fff6e0'); g.globalAlpha = 1; }
    const cl = rain ? '#b9c3cf' : mix('#fffaf0', sky[1], dark * .75); for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (5 + i) - c.x * z * .12) % (W + 260) + W + 260) % (W + 260) - 130, y = H * (.2 + (i * .37 % .3)), q = .7 + i % 3 * .22; g.save(); g.translate(x, y); g.scale(q, q); const cloud = d => { g.beginPath(); g.moveTo(-52, 12 + d); g.quadraticCurveTo(-56, -6 + d, -32, -6 + d); g.quadraticCurveTo(-24, -26 + d, 0, -20 + d); g.quadraticCurveTo(22, -30 + d, 32, -6 + d); g.quadraticCurveTo(56, -8 + d, 52, 12 + d); g.closePath(); g.fill(); }; g.fillStyle = SH; g.translate(3, 4); cloud(0); g.translate(-3, -4); g.fillStyle = cl; cloud(0); g.restore(); }
    if (sea) return bay(this, gy, sky, dark);
    for (const l of [0, 1]) {
      const p = l ? .55 : .3, k = l ? .34 : .2, col = mix(sky[2], '#5d5480', k + dark * .25), wc = dark > .35 ? '#ffd98a' : mix(col, '#ffffff', .22); g.save(); g.translate(W / 2 - c.x * z * p, gy); g.scale(.55 + z * .45, .55 + z * .45);
      for (const b of CITY[l]) { box(g, b.x, -b.h, b.w, b.h + 40, col); if (b.k === 0) poly(g, [b.x - 4, -b.h, b.x + b.w / 2, -b.h - 22, b.x + b.w + 4, -b.h], col); if (b.k === 1) { box(g, b.x + b.w * .3, -b.h - 14, 18, 14, col, 3); line(g, [b.x + b.w * .7, -b.h, b.x + b.w * .7, -b.h - 26], col, 2); } if (b.k === 2) box(g, b.x + b.w * .2, -b.h - 9, b.w * .6, 10, col); g.globalAlpha = dark > .35 ? .75 : .8; const cw = Math.floor((b.w - 14) / 15); for (let i = 0; i < 30; i++) { const y = -b.h + 14 + Math.floor(i / cw) * 24; if (y < -20 && b.wn[i]) box(g, b.x + 9 + i % cw * 15, y, 8, 11, wc); } g.globalAlpha = 1; }
      g.restore();
    }
  }
  street(s, dark, t) {
    const g = this.g; if (s.loc === 'beach') return sand(g, this.calm ? 0 : t);
    box(g, -900, 60, 3200, 90, '#5c4a63'); box(g, -900, 150, 3200, 700, C.plum); box(g, -900, 8, 3200, 54, '#e9d6b4'); for (let i = -20; i < 50; i++) { box(g, i * 46, 12, 1.6, 48, 'rgba(59,35,56,.13)'); } box(g, -900, 34, 3200, 1.4, 'rgba(59,35,56,.1)');
    for (let i = -20; i < 60; i++) box(g, i * 38, 58, 38, 8, i % 2 ? C.milk : C.red); box(g, -900, 66, 3200, 3, 'rgba(59,35,56,.35)'); for (let i = -14; i < 40; i++) box(g, i * 78, 106, 40, 4, C.gold, 1); circ(g, 420, 90, 14, '#493a52', 4); circ(g, 420, 89.4, 11, '#6a5872', 3); if (s.soi) ground(g, s.soi, this.calm ? 0 : t);
    // เสาไฟกับสายไฟพันกัน เอกลักษณ์ซอยไทย (อยู่หลังตึก)
    const pole = x => { box(g, x - 5, -330, 10, 342, '#b9aeb4'); box(g, x + 1, -330, 4, 342, '#a2959e'); for (const y of [-318, -292, -262]) box(g, x - 30, y, 60, 6, '#8a7a86', 1); for (const i of [-24, -8, 8, 24]) box(g, x + i - 2, -326, 4, 9, C.tea2, 1); }; pole(-62); pole(1090);
    for (let i = 0; i < 9; i++) { const y = [-318, -314, -290, -286, -262, -258, -254, -250, -246][i], sag = 26 + i * 7; path(g, `M-62 ${y} Q514 ${y + sag * 2} 1090 ${y}`, i % 4 === 3 ? '#6d4660' : '#4a3450', i > 3 ? 2 : 1.3); path(g, `M-62 ${y} Q-330 ${y + sag} -640 ${y}`, '#4a3450', i > 3 ? 2 : 1.3); }
    box(g, -78, -240, 26, 38, '#98a4ae', 4); box(g, -78, -232, 26, 3, '#7d8994'); path(g, 'M-62 -254 q22 30 0 44 q-26 -10 -4 -34 q20 4 8 26', '#4a3450', 2);
    for (let i = 0; i < 3; i++) circ(g, 1030 + i * 10, -8 - (i % 2) * 10, 22, i % 2 ? C.pandan : C.pandan2);
  }
  building(sim, dark, t) {
    const g = this.g, s = sim.s, top = yOf(s.floors - 1) - GEO.RH, closed = sim.night > 0, sc = this.dpr * this.cam.z > 2 ? 3 : 2, D = s.deco, [F, B, RF, RE] = PAINT[D.wall || ''];
    box(g, 6, top - 6, BW + 6, -top + 22, SH, 4); box(g, -8, top - 12, BW + 16, -top + 24, F, 3); box(g, -14, 2, BW + 28, 10, B, 2);
    for (let f = 0; f < s.floors; f++) {
      const y = yOf(f) - GEO.RH; g.save(); g.translate(0, y); g.beginPath(); g.rect(0, 0, GEO.STAIR, 150); g.clip(); hall(g, f, f === s.floors - 1, t); g.restore();
      for (let c = 0; c < GEO.COLS; c++) {
        const key = `${f},${c}`, r = s.rooms[key], x = roomX(c);
        if (r) { g.drawImage(roomLayer(r.k, r.lv, 'back', sc), x, y, GEO.RW, GEO.RH); if (!closed) this.life(r, x, y + 146, s, t, key); } else { box(g, x, y, GEO.RW, GEO.RH, '#f3dfbb'); box(g, x, y, GEO.RW, 9, 'rgba(59,35,56,.16)'); if (this.photo) { this.soon(x, y); continue; } g.setLineDash([9, 7]); g.strokeStyle = C.plum3; g.lineWidth = 2; g.beginPath(); g.roundRect(x + 12, y + 14, GEO.RW - 24, GEO.RH - 28, 8); g.stroke(); g.setLineDash([]); circ(g, x + 108, y + 62, 15, C.tea); box(g, x + 100, y + 60.4, 16, 3.2, C.milk, 1); box(g, x + 106.4, y + 54, 3.2, 16, C.milk, 1); text(g, 'ต่อห้องตรงนี้', x + 108, y + 92, 13, C.plum); }
      }
      if (f) { pb(g, -24, y + 6, 30, 19, C.pea, 3); text(g, `ชั้น ${f + 1}`, -9, y + 15.6, 10, C.milk); }
    }
    // หลังคาสังกะสี + ของบนดาดฟ้า
    const sea = s.loc === 'beach', R = top - 12; if (sea) thatch(g, R, BW); else { poly(g, [-22, R + 4, BW + 22, R + 4, BW + 10, R - 13, -10, R - 13], RF); for (let i = 0; i < 50; i++) line(g, [i * 20.6 - 9, R - 12, i * 21 - 20, R + 3], 'rgba(255,255,255,.17)', 2.4); box(g, -24, R + 2, BW + 48, 5, RE, 2); }
    const Y = R - 13; if (D.light === 'beam') beams(g, Y, this.calm ? 0 : t, dark); if (D.wall === 'gold') sparkle(g, s.floors, this.calm ? 1 : t); box(g, 24, Y - 6, 3, 8, C.plum); box(g, 52, Y - 6, 3, 8, C.plum); pb(g, 18, Y - 50, 42, 45, C.steel, 7); for (const k of [12, 24, 36]) box(g, 18, Y - 50 + k, 42, 2, C.steel2); circ(g, 39, Y - 51, 12, C.steel2, 4);
    shopSign(g, D.sign || '', s.shop, Y, { t, lit: dark > .3 || closed, still: this.photo || this.calm });
    if (sea) { pb(g, 226, Y - 42, 64, 17, '#2f9aa0', 3); text(g, 'สาขาหาด', 258, Y - 33, 10, C.milk); giantBottle(g, 362, Y + 1, s.signs / SIGN_GOAL, this.calm ? 0 : t, s.saved ? 'ครบแล้ว!' : `${s.signs.toLocaleString()}/${SIGN_GOAL.toLocaleString()}`); }
    const need = rentAll(s); if (!sea) giantCup(g, 362, Y + 1, need ? s.money / need : 1, this.calm ? 0 : t, s.money >= need);
    if (s.cup?.champ) trophy(g, 640, Y + 1, s.cup.champ, this.calm ? 0 : t);
    plant(g, 446, Y + 1, 1.2, 0); plant(g, 472, Y + 1, .9, 1); pb(g, 560, Y - 24, 40, 24, '#eef1f2', 3); circ(g, 573, Y - 12, 8, C.steel2); circ(g, 573, Y - 12, 3, C.steel); line(g, [690, Y, 690, Y - 52], C.plum, 2); for (const k of [48, 40, 32]) line(g, [690 - k / 2.6, Y - k, 690 + k / 2.6, Y - k], C.plum, 1.6); roofTop(g, D.roof || '', Y, this.calm ? 0 : t, s.clock, dark);
    if (closed) { g.fillStyle = 'rgba(30,20,50,.62)'; for (let f = 0; f < s.floors; f++) g.fillRect(0, yOf(f) - GEO.RH, BW, GEO.RH); }
  }
  soon(x, y) { // ห้องว่างในรูปถ่าย: กล่องลังกับป้ายแปะ แทนปุ่มต่อห้อง
    const g = this.g; box(g, x, y + 140, GEO.RW, 10, C.kraft); g.save(); g.translate(x + 108, y + 62); g.rotate(-.05); pb(g, -44, -17, 88, 34, '#fffaf0', 3); text(g, 'เร็ว ๆ นี้', 0, 1, 17, C.plum3); g.restore();
    for (const [i, j, w, h] of [[22, 104, 46, 36], [70, 114, 34, 26], [30, 80, 32, 24]]) { box(g, x + i, y + j, w, h, '#d9b27c', 2); box(g, x + i + w / 2 - 4, y + j, 8, h, '#c4975c'); }
  }
  life(r, x, y, s, t, key) { // ชีวิตเล็กๆ ในห้อง
    const g = this.g, B = { skin: 1, hair: 8, hc: '#fffaf0', top: '#fffaf0', bot: C.plum, acc: 'apron' };
    shoreLife(g, r, x, y, t);
    if (r.k === 'cat') for (let i = 0; i < r.lv; i++) { const k = (t * .05 + i * .37) % 1, sl = k > .55, X = 30 + 150 * Math.abs(((t * .03 + i * .4) % 2) - 1); i === 0 ? cat(g, x + 186, y - 101, 0, { sleep: sl, sit: 1, t }) : sl ? cat(g, x + (i === 1 ? 26 : 57), y - (i === 1 ? 106 : 88), i, { sleep: 1, t }) : cat(g, x + X, y, i, { walk: 1, t, dir: ((t * .03 + i * .4) % 2) > 1 ? 1 : -1 }); }
    if (r.k === 'bakery') person(g, B, x + 116 + Math.sin(t * .4) * 26, y - 1, { t, work: Math.sin(t * .7) > 0, dir: Math.cos(t * .4) > 0 ? 1 : -1, walk: Math.abs(Math.cos(t * .4)) > .5, ph: t * 7 });
    if (r.k === 'roast') person(g, { ...B, skin: 2, hc: C.plum, top: C.pea, acc: 'headphones', hair: 0 }, x + 146, y, { t, work: 1, dir: -1 });
    if (r.k === 'stage' && s.clock > 14.5) { person(g, { skin: 2, hair: 4, hc: '#2d2430', top: C.gold, pat: 'dots', bot: C.pea, acc: 'none' }, x + 164, y - 23, { t: t * 2, work: 1, dir: -1, mood: 1 }); line(g, [x + 148, y - 24, x + 148, y - 66], C.plum, 2); circ(g, x + 149, y - 68, 3.2, C.steel); if (r.lv > 1) person(g, { skin: 0, hair: 3, hc: '#6b3f2a', top: C.pink, bot: C.plum, acc: 'shades' }, x + 192, y - 23, { t: t * 2 + 1, work: 1, dir: -1 }); for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3) % 1; g.globalAlpha = 1 - k; text(g, i % 2 ? '♪' : '♫', x + 140 - k * 50 + Math.sin(k * 9) * 5, y - 76 - k * 42, 14, C.gold); g.globalAlpha = 1; } }
    if (r.k === 'roast' || r.k === 'counter') for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; circ(g, x + (r.k === 'roast' ? 64 : 197) + Math.sin(k * 7) * 4, y - (r.k === 'roast' ? 82 : 66) - k * 30, 3 + k * 6, `rgba(255,255,255,${.32 * (1 - k)})`); }
  }
  people(sim, t, rain) {
    const g = this.g, s = sim.s, sc = this.dpr * this.cam.z > 2 ? 3 : 2, behind = a => a.id && !a.type && a.f < .01 && a.f >= 0 && a.x > roomX(0) + 104 && a.x < roomX(0) + 206 ? 7 : 0, P = (a, o = {}) => person(g, a.look, a.x, yOf(a.f) - 4 - behind(a) + (a.dz || 0), { dir: a.dir, walk: a.moving, ph: t * 11 + (a.seed || 0), t, seed: a.seed || a.x, ...o });
    const inside = [...sim.crew.filter(a => a.f >= 0).map(a => () => P(a, { work: (a.st === 'brew' || a.st === 'clean') && !a.moving, mood: 0 })), ...sim.cs.filter(c => c.f >= -.02 && c.st !== 'wc').map(c => () => { if (c.st === 'sit') { const d = SEAT_FACE(c.seat.r.k, +c.seat.id.split(':')[1]); person(g, c.look, c.x, yOf(Math.round(c.f)) - 4, { sit: 1, dir: d, t, seed: c.seed, mood: c.mood || (c.t < 2 ? 1 : 0) }); } else P(c, { cup: c.cup && c.st !== 'towc' ? c.drink : 0, mood: c.angry ? -1 : c.st === 'pose' ? 1 : c.mood || 0 }); })];
    if (!sim.night) inside.forEach(f => f());
    for (const [key, r] of Object.entries(s.rooms)) { const [f, c] = key.split(',').map(Number); g.drawImage(roomLayer(r.k, r.lv, 'front', sc), roomX(c), yOf(f) - GEO.RH, GEO.RW, GEO.RH); if (sim.night) { g.fillStyle = 'rgba(30,20,50,.35)'; g.fillRect(roomX(c), yOf(f) - 60, GEO.RW, 60); } }
    const put = (id, drink, dirty) => { const [key, i] = id.split(':'), r = s.rooms[key]; if (!r) return; const [f, c] = key.split(',').map(Number), d = SEAT_FACE(r.k, +i), x = roomX(c) + r_pos(r.k, +i) + d * (r.k === 'work' ? 34 : r.k === 'hammock' ? 28 : 17), y = yOf(f) - 2 - (TABLE_H[r.k] || 30); if (dirty) { circ(g, x, y - 8, 12 + Math.sin(t * 5) * 1.5, 'rgba(255,243,218,.75)'); g.save(); g.translate(x, y); g.rotate(d * .9); g.globalAlpha = .9; box(g, -4, -12, 8, 12, '#e9d6b4', 1.5); box(g, -4, -5, 8, 5, C.wood2, 1); g.restore(); box(g, x - 9, y - 2, 6, 2, '#fff', 1); } else cup(g, drink, x, y, .72, { steam: t }); };
    for (const c of sim.cs) if (c.st === 'sit') put(c.seat.id, c.drink); for (const [id, d] of sim.dirty) put(id, d.drink, 1);
    if (!sim.night) order(g, s.line.scan, roomX(0), yOf(0), t);
    // กันสาดหน้าประตู
    awning(g, s.deco.awn || ''); bench(g, s.line.bench, this.calm ? 0 : t);
    const sits = c => c.st === 'queue' && !c.moving && c.qi > 10 && c.qi < LINE.bench.v[s.line.bench];
    [...sim.crew.filter(a => a.f < 0), ...sim.cs.filter(c => c.f < -.02)].sort((a, b) => (a.dz || 0) - (b.dz || 0)).forEach(c => P(c, { sit: sits(c), cup: c.cup ? c.drink : 0, mood: c.angry ? -1 : c.mood || 0, umb: rain && c.f < -.1 && !c.cup }));
  }
  rival(s, t) { // คู่แข่งมายืนเฝ้าหน้าร้านพร้อมป้ายแต้มของตัวเอง
    const g = this.g, D = RIVALS[s.cup.k], x = 640; line(g, [x + 34, 54, x + 34, -34], C.wood2, 4); pb(g, x - 2, -66, 72, 36, C.plum, 4); text(g, D.n, x + 34, -57, 9, C.gold, { max: 64 }); text(g, duelScore(s)[1].toLocaleString('th-TH'), x + 34, -42, 15, C.milk, { max: 64 }); person(g, D.look, x, 54, { t, seed: 3, dir: Math.sin(t * .3) > 0 ? 1 : -1 });
  }
  front(s, t, dt, dark) {
    const g = this.g; if (dueling(s)) this.rival(s, t); if (s.loc === 'beach') return shoreFront(this, s, t, dt, dark);
    line(g, [-36, 56, -36, -58], C.plum, 4); pb(g, -84, -74, 76, 26, s.soi ? SOIS[s.soi].col : C.pea, 3); g.strokeStyle = C.milk; g.lineWidth = 1.4; g.strokeRect(-81, -71, 70, 20); text(g, s.soi ? SOIS[s.soi].n : 'ซอยขมชื่น', -46, -60.5, 12, C.milk, { max: 66 });
    pb(g, 108, 20, 30, 34, C.plum2, 2); poly(g, [106, 54, 111, 22, 135, 22, 140, 54], C.wood2); box(g, 112, 25, 22, 25, '#35493f', 1); text(g, 'เข้ามา', 123, 32, 6.5, C.gold); text(g, 'บ่นได้', 123, 42, 6.5, C.milk);
    plant(g, -2, 54, 1.25, 1); plant(g, 84, 52, 1.05, 2);
    const mx = s.line.bench ? 436 : 214; circ(g, mx, 55, 28, SH, 4); circ(g, mx - 18, 47, 9, C.plum); circ(g, mx + 19, 47, 9, C.plum); circ(g, mx - 18, 47, 4, C.steel); circ(g, mx + 19, 47, 4, C.steel); path(g, `M${mx - 25} 38 Q${mx - 21} 27 ${mx - 6} 30 L${mx + 2} 42 L${mx + 8} 42 L${mx + 12} 22 L${mx + 18} 24 L${mx + 21} 40 L${mx + 13} 47 L${mx - 14} 47Z`, C.pandan); box(g, mx - 23, 24, 21, 6, C.wood2, 3); line(g, [mx + 12, 22, mx + 7, 15], C.plum, 2.6); circ(g, mx + 19, 28, 3.6, '#fff0b8'); box(g, mx - 32, 8, 20, 18, C.pandan2, 2); text(g, 'ส่ง', mx - 22, 17.5, 9, C.milk);
    const D = s.line.bench > 1 ? 356 : 322, br = Math.sin(t * 1.6) * .6; circ(g, D, 56, 21, SH, 3); circ(g, D, 48 - br / 2, 17, '#c98a4a', 8 + br); circ(g, D - 16, 47, 8, '#c98a4a', 7); poly(g, [D - 21, 43, D - 24, 35, D - 15, 41], '#7b4a33'); circ(g, D - 22, 50, 4, '#f0d3a8', 3); circ(g, D - 25, 49, 1.4, C.plum); path(g, `M${D - 18} 46 q1.6 1.4 3.2 0`, C.plum, 1.2); path(g, `M${D + 15} 50 q10 3 6 -8`, '#c98a4a', 4); if (Math.sin(t * .8) > .2) text(g, 'z', D - 28 + Math.sin(t) * 2, 30 - (t * 6 % 12), 9, C.plum3);
    if (s.soi) corner(g, s.soi, this.calm ? 0 : t); else this.cart();
    // รถวิ่ง
    this.carT -= dt; if (this.carT < 0) { this.carT = 7 + Math.random() * 9; const d = Math.random() < .5 ? 1 : -1; this.cars.push({ x: d > 0 ? -330 : 1300, d, k: Math.random() < .55 ? 0 : 1, v: 120 + Math.random() * 60 }); }
    for (const a of this.cars) { a.x += a.d * a.v * dt; const y = a.d > 0 ? 142 : 98; g.save(); g.translate(a.x, y + Math.sin(t * 22) * .5); g.scale(a.d, 1); if (dark > .3) { g.fillStyle = 'rgba(255,236,170,.28)'; g.beginPath(); g.moveTo(44, -24); g.lineTo(130, -36); g.lineTo(130, 2); g.fill(); } circ(g, 0, 0, 44, SH, 4); if (a.k === 0) { poly(g, [-42, -8, -42, -30, 10, -30, 22, -30, 40, -18, 42, -8], C.pea); box(g, -42, -32, 60, 4, C.gold, 1); line(g, [-40, -32, -40, -62], C.gold, 3); line(g, [14, -32, 20, -62], C.gold, 3); box(g, -48, -68, 76, 7, C.red, 3); person(g, { skin: 2, hair: 8, hc: C.red, top: C.milk, bot: C.plum, acc: 'none' }, 14, -12, { sit: 1, s: .82, noShadow: 1 }); box(g, -42, -22, 62, 12, C.pea, 2); g.scale(a.d, 1); text(g, 'ตุ๊กๆ', -12 * a.d, -16, 9, C.gold); g.scale(a.d, 1); for (const x of [-28, 32]) { circ(g, x, -5, 8, C.plum); circ(g, x, -5, 3.4, C.steel); } } else { person(g, { skin: 1, hair: 9, hc: '#222', top: C.tea, bot: C.plum, acc: 'none' }, -4, -14, { sit: 1, s: .85, noShadow: 1 }); path(g, 'M-24 -12 Q-20 -23 -6 -20 L4 -8 L12 -28 L18 -26 L20 -10 L10 -4 L-14 -4Z', C.red); for (const x of [-20, 21]) { circ(g, x, -5, 8, C.plum); circ(g, x, -5, 3.4, C.steel); } } g.restore(); }
    this.cars = this.cars.filter(a => a.x > -400 && a.x < 1400);
  }
  cart() { // รถเข็นลูกชิ้นของซอยขมชื่น
    const g = this.g;
    const K = 1062; circ(g, K, 58, 48, SH, 4); box(g, K - 40, 14, 82, 34, C.steel, 3); box(g, K - 40, 14, 82, 7, C.steel2, 2); box(g, K - 36, -12, 74, 26, 'rgba(210,235,240,.65)', 2); for (let i = 0; i < 6; i++) { line(g, [K - 30 + i * 12, 12, K - 30 + i * 12, -8], C.kraft, 1.4); for (let j = 0; j < 3; j++) circ(g, K - 30 + i * 12, 7 - j * 6, 3.2, '#b56a3c'); } line(g, [K - 40, -40, K - 40, 16], C.plum, 2.4); line(g, [K + 42, -40, K + 42, 16], C.plum, 2.4); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? C.milk : C.red; g.beginPath(); g.moveTo(K - 50 + i * 12.8, -52); g.lineTo(K - 37 + i * 12.8, -52); g.lineTo(K - 37 + i * 12.8, -40); g.arc(K - 43.5 + i * 12.8, -40, 6.4, 0, Math.PI); g.fill(); } circ(g, K - 24, 51, 9, C.plum); circ(g, K + 26, 51, 9, C.plum); circ(g, K - 24, 51, 4, C.steel); circ(g, K + 26, 51, 4, C.steel); text(g, 'ลูกชิ้นระเบิดใจ', K, 34, 10, C.red);
  }
  bubbles(sim, dt, t) {
    const g = this.g, z = this.cam.z, k = Math.max(1, .62 / z);
    for (const c of sim.cs) {
      const y = yOf(c.f) - 72 + (c.dz || 0), say = this.says.get(c.id);
      if (say) { say.a -= dt; if (say.a <= 0) this.says.delete(c.id); else { g.font = `600 12px Kodchasan, sans-serif`; const w = g.measureText(say.t).width + 18; box(g, c.x - w / 2 + 2, y - 23, w, 24, SH, 9); box(g, c.x - w / 2, y - 26, w, 24, '#fff', 9); poly(g, [c.x - 5, y - 4, c.x + 5, y - 4, c.x, y + 4], '#fff'); text(g, say.t, c.x, y - 13.5, 12, C.plum, { w: 600 }); continue; } }
      if (c.st === 'wait' || (c.st === 'queue' && c.waited / TYPES[c.type].pat > .3)) {
        const p = Math.min(1, c.waited / TYPES[c.type].pat / 1.15), col = p < .45 ? C.pandan : p < .75 ? C.gold : C.red, sh = p > .75 && !this.calm ? Math.sin(t * 26) * 1.2 : 0; g.save(); g.translate(c.x + sh, y - 10); g.scale(k, k); circ(g, 1.5, 2.5, 13, SH); circ(g, 0, 0, 13, '#fff'); poly(g, [-4, 11, 4, 11, 0, 17], '#fff'); g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 11.4, -Math.PI / 2, -Math.PI / 2 + (1 - p) * Math.PI * 2); g.stroke(); c.drink ? cup(g, c.drink, 0, 8, .68) : text(g, '!', 0, 1, 14, col); g.restore();
      } else if (c.reg && c.st !== 'wc') { path(g, `M${c.x} ${y + 3} l-6 -6 a3.6 3.6 0 0 1 6 -4.6 a3.6 3.6 0 0 1 6 4.6Z`, C.red); }
      if (c.reg && !say && c.st !== 'wc') { const n = REGS[c.reg].n; g.font = '700 9px Kodchasan'; const w = g.measureText(n).width + 10, Y = yOf(c.f) + 1 + (c.dz || 0); box(g, c.x - w / 2, Y, w, 13, C.red, 6); text(g, n, c.x, Y + 6.8, 9, C.milk); }
    }
    for (const f of this.fx) { f.a += dt; const a = 1 - f.a / 1.1; if (a <= 0) continue; g.globalAlpha = Math.min(1, a * 2); const y = f.y - f.a * 26; if (f.t === 'heart') path(g, `M${f.x} ${y + 9} l-10 -10 a6 6 0 0 1 10 -7.6 a6 6 0 0 1 10 7.6Z`, C.red); else if (f.t === 'sign') signFx(g, f.x, y); else { g.font = '700 14px Kodchasan'; g.lineWidth = 4; g.strokeStyle = C.plum; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(f.t, f.x, y); text(g, f.t, f.x, y, 14, f.c); } g.globalAlpha = 1; }
    this.fx = this.fx.filter(f => f.a < 1.1);
  }
  track(sim) { // จำทางเดินลูกค้า 0.35 วินาทีล่าสุด เพราะนิ้วแตะตรงที่ตาเพิ่งเห็น ไม่ใช่ที่ลูกค้าอยู่ตอนนี้
    for (const c of sim.cs) { (c.tr ||= []).push([this.t, c.x, c.f]); while (c.tr[0][0] < this.t - .35) c.tr.shift(); }
  }
  // หาว่าแตะโดนอะไร
  hit(sim, x, y) {
    const s = sim.s, pad = Math.max(0, 14 / this.cam.z - 14); let best = null, bd = 24 + pad;
    if (!sim.night) { for (const c of sim.cs) { if (c.st === 'wc') continue; const d = Math.min(...[[0, c.x, c.f], ...(c.tr || [])].map(q => Math.hypot(x - q[1], (y - yOf(q[2]) + 40) * .6))) - (!c.smiled && ['in', 'queue', 'wait'].includes(c.st) ? 12 : 0); if (d < bd) { bd = d; best = { c }; } } for (const [id, q] of sim.dirty) { const f = SEAT_FACE(s.rooms[id.split(':')[0]]?.k, +id.split(':')[1]), d = Math.hypot(x - q.x - f * 17, y - yOf(q.f) + 38); if (d < Math.min(bd, 22 + pad)) { bd = d; best = { dirty: id, x: q.x }; } } }
    if (best) return best;
    const f = Math.floor((-y + GEO.SLAB / 2) / FH), c = Math.floor((x - GEO.STAIR) / (GEO.RW + GEO.WALL));
    if (f >= 0 && f < s.floors && c >= 0 && c < GEO.COLS && x > GEO.STAIR) return { key: `${f},${c}` };
    const Y = yOf(s.floors - 1) - GEO.RH - 25; if (x > 300 && x < 430 && y > Y - 100 && y < Y) return { cup: 1 }; return null;
  }
}
const r_pos = (k, i) => ROOMS[k].pos[i];
