// บอทเล่นเกมทั้งเกมเพื่อเช็คสมดุลและจับบั๊กในซิม: node test/balance.mjs [จำนวนเกม] | ร้านรุ่นถัดไปทุกซอยจนซื้อตึก: เติม --soi
import assert from 'node:assert/strict';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { Sim, newState, setRng, staffCap, menuCap, rentOf, floorCost, here, neighbors, heir, deedOf } from '../js/sim.js';
import { ROOMS, RECIPES, BASES, ADDS, FLOOR_COST, DEED, GEO, TYPES, REGS, EVENTS, SAY, WHY, FIX, DUDS, SOIS, BRANCH_COST, BEACH_ADDS, MGR_FEE, PRICE_STEPS, LINE } from '../js/data.js';
import { RIVALS, CUP_FEE, PREP_COST } from '../js/cup.js';

// ── ข้อมูลอ้างอิงกันถูกต้อง ──
const mixes = Object.values(RECIPES).map(r => r.mix);
assert.equal(new Set(mixes).size, mixes.length, 'สูตรผสมซ้ำกัน');
for (const m of [...mixes, ...Object.keys(DUDS)]) { const [b, a] = m.split('+'); assert(BASES[b] && ADDS[a], m); }
for (const m of Object.keys(DUDS)) assert(!mixes.includes(m), `${m} เป็นทั้งสูตรและของพลาด`);
for (const g of Object.values(REGS)) assert(RECIPES[g.fav] && TYPES[g.type] && g.ch.length === 3, g.n);
for (const k of Object.keys(SAY)) assert(WHY[k] && FIX[k], k);
for (const e of EVENTS) for (const c of e.c) assert(c.do && c.r && (!c.p || c.alt?.r), e.id);
for (const [k, r] of Object.entries(ROOMS)) if (r.seats) assert(r.pos.length >= r.seats[2] && r.comfort.length === 3, k);

const mul = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SEA = ['shower', 'hammock', 'toilet', 'deck', 'grill', 'hammock', 'surf', 'deck', 'deck', 'bakery', 'hammock', 'deck', 'seats', 'deck'];
const PLAN = ['toilet', 'seats', 'bakery', 'work', 'seats', 'photo', 'cat', 'garden', 'seats', 'roast', 'stage', 'garden', 'work', 'cat'];

