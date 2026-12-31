// ร้านรุ่นถัดไป: ร้านเดิมไม่หาย พาไปได้อย่างเดียว กติกาแต่ละซอยมีผลจริง และเรื่องป่วนไม่ซ้ำ
import assert from 'node:assert/strict';
import { Sim, newState, heir, visit, fall, canPass, freeSois, deedOf, mod, rentOf, priceOf, here, questsOf } from '../js/sim.js';
import { SOIS, HEIR_COST, EVENTS, REGS, RECIPES, eventOf, agoOf, placeOf } from '../js/data.js';
import { encode, decode } from '../js/save.js';

const json = v => JSON.parse(JSON.stringify(v)), ids = Object.keys(SOIS);
const old = () => { const s = newState('ร้านแม่'); Object.assign(s, { money: 200000, day: 100, owned: true, cup: { k: 0, season: 2, champ: 1, lost: 0, run: 0, prac: {}, on: null }, did: { mom: [0, 5], free: [1, 9], free3: [1, 24] }, legends: { first: 1 } });
  s.known.push('mocha', 'salteggcoffee'); s.sold.mocha = 170; s.regs = { tong: { h: 12, ch: 3 }, jaew: { h: 3, ch: 1 } }; s.staff = [{ ...s.cands[0], id: 'w7', name: 'ฝัน', tr: 'chill', brew: 1.3, charm: .1, wage: 200, mood: 40, lv: 5, cups: 9, look: s.owner }]; return new Sim(s).snapshot(); };
const fire = sim => { sim.out.length = 0; sim.fireEvent(); return sim.out.find(o => o.type === 'event')?.e; };

// ร้านเดิมอยู่ครบทุกอย่าง ต่างแค่เงินค่าเซ้ง และกลับไปได้
const a = json(old()), b = json(heir(a, 'rain', ['rec', 'mocha'], 'รุ่นสอง'));
assert.equal(b.past.length, 1); assert.deepEqual(b.past[0], { ...a, money: a.money - HEIR_COST });
assert(b.soi === 'rain' && b.gen === 2 && b.day === 1 && b.money === 3000 && !b.owned && !b.cup && placeOf(b) === SOIS.rain.n);
{ const sim = new Sim(json(b)); for (let i = 0; i < 4000; i++) sim.tick(.1); const home = visit(json(sim.snapshot()), 0); assert(home.shop === 'ร้านแม่' && home.day === 100 && home.money === a.money - HEIR_COST && home.past[0].soi === 'rain' && home.past[0].day === sim.s.day);
  for (const k of ['rooms', 'staff', 'regs', 'sold', 'cup', 'did', 'known']) assert.deepEqual(home[k], a[k], k); assert.equal(visit(json(home), 0).soi, 'rain'); }

// พาไปได้อย่างเดียว
assert(b.known.includes('mocha') && b.sold.mocha === 170 && !b.staff.length && !Object.keys(b.regs).length && !b.known.includes('salteggcoffee'));
{ const c = json(heir(a, 'gold', ['staff', 'w7'], 'x')); assert(c.staff.length === 1 && c.staff[0].lv === 5 && !c.past[0].staff.length && !c.known.includes('mocha')); }
{ const c = json(heir(a, 'gold', ['reg', 'tong'], 'x')), seen = new Set(); assert(c.regs.tong.ch === 3 && c.past[0].regs.tong); for (let n = 0; n < 60; n++) for (const q of new Sim(json(c)).sched) if (q.reg) seen.add(q.reg); assert(seen.has('tong') && !seen.has('jaew') && [...seen].every(k => k === 'tong' || REGS[k].soi === 'gold'), [...seen].join()); }

// เจ๊งแล้วได้ร้านเดิมคืน พนักงานที่พาไปกลับมาด้วย และซอยนั้นเปิดใหม่ได้
{ const c = json(heir(a, 'gold', ['staff', 'w7'], 'x')); c.over = true; c.did = { goldart: [0, 3] }; const h = fall(json(c)); assert(h.shop === 'ร้านแม่' && !h.over && !h.past.length && h.staff[0].name === 'ฝัน' && h.staff[0].id !== 'w0' && h.was.goldart === 0 && freeSois(h).includes('gold')); new Sim(h).tick(.1); }

// กติกา: ร้านแรกไม่มีผลอะไรเลย ซอยใหม่กับตรามีผลจริง
for (const k of ['rent', 'crowd', 'price', 'cheap', 'wet', 'stay', 'pat', 'fade', 'fame', 'brew', 'cost']) assert.equal(mod(newState('x'), k), 1, k); assert.equal(mod(newState('x'), 'score'), 0);
const base = newState('x'), at = (soi, o) => ({ ...newState('x'), soi, clan: {}, ...o });
assert(rentOf(at('gold')) > rentOf(base) * 1.3 && priceOf(at('dorm'), 'thaitea') < priceOf(base, 'thaitea') && mod(at('rival', { stars: 4.6 }), 'crowd') > 1.1 && mod(at('rival', { stars: 3 }), 'crowd') === 0.7);
{ let wet = 0; for (let n = 0; n < 200; n++) { const s = at('rain', { cands: base.cands }); const sim = new Sim(s); sim.startDay(); wet += s.weather === 'rain'; } assert(wet > 130 && wet < 190, `ฝนตก ${wet}/200`); }
assert(rentOf({ ...newState('x'), clan: { gold: 9 } }) < rentOf(base)); for (const k in REGS) if (REGS[k].soi) assert(REGS[k].gain && Object.keys(REGS[k].gain).every(m => mod(at(REGS[k].soi, { regs: { [k]: { h: 12, ch: 3 } } }), m) !== mod(at(REGS[k].soi), m)), k);

