// ถ่ายรูปร้านได้ทุกสภาพ โดยไม่ทำให้เกมที่เล่นอยู่ขยับ: node test/photo.mjs
import assert from 'node:assert/strict';
const drawn = []; // ผืนผ้าใบจำลอง จำแค่ข้อความที่ถูกเขียน
const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({ width: t.length * 9 }) : k === 'fillText' ? t => { drawn.push(t); } : () => new Proxy({}, { get: () => () => {} }), set: (o, k, v) => { o[k] = v; return true; } });
const canvas = () => { const g = ctx(); return { getContext: () => g }; };
Object.assign(globalThis, { innerWidth: 375, innerHeight: 812, devicePixelRatio: 2, addEventListener() {}, matchMedia: () => ({ matches: false }), Path2D: function () { return ctx(); }, document: { createElement: canvas } });
const { View } = await import('../js/view.js'), { Sim, newState } = await import('../js/sim.js'), { shopCard } = await import('../js/photo.js');
const cv = { clientWidth: 375, clientHeight: 812, getContext: ctx, addEventListener() {} }, view = new View(cv, () => {});

const run = (sim, h) => { let k = 0; while ((sim.night > 0 || sim.s.clock < h) && k++ < 9000) { sim.tick(.06); for (const e of sim.out.splice(0)) if (e.type === 'event') sim.choose(e.e, 0); } };
function check(name, sim, want = []) {
  view.draw(sim, .1); view.pop(200, 0, '+50'); view.cars.push({ x: 300, d: 1, k: 0, v: 100 });
  const look = () => JSON.stringify([view.cam, view.goal, view.t, view.W, view.H, view.floors, view.fx, view.cars, view.carT, [...view.says], sim.night, sim.snapshot()]), before = look();
  drawn.length = 0; const c = shopCard(view, sim, sim.s.feed[0]), ratio = c.width / c.height; assert.equal(look(), before, `${name}: ถ่ายรูปแล้วเกมขยับ`);
  assert(ratio >= .8 && ratio <= 1, `${name}: สัดส่วนรูปจะโดนครอป`); for (const t of [sim.s.shop, 'ชงไปบ่นไป', ...want]) assert(drawn.includes(t), `${name}: ไม่มี “${t}” ในรูป`); assert(!drawn.includes('ต่อห้องตรงนี้'), `${name}: ปุ่มในเกมติดมาในรูป`);
}
const mk = (floors, more = {}) => Object.assign(newState('ร้านเทส'), { floors, money: 90000, owned: true, ...more });
check('เพิ่งเปิดร้าน', new Sim(mk(1)), ['เร็ว ๆ นี้', '“ยังไม่มีใครบ่นเลย น่าสงสัยมาก”']);
let sim = new Sim(mk(4, { weather: 'rain', fame: 60 })); run(sim, 19); check('ตึกเต็มฝนตก', sim, ['★ ' + sim.s.stars.toFixed(1)]);
sim.night = 2; check('ปิดร้านแล้ว', sim);
sim = new Sim(mk(2, { day: 7 })); assert(sim.openBranch()); check('เพิ่งถึงหาด', sim, ['หาดหวานน้อย']); run(sim, 14); check('หาดตอนน้ำขึ้น', sim, ['หาดหวานน้อย']);
console.log('ผ่านทุกข้อ');
