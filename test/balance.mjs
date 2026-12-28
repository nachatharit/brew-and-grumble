// บอทเล่นเกมทั้งเกมเพื่อเช็คสมดุลและจับบั๊กในซิม: node test/balance.mjs [จำนวนเกม]
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { Sim, newState, setRng, staffCap, menuCap, rentOf } from '../js/sim.js';
import { ROOMS, RECIPES, BASES, ADDS, FLOOR_COST, DEED, GEO, TYPES, REGS, EVENTS, SAY, WHY, FIX, DUDS } from '../js/data.js';

// ── ข้อมูลอ้างอิงกันถูกต้อง ──
const mixes = Object.values(RECIPES).map(r => r.mix);
assert.equal(new Set(mixes).size, mixes.length, 'สูตรผสมซ้ำกัน');
for (const m of [...mixes, ...Object.keys(DUDS)]) { const [b, a] = m.split('+'); assert(BASES[b] && ADDS[a], m); }
for (const m of Object.keys(DUDS)) assert(!mixes.includes(m), `${m} เป็นทั้งสูตรและของพลาด`);
for (const g of Object.values(REGS)) assert(RECIPES[g.fav] && TYPES[g.type] && g.ch.length === 3, g.n);
for (const k of Object.keys(SAY)) assert(WHY[k] && FIX[k], k);
for (const e of EVENTS) for (const c of e.c) assert(c.do && c.r && (!c.p || c.alt?.r), e.id);

const mul = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PLAN = ['toilet', 'seats', 'bakery', 'work', 'seats', 'photo', 'cat', 'garden', 'seats', 'roast', 'stage', 'garden', 'work', 'cat'];

function play(seed, skill, maxDay = 120) {
  const rng = mul(seed); setRng(rng); const sim = new Sim(newState('บอท')), s = sim.s, log = {}; let maxCs = 0;
  const mark = k => { log[k] ??= s.day; };
  const act = () => {
    if (s.qready) sim.claim();
    if (skill === 0) return; // บอทไม่ทำอะไรเลย
    const keep = rentOf(s) * (s.day % 7 > 3 ? 1 : 0.4) + 300;
    if (s.money > keep + 200 && s.known.length < 14 && rng() < 0.4) { const b = Object.keys(BASES)[Math.floor(rng() * 4)], a = Object.keys(ADDS)[Math.floor(rng() * 13)]; sim.mix(b, a); if (s.known.length > menuCap(s)) { s.menu = [...s.known].sort((x, y) => RECIPES[y].p - RECIPES[x].p).filter(k => !RECIPES[k].tags.includes('weird')).slice(0, menuCap(s)); } }
    if (s.staff.length < Math.min(staffCap(s), 1 + Math.floor(s.fame / 18)) && s.money > keep + 600 && s.cands.length) { sim.hire([...s.cands].sort((a, b) => b.brew - a.brew)[0].id); mark('จ้างคนแรก'); }
    for (const w of s.staff) if (w.mood < 30 && s.money > keep) w.rest = true;
    const slots = []; for (let f = 0; f < s.floors; f++) for (let c = 0; c < GEO.COLS; c++) if (!s.rooms[`${f},${c}`]) slots.push(`${f},${c}`);
    const built = Object.keys(s.rooms).length - 2;
    if (s.rooms['0,0'].lv < 3 && s.staff.length >= s.rooms['0,0'].lv && s.money > keep + ROOMS.counter.cost[s.rooms['0,0'].lv]) { sim.upgrade('0,0'); mark('เคาน์เตอร์ Lv' + s.rooms['0,0'].lv); }
    if (slots.length && built < PLAN.length) { const k = PLAN[built], slot = slots.find(x => sim.canBuild(x, k)) || null; if (slot && s.money > keep + ROOMS[k].cost[0]) { sim.build(slot, k); mark('ห้องแรก'); if (built + 3 === 9) mark('9 ห้อง'); } else if (!slot && s.money > keep + 900) sim.build(slots[0], 'seats'); }
    if (slots.length < 1 && s.floors < 4 && s.money > keep + FLOOR_COST[s.floors]) { sim.addFloor(); mark('ชั้น ' + s.floors); }
    if (built >= PLAN.length || (built > 9 && s.day > 50)) { if (s.money > DEED + keep) { sim.buyDeed(); mark('ซื้อตึก'); } }
    if (skill > 1) { for (const c of sim.cs) if (rng() < 0.3) sim.smile(c.id); for (const k of [...sim.dirty.keys()]) if (rng() < 0.5) sim.wipe(k); const p = s.feed.find(x => x.why && !x.re); if (p) sim.reply(p.id, ['sorry', 'sassy', 'coupon'][Math.floor(rng() * 3)]); }
  };
  let i = 0; const daily = [], lost = [];
  while (s.day <= maxDay && !s.over && !s.owned) {
    sim.tick(0.1); if (i++ % 20 === 0) act();
    maxCs = Math.max(maxCs, sim.cs.length);
    for (const o of sim.out.splice(0)) { if (o.type === 'event') sim.choose(o.e, Math.floor(rng() * o.e.c.filter(c => !c.cond || c.cond(s)).length)); if (o.type === 'dayEnd') { daily.push(o.inc); lost.push(o.lost / Math.max(1, o.lost + o.cups)); } }
    assert(Number.isFinite(s.money) && Number.isFinite(s.stars) && Number.isFinite(s.fame), 'ค่าเพี้ยน');
    assert(sim.taken.size <= sim.seatList().length, 'ที่นั่งรั่ว');
  }
  return { log, s, daily, lost, maxCs };
}
if (!isMainThread) { parentPort.postMessage(workerData.map(j => { return { ...j, ...play(j.seed, j.skill) }; })); process.exit(); }