// บอทแก้คิวตามคำบ่น: ซื้อเมื่อคิวล้นถูกบ่นมากสุดและเงินเหลือพอ เริ่มจากของที่ถูกกว่า (ซื้อตั้งแต่ยังบ่นน้อยทำให้เจ๊งบ่อยขึ้นเท่าตัว)
function queueBot(sim, keep) {
  const s = sim.s; if (process.env.NOLINE || (s.tally.line || 0) < Math.max(8, ...Object.values(s.tally))) return;
  const k = Object.keys(LINE).filter(k => s.line[k] < 2).sort((a, b) => LINE[a].cost[s.line[a]] - LINE[b].cost[s.line[b]])[0]; if (k && s.money > keep + LINE[k].cost[s.line[k]]) sim.improve(k);
}
// บอทชิงถ้วย: อ่านโจทย์แล้วปรับร้าน แพ้แล้วลงแรงเพิ่ม (care = จำนวนครั้งที่แพ้คู่นี้ + ความตั้งใจ)
function cupBot(sim, skill) {
  const s = sim.s, u = s.cup, D = RIVALS[u.k]; if (sim.night) return;
  if (u.on) { if (D.both && s.clock > 19.5 && s.day === u.on.from + 1 && !u.on.moved) { u.on.moved = 1; sim.travel(); } return; }
  if (u.tk !== u.k) { u.tk = u.k; u.lost0 = u.lost; } const care = u.lost - u.lost0 + skill - 1;
  if (s.loc !== 'beach' && !D.both) { sim.travel(); return; }
  queueBot(sim, CUP_FEE + 2000);
  while (s.staff.length < staffCap(s) && s.cands.length) sim.hire(s.cands[0].id); for (const w of s.staff) if (w.mood < 40) sim.treat(w.id);
  if (D.id === 'secret') for (const m of Object.values(RECIPES).filter(r => r.tags.includes('weird')).map(r => r.mix).slice(0, 4 + care * 2)) if (!s.tried[m]) sim.mix(...m.split('+'));
  if (D.id === 'white' && care > 0 && !u.fixed) {
    u.fixed = 1; for (const [key, r] of Object.entries(s.rooms)) if (['grill', 'toilet'].includes(r.k)) sim.sell(key);
    const free = []; for (let f = 0; f < s.floors; f++) for (let c = 0; c < GEO.COLS; c++) if (!s.rooms[`${f},${c}`]) free.push(`${f},${c}`);
    const near = key => neighbors(key).filter(n => ROOMS[s.rooms[n]?.k]?.seats).length; free.sort((a, b) => near(a) - near(b)); if (free.length) { sim.build(free[0], 'toilet'); for (const key of free.slice(1)) sim.build(key, neighbors(key).includes(free[0]) ? 'bakery' : 'seats'); }
  }
  const val = { quick: k => RECIPES[k].p, secret: k => RECIPES[k].tags.includes('weird') ? 999 : RECIPES[k].p }[D.id] || (k => RECIPES[k].tags.includes('weird') ? 0 : RECIPES[k].p);
  s.menu = [...s.known].sort((a, b) => val(b) - val(a)).slice(0, menuCap(s)); s.price = {}; if (D.id === 'quick') for (const k of s.menu) s.price[k] = Math.min(PRICE_STEPS.length - 1, 2 + care);
  sim.startDuel(care > 0 && s.money > CUP_FEE + PREP_COST * 2 + 4000 ? ['flow', 'happy'] : []);
}
const GIFT = [['rec', 'salteggcoffee'], ['staff', 'w1'], ['reg', 'tong'], ['reg', 'chart']];
function second(soi, seed, clan) { // ร้านรุ่นถัดไป พาของไปหนึ่งอย่างสลับกันไป
  const s = newState('แม่'); Object.assign(s, { money: 200000, cup: { champ: 1 }, clan: Object.fromEntries(clan.map(k => [k, 50])), sold: { salteggcoffee: 200 }, regs: { tong: { h: 12, ch: 3 }, chart: { h: 12, ch: 3 } }, staff: [{ id: 'w1', name: 'ฝัน', tr: 'chill', brew: 1.3, charm: .2, wage: 180, mood: 80, lv: 4, cups: 500, look: s.owner }], did: {}, park: { staff: [] } });
  return heir(s, soi, GIFT[seed % 4], 'บอท');
}
function play(seed, skill, soi, clan = [], maxDay = 220) {
  let deed; const rng = mul(seed); setRng(rng); const sim = new Sim(soi ? second(soi, seed, clan) : newState('บอท')), s = sim.s, log = {}; let maxCs = 0;
  const mark = k => { log[k] ??= s.day; };
  const act = () => {
    if (s.qready) sim.claim();
    if (skill === 0) return; // บอทไม่ทำอะไรเลย
    if (s.cup) return cupBot(sim, skill);
    if (s.owned && !s.park && s.money > BRANCH_COST + 1500) { sim.openBranch(); mark('เปิดสาขาหาด'); return; }
    if (skill > 1 && s.park && !sim.night && s.clock > 19.5 && (s.loc === 'soi' || s.park.away >= 9)) { sim.travel(); return; }
    const sea = s.loc === 'beach', plan = sea ? SEA : PLAN, boss = process.env.MGR ?? ['tidy', 'chat', 'calm'][seed % 3];
    if (boss && sea && !s.mgrs.soi && s.money > MGR_FEE + 1500 && sim.hireManager(boss, 'soi')) mark('จ้างผู้จัดการ');
    if (sea && s.money > 2000 && rng() < 0.2 && s.known.filter(k => RECIPES[k].at).length < 6) { sim.mix(Object.keys(BASES)[Math.floor(rng() * 4)], BEACH_ADDS[Math.floor(rng() * 3)]); s.menu = [...s.known].sort((x, y) => RECIPES[y].p - RECIPES[x].p).filter(k => !RECIPES[k].tags.includes('weird')).slice(0, menuCap(s)); }
    const keep = (rentOf(s) + (s.park ? rentOf({ ...s, ...s.park }) : 0)) * (s.day % 7 > 3 ? 1 : 0.4) + 300;
    if (s.money > keep + 200 && s.known.length < 14 && rng() < 0.4) { const b = Object.keys(BASES)[Math.floor(rng() * 4)], a = Object.keys(ADDS)[Math.floor(rng() * 13)]; sim.mix(b, a); if (s.known.length > menuCap(s)) { s.menu = [...s.known].sort((x, y) => RECIPES[y].p - RECIPES[x].p).filter(k => !RECIPES[k].tags.includes('weird')).slice(0, menuCap(s)); } }
    if (s.staff.length < Math.min(staffCap(s), 1 + Math.floor(s.fame / 18)) && s.money > keep + 600 && s.cands.length) { sim.hire([...s.cands].sort((a, b) => b.brew - a.brew)[0].id); mark('จ้างคนแรก'); }
    for (const w of s.staff) if (w.mood < 30 && s.money > keep) w.rest = true;
    const slots = []; for (let f = 0; f < s.floors; f++) for (let c = 0; c < GEO.COLS; c++) if (!s.rooms[`${f},${c}`]) slots.push(`${f},${c}`);
    const built = Object.keys(s.rooms).length - 2;
    if (s.rooms['0,0'].lv < 3 && s.staff.length >= s.rooms['0,0'].lv && s.money > keep + ROOMS.counter.cost[s.rooms['0,0'].lv]) { sim.upgrade('0,0'); mark((sea ? 'หาดเคาน์เตอร์ Lv' : 'เคาน์เตอร์ Lv') + s.rooms['0,0'].lv); }
    if (slots.length && built < plan.length) { const k = plan[built], slot = slots.find(x => sim.canBuild(x, k)) || null; if (slot && s.money > keep + ROOMS[k].cost[0]) { sim.build(slot, k); mark('ห้องแรก'); if (built + 3 === 9) mark(sea ? 'หาด 9 ห้อง' : '9 ห้อง'); } else if (!slot && s.money > keep + 900) sim.build(slots[0], 'seats'); }
    queueBot(sim, keep);
    if (slots.length < 1 && s.floors < 4 && s.money > keep + floorCost(s)) { sim.addFloor(); mark((sea ? 'หาดชั้น ' : 'ชั้น ') + s.floors); }
    if (!s.owned) if (built >= PLAN.length || (built > 9 && s.day > 50)) { if (s.money > deedOf(s) + keep) { sim.buyDeed(); mark('ซื้อตึก'); } }
    if (skill > 1 && soi === 'gold') for (const k of s.menu) s.price[k] = 2; // ซอยค่าเช่าโหด: คนตั้งใจอ่านกติกาแล้วตั้งแพง
    if (skill > 1) { for (const c of sim.cs) if (rng() < 0.3) sim.smile(c.id); for (const k of [...sim.dirty.keys()]) if (rng() < 0.5) sim.wipe(k); const p = s.feed.find(x => x.why && !x.re); if (p) sim.reply(p.id, ['sorry', 'sassy', 'coupon'][Math.floor(rng() * 3)]); }
  };
  let i = 0; const evs = []; const daily = [], lost = [], sea = [], duels = [];
  while (s.day <= maxDay && !s.over && !s.cup?.champ && !(soi && s.owned)) {
    sim.tick(0.1); if (i++ % 20 === 0) act();
    maxCs = Math.max(maxCs, sim.cs.length);
    for (const o of sim.out.splice(0)) { if (o.type === 'event') evs.push(o.e.id); if (o.type === 'event') sim.choose(o.e, Math.floor(rng() * o.e.c.filter(c => !c.cond || c.cond(s)).length)); if (o.type === 'dayEnd') { if (s.saved) continue; if (o.loc === 'beach') sea.push({ inc: o.inc, net: o.inc - o.cost, lost: o.lost / Math.max(1, o.lost + o.cups), branch: o.branch, signs: s.signs, w: (o.day - 1) % 7 >= 5 }); else if (!s.park) { daily.push(o.inc); lost.push(o.lost / Math.max(1, o.lost + o.cups)); } }
      if (o.type === 'win') deed = structuredClone({ stars: s.stars, fame: s.fame, loans: s.loans, regs: s.regs, legends: s.legends, lastTally: s.lastTally }); if (o.type === 'saved') { mark('รักษาหาดได้'); log.rich = Math.round(s.money); } if (o.type === 'duel') { duels.push([o.k, +o.win, Math.round(o.mine / o.goal * 100)]); if (o.champ) mark('ได้ถ้วย'); } }
    assert(Number.isFinite(s.money) && Number.isFinite(s.stars) && Number.isFinite(s.fame), 'ค่าเพี้ยน');
    assert(sim.taken.size <= sim.seatList().length, 'ที่นั่งรั่ว');
  }
  return { log, evs, s: JSON.parse(JSON.stringify(s)), at: deed || s, daily, lost, maxCs, sea, duels };
}
if (!isMainThread) { parentPort.postMessage(workerData.map(j => { return { ...j, ...play(j.seed, j.skill, j.soi, j.clan, j.soi && 130) }; })); process.exit(); }

