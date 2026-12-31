// เรื่องป่วนต้องจำสิ่งที่เลือก กลับมาถูกเวลา ถูกสาขา และไม่หายตอนปิดเกม: node test/echo.mjs
import assert from 'node:assert/strict';
import { Sim, newState } from '../js/sim.js';
import { EVENTS, eventOf, memoOf, recall } from '../js/data.js';
import { encode, decode } from '../js/save.js';
const ECHO = EVENTS.filter(e => e.of), json = v => JSON.parse(JSON.stringify(v)), rich = o => { const s = newState('เทส'); Object.assign(s, { money: 50000 }, o); return new Sim(s); };
const fire = sim => { sim.out.length = 0; sim.fireEvent(); return sim.out.find(o => o.type === 'event').e; };

// เนื้อหา: ต้นทางมีจริง ตัวเลือกมีจริง และคนไม่มีเงินต้องเลือกได้เสมอ (แผ่นนี้ปิดไม่ได้)
assert.equal(new Set(EVENTS.map(e => e.id)).size, EVENTS.length, 'ชื่อเรื่องซ้ำ');
for (const e of ECHO) { const p = eventOf(e.of); assert(p && e.who && e.n && e.t && e.wait > 0, e.id); for (const k of e.on?.split(' ') || []) { const c = p.c[+k[0]]; assert(c && (!k.endsWith('x') || c.alt), `${e.id} on ${k}`); } }
for (const e of EVENTS) assert(e.c.some(c => !c.cond && !(c.do.m < 0)), `${e.id} ไม่มีทางเลือกสำหรับคนไม่มีเงิน`);

// เลือกแล้วกลับมาหลังครบวัน บอกถูกว่าเคยเลือกอะไร และมาครั้งเดียว
for (const e of ECHO) for (const k of e.on?.split(' ') || ['0']) {
  const sim = rich(), s = sim.s, i = +k[0], p = eventOf(e.of), c = p.c[i]; s.day = 20; s.loc = e.at || 'soi'; s.soi = e.soi; s.staff.push(...s.cands.splice(0, 2)); s.count.toilet = 1;
  let more; for (let n = 0; n < 400 && !s.due[e.id]; n++) { s.did = {}; s.due = {}; more = sim.choose(p, i).more; } // ลองจนได้ผลแบบที่ต้องการ
  assert(s.due[e.id] && more, `${e.id} ไม่ถูกจดหลังเลือก ${k}`); assert.equal(memoOf(s, e.id).c, c.t.replace(/[“”]/g, '')); assert.equal(memoOf(s, e.id).day, 20);
  s.due = { [e.id]: s.due[e.id] }; s.day = 20 + e.wait - 1; assert.notEqual(fire(sim).id, e.id, `${e.id} มาก่อนเวลา`); delete s.ev;
  s.day++; assert.equal(fire(sim).id, e.id, `${e.id} ไม่มาตามนัด`); sim.choose(e, e.c.findIndex(q => !q.cond)); assert(!s.due[e.id] && !s.ev); sim.choose(p, i); assert(!s.due[e.id], `${e.id} มาซ้ำ`);
}
{ const a = rich(), b = rich(), p = eventOf('turtle'); a.choose(p, 0); b.choose(p, 1); assert(a.s.due.turtle2 && !a.s.due.turtle3 && b.s.due.turtle3 && !b.s.due.turtle2, 'เลือกต่างกันต้องได้เรื่องต่างกัน'); }

// เรื่องของซอยรออยู่ที่ซอย
{ const sim = rich({ loc: 'beach' }), s = sim.s; s.day = 50; s.due = { poem2: [30, 0, 10] }; for (let n = 0; n < 12; n++) { const e = fire(sim); assert(e.at !== 'soi' && e.id !== 'poem2', `${e.id} โผล่ผิดสาขา`); sim.choose(e, e.c.findIndex(q => !q.cond)); s.due = { poem2: [30, 0, 10] }; } s.loc = 'soi'; assert.equal(fire(sim).id, 'poem2'); }

// ปิดเกมตอนเรื่องยังรอคำตอบ เปิดใหม่ต้องเจอเรื่องเดิม และผลไม่ซ้อน
{ const sim = rich(), s = sim.s; s.day = 20; const e = fire(sim), back = new Sim(json(sim.snapshot())); back.tick(.06); const again = back.out.filter(o => o.type === 'event'); assert(again.length === 1 && again[0].e === e, 'เรื่องหายตอนปิดเกม');
  back.choose(e, e.c.findIndex(q => !q.cond)); const later = new Sim(json(back.snapshot())); for (let n = 0; n < 40; n++) later.tick(.06); assert(!later.out.some(o => o.type === 'event'), 'ตอบแล้วต้องไม่ถามซ้ำ'); }

// เรื่องที่อ่านจากความจำ ต้องอ้างสิ่งที่เลือกจริง และไม่เปลี่ยนระหว่างเปิดแผ่นอยู่
{ const sim = rich(), s = sim.s; [['mom', 1], ['dog', 0], ['poem', 1], ['mlm', 2], ['bulk', 0], ['fest', 2]].forEach(([id, i], d) => { s.day = 5 + d; sim.choose(eventOf(id), i); });
  const said = new Set(); for (s.day = 30; s.day < 60; s.day++) { const m = recall(s), [id, [i, day]] = Object.entries(s.did).find(([, v]) => v[1] === m.day); assert.deepEqual(m, recall(s)); assert.equal(m.t, eventOf(id).t.replace(/[“”]/g, '')); assert.equal(m.c, eventOf(id).c[i].t.replace(/[“”]/g, '')); said.add(m.day); assert.equal(day, m.day); } assert.equal(said.size, 6, 'ต้องหยิบได้ทุกเรื่อง');
  for (const e of EVENTS.filter(e => typeof e.d === 'function')) assert(e.d(recall(s)).includes(recall(s).c) && !e.d(recall(s)).includes('undefined'), e.id);
  // รหัสเซฟ
  s.ev = 'diary'; const snap = json(sim.snapshot()), r = await decode(await encode(snap)); assert.deepEqual([r.did, r.due, r.ev], [snap.did, snap.due, 'diary']);
  for (const bad of [{ did: { nope: [0, 1] }, ev: undefined }, { did: { mom: [9, 1] }, ev: undefined }, { did: { mom: ['map', 1] }, ev: undefined }, { due: { mom: [5, 0, 1] } }, { due: { mom2: [5, 7, 1] } }, { ev: 'nope' }, { ev: 'mom2', due: {} }, { ev: 'press', did: {} }]) await assert.rejects(decode(await encode({ ...snap, ...bad })), undefined, JSON.stringify(bad));
  const old = json(snap); delete old.did; delete old.due; delete old.ev; assert(await decode(await encode(old)), 'เซฟก่อนมีความจำต้องเปิดได้'); }
console.log(`เรื่องป่วน ผ่านทุกข้อ (${EVENTS.length} เรื่อง ตามกลับมา ${ECHO.length})`);