// ส่งต่อได้เมื่อไหร่ และซื้อตึกแล้วได้ตรา
assert(!canPass(newState('x')) && canPass(a) && !canPass(b) && !freeSois(b).includes('rain') && freeSois(b).length === 3);
{ const sim = new Sim(json(b)); sim.s.money = 1e6; assert(sim.buyDeed() && sim.s.clan.rain && canPass(sim.s) && !sim.openBranch()); sim.checkGoals(); assert(sim.s.legends.heir && sim.s.legends.markrain); const c = heir(json(sim.snapshot()), 'gold', ['rec', 'mocha'], 'y'); assert(c.past.length === 2 && c.gen === 3 && !c.past[1].past && deedOf(c) > deedOf(b) && deedOf(sim.s) === deedOf(b)); }
for (const k of ids) { const s = at(k), q = questsOf(s); assert(q.length >= 5 && q.every(x => Number.isFinite(x.v(new Sim(s).s)) && x.v(s) < x.n), k); }

// เรื่องป่วน: ของซอยนี้มาก่อน ไม่มีของซอยอื่นหรือของหาด เรื่องที่ร้านก่อนเคยเจอมาทีหลังสุดและบอกว่าเคยเลือกอะไร
for (const soi of ids) {
  const st = heir(json(a), soi, ['rec', 'mocha'], 'z'), sim = new Sim(st), s = sim.s, list = []; s.weather = 'sun'; const own = EVENTS.filter(e => e.soi === soi && !e.of && (!e.cond || e.cond(s))).length; s.staff.push(...s.cands.splice(0, 2)); let old = 0;
  for (s.day = 8; s.day < 150; s.day++) { s.money = 9e4; const last = s.lastEvent, e = fire(sim); if (!e) continue; assert(here(s, e) && (!e.soi || e.soi === soi) && e.at !== 'beach', e.id); if (!e.of) { const again = s.was[e.id] !== undefined || s.did[e.id]; assert(s.day - last >= (again ? 6 : 3), `${e.id} ถี่ไป`); if (again) old++; else assert(!old, `${e.id} เรื่องใหม่มาหลังเรื่องซ้ำ`); } if (['mom', 'free'].includes(e.id) && !s.did[e.id]) assert.equal(agoOf(s, e.id), eventOf(e.id).c[a.did[e.id][0]].t.replace(/[“”]/g, '')); list.push(e); sim.choose(e, e.c.findIndex(c => !c.cond || c.cond(s))); }
  assert(list.filter(e => !e.of).slice(0, own).every(e => e.soi === soi), `${soi}: เรื่องของซอยต้องมาก่อน`); assert(!list.some(e => e.id === 'free3'), 'ตอนต่อที่เคยเจอแล้วต้องไม่มาซ้ำ');
}

// รหัสเซฟเก็บครบทุกร้าน และไม่รับข้อมูลเพี้ยน
{ const c = json(heir(b, 'gold', ['rec', 'mocha'], 'รุ่นสาม')), r = await decode(await encode(c)); assert.deepEqual(json(r).past.map(q => [q.shop, q.day, q.money]), c.past.map(q => [q.shop, q.day, q.money])); assert(r.past.length === 2 && r.soi === 'gold');
  for (const bad of [{ soi: 'mars' }, { clan: { mars: 1 } }, { clan: { gold: 'x' } }, { was: { nope: 0 } }, { was: { mom: 99 } }, { soi: 'rain' }, { past: [{ ...c.past[0], rooms: {} }] }, { past: [{ ...c.past[0], past: [] }] }]) await assert.rejects(async () => decode(await encode({ ...c, ...bad })), JSON.stringify(bad).slice(0, 60)); }
// ฉากของแต่ละซอยวาดได้ทุกเฟรม ไม่มีรัศมีติดลบ (canvas จริงจะหยุดทั้งเกม) และภาพไม่ซ้ำกัน
{ let log = ''; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({ width: t.length * 9 }) : (...a) => { const r = { ellipse: [a[2], a[3]], arc: [a[2]], roundRect: [a[4] || 0] }[k] || []; assert(r.every(v => v >= 0) && a.every(v => typeof v !== 'number' || Number.isFinite(v)), `${k} ${a}`); log += k + a.filter(v => typeof v !== 'object').join(); }, set: (o, k, v) => { o[k] = v; return true; } });
  globalThis.Path2D = function (d) { assert(!/NaN|undefined/.test(d), d); }; const { ground, corner } = await import('../js/soi-art.js'), look = new Set();
  for (const k of ids) { for (let t = 0; t < 40; t += .37) { ground(g, k, t); corner(g, k, t); } look.add(log); assert(log.length > 500, k); log = ''; } assert.equal(look.size, ids.length); }
console.log(`ร้านรุ่นถัดไป ผ่านทุกข้อ (${ids.length} ซอย ${Object.values(REGS).filter(g => g.soi).length} ลูกค้าประจำ ${EVENTS.filter(e => e.soi).length} เรื่อง)`);
