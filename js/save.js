// รหัสเซฟ: สถานะเกม → JSON → บีบอัด → ข้อความที่คัดลอกไปวางเครื่องอื่นได้
import { RECIPES, LINE, MANAGERS, PLACE, SOIS, eventOf, recall } from './data.js';
import { RIVALS, PREP } from './cup.js';
import { DECO } from './deco.js';
import { Sim, upkeep } from './sim.js';

const HEAD = 'CHONG1.';
const pipe = async (bytes, T) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
export async function encode(state) {
  const b = await pipe(new TextEncoder().encode(JSON.stringify(state)), CompressionStream); let t = ''; for (const x of b) t += String.fromCharCode(x);
  return HEAD + btoa(t).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
// รหัสอาจมาจากคนอื่น จึงตัดอักขระที่กลายเป็น HTML ได้ แล้วลองเปิดร้านจริงก่อนรับ
const clean = v => typeof v === 'string' ? v.replace(/[<>"'&`]/g, '') : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [clean(k), clean(x)])) : v;
export async function decode(code) {
  code = code.replace(/\s/g, ''); if (!code.startsWith(HEAD)) throw new Error('ไม่ใช่รหัสเซฟ');
  const raw = atob(code.slice(HEAD.length).replaceAll('-', '+').replaceAll('_', '/')), s = clean(JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(raw, c => c.charCodeAt(0)), DecompressionStream)))), all = [s, ...(s.past || [])];
  if (new Set(all.map(q => q.soi)).size !== all.length || all.some((q, i) => i && q.past)) throw new Error('ข้อมูลร้านของตระกูลไม่ครบ');
  all.forEach(check); return s;
}
function check(s) { // ร้านหนึ่งร้าน
  if (s.v !== 1 || s.rooms['0,0'].k !== 'counter' || ![s.money, s.day, s.clock, s.stars, s.fame, upkeep(s)].every(Number.isFinite) || !s.menu.length || ![...s.menu, ...s.known].every(k => RECIPES[k])) throw new Error('ข้อมูลไม่ครบ');
  if (s.park && (s.park.rooms['0,0'].k !== 'counter' || ![s.park.avg, s.park.away, s.park.fame, s.park.stars, s.signs, upkeep(s.park)].every(Number.isFinite) || !s.park.menu.every(k => RECIPES[k]))) throw new Error('ข้อมูลสาขาไม่ครบ');
  if (!Object.entries(s.mgrs || {}).every(([k, m]) => PLACE[k] && MANAGERS[m.id] && Number.isFinite(m.d))) throw new Error('ข้อมูลผู้จัดการไม่ครบ');
  if (!(s.own || []).every((id, i, a) => DECO[id]?.slot && a.indexOf(id) === i) || ![s, s.park || {}].every(q => Object.entries(q.deco || {}).every(([k, id]) => DECO[id]?.slot === k && s.own?.includes(id)))) throw new Error('ข้อมูลของแต่งร้านไม่ครบ');
  if (![s, s.park || {}].every(q => !q.line || Object.keys(LINE).every(k => [0, 1, 2].includes(q.line[k])))) throw new Error('ข้อมูลคิวไม่ครบ');
  const int = Number.isInteger, { did = {}, due = {}, ev } = s; // เรื่องป่วนที่จำไว้ ต้องชี้ไปหาเรื่องและตัวเลือกที่มีจริง
  if (!Object.entries(did).every(([k, [i, d]]) => int(i) && int(d) && eventOf(k)?.c[i]) || !Object.entries(due).every(([k, [at, i, d]]) => int(at) && int(i) && int(d) && eventOf(eventOf(k)?.of)?.c[i])
    || (ev && (!eventOf(ev) || (eventOf(ev).of && !due[ev]) || (typeof eventOf(ev).d === 'function' && !recall({ ...s, did }))))) throw new Error('ข้อมูลเรื่องป่วนไม่ครบ');
  const u = s.cup, o = u?.on; if (u && (!RIVALS[u.k] || ![u.season, u.champ, u.lost, u.run, ...Object.values(u.prac)].every(Number.isFinite) || (o && (![o.from, o.soi, o.beach, o.goal].every(Number.isFinite) || !o.prep.every(p => PREP[p]))))) throw new Error('ข้อมูลการดวลไม่ครบ');
  if ((s.soi && !SOIS[s.soi]) || !Object.entries(s.clan || {}).every(([k, d]) => SOIS[k] && int(d)) || !Object.entries(s.was || {}).every(([k, i]) => int(i) && eventOf(k)?.c[i])) throw new Error('ข้อมูลซอยไม่ครบ');
  new Sim(structuredClone(s)).tick(0.05);
}
