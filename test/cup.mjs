// กติกาถ้วยบ่นทองคำ: ท้าดวล นับแต้ม แพ้ชนะ รางวัล เซฟกลางดวล: node test/cup.mjs
import assert from 'node:assert/strict';
import { Sim, newState, setRng, dueling, beaten, cupGoal, duelScore } from '../js/sim.js';
import { RIVALS, PREP, CUP_FEE, PREP_COST, JURY, HALF } from '../js/cup.js';
import { BUFFS } from '../js/data.js';
import { encode, decode } from '../js/save.js';
let seed = 7; setRng(() => (seed = (seed * 16807) % 2147483647) / 2147483647);
const seen = [];
const run = sim => { sim.tick(.06); for (const o of sim.out.splice(0)) { if (o.type === 'event') sim.choose(o.e, 0); else if (['duel', 'invite', 'jury'].includes(o.type)) seen.push(o); } };
const until = (sim, f, max = 60000) => { while (!f() && max-- > 0) run(sim); assert(max > 0, 'รอไม่ถึง'); };
const morning = (sim, d) => until(sim, () => sim.s.day >= d && !sim.night);

// ร้านที่รักษาหาดได้แล้ว
const st = newState('เทส'); Object.assign(st, { money: 900000, fame: 80, stars: 4.5 }); const a = new Sim(st), s = a.s;
a.addFloor(); a.build('0,2', 'toilet'); a.build('0,3', 'work'); a.hire(s.cands[0].id); a.hire(s.cands[0].id); a.buyDeed(); assert(a.openBranch()); morning(a, s.day);
a.addFloor(); a.build('0,2', 'shower'); a.build('1,0', 'deck'); a.build('1,1', 'deck'); a.newCands(); a.hire(s.cands[0].id); a.hire(s.cands[0].id);
assert(!s.cup && !a.startDuel([]), 'ยังไม่รักษาหาด ต้องยังไม่มีถ้วย');
s.saved = true; s.legends.saved = s.day; const d0 = s.day; morning(a, d0 + 1); run(a); assert(s.cup && seen.some(o => o.type === 'invite'), 'เช้าหลังรักษาหาดได้ต้องมีคำเชิญ');
for (const k of Object.keys(PREP)) assert(BUFFS[k], `การเตรียมตัว ${k} ไม่มีผลจริง`);

// ท้าดวล: จ่ายครั้งเดียว เริ่มเช้าวันถัดไป กรรมการวันละสามคน
const m = s.money; assert(a.startDuel(['flow', 'happy'])); assert.equal(s.money, m - CUP_FEE - PREP_COST * 2); assert(!a.startDuel([]), 'ท้าซ้อนไม่ได้'); assert(!dueling(s) && duelScore(s)[1] === 0);
morning(a, s.cup.on.from); assert(dueling(s)); assert(s.cup.prac.beach > 0); assert.equal(s.cup.run, 0, 'แต้มวันใหม่ต้องเริ่มจากศูนย์'); assert.equal(a.sched.filter(e => e.jury).length + a.cs.filter(c => c.jury).length, 3, 'กรรมการต้องมาวันละสามคน');
until(a, () => s.clock > 14); const [mine, his] = duelScore(s); assert(mine > 0 && his > 0 && his < s.cup.on.goal);

// ปิดเกมกลางดวลแล้วเปิดใหม่: แต้มอยู่ครบ กรรมการที่ยังไม่มายังมา
const left = a.sched.filter(e => e.jury).length + a.cs.filter(c => c.jury && ['in', 'queue', 'wait'].includes(c.st)).length, snap = a.snapshot(), b = new Sim(JSON.parse(JSON.stringify(snap)));
assert.deepEqual(b.s.cup, s.cup); assert.equal(b.sched.filter(e => e.jury).length + b.cs.filter(c => c.jury).length, left, 'กรรมการหายหรือเพิ่มตอนเปิดใหม่');
const back = await decode(await encode(snap)); assert.deepEqual(back.cup, s.cup);
for (const bad of [{ k: 9 }, { k: 9, on: null }, { season: 'x' }, { on: { ...s.cup.on, prep: ['hack'] } }, { on: { ...s.cup.on, goal: null } }]) { const x = structuredClone(snap); Object.assign(x.cup, bad); await assert.rejects(async () => decode(await encode(x)), `รหัสเซฟแปลก ๆ ต้องไม่ผ่าน ${JSON.stringify(bad)}`); }

// แต้มตามโจทย์ กรรมการหนึ่งคนนับเท่าลูกค้าแปดคน
const P = Object.fromEntries(RIVALS.map(r => [r.id, r.pt])); assert.equal(P.quick({ price: 95 }), 10); assert.equal(P.quick({ price: 0 }), 0); assert.equal(P.secret({ weird: true, score: 3.4 }), 0); assert.equal(P.secret({ weird: true, score: 3.5 }), 2); assert.equal(P.white({ bad: true }), -1); assert.equal(P.mom({ score: 4 }), 1);
{ const t = s.cup.on.beach, c = { cup: true, price: 100, drink: s.menu[0], x: 0, f: 0 }; a.cupPoint(c, 5, false); assert.equal(s.cup.on.beach - t, 10); a.cupPoint({ ...c, jury: true }, 5, false); assert.equal(s.cup.on.beach - t, 10 + 10 * JURY); a.out.length = 0; }

// แพ้: ท้าใหม่ได้ คู่เดิม ไม่ได้รางวัล / ชนะ: ได้เงิน ความสามารถ และคู่ถัดไป
const finish = goal => { s.cup.on.goal = goal; seen.length = 0; until(a, () => !s.cup.on); return seen.find(o => o.type === 'duel'); };
const last = s.cup.on.from + RIVALS[0].days; let e = finish(1e6); assert(!e.win && s.cup.k === 0 && s.cup.lost === 1 && !beaten(s, 'quick')); assert(s.day === last || s.day === last - 1, 'ต้องจบตามจำนวนวัน');
for (const [i, D] of RIVALS.entries()) {
  assert.equal(s.cup.k, i); morning(a, s.day); assert(a.startDuel([])); morning(a, s.cup.on.from); const goal = 100;
  if (D.both) { // สาขาเดียวเก็บแต้มเท่าไรก็ไม่ถึง ต้องเดินทาง
    s.cup.on.goal = goal; s.cup.on[s.loc] = 5000; assert.equal(duelScore(s)[0], Math.ceil(goal * HALF)); a.travel(); assert(s.cup.on, 'เดินทางแล้วการดวลต้องเดินต่อ'); morning(a, s.day);
  }
  s.cup.on[s.loc] = 5000; const cash = s.money; e = finish(goal); assert(e.win, D.id); assert(beaten(s, D.id), D.id); assert(s.money > cash + D.prize - 20000); assert.equal(e.champ, i === RIVALS.length - 1);
}
assert(s.cup.champ === 1 && s.cup.season === 2 && s.cup.k === 0); assert(cupGoal(s) > RIVALS[0].goal, 'ฤดูกาลใหม่ต้องยากขึ้น'); run(a); assert(s.legends.cup, 'ได้ถ้วยแล้วต้องขึ้นตำนาน');
console.log('ถ้วยบ่นทองคำ ผ่านทุกข้อ');