const N = +process.argv[2] || 12, med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const GEN = process.argv.includes('--soi') ? Object.keys(SOIS).flatMap(soi => [[], Object.keys(SOIS).filter(k => k !== soi)].map(clan => ({ soi, clan }))) : null;
const jobs = GEN ? Array.from({ length: N }, (_, i) => GEN.flatMap(g => [2, 1, 0].map(skill => ({ ...g, skill, seed: i * 77 + 5 })))).flat() : [2, 1, 0].flatMap(skill => Array.from({ length: N }, (_, i) => ({ skill, seed: i * 77 + 5 })));
const W = Math.min(jobs.length, Math.max(1, availableParallelism() - 2));
const all = (await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: jobs.filter((_, i) => i % W === w) }).on('message', ok).on('error', no))))).flat();
if (GEN) { // ตาราง: รุ่นสอง (ยังไม่มีตรา) กับรุ่นสุดท้าย (มีตราอีกสามซอย)
  for (const { soi, clan } of GEN) for (const k of [0, 1, 2]) {
    const g = all.filter(x => x.soi === soi && x.clan.length === clan.length && x.skill === k), won = g.filter(x => x.s.owned), over = g.filter(x => x.s.over), t = {}; for (const x of g) for (const [a, n] of Object.entries(x.s.lastTally)) t[a] = (t[a] || 0) + n; const sum = Object.values(t).reduce((a, b) => a + b, 0) || 1;
    console.log(SOIS[soi].n.padEnd(12), clan.length ? 'รุ่นท้าย' : 'รุ่นสอง ', ['ไม่ทำอะไร', 'ธรรมดา   ', 'ตั้งใจ    '][k], `ซื้อตึก ${won.length}/${g.length} วัน ${med(g.map(x => x.log['ซื้อตึก'] ?? 999))} · เจ๊ง ${over.length} · ยืม ${med(g.map(x => x.s.loans))} · ดาว ${med(g.map(x => x.at.stars)).toFixed(1)} · บ่น ${Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([a, n]) => a + Math.round(n / sum * 100)).join(' ')}`);
    if (k === 2 && !process.argv.includes('--tune')) assert(won.length >= g.length * 0.8 && med(g.map(x => x.log['ซื้อตึก'] ?? 999)) >= 30 && med(g.map(x => x.log['ซื้อตึก'] ?? 999)) <= 85, `${soi} ยาก/ง่ายไป`);
  }
  process.exit();
}
const out = {};
for (const [skill, name] of [[0, 'ไม่ทำอะไร'], [1, 'เล่นธรรมดา'], [2, 'เล่นตั้งใจ']]) {
  const g = all.filter(x => x.skill === skill); out[skill] = g;
  console.log(`\n== ${name} == ชนะ ${g.filter(x => x.s.owned).length}/${N} · เจ๊ง ${g.filter(x => x.s.over).length}/${N}`);
  const keys = [...new Set(g.flatMap(x => Object.keys(x.log)))].filter(k => k !== 'rich');
  console.log(keys.map(k => `${k}: วัน ${med(g.map(x => x.log[k] ?? 999))}`).join(' · '));
  console.log('รายได้/วัน', [1, 3, 7, 14, 21, 30, 40, 50, 60].map(d => `ว${d}=${med(g.map(x => Math.round(x.daily[d - 1] ?? -1)))}`).join(' '));
  console.log('เดินหนี %', [3, 7, 14, 21, 30, 40, 50].map(d => `ว${d}=${med(g.map(x => Math.round((x.lost[d - 1] ?? 0) * 100)))}`).join(' '));
  console.log('ดาว', med(g.map(x => x.at.stars)).toFixed(2), 'ชื่อเสียง', med(g.map(x => x.at.fame)).toFixed(0), 'ยืมแม่', med(g.map(x => x.at.loans)), 'คนพร้อมกันสูงสุด', Math.max(...g.map(x => x.maxCs)), 'ลูกค้าประจำ', med(g.map(x => Object.keys(x.at.regs).length)), 'ตำนาน', med(g.map(x => Object.keys(x.at.legends).length)));
  if (skill) console.log('บ่นมากสุด', Object.entries(g[0].at.lastTally).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x.join('×')).join(' '));
  if (skill) {
    const d = x => x.log['รักษาหาดได้'] - x.log['เปิดสาขาหาด'], q = f => [2, 6, 10, 15, 20, 25, 30, 40].map(i => `ว${i}=${med(g.filter(x => x.sea[i - 1]).map(x => Math.round(f(x.sea[i - 1]))).concat(g.some(x => x.sea[i - 1]) ? [] : [-1]))}`).join(' ');
    console.log(`หาด: รักษาได้ ${g.filter(x => x.s.saved).length}/${g.filter(x => x.log['เปิดสาขาหาด']).length} ใช้ ${med(g.filter(x => x.s.saved).map(d).concat(g.some(x => x.s.saved) ? [] : [999]))} วัน หลังซื้อตึก ${med(g.filter(x => x.log['เปิดสาขาหาด']).map(x => x.log['เปิดสาขาหาด'] - x.log['ซื้อตึก']))} วันถึงเปิด`);
    console.log('  รายได้', q(x => x.inc), '\n  กำไร', q(x => x.net), '\n  เงินจากซอย', q(x => x.branch), '\n  ลายเซ็น', q(x => x.signs), '\n  เดินหนี%', q(x => x.lost * 100));
    console.log('  ดาว', med(g.map(x => x.s.stars)).toFixed(2), 'ชื่อเสียง', med(g.map(x => x.s.fame)).toFixed(0), 'ประจำ', med(g.map(x => Object.keys(x.s.regs).length)), 'เงิน', med(g.map(x => x.log.rich ?? 0)), 'ห้อง', med(g.map(x => Object.keys(x.s.rooms).length)), 'บ่น', Object.entries(Object.keys(g[0].s.tally).length ? g[0].s.tally : g[0].s.lastTally).sort((a, b) => b[1] - a[1]).slice(0, 7).map(x => x.join('×')).join(' '));
    const c = g.filter(x => x.s.saved), up = c.filter(x => x.s.cup?.champ);
    console.log(`ถ้วย: ได้ ${up.length}/${c.length} ใช้ ${med(up.map(x => x.log['ได้ถ้วย'] - x.log['รักษาหาดได้']))} วัน เงินเหลือ ${med(up.map(x => Math.round(x.s.money)))} · ` + RIVALS.map((D, k) => { const d = c.flatMap(x => x.duels.filter(q => q[0] === k)), first = c.map(x => x.duels.find(q => q[0] === k)).filter(Boolean); return `${D.n} ชนะครั้งแรก ${Math.round(first.filter(q => q[1]).length / first.length * 100)}% รวม ${d.length} นัด แต้ม ${med(first.map(q => q[2]))}%`; }).join(' · '));
  }
}
if (!process.argv.includes('--tune')) {
  const win = g => med(g.map(x => x.log['ซื้อตึก'] ?? 999));
  assert(med(out[1].map(x => x.log['ห้องแรก'] ?? 999)) <= 4, 'ห้องแรกช้าไป');
  assert(win(out[2]) >= 35 && win(out[2]) <= 80, 'จบเกมเร็ว/ช้าไป: ' + win(out[2]));
  assert(win(out[2]) <= win(out[1]), 'เล่นตั้งใจต้องไม่แพ้เล่นธรรมดา');
  assert(out[1].filter(x => x.s.over).length <= N / 4, 'เล่นธรรมดาเจ๊งบ่อยไป');
  const sea = g => { const o = g.filter(x => x.log['เปิดสาขาหาด']), w = o.filter(x => x.s.saved).map(x => x.log['รักษาหาดได้'] - x.log['เปิดสาขาหาด']); return { open: o.length, won: w.length, days: med(w) }; };
  for (const k of [1, 2]) { const q = sea(out[k]); assert(q.won >= q.open * 0.9 && q.days >= 18 && q.days <= 45, 'สาขาหาดยาก/ง่ายไป ' + JSON.stringify(q)); }
  const we = all.flatMap(x => x.sea.flatMap((d, i) => i > 7 && d.w && !x.sea[i - 1].w ? d.inc / med(x.sea.slice(i - 5, i).map(q => q.inc)) : [])); assert(we.length > N && med(we) > 1.2, 'วันหยุดที่หาดต้องขายดีกว่าวันธรรมดา: ' + med(we));
  for (const k of [1, 2]) { const c = out[k].filter(x => x.s.saved), up = c.filter(x => x.s.cup?.champ), d = med(up.map(x => x.log['ได้ถ้วย'] - x.log['รักษาหาดได้'])); assert(up.length >= c.length * 0.85 && d >= 15 && d <= 50, `ถ้วยยาก/ง่ายไป ${up.length}/${c.length} ${d} วัน`); }
  console.log('\nผ่านทุกข้อ');
}
