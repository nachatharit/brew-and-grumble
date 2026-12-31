// ตรรกะเกมล้วน ไม่แตะ DOM รันใน node ได้ (ดู test/balance.mjs)
import { GEO, DAY_LEN, OPEN, CLOSE, NIGHT, SEASONS, RECIPES, DUDS, DUD_ANY, RESEARCH, PRICE_STEPS, ROOMS, FLOOR_COST, DEED, LINE, FIX, TYPES, SAY, PRAISE, REPLY_RES, STAFF_NAMES, TRAITS, HEARTS, REGS, BUFFS, EVENTS, eventOf, QUESTS, LEGENDS, BEACH_QUESTS, BRANCH_COST, SIGN_GOAL, MGR_FEE, MANAGERS, BEACH_FLOOR, BEACH_HAIR, BEACH_ACC } from './data.js';
import { RIVALS, CUP_FEE, PREP_COST, JURY, HALF, HARDER } from './cup.js';
import { DECO } from './deco.js';
import { SOIS, HEIR_COST } from './soi.js';

let R = Math.random;
export const setRng = f => { R = f; };
export const rand = (a, b) => a + R() * (b - a);
export const pick = a => a[Math.floor(R() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const weighted = (items, w) => { let sum = 0; const ws = items.map(i => { const x = Math.max(0, w(i)); sum += x; return x; }); let r = R() * sum; for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; };
export const roomX = c => GEO.STAIR + c * (GEO.RW + GEO.WALL);

const SKIN = 4, HC = ['#2d2430', '#4b3a3a', '#6b3f2a', '#2d2430', '#8a5a3a', '#2d2430'];
const TOPS = ['#e9743a', '#4f9a6e', '#5a62b5', '#f3a0ae', '#fff3da', '#8fb04b', '#c93a4b', '#a9b0e6', '#f0b43c', '#6b7280'];
const HAIR = { auntie: [11, 2, 7, 4], rider: [9], office: [0, 1, 2, 5, 3], tourist: [8, 4, 6, 5], default: [0, 1, 2, 3, 4, 5, 6, 10], ...BEACH_HAIR };
export function makeLook(type) {
  const acc = { office: ['none', 'glasses', 'tie', 'none'], tourist: ['camera', 'shades'], creator: ['bow', 'shades', 'none'], freelance: ['headphones', 'glasses', 'none'], student: ['none', 'none', 'glasses', 'bag'], ...BEACH_ACC }[type] || ['none', 'none', 'glasses'];
  return { skin: Math.floor(R() * SKIN), hair: pick(HAIR[type] || HAIR.default), hc: pick(HC), top: type === 'rider' ? '#4f9a6e' : type === 'student' ? pick(['#fffaf0', '#fffaf0', '#8fb04b', '#a9b0e6']) : pick(TOPS), pat: pick(['', '', 'stripe', 'dots']), bot: pick(['#3b2338', '#5a62b5', '#6b4a3a', '#6b7280']), acc: pick(acc) };
}

export function newState(shop) {
  const s = {
    v: 1, shop, money: 3000, day: 1, clock: OPEN, fame: 8, stars: 3.4, floors: 1, owned: false, loans: 0, weather: 'sun',
    rooms: { '0,0': { k: 'counter', lv: 1 }, '0,1': { k: 'seats', lv: 1 } },
    known: ['americano', 'esyen', 'thaitea'], menu: ['americano', 'esyen', 'thaitea'], price: {}, sold: {}, tried: {},
    staff: [], cands: [], regs: {}, legends: {}, flags: {}, feed: [], tally: {}, lastTally: {}, buffs: [], quest: 0, replies: 0, lastEvent: 0, seen: [],
    stats: { cups: 0 }, today: { inc: 0, cost: 0, cups: 0, lost: 0 }, week: { inc: 0, cost: 0, cups: 0 }, hist: [], nextId: 1,
    owner: { skin: 0, hair: 2, hc: '#4b2a2a', top: '#fff3da', bot: '#3b2338', acc: 'apron' },
  };
  recount(s); return s;
}

/* ── ร้านรุ่นถัดไป ── ทุกร้านอยู่ในเซฟเดียวกัน: s = ร้านที่อยู่ตอนนี้, s.past = ร้านอื่นทั้งก้อน หยุดเวลารอไว้ */
const GAP = [3, 3, 6]; // ร้านรุ่นถัดไป: เรื่องป่วนต้องห่างจากเรื่องล่าสุดกี่วัน [ของซอยนี้, ยังไม่เคยเจอ, เคยเจอแล้ว]
export const canPass = s => s.soi ? !!s.clan[s.soi] : s.cup?.champ > 0;
export const freeSois = s => Object.keys(SOIS).filter(k => ![s, ...(s.past || [])].some(q => q.soi === k));
export const deedOf = s => DEED + 20000 * Object.keys(s.clan || {}).filter(k => k !== s.soi).length;
// ตรา ตำนาน และเรื่องป่วนที่เคยเจอ ใช้ร่วมกันทั้งตระกูล
function link(s, past, all = [...past, s]) {
  const join = f => Object.assign({}, ...all.map(f));
  return Object.assign(s, { past, clan: join(q => q.clan), legends: join(q => q.legends), was: join(q => ({ ...q.was, ...Object.fromEntries(Object.entries(q.did || {}).map(([k, [i]]) => [k, i])) })) });
}
// gift = ของอย่างเดียวที่ติดตัวไป: ['rec', สูตร] ['staff', พนักงาน] ['reg', ลูกค้าประจำ]
export function heir(snap, soi, gift, shop) {
  const { past = [], ...me } = structuredClone(snap), s = Object.assign(newState(shop), { soi, gen: past.length + 2, gift, owner: me.owner }), [k, id] = gift; me.money -= HEIR_COST;
  if (k === 'rec') { s.known.push(id); s.menu.push(id); s.sold[id] = me.sold[id]; }
  if (k === 'reg') s.regs[id] = me.regs[id];
  if (k === 'staff') for (const q of [me, me.park || { staff: [] }]) { const w = q.staff.find(x => x.id === id); if (w) { q.staff = q.staff.filter(x => x !== w); s.staff.push({ ...w, id: 'w0', mood: 100, rest: false, off: false }); break; } }
  return link(s, [...past, me]);
}
export function visit(snap, i) { const { past, ...me } = structuredClone(snap), [to] = past.splice(i, 1); return link(to, [...past, me]); }
export function fall(snap) { // เจ๊ง: กลับไปร้านล่าสุดที่จากมา พนักงานที่พาไปกลับมาด้วย
  const { past, ...lost } = structuredClone(snap), to = past.pop(), w = lost.staff.find(x => x.id === 'w0'); if (w && to.staff.length < staffCap(to)) to.staff.push({ ...w, id: 'w' + to.nextId++ });
  return link(to, past, [lost, ...past, to]);
}

/* ── สองสาขา: ข้อมูลเฉพาะร้านสลับกับ s.park ตอนเดินทาง ที่เหลือ (เงิน สูตร ลูกค้าประจำ) ใช้ร่วมกัน ── */
const SHOP = ['rooms', 'floors', 'fame', 'stars', 'staff', 'cands', 'menu', 'price', 'feed', 'tally', 'lastTally', 'buffs', 'replies', 'hist', 'quest', 'qready', 'seen', 'lastEvent', 'weather', 'deco', 'line'];
export const here = (s, d) => (!d.at || d.at === s.loc) && (!d.soi || d.soi === s.soi);
export const questsOf = s => s.soi ? SOIS[s.soi].quests : s.loc === 'beach' ? BEACH_QUESTS : QUESTS;
export const floorCost = s => (s.loc === 'beach' ? BEACH_FLOOR : FLOOR_COST)[s.floors];
export const bossGone = away => Math.max(0.3, 0.65 - away * 0.03); // ยิ่งเจ้าของไม่อยู่นาน สาขานั้นยิ่งส่งเงินน้อย
// เงินที่อีกสาขาส่งมาต่อคืน หักค่าจ้างผู้จัดการแล้ว m = ผู้จัดการ { id, d: ดูแลมาแล้วกี่คืน }
export function parkPay(s, m = s.mgrs[s.park?.loc]) {
  const p = s.park, M = m && MANAGERS[m.id]; if (!p) return 0; if (!p.staff.length) return -upkeep(p);
  return Math.round(p.avg * (p.avg <= 0 ? 1 : M ? M.share(m.d) : bossGone(p.away))) - (M ? M.wage : 0);
}
function beachShop(s) {
  return { loc: 'beach', away: 0, avg: 0, rooms: { '0,0': { k: 'counter', lv: 1 }, '0,1': { k: 'deck', lv: 1 } }, floors: 1, fame: 12, stars: 3.6, staff: [], cands: [], menu: [...s.known].sort((a, b) => RECIPES[b].p - RECIPES[a].p).filter(k => !RECIPES[k].tags.includes('weird')).slice(0, 4), price: {}, feed: [], tally: {}, lastTally: {}, buffs: [], replies: 0, hist: [], quest: 0, qready: false, seen: [], lastEvent: s.day, weather: 'sun', deco: {}, line: { bench: 0, scan: 0 } };
}
export const tideDay = (s, d = s.day) => s.loc === 'beach' && d % 4 === 0;
export const tideAt = s => !tideDay(s) || s.clock < 12 || s.clock > 18.5 ? 0 : Math.min(1, 1.6 * Math.sin((s.clock - 12) / 6.5 * Math.PI)); // 0 น้ำลง 1 ท่วมชั้นล่าง
export const flooded = s => tideAt(s) >= 0.9;
export function recount(s) { s.count = {}; for (const r of Object.values(s.rooms)) s.count[r.k] = (s.count[r.k] || 0) + 1; }
export const menuCap = s => 4 + (s.rooms['0,0'].lv - 1) * 2;
export const staffCap = s => 1 + s.rooms['0,0'].lv + (s.floors > 1 ? 1 : 0) + (s.floors > 2 ? 1 : 0);
// วิธีแก้คำบ่นที่ยังทำได้จริงในร้านตอนนี้ เรื่องคิวมีหลายขั้น ขั้นที่เต็มแล้วต้องไม่แนะนำซ้ำ
export function fixOf(s, k) {
  const { scan } = s.line, lv = s.rooms['0,0'].lv, next = Object.entries(LINE).filter(([i]) => s.line[i] < 2).map(([i, d]) => d.lv[s.line[i] + 1]);
  if (k === 'line') return next.length ? `ซื้อ${next.join('หรือ')} คนจะได้ไม่เห็นคิวแล้วเดินผ่าน` : 'ของแก้คิวครบแล้ว ที่เหลือคือร้านดังเกินไป ขึ้นราคาได้เลย';
  if (k === 'wait') return s.staff.length < staffCap(s) ? 'จ้างคนชงเพิ่ม' : lv < 3 ? 'อัปเคาน์เตอร์ให้ชงพร้อมกันได้มากขึ้น' : scan < 2 ? 'ติดจุดสั่งเองในหน้าต่อเติมร้าน คิวจะขยับเร็วขึ้น' : 'ทีมกับเคาน์เตอร์เต็มที่แล้ว แตะยิ้มให้คนที่รอ เขาจะใจเย็นลง';
  return FIX[k];
}
export const perk = (s, id) => s.regs[id]?.ch >= 3;
// ผลพิเศษรวม: กติกาของซอย ตราที่ตระกูลเก็บมาแล้ว และลูกค้าประจำของซอยที่เปิดใจ (score บวกกัน ที่เหลือคูณกัน)
export function mod(s, k) {
  const a = [SOIS[s.soi]?.mod[k], ...Object.keys(s.clan || {}).map(i => SOIS[i].clan[k]), ...Object.keys(s.regs).map(i => perk(s, i) && REGS[i].gain?.[k])].filter(Boolean).map(v => typeof v === 'function' ? v(s) : v);
  return k === 'score' ? a.reduce((x, v) => x + v, 0) : a.reduce((x, v) => x * v, 1);
}
export const season = s => SEASONS[Math.floor((s.day - 1) / 14) % 3];
export const dow = s => (s.day - 1) % 7;
export const mastery = (s, id) => { const n = s.sold[id] || 0; return n >= 150 ? 3 : n >= 60 ? 2 : n >= 20 ? 1 : 0; };
export const priceOf = (s, id) => Math.round(RECIPES[id].p * mod(s, 'price') * (1 + mastery(s, id) * 0.08) * PRICE_STEPS[s.price[id] ?? 1][0] / 5) * 5;
export const rentOf = s => s.loc === 'beach' ? (s.saved ? 0 : 2400 + 1500 * (s.floors - 1)) : s.owned ? 0 : Math.round((1100 + 1300 * (s.floors - 1)) * (1 + Math.min(1, Math.floor((s.day - 1) / 7) * 0.07)) * (perk(s, 'hong') ? 0.75 : 1) * mod(s, 'rent') / 10) * 10;
export const rentAll = s => rentOf(s) + (s.park ? rentOf({ ...s, ...s.park }) : 0);
export const upkeep = s => Object.values(s.rooms).reduce((a, r) => a + ROOMS[r.k].up[r.lv - 1], 0);
export const wages = s => s.staff.reduce((a, w) => a + w.wage, 0);
export const researchCost = s => perk(s, 'fern') ? RESEARCH / 2 : RESEARCH;
/* ── ถ้วยบ่นทองคำ: s.cup = { k: ถึงคู่ไหน, season, champ: ได้ถ้วยกี่ใบ, lost, run: แต้มวันนี้, prac: แต้มวันล่าสุดของแต่ละสาขา, on: การดวลที่กำลังแข่ง } ── */
export const dueling = s => !!s.cup?.on && s.day >= s.cup.on.from;
export const beaten = (s, id) => !!s.cup && (s.cup.champ > 0 || RIVALS.findIndex(r => r.id === id) < s.cup.k);
export const cupGoal = s => Math.round(RIVALS[s.cup.k].goal * (1 + (s.cup.season - 1) * HARDER));
export function duelScore(s) { // [แต้มเรา, แต้มคู่แข่งถึงตอนนี้] คู่แข่งเก็บแต้มสม่ำเสมอไปจนถึงเป้า
  const o = s.cup.on, D = RIVALS[s.cup.k], cap = D.both ? Math.ceil(o.goal * HALF) : Infinity, part = clamp((s.day - o.from + clamp((s.clock - OPEN) / (CLOSE - OPEN), 0, 1)) / D.days, 0, 1);
  return [Math.max(0, Math.min(cap, o.soi) + Math.min(cap, o.beach)), Math.round(o.goal * (dueling(s) ? part : 0))];
}
const hates = (s, T, tags) => tags.some(t => T.hates.includes(t) && !(t === 'weird' && beaten(s, 'secret')));
const buff = (s, k, d = 1) => [...new Set([...s.buffs.map(b => b.k), ...(dueling(s) ? s.cup.on.prep : [])])].reduce((a, id) => { const v = BUFFS[id][1][k]; return v === undefined ? a : k === 'score' ? a + v : a * v; }, d);
export const neighbors = key => { const [f, c] = key.split(',').map(Number); return [`${f},${c - 1}`, `${f},${c + 1}`, `${f - 1},${c}`, `${f + 1},${c}`]; };
export function vibe(s, key, k = s.rooms[key]?.k) {
  let smell = 0, noise = 0, smoke = 0;
  for (const n of neighbors(key)) { const r = s.rooms[n]; if (!r) continue; const d = ROOMS[r.k]; smell += d.smell || 0; noise += d.noise || 0; smoke += d.smoke || 0; }
  return { smell: clamp(smell, -2, 2), noise: noise + (ROOMS[k]?.noise || 0), smoke };
}

export class Sim {
  constructor(state) {
    state.loc ||= 'soi'; state.mgrs ||= {}; state.own ||= []; state.deco ||= {}; state.line ||= { bench: 0, scan: 0 }; if (state.park) { state.park.deco ||= {}; state.park.line ||= { bench: 0, scan: 0 }; } state.did ||= {}; state.due ||= {}; this.s = state; recount(state);
    this.cs = []; this.tickets = []; this.dirty = new Map(); this.taken = new Set(); this.out = []; this.sched = [];
    this.crew = []; this.night = 0; this.uid = 1;
    const { run, clock, today } = state; delete state.run;
    if (run?.night) this.startDay(); else { this.startDay(true); if (run) { Object.assign(state, { clock, today }); this.sched = run.sched; this.evAt = run.evAt; } }
    if (state.ev) this.evAt = 0;
  }
  // สถานะสำหรับเซฟ: กลับมาที่เวลาเดิมของวัน คนที่ยังรออยู่จะเดินเข้าร้านใหม่ คนที่ได้แก้วแล้วถือว่ากลับไปแล้ว
  snapshot() {
    const s = this.s, wait = this.cs.filter(c => ['in', 'queue', 'wait'].includes(c.st)).map(c => ({ at: s.clock, type: c.type, reg: c.reg, jury: c.jury }));
    return { ...s, run: { sched: [...wait, ...this.sched], evAt: this.evAt, night: this.night > 0 } };
  }
  emit(type, data = {}) { this.out.push({ type, ...data }); }
  earn(n, silent) { const s = this.s; s.money += n; s.today.inc += n; s.week.inc += n; s.stats.earned = (s.stats.earned || 0) + n; if (!silent) this.emit('coin', { n }); }
  spend(n) { this.s.money -= n; this.s.today.cost += n; this.s.week.cost += n; }
  pay(n) { if (this.s.money < n) { this.emit('toast', { t: `เงินไม่พอ ขาดอีก ${(n - this.s.money).toLocaleString()} บ.`, bad: 1 }); return false; } this.s.money -= n; return true; }

  /* ── วันใหม่ ── */
  startDay(resume) {
    const s = this.s, se = season(s), w = dow(s) >= 5;
    s.clock = OPEN; this.night = 0;
    if (!resume) s.weather = R() < (SOIS[s.soi]?.rain ?? se.rain) ? 'rain' : se.ice > 1.5 && R() < 0.35 ? 'hot' : 'sun';
    if (!s.cands.length || (!resume && s.day % 3 === 1)) this.newCands();
    this.crew = [{ id: 'me', look: s.owner, brew: 1, clean: 1, charm: 0.12, name: 'คุณ' }];
    for (const w of s.staff) {
      if (!resume) { w.off = !!w.rest || R() < (TRAITS[w.tr].leave || 0); if (w.rest) w.mood = clamp(w.mood + 35, 0, 100); else if (w.off) this.emit('toast', { t: `${w.name}ลาวันนี้ ยายป่วยอีกแล้ว` }); w.rest = false; }
      if (!w.off) this.crew.push(this.crewOf(w));
    }
    this.crew.forEach((a, i) => Object.assign(a, { x: roomX(0) + 128 + i * 17, f: 0, path: [], st: 'idle', slot: i }));
    // ตารางลูกค้าของวัน
    const starF = clamp(0.55 + (s.stars - 3) * 0.45, 0.3, 1.35);
    const sea = s.loc === 'beach', n = Math.round((16 + s.fame * 0.54) * starF * (s.weather === 'rain' ? Math.min(1, (sea ? 0.55 : 0.72) * mod(s, 'wet')) : 1) * mod(s, 'crowd') * (sea ? (w ? 1.55 : 0.8 * (perk(s, 'koi') ? 1.25 : 1)) : 1) * (perk(s, 'tong') ? 1.08 : 1) * buff(s, 'flow') * (dueling(s) ? RIVALS[s.cup.k].crowd : 1) * rand(0.9, 1.1));
    const types = Object.keys(TYPES).filter(k => here(s, TYPES[k])); this.sched = [];
    for (let i = 0; i < n; i++) {
      const type = weighted(types, k => { const T = TYPES[k]; let v = T.w * (w ? T.we || 1 : T.wd || 1) * (SOIS[s.soi]?.types[k] ?? 1); for (const [rk, d] of Object.entries(ROOMS)) if (d.draws?.includes(k) && s.count[rk]) v *= 1.45; if (k === 'student' && perk(s, 'fern')) v *= 1.4; return v; });
      const hr = weighted(TYPES[type].h, h => h[2] * (h[1] - h[0]));
      this.sched.push({ at: rand(hr[0], hr[1]), type });
    }
    for (const [id, g] of Object.entries(REGS)) if (here(s, g) && (s.gift?.[1] === id || (!s.soi || g.soi) && g.cond(s)) && R() < (s.regs[id] ? 0.62 : 0.9)) this.sched.push({ at: rand(9, 17), type: g.type, reg: id });
    if (dueling(s)) for (const at of [rand(8, 11), rand(11, 15), rand(15, 18.5)]) this.sched.push({ at, type: pick(types), jury: true });
    if (s.day === 1) for (const at of [7.02, 7.15, 7.5, 7.9]) this.sched.push({ at, type: pick(['office', 'auntie', 'student']) }); // วันแรกเปิดมาต้องมีคนเลย
    this.sched.sort((a, b) => a.at - b.at);
    this.evAt = s.day >= 2 && (s.day - s.lastEvent > 1 || R() < 0.55) ? rand(10, 17) : 99;
    s.today = { inc: 0, cost: 0, cups: 0, lost: 0 };
    if (tideDay(s)) this.emit('toast', { t: 'วันนี้น้ำขึ้นใหญ่ช่วงบ่าย โต๊ะชั้นล่างจะใช้ไม่ได้' });
    this.emit('day');
  }
  crewOf(w) { const t = TRAITS[w.tr], m = w.mood < 25 ? 0.75 : 1; return { id: w.id, name: w.name, look: w.look, brew: w.brew * (t.brew || 1) * (1 + w.lv * 0.08) * m, clean: t.clean || 1, charm: w.charm + (t.charm || 0), quality: t.quality || 0, wrong: t.wrong || 0, pat: t.pat || 1, w }; }
  newCands() { const s = this.s; const used = new Set(s.staff.map(w => w.name)); s.cands = []; while (s.cands.length < 3) { const name = pick(STAFF_NAMES.filter(n => !used.has(n))); used.add(name); const tr = pick(Object.keys(TRAITS)), brew = +rand(0.75, 1.25 + Math.min(0.35, s.fame / 200)).toFixed(2), charm = +rand(0, 0.25).toFixed(2); s.cands.push({ id: 'w' + s.nextId++, name, tr, brew, charm, wage: Math.round((60 + brew * 90 + charm * 160) * (TRAITS[tr].wage || 1) / 5) * 5, mood: 80, lv: 0, cups: 0, look: { ...makeLook('default'), acc: 'apron' } }); } }

  endDay() {
    const s = this.s, cost = upkeep(s) + wages(s);
    this.spend(cost);
    this.cs = []; this.tickets = []; this.dirty.clear(); this.taken.clear();
    s.stats.bestDay = Math.max(s.stats.bestDay || 0, s.today.inc);
    s.fame = clamp(s.fame * (1 - (perk(s, 'jaew') ? 0.012 : 0.024) * mod(s, 'fade')), 0, 100);
    for (const r of Object.values(s.rooms)) { const f = ROOMS[r.k].fame; if (f) this.addFame(f[r.lv - 1]); if (r.k === 'toilet' && r.lv > 1) this.addFame(0.3); }
    const load = s.today.cups / Math.max(1, this.crew.length);
    for (const w of [...s.staff]) {
      if (!w.off) w.mood = clamp(w.mood - (1.5 + load * 0.16) * (TRAITS[w.tr].tire || 1) * (s.cup?.champ ? 0.5 : 1) + (s.count.cat ? 2 : 0), 0, 100);
      if (w.mood < 12 && R() < 0.5) { s.staff = s.staff.filter(x => x !== w); s.stats.quit = (s.stats.quit || 0) + 1; this.emit('toast', { t: `${w.name}ลาออก ทิ้งโน้ตว่า “ขอไปหาตัวเองที่เชียงใหม่”`, bad: 1 }); }
    }
    s.buffs = s.buffs.map(b => ({ ...b, d: b.d - 1 })).filter(b => b.d > 0);
    s.replies = 0;
    s.hist.push({ d: s.day, inc: s.today.inc, cost: s.today.cost, cups: s.today.cups }); s.hist = s.hist.slice(-14);
    if (s.loc === 'beach' && perk(s, 'dan')) this.addFame(1);
    const branch = parkPay(s); let signs = 0; if (s.park) { s.money += branch; s.week.branch = (s.week.branch || 0) + branch; s.park.away++; signs = this.managerNight(); }
    this.emit('dayEnd', { ...s.today, branch, signs, day: s.day, loc: s.loc });
    if (s.cup) { s.cup.prac[s.loc] = s.cup.run; s.cup.run = 0; if (s.cup.on && s.day === s.cup.on.from + RIVALS[s.cup.k].days - 1) this.endDuel(); }
    if (s.day % 7 === 0) this.weekEnd();
    s.day++;
  }
  weekEnd() {
    const s = this.s, rent = rentAll(s), bill = { rent, branch: s.week.branch || 0, inc: s.week.inc, cost: s.week.cost, cups: s.week.cups, top: Object.entries(s.tally).sort((a, b) => b[1] - a[1]).slice(0, 3), week: Math.floor((s.day - 1) / 7) + 1 };
    s.money -= rent; s.lastTally = s.tally; s.tally = {}; s.week = { inc: 0, cost: 0, cups: 0 };
    if (s.money < 0) { if (s.loans >= 3) { s.over = true; this.emit('over'); return; } s.loans++; bill.loan = 1500 - s.money; s.money = 1500; }
    this.emit('week', { bill });
  }
  /* ── สาขา ── */
  managerNight() { // ผู้จัดการทำงานเฉพาะคืนที่เจ้าของไม่อยู่และสาขามีทีมงาน
    const s = this.s, p = s.park, m = p.staff.length ? s.mgrs[p.loc] : null; if (!m) { p.fame = Math.max(12, p.fame * 0.985); return 0; }
    const M = MANAGERS[m.id]; m.d++; p.fame = Math.min(100, p.fame + (M.fame || 0)); if (!M.sign || p.loc !== 'beach' || s.saved) return 0; this.sign(M.sign); return M.sign;
  }
  hireManager(id, loc) { const s = this.s; if (!s.park || s.mgrs[loc] || Object.values(s.mgrs).some(m => m.id === id) || !this.pay(MGR_FEE)) return false; s.mgrs[loc] = { id, d: 0 }; return true; }
  fireManager(loc) { delete this.s.mgrs[loc]; }
  openBranch() { const s = this.s; if (!s.owned || s.soi || s.park || this.night > 0 || !this.pay(BRANCH_COST)) return false; s.park = beachShop(s); s.signs = 0; s.beachDay = s.day; s.loans = 0; return this.travel(); }
  travel() { // ปิดร้านเร็ว เดินทางตอนกลางคืน ถึงอีกสาขาเช้าวันถัดไป
    const s = this.s; if (!s.park || this.night > 0) return false;
    this.endDay(); if (s.over) return true;
    const p = s.park, past = s.hist.slice(-8, -1), old = { loc: s.loc, away: 0, avg: past.length ? Math.round(past.reduce((a, h) => a + h.inc - h.cost, 0) / past.length) : 0 };
    for (const k of SHOP) { old[k] = s[k]; s[k] = p[k]; }
    for (const w of [...old.staff, ...s.staff]) { w.rest = false; w.mood = Math.max(w.mood, 75); }
    s.loc = p.loc; s.park = old; recount(s); this.crew = []; s.stats.trips = (s.stats.trips || 0) + 1; this.night = NIGHT; this.emit('travel', { first: s.stats.trips === 1 }); return true;
  }
  addFame(v) { const s = this.s; s.fame = clamp(s.fame + (v > 0 ? v * (perk(s, 'minnie') ? 1.25 : 1) * mod(s, 'fame') : v), 0, 100); }

  /* ── เดิน ── */
  go(a, x, f) {
    const p = [], D = GEO.DOOR, S1 = 26, S2 = 72; let cf = a.f;
    if (cf < 0 && f < 0) { p.push({ x, f }); a.path = p; return; }
    if (cf < 0) { if (Math.abs(a.x - D) > 1) p.push({ x: D, f: GEO.WALK }); p.push({ x: D, f: 0 }); cf = 0; } else cf = Math.round(cf);
    const tf = Math.max(0, f);
    while (cf < tf) { p.push({ x: S1, f: cf }, { x: S2, f: cf + 1 }); cf++; }
    while (cf > tf) { p.push({ x: S2, f: cf }, { x: S1, f: cf - 1 }); cf--; }
    if (f < 0) p.push({ x: D, f: 0 }, { x: D, f: GEO.WALK });
    p.push({ x, f }); a.path = p;
  }
  move(a, dt, sp) {
    let left = sp * dt; a.moving = a.path.length > 0;
    while (left > 0 && a.path.length) {
      const t = a.path[0], dx = t.x - a.x, dy = (t.f - a.f) * 162, d = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.5) a.dir = dx > 0 ? 1 : -1;
      if (d <= left) { a.x = t.x; a.f = t.f; a.path.shift(); left -= d; } else { a.x += dx / d * left; a.f += dy / 162 / d * left; left = 0; }
    }
    return !a.path.length;
  }
  queuePos(i) { return i < 7 ? { x: roomX(0) + 88 - i * 21, f: 0 } : { x: GEO.DOOR + 26 + (i - 7) * 22, f: GEO.WALK }; }

  /* ── เวลาเดิน ── */
  tick(dt) {
    const s = this.s; if (s.over) return;
    if (this.night > 0) { this.night -= dt; if (this.night <= 0) this.startDay(); return; }
    s.clock += dt * (CLOSE - OPEN) / DAY_LEN;
    while (this.sched.length && this.sched[0].at <= s.clock) this.spawn(this.sched.shift());
    if (s.clock >= this.evAt) { this.evAt = 99; this.fireEvent(); }
    this.tickCustomers(dt); this.tickCrew(dt);
    if (s.clock >= CLOSE - 0.4 && this.cs.length) for (const c of this.cs) if (c.st === 'sit') c.t = 0;
    if (s.clock >= CLOSE && (!this.cs.some(c => c.st !== 'out') || s.clock > CLOSE + 1.4)) { this.endDay(); this.night = NIGHT; if (s.over) this.night = 0; }
    this.checkGoals();
  }
  spawn(e) {
    const q = this.cs.filter(c => c.st === 'queue' || c.st === 'in').length;
    const side = R() < 0.5 ? -1 : 1, g = e.reg && REGS[e.reg], full = q >= LINE.bench.v[this.s.line.bench];
    const c = { id: this.uid++, type: e.type, reg: e.reg, jury: e.jury, look: g ? g.look : e.jury ? { ...makeLook(e.type), acc: 'fake' } : makeLook(e.type), x: side < 0 ? -140 : rand(420, 1000), f: GEO.WALK, path: [], st: 'in', waited: 0, sp: rand(88, 108) * (e.type === 'rider' ? 1.3 : e.type === 'auntie' ? 0.85 : 1), dir: -side, seed: R() * 9, dz: rand(0, 5) };
    this.cs.push(c); if (!full) return this.requeue();
    this.s.today.lost++; this.s.today.line = (this.s.today.line || 0) + 1; this.count('line'); // คิวล้น: เห็นแถวแล้วเดินผ่านไปอีกฝั่ง
    c.st = 'out'; c.mood = -1; c.angry = true; this.go(c, side < 0 ? 1120 : -170, GEO.WALK); this.emit('balk', { id: c.id });
  }
  requeue() { // ถึงก่อนได้ก่อน: คนที่ยืนในคิวแล้วมาก่อนคนที่ยังเดินมา
    const q = this.cs.filter(c => c.st === 'queue').sort((a, b) => a.jq - b.jq), way = this.cs.filter(c => c.st === 'in').sort((a, b) => Math.abs(a.x - GEO.DOOR) - Math.abs(b.x - GEO.DOOR));
    [...q, ...way].forEach((c, i) => { if (c.qi !== i) { c.qi = i; const p = this.queuePos(i); this.go(c, p.x, p.f); } });
  }
  chooseDrink(c) {
    const s = this.s, T = TYPES[c.type], g = c.reg && REGS[c.reg], se = season(s);
    if (g && s.menu.includes(g.fav)) return g.fav;
    const L = k => RECIPES[k].tags.filter(t => T.likes.includes(t)).length;
    c.missing = !s.menu.some(k => L(k));
    return weighted(s.menu, k => { const d = RECIPES[k]; return (0.5 + L(k) * 1.6 - (hates(s, T, d.tags) ? 0.45 : 0)) * (d.tags.includes('ice') ? se.ice * (s.weather === 'hot' ? 1.4 : 1) : 1) * (d.tags.includes('hot') ? se.hot * (s.weather === 'rain' ? 1.5 : 1) : 1) / (1 + (PRICE_STEPS[s.price[k] ?? 1][0] - 1) * T.cheap * mod(s, 'cheap')); });
  }
  seatList() { const out = []; for (const [key, r] of Object.entries(this.s.rooms)) { const d = ROOMS[r.k]; if (!d.seats) continue; for (let i = 0; i < d.seats[r.lv - 1]; i++) out.push({ id: `${key}:${i}`, key, r, d, x: roomX(+key.split(',')[1]) + d.pos[i], f: +key.split(',')[0] }); } return out; }
  findSeat(c) {
    const T = TYPES[c.type], hot = season(this.s).ice > 1.5;
    const wet = flooded(this.s) && !perk(this.s, 'anchor'), free = this.seatList().filter(q => !this.taken.has(q.id) && !this.dirty.has(q.id) && !(wet && !q.f));
    if (!free.length) return null;
    return free.map(q => { const v = vibe(this.s, q.key); return { q, sc: q.d.comfort[q.r.lv - 1] + (T.room === q.r.k ? 0.7 : 0) + (q.d.view || 0) * q.f + v.smell * 0.2 - v.smoke * 0.3 - v.noise * T.quiet * 0.35 - (q.r.k === 'garden' && hot ? 0.4 : 0) - q.f * 0.05 + R() * 0.3 }; }).sort((a, b) => b.sc - a.sc)[0].q;
  }
  tickCustomers(dt) {
    const s = this.s, patB = (perk(s, 'chart') ? 0.8 : 1) * mod(s, 'pat') * this.crew.reduce((a, w) => a * (w.pat || 1), 1);
    let changed = false;
    for (const c of this.cs) {
      const there = this.move(c, dt, c.st === 'out' && c.angry ? c.sp * 1.25 : c.sp), T = TYPES[c.type];
      if (c.st === 'in' && there) { c.st = 'queue'; c.jq = this.uid++; changed = true; }
      if (c.st === 'queue' || c.st === 'wait') {
        c.waited += dt * patB * (c.smiled ? 0.6 : 1);
        if (c.st === 'queue' && there && c.qi === 0) { c.ot = (c.ot || 0) + dt; if (c.ot > LINE.scan.v[s.line.scan]) { this.order(c); changed = true; } }
        if (c.waited > T.pat * 1.15 && !(c.ticket?.by && c.ticket.prog > 0.4)) { c.angry = true; if (c.ticket) { this.tickets = this.tickets.filter(t => t !== c.ticket); const w = this.crew.find(a => a.job === c.ticket); if (w) { w.st = 'idle'; w.job = null; } } this.finish(c, 'wait'); changed = true; }
      } else if (c.st === 'toseat' && there) { c.st = 'sit'; c.t = T.stay * (c.seat.d.stay || 1) * (s.weather === 'rain' ? mod(s, 'stay') : 1) * rand(0.75, 1.25); c.full = c.t; } else if (c.st === 'sit') {
        c.t -= dt;
        if (c.t <= 0) {
          this.taken.delete(c.seat.id); if (R() < (perk(s, 'nid') ? 0.28 : 0.55)) this.dirty.set(c.seat.id, { x: c.seat.x, f: c.seat.f, drink: c.drink });
          if (T.refill && R() < T.refill && s.clock < CLOSE - 1) { const p = Math.round(priceOf(s, c.drink) * 0.9 / 5) * 5; this.earn(p, 1); this.spend(p * 0.25); s.today.cups++; s.stats.cups++; s.week.cups++; }
          const goTo = ([key]) => { const [f, col] = key.split(',').map(Number); c.st = 'towc'; this.go(c, roomX(col) + (R() < 0.5 ? 59 : 115), f); }, find = k => Object.entries(s.rooms).find(([, r]) => r.k === k);
          if (T.sand && s.count.shower && R() < 0.4) { goTo(find('shower')); continue; }
          const wc = find('toilet');
          if (R() < 0.38) { if (wc) { goTo(wc); continue; } c.noWc = true; }
          this.leave(c);
        }
      } else if (c.st === 'towc' && there) { c.st = 'wc'; c.t = rand(2, 3.5); } else if (c.st === 'wc') { c.t -= dt; if (c.t <= 0) this.leave(c); } else if (c.st === 'topose' && there) { c.st = 'pose'; c.t = 2.6; c.dir = 1; } else if (c.st === 'pose') { c.t -= dt; if (c.t <= 0) this.finish(c); } else if (c.st === 'out' && there) c.gone = true;
    }
    if (this.cs.some(c => c.gone)) this.cs = this.cs.filter(c => !c.gone);
    if (changed) this.requeue();
  }
  leave(c) { // ก่อนกลับ แวะถ่ายรูปถ้ามีมุมให้ถ่าย
    const ph = Object.entries(this.s.rooms).find(([, r]) => r.k === 'photo');
    if (ph && R() < (TYPES[c.type].room === 'photo' ? 0.9 : ['date', 'tourist'].includes(c.type) ? 0.5 : 0.12)) { const [f, col] = ph[0].split(',').map(Number); c.st = 'topose'; this.go(c, roomX(col) + rand(88, 122), f); } else this.finish(c);
  }
  order(c) {
    c.drink = this.chooseDrink(c); c.st = 'wait'; c.price = priceOf(this.s, c.drink); c.qi = -1;
    const T = TYPES[c.type]; c.take = R() < T.take;
    c.ticket = { c, drink: c.drink, prog: 0, by: null }; this.tickets.push(c.ticket);
    this.go(c, roomX(0) + rand(4, 82), 0);
  }
  serve(t, w) {
    const s = this.s, c = t.c; this.tickets = this.tickets.filter(x => x !== t); c.ticket = null; c.cup = true; c.by = w;
    c.wrong = R() < (w.wrong || 0);
    const roast = Object.values(s.rooms).filter(r => r.k === 'roast').reduce((a, r) => Math.max(a, r.lv), 0);
    this.spend(Math.round(RECIPES[c.drink].p * 0.3 * (1 - (roast ? 0.1 + roast * 0.1 : 0)) * (perk(s, 'rival') ? 0.88 : 1) * mod(s, 'cost') * buff(s, 'cost')));
    let inc = c.price; const bk = Object.values(s.rooms).filter(r => r.k === 'bakery').reduce((a, r) => Math.max(a, r.lv), 0);
    if (bk && R() < 0.14 + bk * 0.14) { inc += 45; this.spend(15); c.cake = true; }
    if (s.loc === 'beach') { // ของขายเสริมริมหาด
      const lv = k => Object.values(s.rooms).filter(r => r.k === k).reduce((a, r) => Math.max(a, r.lv), 0), gl = lv('grill'), sf = TYPES[c.type].surf ? lv('surf') : 0;
      if (gl && R() < 0.14 + gl * 0.14) { inc += 60; this.spend(22); }
      if (sf && R() < 0.1 + sf * 0.12) { inc += 90; this.spend(10); }
      s.stats.bcups = (s.stats.bcups || 0) + 1; if (flooded(s)) s.stats.wet = (s.stats.wet || 0) + 1;
    }
    this.earn(inc); this.emit('pop', { x: c.x, f: c.f, t: `+${inc}` });
    c.roast = roast; s.today.cups++; s.week.cups++; s.stats.cups++; s.sold[c.drink] = (s.sold[c.drink] || 0) + 1;
    if ([20, 60, 150].includes(s.sold[c.drink])) this.emit('toast', { t: `ชง${RECIPES[c.drink].n}คล่องขึ้น ราคาขายขึ้น 8%`, good: 1 });
    if (w.w) { w.w.cups++; const lv = w.w.cups >= 260 ? 3 : w.w.cups >= 120 ? 2 : w.w.cups >= 40 ? 1 : 0; if (lv > w.w.lv) { w.w.lv = lv; w.brew *= 1.08; this.emit('toast', { t: `${w.name}ฝีมือขึ้นเป็นเลเวล ${lv + 1}`, good: 1 }); } }
    if (!c.take) { const q = this.findSeat(c); if (q) { c.seat = q; this.taken.add(q.id); c.st = 'toseat'; this.go(c, q.x, q.f); return; } c.noSeat = true; }
    this.finish(c);
  }
  judge(c) {
    const s = this.s, T = TYPES[c.type], d = RECIPES[c.drink], P = []; const add = (k, v) => v && P.push([k, v]);
    const L = d.tags.filter(t => T.likes.includes(t)).length, H = hates(s, T, d.tags);
    add('taste', (L ? Math.min(0.75, 0.42 * L) : -0.12) - (H ? 0.55 : 0) + mastery(s, c.drink) * 0.08 + (c.by?.quality || 0) + (c.roast ? 0.12 : 0));
    if (c.missing) add('missing', -0.5);
    if (c.wrong) add('wrong', -0.9);
    const w = c.waited / T.pat; add(w < 0.35 ? 'fast' : 'wait', w < 0.35 ? 0.4 : w < 0.6 ? -0.05 : -(w - 0.6) * 2.4);
    const pm = PRICE_STEPS[s.price[c.drink] ?? 1][0] - 1; add(pm > 0 ? 'price' : 'cheap', -pm * T.cheap * 1.7 * mod(s, 'cheap'));
    add('staff', (c.by?.charm || 0) + (c.smiled ? 0.25 : 0));
    if (c.seat) {
      const r = c.seat.r, v = vibe(s, c.seat.key);
      add(r.k === 'cat' ? 'cat' : 'cozy', c.seat.d.comfort[r.lv - 1] + (T.room === r.k ? 0.15 : 0));
      add('smell', v.smell > 0 ? 0.2 * v.smell : 0.4 * v.smell);
      add('noise', -v.noise * T.quiet * (beaten(s, 'white') ? 0.21 : 0.42)); add('smoke', -0.35 * v.smoke); add('view', (c.seat.d.view || 0) * c.seat.f);
      if (!c.seat.f && flooded(s) && !perk(s, 'anchor')) add('tide', -0.6);
      if (T.sand) add(s.count.shower ? 'rinse' : 'sand', s.count.shower ? 0.15 : -0.55);
      if (r.k === 'garden') add(season(s).ice > 1.5 ? 'hot' : 'cozy', season(s).ice > 1.5 ? -0.5 : 0.2);
    }
    if (c.noSeat) add('seat', -0.75);
    if (c.noWc) add('toilet', -0.65);
    const score = clamp(3.15 + P.reduce((a, p) => a + p[1], 0) + buff(s, 'score', 0) + mod(s, 'score') + rand(-0.2, 0.2), 1, 5);
    return { score, parts: P.sort((a, b) => a[1] - b[1]) };
  }
  count(k) { this.s.tally[k] = (this.s.tally[k] || 0) + 1; }
  finish(c, forced) {
    const s = this.s, T = TYPES[c.type]; let score, why, good = false;
    if (forced) { score = rand(1, 1.6); why = forced; s.today.lost++; } else {
      const j = this.judge(c); score = j.score; const lo = j.parts[0], hi = j.parts[j.parts.length - 1];
      if (lo && lo[1] <= -0.3 && SAY[lo[0]]) why = lo[0];
      for (const p of j.parts) if (p[1] <= -0.3 && SAY[p[0]] && p[0] !== why) this.count(p[0]);
      if (!why && hi && PRAISE[hi[0]]) { why = hi[0]; good = true; }
    }
    if (why && !good) this.count(why);
    if (s.cup) this.cupPoint(c, score, !!why && !good);
    c.score = score; c.mood = score >= 4 ? 1 : score < 2.8 ? -1 : 0;
    s.stars += (score - s.stars) * 0.022; if (s.loc === 'beach' && !s.saved && score >= 3.9) this.sign(R() < (perk(s, 'win') ? 0.3 : 0) ? 2 : 1, c);
    this.addFame((score - 3.25) * 0.085 * (T.famous || 1));
    if (why && (R() < (good ? 0.16 : 0.5) || c.reg)) this.post({ n: c.reg ? REGS[c.reg].n : T.n, look: c.look, st: Math.round(score), t: pick((good ? PRAISE : SAY)[why]), why: good ? null : why, day: s.day });
    if (c.reg && !forced) this.heart(c, score);
    c.st = 'out'; this.go(c, R() < 0.5 ? -170 : 1120, GEO.WALK);
    if (c.mood) this.emit('mood', { x: c.x, f: c.f, m: c.mood });
  }
  sign(n, c) { const s = this.s; s.signs = Math.max(0, s.signs + n); if (c) this.emit('sign', { x: c.x, f: c.f }); if (s.signs >= SIGN_GOAL && !s.saved) { s.saved = true; this.emit('saved'); } }
  cupPoint(c, score, bad) { // นับแต้มตามโจทย์ของคู่แข่งคนถัดไปเสมอ นอกเวลาดวลเป็นการซ้อม
    const s = this.s, u = s.cup, v = RIVALS[u.k].pt({ price: c.cup ? c.price : 0, weird: !!c.drink && RECIPES[c.drink].tags.includes('weird'), score, bad }) * (c.jury ? JURY : 1);
    u.run += v; if (!dueling(s)) return; u.on[s.loc] += v; if (c.jury) this.emit('jury', { x: c.x, f: c.f, v });
  }
  startDuel(prep) { // เริ่มแข่งเช้าวันถัดไป ที่สาขาไหนก็ได้
    const s = this.s, u = s.cup; if (!u || u.on || !this.pay(CUP_FEE + prep.length * PREP_COST)) return false;
    u.on = { from: this.night > 0 ? s.day : s.day + 1, soi: 0, beach: 0, goal: Math.round(cupGoal(s) * rand(0.95, 1.05)), prep }; return true;
  }
  endDuel() {
    const s = this.s, u = s.cup, k = u.k, D = RIVALS[k], [mine] = duelScore(s), { goal, soi, beach } = u.on, win = mine >= goal; u.on = null;
    if (win) { s.money += D.prize; u.prac = {}; if (++u.k === RIVALS.length) { u.k = 0; u.champ++; u.season++; } } else u.lost++;
    this.emit('duel', { k, win, mine, goal, soi, beach, champ: win && k === RIVALS.length - 1 });
  }
  post(p) { const s = this.s; p.id = s.nextId++; s.feed.unshift(p); s.feed = s.feed.slice(0, 40); this.emit('post', { p }); }
  heart(c, score) {
    const s = this.s, first = !s.regs[c.reg], r = s.regs[c.reg] ||= { h: 0, ch: 0 };
    if (first) this.emit('toast', { t: `รู้จัก${REGS[c.reg].n} ลูกค้าประจำคนใหม่`, good: 1 });
    const fav = c.drink === REGS[c.reg].fav; r.fav ||= fav; r.h += score < 2.8 ? 0 : fav ? 2 : 1;
    if (r.ch < 3 && r.h >= HEARTS[r.ch]) { r.ch++; s.stats.chapters = (s.stats.chapters || 0) + 1; this.emit('story', { reg: c.reg, ch: r.ch }); }
  }

  /* ── ทีมงาน ── */
  tickCrew(dt) {
    const s = this.s, cap = s.rooms['0,0'].lv, base = roomX(0) + 122;
    const sp = 1.5 * (perk(s, 'wit') ? 1.1 : 1) * (beaten(s, 'quick') ? 1.08 : 1) * mod(s, 'brew') * buff(s, 'brew');
    let brewing = this.crew.filter(a => a.st === 'brew').length;
    for (const a of this.crew) {
      const there = this.move(a, dt, 105);
      if (a.st === 'brew') { if (there) { a.dir = -1; a.job.prog += dt * a.brew * sp / RECIPES[a.job.drink].t; if (a.job.prog >= 1) { this.serve(a.job, a); a.st = 'idle'; a.job = null; brewing--; } } } else if (a.st === 'clean') { if (!this.dirty.has(a.job)) { a.st = 'idle'; a.job = null; } else if (there) { a.t -= dt * a.clean; if (a.t <= 0) { this.dirty.delete(a.job); a.st = 'idle'; a.job = null; } } }
      if (a.st !== 'idle') continue;
      const t = brewing < cap && this.tickets.find(t2 => !t2.by);
      if (t) { t.by = a; a.job = t; a.st = 'brew'; brewing++; const used = new Set(this.crew.filter(b => b !== a && b.st === 'brew').map(b => b.stn)); a.stn = [0, 1, 2].find(i => !used.has(i)); this.go(a, base + a.stn * 30, 0); continue; }
      if (this.dirty.size && !(a.id === 'me' && this.tickets.length)) { const job = [...this.dirty.keys()].find(k => !this.crew.some(b => b.job === k)); if (job) { const d = this.dirty.get(job); a.job = job; a.st = 'clean'; a.t = 1.8; this.go(a, d.x + 12, d.f); continue; } }
      const hx = base - 4 + a.slot * 17; if (there && (a.f !== 0 || Math.abs(a.x - hx) > 2)) this.go(a, hx, 0); else if (there) a.dir = -1;
    }
  }

  /* ── การกระทำของผู้เล่น ── */
  smile(id) { const c = this.cs.find(x => x.id === id), s = this.s; if (!c || c.smiled || !['in', 'queue', 'wait'].includes(c.st)) return false; c.smiled = true; c.waited *= 0.6; if (c.jury) s.stats.jury = (s.stats.jury || 0) + 1; s.stats.smiles = (s.stats.smiles || 0) + 1; return true; }
  wipe(id) { const d = this.dirty.get(id); if (!d) return false; this.dirty.delete(id); const s = this.s; s.stats.cleaned = (s.stats.cleaned || 0) + 1; this.earn(5, 1); this.emit('pop', { x: d.x, f: d.f, t: '+5' }); return true; }
  canBuild(key, k) { const [f] = key.split(',').map(Number), d = ROOMS[k]; return !d.fixed && !this.s.rooms[key] && f < this.s.floors && f >= (d.minF || 0) && here(this.s, d); }
  build(key, k) { const s = this.s; if (!this.canBuild(key, k) || !this.pay(ROOMS[k].cost[0])) return false; s.rooms[key] = { k, lv: 1 }; s.stats.built = (s.stats.built || 0) + 1; recount(s); this.noisy(); return true; }
  noisy() { const s = this.s; for (const [key, r] of Object.entries(s.rooms)) if (r.k === 'work' && neighbors(key).some(n => s.rooms[n]?.k === 'stage')) s.flags.noisy = true; }
  upgrade(key) { const r = this.s.rooms[key], d = ROOMS[r.k]; if (r.lv >= 3 || !this.pay(d.cost[r.lv])) return false; r.lv++; return true; }
  sellValue(key) { const r = this.s.rooms[key]; return Math.round(ROOMS[r.k].cost.slice(0, r.lv).reduce((a, b) => a + b, 0) * 0.5); }
  sell(key) {
    const s = this.s, v = this.sellValue(key); delete s.rooms[key]; s.money += v; recount(s);
    for (const c of this.cs) if (c.seat?.key === key && ['toseat', 'sit'].includes(c.st)) { this.taken.delete(c.seat.id); this.finish(c); } else if ((['towc', 'wc'].includes(c.st) && !s.count.toilet && !s.count.shower) || (['topose', 'pose'].includes(c.st) && !s.count.photo)) this.finish(c);
    for (const k of [...this.dirty.keys()]) if (k.startsWith(key + ':')) this.dirty.delete(k);
    return v;
  }
  improve(k) { const s = this.s, c = LINE[k].cost[s.line[k]]; if (!c || !this.pay(c)) return false; s.line[k]++; return true; }
  addFloor() { const s = this.s; if (s.floors >= GEO.MAXF || !this.pay(floorCost(s))) return false; s.floors++; return true; }
  decorate(slot, id) { // ซื้อครั้งเดียวใช้ได้ทั้งสองสาขา ติดแยกกันสาขาละแบบ id ว่าง = กลับไปใช้ของเดิม
    const s = this.s; if (id && !s.own.includes(id)) { if (!this.pay(DECO[id].cost)) return false; s.own.push(id); }
    s.deco = { ...s.deco, [slot]: id }; if (!id) delete s.deco[slot]; return true;
  }
  buyDeed() { const s = this.s; if (s.owned || !this.pay(deedOf(s))) return false; s.owned = true; if (s.soi) s.clan[s.soi] = s.day; this.emit('win'); return true; }
  mix(b, a) {
    const s = this.s, key = `${b}+${a}`; if (s.tried[key] || !this.pay(researchCost(s))) return null; s.tried[key] = 1;
    const id = Object.keys(RECIPES).find(k => RECIPES[k].mix === key);
    if (id) { s.known.push(id); s.stats.found = (s.stats.found || 0) + 1; if (s.menu.length < menuCap(s)) s.menu.push(id); return { id }; }
    s.stats.duds = (s.stats.duds || 0) + 1; return { dud: DUDS[key] || pick(DUD_ANY) };
  }
  toggleMenu(id) { const s = this.s; if (s.menu.includes(id)) { if (s.menu.length < 2) return 'min'; s.menu = s.menu.filter(k => k !== id); return true; } if (s.menu.length >= menuCap(s)) return 'full'; s.menu.push(id); return true; }
  hire(id) { const s = this.s, w = s.cands.find(c => c.id === id); if (!w || s.staff.length >= staffCap(s)) return false; s.cands = s.cands.filter(c => c !== w); s.staff.push(w); s.stats.hired = (s.stats.hired || 0) + 1; if (!this.night) this.crew.push(Object.assign(this.crewOf(w), { x: -60, f: GEO.WALK, path: [], st: 'idle', slot: this.crew.length })), this.go(this.crew.at(-1), roomX(0) + 130, 0); return true; }
  fire(id) { const s = this.s; s.staff = s.staff.filter(w => w.id !== id); const a = this.crew.find(x => x.id === id); if (a?.st === 'brew') a.job.by = null, a.job.prog = 0; this.crew = this.crew.filter(x => x.id !== id); }
  treat(id) { const w = this.s.staff.find(x => x.id === id); if (!w || !this.pay(150)) return false; w.mood = clamp(w.mood + 22, 0, 100); return true; }
  reply(id, k) {
    const s = this.s, p = s.feed.find(x => x.id === id); if (!p || p.re || !p.why || s.replies >= 3) return null;
    if (k === 'coupon' && !this.pay(100)) return null;
    s.replies++; s.stats.replies = (s.stats.replies || 0) + 1; let res;
    if (k === 'sorry') { s.stars = clamp(s.stars + 0.025, 1, 5); res = pick(REPLY_RES.sorry); } else if (k === 'coupon') { s.stars = clamp(s.stars + 0.045, 1, 5); this.addFame(1.2); res = pick(REPLY_RES.coupon); } else if (R() < 0.5) { this.addFame(5); s.stats.sassyWin = (s.stats.sassyWin || 0) + 1; res = pick(REPLY_RES.sassyWin); } else { this.addFame(-3); s.stars = clamp(s.stars - 0.06, 1, 5); s.stats.sassyLose = (s.stats.sassyLose || 0) + 1; res = pick(REPLY_RES.sassyLose); }
    p.re = { k, res }; return res;
  }
  // s.ev = เรื่องที่รอคำตอบอยู่ (ปิดเกมแล้วเปิดใหม่ต้องยังอยู่) | s.did = { เรื่อง: [เลือกข้อไหน, วันที่] } | s.due = { เรื่องที่จะตามมา: [ถึงวันที่, เลือกข้อไหน, วันที่เลือก] }
  fireEvent() {
    const s = this.s, ok = e => here(s, e) && (!e.cond || e.cond(s)), rank = e => s.was?.[e.id] !== undefined || (s.soi && s.did[e.id]) ? 2 : e.soi ? 0 : 1; // เรื่องของซอยนี้ก่อน แล้วเรื่องที่ไม่เคยเจอที่ร้านไหนเลย แล้วค่อยเรื่องซ้ำ
    const fresh = () => { const a = EVENTS.filter(e => !e.of && ok(e) && !s.seen.includes(e.id)), top = Math.min(...a.map(rank)); return a.filter(e => rank(e) === top); }; let e = eventOf(s.ev);
    if (!e) {
      let pool = EVENTS.filter(e => s.due[e.id]?.[0] <= s.day && ok(e)); if (!pool.length) pool = fresh(); if (!pool.length) { s.seen = s.seen.slice(-6); pool = fresh(); }
      if (s.soi && !pool[0].of && s.day - s.lastEvent < GAP[rank(pool[0])]) return; // ร้านรุ่นถัดไป: เกลี่ยเรื่องใหม่ให้อยู่ได้นาน เรื่องที่เคยเจอแล้วมาห่างกว่า
      e = pick(pool); if (!e.of) s.seen.push(e.id); s.lastEvent = s.day; s.ev = e.id;
    }
    this.emit('event', { e });
  }
  choose(e, i) {
    const s = this.s, c = e.c[i], p = typeof c.p === 'function' ? c.p(s) : c.p ?? 1, win = R() < p, o = win ? c : c.alt, d = o.do; const fx = [];
    if (d.m) { s.money += d.m; if (d.m > 0) { s.today.inc += d.m; s.week.inc += d.m; } else { s.today.cost -= d.m; s.week.cost -= d.m; } fx.push(['เงิน', d.m]); }
    if (d.f) { this.addFame(d.f); fx.push(['ชื่อเสียง', d.f]); }
    if (d.s) { s.stars = clamp(s.stars + d.s, 1, 5); fx.push(['คะแนนร้าน', d.s]); }
    if (d.sign && !s.saved) { this.sign(d.sign); fx.push(['ลายเซ็น', d.sign]); }
    if (d.mood && s.staff.length) { for (const w of s.staff) w.mood = clamp(w.mood + d.mood, 0, 100); fx.push(['ใจทีมงาน', d.mood]); }
    if (d.buff) { s.buffs = s.buffs.filter(b => b.k !== d.buff[0]); s.buffs.push({ k: d.buff[0], d: d.buff[1] }); fx.push([BUFFS[d.buff[0]][0], `${d.buff[1]} วัน`]); }
    s.stats.events = (s.stats.events || 0) + 1; if (e.of) s.stats.echo = (s.stats.echo || 0) + 1;
    s.did[e.id] = [i, s.day]; delete s.due[e.id]; delete s.ev;
    const next = EVENTS.filter(q => q.of === e.id && !s.did[q.id] && !s.due[q.id] && s.was?.[q.id] === undefined && (!q.on || q.on.split(' ').includes(win ? `${i}` : `${i}x`))); for (const q of next) s.due[q.id] = [s.day + q.wait, i, s.day];
    return { r: o.r, fx, more: next.length };
  }
  checkGoals() {
    const s = this.s, q = questsOf(s)[s.quest];
    if (s.saved && !s.cup && s.legends.saved < s.day && !(this.night > 0)) { s.cup = { k: 0, season: 1, champ: 0, lost: 0, run: 0, prac: {}, on: null }; this.emit('invite'); }
    if (canPass(s) && !s.soi && !s.flags.pass && !(this.night > 0)) { s.flags.pass = 1; this.emit('pass'); }
    if (q && !s.qready && q.v(s) >= q.n) { s.qready = true; this.emit('quest'); }
    for (const [id, n, , f] of LEGENDS) if (!s.legends[id] && f(s)) { s.legends[id] = s.day; this.emit('legend', { n }); }
  }
  claim() { const s = this.s; if (!s.qready) return 0; const r = questsOf(s)[s.quest].r; s.money += r; s.quest++; s.qready = false; return r; }
}
