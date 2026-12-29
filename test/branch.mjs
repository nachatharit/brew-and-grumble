// กติกาสองสาขา: เดินทาง น้ำขึ้น เซฟ: node test/branch.mjs
import assert from 'node:assert/strict';
import { Sim, newState, flooded, tideDay, parkPay, bossGone, here, rentOf } from '../js/sim.js';
import { ROOMS, BRANCH_COST, SIGN_GOAL, MGR_FEE, MANAGERS } from '../js/data.js';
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
// ผู้จัดการ: จ้างสาขาละคน ส่งเงินไม่ลดตามวัน และคุ้มเฉพาะเมื่อสาขาใหญ่พอ
until(a, () => !a.night); s.money = 90000; const p = s.park, base = MGR_FEE; assert(p.loc === 'soi' && !Object.keys(s.mgrs).length);
assert(a.hireManager('tidy', 'soi') && s.money === 90000 - base && !a.hireManager('chat', 'soi') && !a.hireManager('tidy', 'beach'), 'สาขาละคน คนละสาขา');
const total = (avg, id, nights) => { let sum = 0; for (let i = 0; i < nights; i++) sum += parkPay({ mgrs: {}, park: { ...p, avg, away: i } }, id && { id, d: i }); return sum; };
for (const id of Object.keys(MANAGERS)) { assert(total(5000, id, 30) - base > total(5000, null, 30), `${id} ต้องคุ้มเมื่อทิ้งร้านใหญ่ไว้นาน`); assert(total(1000, id, 30) - base < total(1000, null, 30), `${id} ต้องไม่คุ้มกับร้านเล็ก`); }
assert(total(5000, 'calm', 40) > total(5000, 'tidy', 40) && total(5000, 'calm', 6) < total(5000, 'tidy', 6), 'ลุงเฉยต้องแพ้ช่วงแรกแล้วแซง');
const fame = p.fame, nd = s.day; until(a, () => s.day > nd); assert(p.fame === fame && s.mgrs.soi.d === 1); until(a, () => !a.night);
a.fireManager('soi'); assert(a.hireManager('chat', 'beach')); const g0 = s.signs, d0 = s.day; assert(a.travel() && s.mgrs.beach.d === 0, 'อยู่เองผู้จัดการไม่ทำงาน'); until(a, () => !a.night); const g1 = s.signs; until(a, () => s.day > d0 + 1); assert(s.signs === g1 + MANAGERS.chat.sign && s.mgrs.beach.d === 1 && g1 >= g0);
const ms = JSON.parse(JSON.stringify(a.snapshot())); assert.deepEqual((await decode(await encode(ms))).mgrs, ms.mgrs); await assert.rejects(decode(await encode({ ...ms, mgrs: { soi: { id: 'ไม่มีคนนี้', d: 0 } } }))); delete ms.mgrs; assert.deepEqual(new Sim(ms).s.mgrs, {}, 'เซฟก่อนมีผู้จัดการต้องเปิดได้');
until(a, () => !a.night); assert(a.travel() && s.loc === 'beach');
s.signs = SIGN_GOAL - 1; a.sign(1); assert(s.saved && rentOf(s) === 0); const g = s.signs; until(a, () => !a.night); run(a, 1500); assert.equal(s.signs, g, 'ครบแล้วหยุดนับ');
console.log('ผ่านทุกข้อ');
