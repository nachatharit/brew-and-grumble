// จำลองนิ้วแตะลูกค้าบนจอมือถือ ผ่าน event จริงของ View: node test/tap.mjs
import assert from 'node:assert/strict';
const on = {}, W = 375, H = 812;
Object.assign(globalThis, { innerWidth: W, innerHeight: H, devicePixelRatio: 2, addEventListener() {}, matchMedia: () => ({ matches: false }) });
const cv = { clientWidth: 300, clientHeight: 150, getContext: () => ({}), setPointerCapture() {}, addEventListener: (t, f) => { on[t] = f; } };
const { View } = await import('../js/view.js'), { Sim, newState, setRng } = await import('../js/sim.js');
let seed = 11; const rng = () => (seed = seed * 16807 % 2147483647) / 2147483647; setRng(rng);

let hit; const view = new View(cv, (x, y) => { hit = view.hit(sim, x, y); });
let sim = new Sim(newState('เทส'));
// Safari สร้างฉากก่อน CSS มา ได้ขนาด 300x150 แล้วค่อยเป็นขนาดจริง ต้องวัดใหม่เองก่อนนิ้วแตะ
Object.assign(cv, { clientWidth: W, clientHeight: H }); view.sync(); assert.deepEqual([view.W, view.H, cv.width, cv.height], [W, H, W * 2, H * 2], 'ขนาดฉากค้างจากก่อน CSS โหลด');
const fire = (type, x, y, id = 1) => on[type]?.({ type, clientX: x, clientY: y, pointerId: id, pointerType: 'touch', isPrimary: id === 1, preventDefault() {} });
const toScreen = (x, y) => [(x - view.cam.x) * view.cam.z + W / 2, (y - view.cam.y) * view.cam.z + H / 2];
const WAITING = ['in', 'queue', 'wait'];

// แตะตรงตัวลูกค้าที่รอ พร้อมนิ้วสั่น jitter px ระหว่างแตะ, lag = วินาทีเกมที่ลูกค้าเดินไปก่อนนิ้วถึงจอ
const step = (dt, sp) => { sim.tick(dt); view.t += dt / sp; view.track(sim); };
function rate(jitter, off, lag = 0, sp = 1) {
  let ok = 0, n = 0, sheet = 0;
  for (let day = 0; day < 6; day++) {
    const s = newState('เทส'); s.fame = day * 8; sim = new Sim(s);
    for (let i = 0; i < 700; i++) {
      step(0.06, sp); if (i % 35) continue;
      const seen = sim.cs.filter(c => WAITING.includes(c.st) && !c.smiled && toScreen(c.x, 0)[0] > 15 && toScreen(c.x, 0)[0] < W - 15); if (!seen.length) continue;
      const c = seen[Math.floor(rng() * seen.length)], a = rng() * 6.28, [x, y] = toScreen(c.x, -c.f * 162 - 34); hit = null; n++; for (let q = 0; q < lag; q += .05) step(.05, sp);
      const X = x + (rng() - .5) * 2 * off, Y = y + (rng() - .5) * 2 * off;
      fire('pointerdown', X, Y); for (let k = 1; k <= 4; k++) fire('pointermove', X + Math.cos(a) * jitter * (k % 2 ? 1 : .4), Y + Math.sin(a) * jitter * (k % 2 ? 1 : .4)); fire('pointerup', X + Math.cos(a) * jitter * .4, Y + Math.sin(a) * jitter * .4);
      if (hit?.c && WAITING.includes(hit.c.st) && !hit.c.smiled) ok++; else if (hit?.key) sheet++; if (hit?.c) sim.smile(hit.c.id);
    }
  }
  return { pct: Math.round(ok / n * 100), 'เปิดห้องผิด %': Math.round(sheet / n * 100), n };
}
const res = [[0, 0], [3, 6], [6, 10], [9, 12]].map(([j, o]) => ({ 'นิ้วสั่น px': j, 'แตะเบี้ยว px': o, ...rate(j, o) })); console.table(res);
const late = [1, 2, 4].map(sp => ({ 'ความเร็ว': sp + 'x', ...rate(6, 8, .25 * sp, sp) })); console.log('คนแตะช้ากว่าภาพ 0.25 วินาที'); console.table(late);

// ลากจอต้องเลื่อนกล้อง ไม่ใช่นับเป็นแตะ
const x0 = view.cam.x; hit = 'none'; fire('pointerdown', 300, 300); for (let i = 1; i <= 10; i++) fire('pointermove', 300 - i * 12, 300); fire('pointerup', 180, 300);
const dragged = view.cam.x - x0; console.log('ลาก 120px กล้องเลื่อน', Math.round(dragged), 'นับเป็นแตะ:', hit !== 'none');
if (process.argv.includes('--measure')) process.exit();
assert(res.every(r => r.pct >= 95), 'แตะลูกค้าไม่ติด'); assert(late.every(r => r.pct >= 85 && r['เปิดห้องผิด %'] <= 3), 'แตะช้านิดเดียวแล้วพลาด'); assert(dragged > 60 && hit === 'none', 'ลากจอไม่ทำงาน'); console.log('ผ่านทุกข้อ');
// ถือแนวนอน: เปิดมาต้องเห็นตั้งแต่ป้ายร้านถึงทางเท้า ไม่จมใต้แถบบน (48px) หรือเมนูล่าง (54px)
for (const [w, h] of [[844, 340], [667, 331], [568, 320]]) { Object.assign(cv, { clientWidth: w, clientHeight: h }); view.floors = 1; view.sync(); const { y, z } = view.goal, at = v => (v - y) * z + h / 2; assert(at(-255) >= 48 && at(40) <= h - 54, `แนวนอน ${w}x${h} ป้าย ${at(-255)} ทางเท้า ${at(40)}`); }
