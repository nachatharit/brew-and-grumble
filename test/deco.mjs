// แต่งร้าน: ซื้อ ติด ถอด สองสาขา เซฟ และวาดได้ทุกชิ้น: node test/deco.mjs
import assert from 'node:assert/strict';
let drawn = []; // จดทุกคำสั่งวาด เพื่อดูว่าของแต่ละชิ้นเปลี่ยนภาพจริง
const ctx = () => new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({ width: t.length * 9 }) : (...a) => { drawn.push(k + a.filter(x => typeof x !== 'object').join()); return new Proxy({}, { get: () => () => {} }); }, set: (o, k, v) => { o[k] = v; if (k.endsWith('Style')) drawn.push(k + v); return true; } });
Object.assign(globalThis, { innerWidth: 375, innerHeight: 812, devicePixelRatio: 2, addEventListener() {}, matchMedia: () => ({ matches: false }), Path2D: function (d) { drawn.push(d); return ctx(); }, document: { createElement: () => { const g = ctx(); return { getContext: () => g }; } } });
const { Sim, newState, setRng } = await import('../js/sim.js'), { DECO, SLOTS } = await import('../js/deco.js'), { encode, decode } = await import('../js/save.js');
const run = (sim, n) => { for (let i = 0; i < n; i++) { sim.tick(.06); for (const o of sim.out.splice(0)) if (o.type === 'event') sim.choose(o.e, 0); } };
const ids = Object.keys(DECO); for (const id of ids) { const d = DECO[id]; assert(SLOTS[d.slot] && d.cost > 0 && d.n && d.d && d.say, id); }

// ซื้อ: เงินไม่พอซื้อไม่ได้ จ่ายครั้งเดียว ถอดแล้วยังเป็นของเรา
const a = new Sim(newState('เทส')), s = a.s; s.money = 1000; assert(!a.decorate('sign', 'neon') && s.money === 1000 && !s.own.length && !Object.keys(s.deco).length);
s.money = 900000; a.decorate('sign', 'neon'); const m = 900000 - DECO.neon.cost; assert.equal(s.money, m); a.decorate('sign', ''); assert.deepEqual(s.deco, {}); a.decorate('sign', 'neon'); assert.equal(s.money, m, 'ของที่มีแล้วต้องไม่จ่ายซ้ำ'); assert.deepEqual([s.own, s.deco], [['neon'], { sign: 'neon' }]);

// สองสาขาแต่งแยกกัน แต่ใช้ของร่วมกัน
s.owned = true; assert(a.openBranch()); assert(!s.deco.sign, 'สาขาใหม่ต้องเริ่มจากของเดิม'); assert.equal(s.park.deco.sign, 'neon'); const c = s.money; a.decorate('sign', 'neon'); a.decorate('roof', 'dino'); assert.equal(s.money, c - DECO.dino.cost);
while (a.night > 0) run(a, 1); a.travel(); assert.deepEqual(s.deco, { sign: 'neon' }); assert.deepEqual(s.park.deco, { sign: 'neon', roof: 'dino' });

// เซฟกลับมาครบ รหัสแปลกไม่ผ่าน
const snap = a.snapshot(), back = await decode(await encode(snap)); assert.deepEqual([back.own, back.deco, back.park.deco], [s.own, s.deco, s.park.deco]);
for (const bad of [{ own: ['neon', 'x'] }, { own: ['neon', 'dino', 'dino'] }, { deco: { sign: 'dino' } }, { deco: { sign: 'led' } }, { park: { ...snap.park, deco: { roof: 'constructor' } } }]) await assert.rejects(async () => decode(await encode({ ...snap, ...bad })), JSON.stringify(bad).slice(0, 60));

// หน้าตาอย่างเดียว: สุ่มชุดเดียวกันต้องได้ผลร้านเท่ากันทุกตัวเลข
const play = deco => { let q = 5; setRng(() => (q = q * 16807 % 2147483647) / 2147483647); const x = new Sim({ ...newState('เทส'), ...deco }); run(x, 9000); const { own, deco: _, legends, ...rest } = x.snapshot(); return JSON.stringify(rest); };
assert.equal(play({ own: [...ids], deco: { wall: 'gold', sign: 'led', awn: 'velvet', light: 'beam', roof: 'wheel' } }), play({}), 'ของแต่งต้องไม่เปลี่ยนผลร้าน');

// ทุกชิ้นต้องเปลี่ยนภาพ ทั้งกลางวันและกลางคืน
const { View } = await import('../js/view.js'), view = new View({ clientWidth: 375, clientHeight: 812, getContext: ctx, addEventListener() {} }, () => {});
const shot = (loc, clock, deco) => { const st = newState('เทส'); Object.assign(st, { loc, clock, deco, signs: 5 }); const x = new Sim(st); x.cs = []; view.t = 1; view.carT = 9; view.cars = []; view.fx = []; drawn = []; view.draw(x, 0); return drawn.join('|'); };
let k = 0; setRng(() => .5); Math.random = () => .5; shot('soi', 12, {}); shot('beach', 12, {}); for (const loc of ['soi', 'beach']) for (const clock of [12, 20.5]) { const plain = shot(loc, clock, {}); assert.equal(shot(loc, clock, {}), plain, 'ตัวเทียบไม่นิ่ง'); for (const id of ids) { assert.notEqual(shot(loc, clock, { [DECO[id].slot]: id }), plain, `${id} ไม่เปลี่ยนภาพที่ ${loc} ${clock}`); k++; } }
console.log(`แต่งร้าน ผ่านทุกข้อ (${ids.length} ชิ้น วาด ${k} แบบ)`);
