// เซฟกลางวันแล้วโหลดกลับต้องได้ร้านเดิม เวลาเดิม: node test/save.mjs
import assert from 'node:assert/strict';
import { Sim, newState } from '../js/sim.js';
import { encode, decode } from '../js/save.js';
const run = (sim, n) => { for (let i = 0; i < n; i++) { sim.tick(.06); for (const o of sim.out.splice(0)) if (o.type === 'event') sim.choose(o.e, 0); } };
const st = newState('ร้าน <b>เทส</b>'); st.money = 90000; st.fame = 45; const a = new Sim(st);
a.addFloor(); a.build('0,2', 'toilet'); a.build('0,3', 'bakery'); a.build('1,0', 'cat'); a.hire(st.cands[0].id); a.hire(st.cands[0].id); run(a, 5200);
while (a.night > 0 || a.s.clock < 11 || a.s.clock > 15 || !a.cs.some(c => c.st === 'queue')) run(a, 1);
a.s.staff[0].rest = true; a.s.staff[0].off = false; const mood = a.s.staff[0].mood;

const snap = JSON.parse(JSON.stringify(a.snapshot())), waiting = a.cs.filter(c => ['in', 'queue', 'wait'].includes(c.st)).length, b = new Sim(structuredClone(snap));
for (const k of ['money', 'day', 'clock', 'fame', 'stars', 'quest', 'rooms', 'menu', 'sold', 'regs', 'today', 'week', 'staff']) assert.deepEqual(b.s[k], a.s[k], k);
assert.equal(b.sched.length, a.sched.length + waiting, 'ลูกค้าที่รออยู่ต้องไม่หาย'); assert.equal(b.evAt, a.evAt);
assert(b.s.staff[0].rest && !b.s.staff[0].off && b.s.staff[0].mood === mood, 'หยุดพรุ่งนี้ต้องไม่กลายเป็นหยุดวันนี้');
const cups = b.s.stats.cups; run(b, 4000); assert(b.s.day > a.s.day && b.s.stats.cups > cups && b.s.staff.every(w => !w.rest), 'โหลดแล้วต้องเล่นต่อได้');

while (!(a.night > 0)) run(a, 1); const c = new Sim(JSON.parse(JSON.stringify(a.snapshot()))); assert(c.s.day === a.s.day && c.s.clock === 7, 'เซฟตอนกลางคืนต้องตื่นเช้าวันถัดไป');
const old = JSON.parse(JSON.stringify(a.s)); delete old.run; assert(new Sim(old).s.clock === 7, 'เซฟเก่าที่ยังไม่มีเวลาต้องเปิดได้');

const code = await encode(snap), back = await decode(` ${code.slice(0, 90)}\n${code.slice(90)} `); assert.equal(back.shop, 'ร้าน bเทส/b', 'ต้องตัด HTML ออก'); assert.equal(back.clock, snap.clock); assert.deepEqual(back.rooms, snap.rooms);
const evil = { ...snap, feed: [{ id: 1, n: '<img src=x onerror=alert(1)>', t: 'x', st: 1, look: snap.owner }] }; assert(!JSON.stringify((await decode(await encode(evil))).feed).includes('<'));
for (const bad of ['', 'สวัสดี', code.slice(0, -40), 'CHONG1.abcd', await encode({ v: 1 }), await encode({ ...snap, money: 'รวย' }), await encode({ ...snap, menu: ['ไม่มีจริง'] })]) await assert.rejects(decode(bad), undefined, 'ต้องไม่รับ: ' + bad.slice(0, 20));
console.log(`รหัสเซฟยาว ${code.length} ตัวอักษร (JSON ${JSON.stringify(snap).length})`); console.log('ผ่านทุกข้อ');