const N = +process.argv[2] || 12, med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const jobs = [2, 1, 0].flatMap(skill => Array.from({ length: N }, (_, i) => ({ skill, seed: i * 77 + 5 })));
const W = Math.min(jobs.length, Math.max(1, availableParallelism() - 2));
const all = (await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, i) => i % W === w) }).on('message', ok).on('error', no))))).flat();
const out = {};
for (const [skill, name] of [[0, 'ไม่ทำอะไร'], [1, 'เล่นธรรมดา'], [2, 'เล่นตั้งใจ']]) {
  const g = all.filter(x => x.skill === skill); out[skill] = g;
  console.log(`\n== ${name} == ชนะ ${g.filter(x => x.s.owned).length}/${N} · เจ๊ง ${g.filter(x => x.s.over).length}/${N}`);
  const keys = [...new Set(g.flatMap(x => Object.keys(x.log)))];
  console.log(keys.map(k => `${k}: วัน ${med(g.map(x => x.log[k] ?? 999))}`).join(' · '));
  console.log('รายได้/วัน', [1, 3, 7, 14, 21, 30, 40, 50, 60].map(d => `ว${d}=${med(g.map(x => Math.round(x.daily[d - 1] ?? -1)))}`).join(' '));
  console.log('เดินหนี %', [3, 7, 14, 21, 30, 40, 50].map(d => `ว${d}=${med(g.map(x => Math.round((x.lost[d - 1] ?? 0) * 100)))}`).join(' '));
  console.log('ดาว', med(g.map(x => x.s.stars)).toFixed(2), 'ชื่อเสียง', med(g.map(x => x.s.fame)).toFixed(0), 'ยืมแม่', med(g.map(x => x.s.loans)), 'คนพร้อมกันสูงสุด', Math.max(...g.map(x => x.maxCs)), 'ลูกค้าประจำ', med(g.map(x => Object.keys(x.s.regs).length)), 'ตำนาน', med(g.map(x => Object.keys(x.s.legends).length)));
  if (skill) console.log('บ่นมากสุด', Object.entries(g[0].s.lastTally).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x.join('×')).join(' '));
}
if (!process.argv.includes('--tune')) {
  const win = g => med(g.map(x => x.log['ซื้อตึก'] ?? 999));
  assert(med(out[1].map(x => x.log['ห้องแรก'] ?? 999)) <= 4, 'ห้องแรกช้าไป');
  assert(win(out[2]) >= 35 && win(out[2]) <= 80, 'จบเกมเร็ว/ช้าไป: ' + win(out[2]));
  assert(win(out[2]) <= win(out[1]), 'เล่นตั้งใจต้องไม่แพ้เล่นธรรมดา');
  assert(out[1].filter(x => x.s.over).length <= N / 4, 'เล่นธรรมดาเจ๊งบ่อยไป');
  console.log('\nผ่านทุกข้อ');
}
