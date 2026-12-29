// กติกาสองสาขา: เดินทาง น้ำขึ้น เซฟ: node test/branch.mjs
import assert from 'node:assert/strict';
import { Sim, newState, flooded, tideDay, parkPay, bossGone, here, rentOf } from '../js/sim.js';
import { ROOMS, BRANCH_COST, SIGN_GOAL } from '../js/data.js';
import { encode, decode } from '../js/save.js';
const run = (sim, n) => { for (let i = 0; i < n; i++) { sim.tick(.06); for (const o of sim.out.splice(0)) if (o.type === 'event') sim.choose(o.e, 0); } };
const until = (sim, f, max = 40000) => { while (!f() && max-- > 0) run(sim, 1); assert(max > 0, 'รอไม่ถึง'); };

const st = newState('เทส'); Object.assign(st, { money: 400000, fame: 60, stars: 4.3, loans: 3 }); const a = new Sim(st), s = a.s;
assert(!a.openBranch(), 'ยังไม่ซื้อตึกต้องเปิดสาขาไม่ได้'); a.addFloor(); a.build('0,2', 'toilet'); a.build('0,3', 'work'); a.hire(s.cands[0].id); a.hire(s.cands[0].id); a.upgrade('0,0');
until(a, () => s.day >= 5 && !a.night); a.buyDeed(); const soi = JSON.stringify([s.rooms, s.floors, s.menu, s.staff.map(w => w.id)]), m = s.money, d = s.day;
assert(a.openBranch()); assert(s.loc === 'beach' && s.day === d + 1 && s.floors === 1 && s.staff.length === 0 && s.loans === 0); assert(s.money < m - BRANCH_COST + 20000);
assert(JSON.stringify([s.park.rooms, s.park.floors, s.park.menu, s.park.staff.map(w => w.id)]) === soi, 'ร้านในซอยต้องอยู่ครบ'); assert(s.park.avg > 0 && parkPay(s) === Math.round(s.park.avg * .65)); assert(bossGone(30) === .3 && bossGone(2) < bossGone(1));
until(a, () => !a.night);
for (const k of Object.keys(ROOMS)) if (!ROOMS[k].fixed) assert.equal(a.canBuild('0,2', k), here(s, ROOMS[k]) && !(ROOMS[k].minF > 0), k);
a.addFloor(); a.build('0,2', 'shower'); a.build('0,3', 'hammock'); a.build('1,0', 'deck'); a.build('1,1', 'grill'); a.build('1,2', 'surf'); s.fame = 60; a.hire(s.cands[0].id);

until(a, () => tideDay(s) && s.clock > 13.8 && s.clock < 15); assert(flooded(s)); run(a, 30);
for (let i = 0; i < 40; i++) { const q = a.findSeat({ type: 'family' }); if (!q) break; assert(q.f > 0, 'น้ำท่วมแล้วยังให้นั่งชั้นล่าง'); a.taken.add(q.id); } a.taken.clear();
s.regs.anchor = { h: 12, ch: 3 }; assert([...Array(30)].some(() => a.findSeat({ type: 'fisher' })?.f === 0), 'ลุงสมอยกโต๊ะแล้วต้องนั่งชั้นล่างได้'); delete s.regs.anchor;

const snap = JSON.parse(JSON.stringify(a.snapshot())), b = new Sim(structuredClone(snap)); assert.deepEqual(b.s.park, s.park); assert(b.s.loc === 'beach' && b.s.clock === s.clock && b.s.signs === s.signs);
const back = await decode(await encode(snap)); assert.deepEqual(back.park, snap.park); await assert.rejects(decode(await encode({ ...snap, park: { ...snap.park, avg: 'x' } })));

const sea = JSON.stringify([s.rooms, s.floors]); assert(a.travel() && s.loc === 'soi' && s.floors === 2 && s.count.work === 1 && !s.count.shower); assert(!a.travel(), 'กลางคืนเดินทางซ้ำไม่ได้'); assert(rentOf(s) === 0 && rentOf({ ...s, ...s.park }) > 0);
until(a, () => !a.night); until(a, () => s.day % 7 === 0 && a.night === 0 && s.clock > 20); const seen = []; until(a, () => { seen.push(...a.out.filter(o => o.type === 'week')); return s.day % 7 === 1; }, 4000);
until(a, () => !a.night); assert(a.travel()); assert.equal(JSON.stringify([s.rooms, s.floors]), sea, 'สาขาหาดต้องอยู่ครบ');
s.signs = SIGN_GOAL - 1; a.sign(1); assert(s.saved && rentOf(s) === 0); const g = s.signs; until(a, () => !a.night); run(a, 1500); assert.equal(s.signs, g, 'ครบแล้วหยุดนับ');
console.log('ผ่านทุกข้อ');
