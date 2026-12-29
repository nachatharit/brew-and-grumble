// ของแก้คิวหน้าร้าน: node test/line.mjs
import assert from 'node:assert/strict';
import { Sim, newState, setRng, fixOf, staffCap } from '../js/sim.js';
import { LINE } from '../js/data.js';
import { encode, decode } from '../js/save.js';

setRng(() => 0.5);
const shop = o => { const sim = new Sim(Object.assign(newState('คิว'), { money: 1e6 }, o)); sim.sched = []; sim.evAt = 99; sim.cs = []; return sim; };

// คิวรับได้เท่าที่บอกในหน้าซื้อ คนถัดไปเดินผ่านและนับเป็น "คิวล้น" ไม่ใช่ "รอนาน"
for (const lv of [0, 1, 2]) {
  const sim = shop({ line: { bench: lv, scan: 0 } }), cap = LINE.bench.v[lv]; for (let i = 0; i < cap + 3; i++) sim.spawn({ type: 'office' });
  assert.equal(sim.cs.filter(c => c.st === 'in').length, cap); assert.equal(sim.s.today.lost, 3); assert.deepEqual(sim.s.tally, { line: 3 });
  for (let i = 0; i < 250; i++) sim.tick(0.1); assert(!sim.cs.some(c => c.qi === undefined), 'คนที่เดินผ่านต้องออกจากฉากไปเอง');
}
// จุดสั่งเองทำให้คิวหมดเร็วขึ้นจริงทุกเลเวล
const clear = scan => { const sim = shop({ line: { bench: 2, scan } }); for (let i = 0; i < 16; i++) sim.spawn({ type: 'date' }); let t = 0; while (sim.cs.some(c => ['in', 'queue'].includes(c.st)) && t < 60) { sim.tick(0.05); t += 0.05; } return t; };
const T = [0, 1, 2].map(clear); assert(T[0] > T[1] && T[1] > T[2], T.join(' '));

// ซื้อ: จ่ายตามราคา เงินไม่พอหรือเต็มแล้วซื้อไม่ได้
const sim = shop({}), s = sim.s; for (const k of Object.keys(LINE)) { for (const c of LINE[k].cost) { const m = s.money; assert(sim.improve(k)); assert.equal(m - s.money, c); } assert(!sim.improve(k)); assert.equal(s.line[k], 2); }
const poor = shop({ money: LINE.bench.cost[0] - 1 }); assert(!poor.improve('bench')); assert.equal(poor.s.line.bench, 0);

// คำแนะนำต้องไม่บอกให้ซื้อของที่เต็มแล้ว
const a = shop({}).s, tip = (k, o) => fixOf(Object.assign(a, o), k);
assert.match(tip('line', { line: { bench: 0, scan: 0 } }), /ม้านั่งรอหรือป้ายสแกน/); assert.match(tip('line', { line: { bench: 2, scan: 1 } }), /^ซื้อตู้สั่งเอง/); assert.doesNotMatch(tip('line', { line: { bench: 2, scan: 2 } }), /^ซื้อ/);
assert.match(tip('wait', {}), /จ้าง/); a.rooms['0,0'].lv = 3; a.staff = Array(staffCap(a)).fill({}); assert.doesNotMatch(tip('wait', { line: { bench: 0, scan: 0 } }), /จ้าง|อัปเคาน์เตอร์/); assert.doesNotMatch(tip('wait', { line: { bench: 0, scan: 2 } }), /จ้าง|อัป|ติดจุด/);

// แยกสาขา และเซฟ
s.owned = true; s.money = 1e6; assert(sim.openBranch()); assert.deepEqual(s.line, { bench: 0, scan: 0 }); assert.deepEqual(s.park.line, { bench: 2, scan: 2 });
sim.night = 0; sim.startDay(); sim.improve('scan'); const back = await decode(await encode(sim.snapshot())); assert.deepEqual([back.line, back.park.line], [{ bench: 0, scan: 1 }, { bench: 2, scan: 2 }]);
const old = sim.snapshot(); delete old.line; old.park = { ...old.park }; delete old.park.line; const o = new Sim(await decode(await encode(old))).s; assert.deepEqual([o.line, o.park.line], Array(2).fill({ bench: 0, scan: 0 }));
await assert.rejects(decode(await encode({ ...sim.snapshot(), line: { bench: 9, scan: 0 } })), /คิว/);
console.log('ผ่านทุกข้อ');
