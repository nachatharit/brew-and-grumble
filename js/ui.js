// HUD แผ่นเมนู และหน้าต่างเรื่องราว
import { GEO, RECIPES, BASES, ADDS, PRICE_STEPS, ROOMS, DEED, TYPES, WHY, FIX, REPLIES, TRAITS, HEARTS, REGS, LEGENDS, DAYS, OPEN, CLOSE, PLACE, BRANCH_COST, SIGN_GOAL, BEACH_ADDS, SAIT } from './data.js';
import { menuCap, staffCap, season, dow, mastery, priceOf, rentAll, upkeep, wages, researchCost, vibe, perk, here, questsOf, floorCost, parkPay, tideDay, flooded } from './sim.js';
import { portrait, cupURL, roomURL, C } from './art.js';
import { sfx, opt, music } from './sound.js';
import { encode, decode } from './save.js';
import { shopCard } from './photo.js';

const $ = q => document.querySelector(q), N = n => Math.round(n).toLocaleString('th-TH'), esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const S = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
export const hm = h => { const m = Math.floor(Math.min(h, CLOSE) * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
export const ICON = {
  cam: S('<path d="M4 8h4l1.500-2.500h5L16 8h4v11H4z" fill="#a9b0e6"/><circle cx="12" cy="13.200" r="3.300" fill="#fff3da"/>'),
  save: S('<path d="M5 4h11l3 3v13H5z" fill="#a9d3a3"/><path d="M8.500 4v5h6V4M8 20v-6.500h8V20"/>'),
  coin: S('<circle cx="12" cy="12" r="9.5" fill="#f0b43c" stroke="#a86a00"/><path d="M9.5 7.5h3.6a2.2 2.2 0 010 4.4H9.5zm0 4.4h4.2a2.3 2.3 0 010 4.6H9.5zM11.6 6v12" stroke="#7a4b00" stroke-width="1.8"/>'),
  book: S('<path d="M4 5.5C7 4 10 4.300 12 6c2-1.700 5-2 8-.5v13c-3-1.500-6-1.200-8 .5-2-1.700-5-2-8-.5zM12 6v13" fill="#f3a0ae"/>'), gear: S('<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M18.400 5.600l-2.100 2.100M7.700 16.300l-2.100 2.100"/>'),
  star: S('<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z" fill="#f0b43c" stroke="#a86a00"/>'), horn: S('<path d="M4 10v4h3l8 4V6L7 10zM18.500 9.500a4 4 0 010 5" fill="#a9b0e6"/>'),
  fit: S('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), flag: S('<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6" fill="currentColor" fill-opacity=".35"/>'), x: S('<path d="M6 6l12 12M18 6L6 18" stroke-width="3"/>'),
  hammer: S('<path d="M13 9l-8.500 8.500a1.800 1.800 0 002.500 2.500L15.500 11.500" fill="#e6c594"/><path d="M10 6.500L14.500 3l6 6-3 3.500z" fill="#e9743a"/>'), cup: S('<path d="M17 10h1.500a3 3 0 010 6H17"/><path d="M4 9h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5z" fill="#e9743a"/><path d="M8 5.500c0-1.500 1.500-1 1.500-2.500M12.500 5.500c0-1.500 1.500-1 1.500-2.500"/>'),
  team: S('<circle cx="9" cy="8" r="3.600" fill="#f0be93"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500z" fill="#4f9a6e"/><path d="M16 5a3.300 3.300 0 010 6.300M18 14.200c2.200.8 3.500 2.800 3.500 5.800"/>'), chat: S('<path d="M4 5h16v11h-8l-5 4v-4H4z" fill="#f3a0ae"/><path d="M8.500 9l2 1M15.500 9l-2 1M10 13q2-1.500 4 0"/>'),
  pause: S('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), play: S('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
};
const faces = new Map(), face = (L, bg = '#a9d3a3') => { const k = JSON.stringify(L) + bg; if (!faces.has(k)) { if (faces.size > 90) faces.clear(); faces.set(k, portrait(L, bg)); } return faces.get(k); };
const stars = n => `<span class="stars" aria-label="${n} ดาว">${'★'.repeat(n)}<s>${'★'.repeat(5 - n)}</s></span>`;
const TAG = { ice: 'เย็น', hot: 'ร้อน', sweet: 'หวาน', sour: 'เปรี้ยว', bitter: 'เข้ม', local: 'แบบไทย', photo: 'ถ่ายรูปสวย', weird: 'ประหลาด' };

const SNAP = '<button class="btn wide" style="margin-top:9px" data-open="photo">ถ่ายรูปร้านเก็บไว้</button>';

export class UI {
  constructor(app) {
    this.app = app; this.q = []; this.cur = null; this.arg = null; this.seenPost = 0; this.last = {};
    document.querySelectorAll('[data-i]').forEach(e => { e.innerHTML = ICON[e.dataset.i]; });
    document.addEventListener('click', e => { const b = e.target.closest('[data-open],[data-a]'); if (!b || b.disabled) return; if (b.dataset.open) { sfx('tap'); this.open(b.dataset.open, b.dataset.v); } else this.act(b.dataset.a, b.dataset.v, b); });
    $('#sh-x').onclick = () => this.close(); $('#veil').onclick = () => this.close();
    addEventListener('keydown', e => { if (e.key === 'Escape') this.close(); });
    $('#goal').onclick = () => { const s = this.s, q = questsOf(s)[s.quest]; if (s.qready) { const r = this.app.sim.claim(); sfx('good'); this.toast(r ? `สำเร็จ! ได้รางวัล ${N(r)} บ.` : 'สำเร็จ!', 'good'); this.app.save(); } else if (q?.go) this.open(q.go); else this.toast(q.t); };
  }
  get s() { return this.app.sim.s; } get busy() { return !!this.cur; }

  /* ── HUD ── */
  set(id, v) { if (this.last[id] !== v) { this.last[id] = v; $(id).textContent = v; } }
  hud() {
    const { s, night } = this.app.sim; this.set('#m-v', `${N(s.money)} บ.`); this.set('#r-v', s.stars.toFixed(1)); this.set('#f-v', String(Math.floor(s.fame)));
    const h = s.clock < 11 ? 'เช้า' : s.clock < 15 ? 'กลางวัน' : s.clock < 18 ? 'บ่าย' : 'เย็น'; this.set('#d-v', night > 0 ? 'ปิดร้านแล้ว' : `${DAYS[dow(s)]} วันที่ ${s.day} · ${flooded(s) ? 'น้ำท่วม' : tideDay(s) && s.clock < 15 ? 'น้ำจะขึ้น' : { rain: 'ฝนตก', hot: 'ร้อนจัด', sun: h }[s.weather]}`);
    $('#d-b').style.transform = `scaleX(${night > 0 ? 1 : Math.min(1, (s.clock - OPEN) / (CLOSE - OPEN))})`;
    const q = questsOf(s)[s.quest], g = $('#goal'); g.hidden = !q; if (q) { const v = Math.min(q.n, q.v(s)); g.classList.toggle('ready', !!s.qready); this.set('#g-t', s.qready ? (q.r ? 'ทำสำเร็จแล้ว แตะรับรางวัล' : 'ทำสำเร็จแล้ว แตะเพื่อไปต่อ') : q.t); $('#g-b').style.transform = `scaleX(${v / q.n})`; this.set('#g-r', s.qready ? (q.r ? `+${N(q.r)} บ.` : '') : q.n > 1 ? `${N(v * 10) / 10 === v ? v : (Math.round(v * 10) / 10).toLocaleString('th-TH')}/${N(q.n)}` : ''); }
    const un = s.feed.filter(p => p.id > this.seenPost && p.why).length, nf = $('#n-feed'); nf.hidden = !un; this.set('#n-feed', un > 9 ? '9+' : String(un)); const low = s.staff.filter(w => w.mood < 28).length, nt = $('#n-team'); nt.hidden = !low; this.set('#n-team', '!');
  }
  controls() { const { paused, speed } = this.app; $('#pause').innerHTML = paused ? ICON.play : ICON.pause; $('#pause').setAttribute('aria-label', paused ? 'เดินเวลาต่อ' : 'หยุดเวลา'); $('.seg').classList.toggle('stop', paused); $('#speed').textContent = speed + 'x'; }
  toast(t, k = '') { const e = document.createElement('div'); e.className = 'toast ' + k; e.textContent = t; const box = $('#toasts'); box.append(e); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => e.remove(), 2600 + t.length * 28); }

  /* ── แผ่นเมนู ── */
  open(name, arg) { this.cur = name; this.arg = arg ?? null; this.tab = this.sure = null; if (name === 'save') { this.saved = this.app.save(); this.code = ''; encode(this.app.sim.snapshot()).then(c => { this.code = c; if (this.cur === 'save') this.render(); }); } if (name === 'photo') { this.shot = null; this.pick = 0; this.shoot(); } if (name === 'save' || name === 'load') this.pre = this.err = null; if (name === 'menu') this.lab = { b: 'coffee', a: null, res: null }; this.back = document.activeElement; this.render(true); $('#sheet').focus({ preventScroll: true }); }
  close(force) { if (!this.cur || (this.lock && !force)) return; this.cur = null; this.lock = false; $('#sheet').hidden = $('#veil').hidden = true; document.body.classList.remove('busy'); this.app.save(); this.next(); if (!this.cur) this.back?.focus?.({ preventScroll: true }); }
  queue(name, data) { this.q.push([name, data]); if (!this.cur) this.next(); }
  next() { const n = this.q.shift(); if (n) { this.open(n[0], n[1]); sfx(n[0] === 'over' ? 'bad' : 'bell'); } }
  render(top) {
    if (!this.cur) return; const b = $('#sh-b'), y = b.scrollTop, v = this[`_${this.cur}`](this.arg); this.lock = !!v.lock;
    $('#sh-t').textContent = v.t; $('#sh-m').textContent = v.m ?? `${N(this.s.money)} บ.`; b.innerHTML = v.b; $('#sheet').hidden = $('#veil').hidden = false; document.body.classList.add('busy'); $('#sh-x').hidden = !!v.lock; b.scrollTop = top ? 0 : y;
  }
  tabs(list) { this.tab ??= list[0][0]; return `<div class="tabs" role="tablist">${list.map(([k, t]) => `<button role="tab" aria-selected="${k === this.tab}" data-a="tab" data-v="${k}">${t}</button>`).join('')}</div>`; }

  _build() {
    const s = this.s; let p = ''; for (let f = s.floors - 1; f >= 0; f--) { p += `<span>ช.${f + 1}</span>`; for (let c = 0; c < GEO.COLS; c++) { const k = `${f},${c}`, r = s.rooms[k]; p += r ? `<button data-a="look" data-v="${k}" aria-label="${ROOMS[r.k].n} เลเวล ${r.lv}" style="background-image:url(${roomURL(r.k, r.lv)})"><em>Lv.${r.lv}</em></button>` : `<button data-a="look" data-v="${k}" aria-label="ช่องว่าง ชั้น ${f + 1}">+</button>`; } }
    const up = s.floors < GEO.MAXF ? `<div class="card"><div><div class="r"><h4>ต่อเติมชั้น ${s.floors + 1}</h4></div><p class="small dim">ได้เพิ่ม 4 ช่อง${rentAll(s) ? ' ค่าเช่าขึ้นตามชั้น' : ''}</p><div class="btns"><button class="btn pri" data-a="floor" ${s.money < floorCost(s) ? 'disabled' : ''}>ต่อชั้น · ${N(floorCost(s))} บ.</button></div></div></div>` : '';
    const deed = s.loc === 'beach' ? '' : s.owned ? '<div class="card"><div><h4>โฉนดตึก</h4><p class="small dim">ตึกนี้เป็นของคุณแล้ว ไม่มีค่าเช่าอีกต่อไป</p></div></div>' : `<div class="card"><div><h4>ซื้อตึกจากเจ๊หงส์</h4><p class="small dim">เป้าหมายสุดท้าย ซื้อแล้วไม่ต้องจ่ายค่าเช่าอีกเลย</p><div class="btns"><button class="btn grn" data-a="deed" ${s.money < DEED ? 'disabled' : ''}>ซื้อตึก · ${N(DEED)} บ.</button></div></div></div>`;
    const tide = s.loc === 'beach' ? `<p class="small" style="margin-bottom:9px"><b>น้ำขึ้นใหญ่${tideDay(s) ? 'วันนี้' : `อีก ${4 - s.day % 4} วัน`}</b> ช่วงบ่ายที่นั่งชั้นล่างใช้ไม่ได้${perk(s, 'anchor') ? ' แต่ลุงสมอช่วยยกโต๊ะหนีน้ำให้แล้ว' : ' ชั้นบนนั่งได้ตามปกติ'}</p>` : '';
    return { t: 'ต่อเติมร้าน', b: `<p class="small dim" style="margin-bottom:8px">แตะช่องว่างเพื่อสร้าง แตะห้องเพื่ออัปเกรด กลิ่น เสียง และควันลามไปห้องที่ติดกันทุกทิศ</p>${tide}<div class="plan">${p}</div>${up}${this.branch()}${deed}` };
  }
  branch() { // การ์ดเปิดสาขาใหม่ หรือเดินทางไปอีกสาขา
    const s = this.s, p = s.park; if (!s.owned) return ''; const busy = this.app.sim.night > 0;
    if (!p) return `<div class="card"><div><h4>เปิดสาขาที่หาดหวานน้อย</h4><p class="small dim">ลูกค้าใหม่ ห้องใหม่ ของแปลกให้ผสม และน้ำที่ขึ้นมาถึงโต๊ะ ร้านในซอยจะมีทีมงานดูแลแทน</p>${s.staff.length ? '' : '<p class="small" style="color:var(--red)">ร้านในซอยยังไม่มีพนักงาน ถ้าไปตอนนี้ร้านจะปิดจนกว่าจะกลับมา</p>'}<div class="btns"><button class="btn grn" data-a="branch" ${s.money < BRANCH_COST || busy ? 'disabled' : ''}>เปิดสาขา · ${N(BRANCH_COST)} บ.</button></div></div></div>`;
    const v = parkPay(s); return `<div class="card"><div><h4>${PLACE[p.loc]}</h4><p class="small dim">${p.staff.length ? `ทีมงาน ${p.staff.length} คนดูแลอยู่ ส่งเงินมาคืนละ ${N(v)} บ. ${p.away ? `ไม่ได้ไปดู ${p.away} วันแล้ว ` : ''}ยิ่งทิ้งไว้นานยิ่งส่งน้อยลง` : `ไม่มีพนักงาน ร้านปิดอยู่ เสียค่าดูแลคืนละ ${N(-v)} บ.`}</p>${s.staff.length ? '' : '<p class="small" style="color:var(--red)">สาขานี้ยังไม่มีพนักงาน ถ้าไปตอนนี้ร้านจะปิดจนกว่าจะกลับมา</p>'}<div class="btns"><button class="btn pri" data-a="travel" ${busy ? 'disabled' : ''}>${busy ? 'รอเช้าก่อนถึงจะเดินทางได้' : this.sure === 'travel' ? 'แตะอีกครั้ง ปิดร้านวันนี้แล้วไปเลย' : 'เดินทางไปสาขานี้'}</button></div></div></div>`;
  }
  vibeChips(key, k) { const v = vibe(this.s, key, k), d = ROOMS[k]; let o = ''; if (d.seats) { if (v.smell > 0) o += '<span class="chip good">ได้กลิ่นหอมจากข้างห้อง</span>'; if (v.smell < 0) o += '<span class="chip bad">ติดห้องน้ำ มีกลิ่น</span>'; if (v.noise > (d.noise || 0)) o += `<span class="chip ${d.quiet ? 'bad' : ''}">${d.quiet ? 'เสียงดังเกินไปสำหรับห้องนี้' : 'ได้ยินเสียงข้างห้อง'}</span>`; } if (d.smell > 0) o += '<span class="chip good">ส่งกลิ่นหอม</span>'; if (d.smell < 0) o += '<span class="chip bad">อย่าให้ติดที่นั่ง</span>'; if (d.noise) o += '<span class="chip bad">เสียงดัง</span>'; if (d.quiet) o += '<span class="chip">ต้องการความเงียบ</span>'; if (d.seats && v.smoke) o += '<span class="chip bad">ควันหมึกเข้าห้อง</span>'; if (d.smoke) o += '<span class="chip bad">ควันเข้าห้องที่ติดกัน</span>'; if (d.seats && this.s.loc === 'beach' && key[0] === '0' && !perk(this.s, 'anchor')) o += '<span class="chip bad">วันน้ำขึ้นนั่งไม่ได้</span>'; if (d.view && key[0] !== '0') o += '<span class="chip good">วิวทะเลจากชั้นบน</span>'; return o; }
  _slot(key) {
    const s = this.s, f = +key.split(',')[0]; return { t: `ช่องว่าง ชั้น ${f + 1}`, b: Object.entries(ROOMS).filter(([, d]) => !d.fixed && here(s, d)).map(([k, d]) => { const ok = this.app.sim.canBuild(key, k), cash = s.money >= d.cost[0]; return `<button class="card ${ok && cash ? '' : 'off'}" data-a="make" data-v="${k}" ${ok && cash ? '' : 'disabled'}><img class="thumb" src="${roomURL(k)}" alt=""><div><div class="r"><h4>${d.n}</h4><b class="num">${N(d.cost[0])} บ.</b></div><p class="small dim">${ok ? d.d : 'สร้างได้ตั้งแต่ชั้น 2 ขึ้นไป'}</p>${d.seats ? `<span class="chip">${d.seats[0]} ที่นั่ง</span>` : ''}<span class="chip">ค่าดูแล ${d.up[0]}/วัน</span>${this.vibeChips(key, k)}</div></button>`; }).join('') };
  }
  _room(key) {
    const s = this.s, r = s.rooms[key], d = ROOMS[r.k], nx = d.cost[r.lv], cash = s.money >= nx;
    return { t: `${d.n} Lv.${r.lv}`, b: `<img class="hero" src="${roomURL(r.k, r.lv)}" alt=""><p>${d.d}</p><div style="margin:4px 0 10px">${d.seats ? `<span class="chip">${d.seats[r.lv - 1]} ที่นั่ง</span>` : ''}<span class="chip">ค่าดูแล ${d.up[r.lv - 1]}/วัน</span>${this.vibeChips(key, r.k)}</div>${d.lvd.map((t, i) => `<div class="card ${i > r.lv ? 'off' : ''}" style="align-items:center"><div><h4>Lv.${i + 1}${i + 1 === r.lv ? ' · ตอนนี้' : ''}</h4><p class="small">${t}</p></div>${i === r.lv ? `<button class="btn pri" data-a="up" data-v="${key}" ${cash ? '' : 'disabled'}>อัปเกรด ${N(nx)} บ.</button>` : ''}</div>`).join('')}${d.fixed ? '' : `<div class="btns"><button class="btn" data-a="sell" data-v="${key}">${this.sure === key ? `แตะอีกครั้งเพื่อรื้อ ได้คืน ${N(this.app.sim.sellValue(key))} บ.` : 'รื้อห้องนี้'}</button></div>`}` };
  }
  _menu() {
    const s = this.s; let b = this.tabs([['board', `บอร์ดเมนู ${s.menu.length}/${menuCap(s)}`], ['lab', 'โต๊ะทดลอง']]);
    if (this.tab === 'board') b += `<p class="small dim" style="margin-bottom:9px">เลือกเมนูที่จะขาย ยิ่งหลากหลายยิ่งมีคนถูกใจ ช่วงนี้${season(s).n} ${season(s).ice > season(s).hot ? 'ของเย็นขายดี' : 'ของร้อนขายดี'}</p>` + [...s.known].sort((a, c) => s.menu.includes(c) - s.menu.includes(a)).map(id => { const d = RECIPES[id], on = s.menu.includes(id), st = s.price[id] ?? 1, m = mastery(s, id); return `<div class="card drink ${on ? '' : 'off'}"><img src="${cupURL(id)}" alt=""><div><div class="r"><h4>${d.n}</h4><button class="sw" role="switch" aria-checked="${on}" aria-label="ขาย${d.n}" data-a="onmenu" data-v="${id}"></button></div><p class="small dim">${d.d}</p>${d.tags.map(t => `<span class="chip">${TAG[t]}</span>`).join('')}<span class="chip good">ขายไป ${N(s.sold[id] || 0)} แก้ว${m ? ` · คล่องขั้น ${m}` : ''}</span><div class="price"><button data-a="price" data-v="${id}|-1" aria-label="ลดราคา" ${st ? '' : 'disabled'}>−</button><b>${priceOf(s, id)} บ.<small>${PRICE_STEPS[st][1]}</small></b><button data-a="price" data-v="${id}|1" aria-label="ขึ้นราคา" ${st < 3 ? '' : 'disabled'}>+</button></div></div></div>`; }).join('');
    else {
      const L = this.lab, r = L.res; b += `<div class="lab" aria-live="polite">${r?.id ? `<img src="${cupURL(r.id)}" alt=""><h4>${RECIPES[r.id].n}</h4><p class="small">${RECIPES[r.id].d}</p>` : r ? `<h4>แก้วประหลาด</h4><p>${r.dud}</p>` : `<h4>${BASES[L.b][0]} + ${L.a ? ADDS[L.a][0] : '…'}</h4><p class="small">เจอแล้ว ${s.known.length} จาก ${Object.values(RECIPES).filter(d => !d.at || s.park).length} สูตร</p>`}</div><h3>ฐาน</h3><div class="ing">${Object.entries(BASES).map(([k, [n, c]]) => `<button style="--c:${c}" aria-pressed="${k === L.b}" data-a="base" data-v="${k}">${n}</button>`).join('')}</div><h3>ใส่เพิ่ม</h3><div class="ing">${Object.entries(ADDS).filter(([k]) => s.park || !BEACH_ADDS.includes(k)).map(([k, [n, c]]) => { const key = `${L.b}+${k}`, done = s.tried[key] || s.known.some(id => RECIPES[id].mix === key); return `<button style="--c:${c}" class="${done ? 'done' : ''}" ${done ? 'disabled' : ''} aria-pressed="${k === L.a}" data-a="add" data-v="${k}">${n}</button>`; }).join('')}</div><button class="btn pri wide" data-a="mix" ${L.a && s.money >= researchCost(s) ? '' : 'disabled'}>ผสมเลย · ${researchCost(s)} บ.</button>`;
    }
    return { t: 'เมนูร้าน', b };
  }
  _team() {
    const s = this.s, cap = staffCap(s), bar = (n, v, m) => `<span class="chip">${n} ${'●'.repeat(Math.max(1, Math.min(5, Math.round(v / m * 5))))}</span>`, chips = w => bar('ชง', w.brew * (1 + w.lv * .08), 1.6) + bar('บริการ', w.charm + .02, .27) + `<span class="chip good">${TRAITS[w.tr].n}</span>`;
    let b = `<p class="small dim" style="margin-bottom:9px">เคาน์เตอร์ Lv.${s.rooms['0,0'].lv} ชงพร้อมกันได้ ${s.rooms['0,0'].lv} คน คนที่เหลือช่วยเก็บโต๊ะ · ค่าแรงรวม ${N(wages(s))} บ./วัน</p>`;
    b += s.staff.map(w => `<div class="card"><img class="face" src="${face(w.look)}" alt=""><div><div class="r"><h4>${w.name} Lv.${w.lv + 1}</h4><b class="num small">${w.wage} บ./วัน</b></div>${chips(w)}<p class="small dim">${TRAITS[w.tr].d}</p><div class="meter ${w.mood < 28 ? 'low' : ''}" role="img" aria-label="กำลังใจ ${Math.round(w.mood)} เปอร์เซ็นต์"><i style="width:${w.mood}%"></i></div><p class="small">${w.off ? 'วันนี้หยุด' : w.mood < 28 ? 'ใกล้หมดใจแล้ว ให้พักหน่อย' : w.mood < 60 ? 'เหนื่อยนิดหน่อย' : 'กำลังใจดี'} · ชงไป ${N(w.cups)} แก้ว</p><div class="btns tight"><button class="btn" data-a="rest" data-v="${w.id}" ${w.rest ? 'disabled' : ''}>${w.rest ? 'พรุ่งนี้หยุด' : 'ให้หยุด 1 วัน'}</button><button class="btn" data-a="treat" data-v="${w.id}">เลี้ยงข้าว ฿150</button><button class="btn" data-a="fire" data-v="${w.id}">${this.sure === w.id ? 'แน่ใจนะ?' : 'เลิกจ้าง'}</button></div></div></div>`).join('') || '<p>ตอนนี้มีคุณคนเดียว ทั้งชง ทั้งเก็บโต๊ะ ทั้งยิ้ม</p>';
    b += `<h3>มาสมัครงาน</h3>` + (s.staff.length >= cap ? '<p class="small dim" style="margin-bottom:8px">ทีมเต็มแล้ว อัปเคาน์เตอร์หรือต่อชั้นเพื่อรับเพิ่ม</p>' : '') + (s.cands.map(w => `<div class="card"><img class="face" src="${face(w.look, '#fbd0d6')}" alt=""><div><div class="r"><h4>${w.name}</h4><b class="num small">${w.wage} บ./วัน</b></div>${chips(w)}<p class="small dim">${TRAITS[w.tr].d}</p><div class="btns"><button class="btn grn" data-a="hire" data-v="${w.id}" ${s.staff.length >= cap ? 'disabled' : ''}>รับเข้าทีม</button></div></div></div>`).join('') || '<p class="small dim">วันนี้ไม่มีคนมาสมัคร รออีกไม่เกิน 3 วัน</p>');
    return { t: 'ทีมงาน', m: `${s.staff.length}/${cap} คน`, b };
  }
  _feed() {
    const s = this.s; this.seenPost = s.feed[0]?.id || 0; const src = Object.keys(s.tally).length ? s.tally : s.lastTally, top = Object.entries(src).sort((a, b) => b[1] - a[1]).slice(0, 4);
    let b = `<h3>สัปดาห์นี้บ่นเรื่องอะไร</h3>${top.map(([k, n]) => `<div class="why"><b>${WHY[k]}</b><span>${FIX[k]}</span><em>${n} คน</em></div>`).join('') || '<p class="dim">ยังไม่มีใครบ่น น่าสงสัยมาก</p>'}<h3>รีวิวล่าสุด</h3><p class="small dim" style="margin-bottom:8px">วันนี้ตอบได้อีก ${3 - s.replies} ครั้ง</p>`;
    b += s.feed.map(p => `<div class="card"><img class="face" src="${face(p.look, p.why ? '#fbd0d6' : '#a9d3a3')}" alt=""><div><div class="r"><h4>${p.n}</h4>${stars(p.st)}</div><p>${p.t}</p>${p.re ? `<div class="re"><b>ร้านตอบ: ${REPLIES.find(r => r.k === p.re.k).t}</b><br>${p.re.res}</div>` : p.why && s.replies < 3 ? `<div class="btns">${REPLIES.map(r => `<button class="btn" title="${r.s}" data-a="reply" data-v="${p.id}|${r.k}" ${r.k === 'coupon' && s.money < 100 ? 'disabled' : ''}>${r.t}</button>`).join('')}</div>` : ''}</div></div>`).join('') || '<p class="dim">รีวิวแรกกำลังมา</p>';
    return { t: 'เสียงบ่น', m: `${s.stars.toFixed(1)} ดาว`, b };
  }
  _book() {
    const s = this.s, L = Object.keys(s.legends).length, A = Object.entries(REGS).filter(([, g]) => g.at !== 'beach' || s.park).sort((a, c) => here(s, c[1]) - here(s, a[1])); let b = this.tabs([['regs', `ลูกค้าประจำ ${Object.keys(s.regs).length}/${A.length}`], ['legs', `ตำนานร้าน ${L}/${LEGENDS.length}`]]);
    if (this.tab === 'regs') b += A.map(([id, g], i) => (s.park && g.at !== A[i - 1]?.[1].at ? `<h3>${PLACE[g.at]}</h3>` : '') + (() => { const r = s.regs[id]; if (!r) return `<div class="card off"><img class="face lock" src="${face(g.look)}" alt=""><div><h4>ยังไม่รู้จัก</h4><p class="small">จะมาเมื่อ: ${g.when}</p></div></div>`; const goal = HEARTS[r.ch]; return `<div class="card"><img class="face" src="${face(g.look, '#fbd0d6')}" alt=""><div><h4>${g.n}</h4><p class="small dim">${g.job}</p><p class="small">แก้วโปรด: ${r.fav ? RECIPES[g.fav].n : `${TAG[RECIPES[g.fav].tags[0]]} มี${BASES[RECIPES[g.fav].mix.split('+')[0]][0]}อยู่ในแก้ว`}</p>${goal ? `<div class="hearts"><div class="meter"><i style="width:${r.h / goal * 100}%"></i></div>สนิท ${r.h}/${goal}</div>` : ''}${g.ch.slice(0, r.ch).map(t => `<p class="chap">${t}</p>`).join('')}<p class="small ${r.ch >= 3 ? '' : 'dim'}"><b>${r.ch >= 3 ? 'ช่วยร้านอยู่' : 'ถ้าเปิดใจครบ'}:</b> ${g.perk}</p></div></div>`; })()).join('');
    else b += `<div class="legs">${LEGENDS.map(([id, n, d]) => s.legends[id] ? `<div><b>${n}</b>${d} · วันที่ ${s.legends[id]}</div>` : `<div class="no"><b>${n}</b>${d}</div>`).join('')}</div>`;
    return { t: 'สมุดร้าน', m: '', b };
  }
  _money() {
    const s = this.s, rent = rentAll(s), left = 7 - dow(s), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    return { t: 'บัญชีร้าน', b: `<table>${row('รายได้วันนี้', `${N(s.today.inc)} บ.`)}${row('ขายวันนี้', `${N(s.today.cups)} แก้ว`)}${row('ค่าแรงต่อวัน', `${N(wages(s))} บ.`)}${row('ค่าน้ำค่าไฟค่าดูแลต่อวัน', `${N(upkeep(s))} บ.`)}${s.park ? row(`${PLACE[s.park.loc]}ส่งมาคืนละ`, `${N(parkPay(s))} บ.`) : ''}${!rent ? row('ค่าเช่า', s.saved ? 'ไม่มีทั้งสองสาขา' : 'ไม่มี ตึกเป็นของเรา') : row(left === 1 ? 'ค่าเช่า จ่ายคืนนี้' : `ค่าเช่า${s.owned ? 'สาขาหาด' : ''} จ่ายอีก ${left - 1} วัน`, `${N(rent)} บ.`)}${row('ยืมเงินแม่ไปแล้ว', `${s.loans}/3 ครั้ง`)}</table>${s.loc === 'beach' ? `<h3>สมุดลายเซ็น</h3><p class="small">${s.saved ? 'ครบแล้ว หาดหวานน้อยเป็นของทุกคน' : `ได้ ${N(s.signs)} จาก ${N(SIGN_GOAL)} ชื่อ ลูกค้าที่พอใจเกือบ 4 ดาวขึ้นไปจะเซ็นให้คนละชื่อ`}</p><div class="meter"><i style="width:${Math.min(100, s.signs / SIGN_GOAL * 100)}%"></i></div>` : '<p class="small dim" style="margin:8px 0">แก้วยักษ์บนหลังคาคือเงินที่มีเทียบกับค่าเช่างวดหน้า เต็มแก้วเมื่อไหร่แปลว่ารอด</p>'}${s.buffs.length ? `<h3>มีผลอยู่ตอนนี้</h3><div class="fx">${s.buffs.map(b => `<span class="chip">${{ flow: 'คนเยอะ', quiet: 'คนน้อย', pricey: 'เมล็ดแพง', cheap: 'เมล็ดถูก', happy: 'บรรยากาศดี', grumpy: 'บรรยากาศตึง', fast: 'ทีมคึก', slow: 'เครื่องงอแง' }[b.k]} อีก ${b.d} วัน</span>`).join('')}</div>` : ''}${s.hist.length ? `<h3>วันก่อนๆ</h3><table>${s.hist.slice(-7).reverse().map(h => row(`วันที่ ${h.d} · ${N(h.cups)} แก้ว`, `${h.inc - h.cost >= 0 ? '+' : '−'}${N(Math.abs(h.inc - h.cost))} บ.`)).join('')}</table>` : ''}` };
  }
  _save() {
    const s = this.s; return { t: 'เซฟเกม', m: '', b: `<div class="card"><div><h4>${this.saved ? 'เซฟแล้ว' : 'เบราว์เซอร์นี้ไม่ยอมให้เก็บเซฟ'}</h4><p class="small">${this.saved ? `${esc(s.shop)}${s.park ? ` · ${PLACE[s.loc]}` : ''} · วันที่ ${s.day} เวลา ${hm(s.clock)} น.<br>เกมเซฟเองทุก 10 วินาทีและตอนปิดหน้าเว็บ` : 'คัดลอกรหัสเซฟข้างล่างเก็บไว้แทน'}</p></div></div><h3>ย้ายไปเล่นเครื่องอื่น</h3><p class="small dim">คัดลอกรหัสนี้ แล้วไปวางที่ปุ่ม “มีรหัสเซฟจากเครื่องอื่น” หน้าแรก เก็บไว้เป็นตัวสำรองก็ได้</p><textarea class="code" id="outcode" readonly aria-label="รหัสเซฟ">${this.code || 'กำลังสร้างรหัส…'}</textarea><button class="btn grn wide" data-a="copy" ${this.code ? '' : 'disabled'}>คัดลอกรหัสเซฟ</button><h3>โหลดจากรหัส</h3>${this.loader()}` };
  }
  shoot() { // ทำไฟล์รูปไว้ก่อน เพราะมือถือยอมเปิดหน้าต่างแชร์เฉพาะตอนนิ้วเพิ่งแตะปุ่ม
    const { view, sim } = this.app, s = this.s, cv = shopCard(view, sim, s.feed[this.pick % s.feed.length]); cv.toBlob(b => {
      const old = this.shot; this.shot = { file: new File([b], `brew-and-grumble-day${s.day}.png`, { type: 'image/png' }), url: URL.createObjectURL(b), r: cv.width / cv.height }; if (this.cur === 'photo') this.render(); if (old) URL.revokeObjectURL(old.url);
    });
  }
  _photo() {
    const p = this.shot; if (!p) return { t: 'รูปร้าน', m: '', b: '<div class="shot"></div>' }; const share = navigator.canShare?.({ files: [p.file] });
    return { t: 'รูปร้าน', m: '', b: `<img class="shot" style="aspect-ratio:${p.r}" src="${p.url}" alt="รูปร้าน ${esc(this.s.shop)} ทั้งตึก"><div class="btns">${share ? '<button class="btn grn" data-a="share">แชร์รูป</button>' : ''}<a class="btn ${share ? '' : 'grn'}" href="${p.url}" download="${p.file.name}">บันทึกรูป</a>${this.s.feed.length > 1 ? '<button class="btn" data-a="quote">เปลี่ยนคำบ่น</button>' : ''}</div><p class="small dim" style="margin-top:10px">ถ้ากดแล้วไม่มีอะไรเกิดขึ้น แตะค้างที่รูปแล้วเลือกบันทึก</p>` };
  }
  _load() { return { t: 'โหลดจากรหัสเซฟ', m: '', b: this.loader() }; }
  loader() {
    const p = this.pre; if (p) return `<div class="card"><div><h4>${esc(p.shop)}</h4><p class="small">วันที่ ${N(p.day)} · ${N(p.money)} บ. · ${Object.keys(p.rooms).length + Object.keys(p.park?.rooms || {}).length} ห้อง${p.park ? ' 2 สาขา' : ''}</p></div></div><p class="small dim" style="margin-bottom:9px">โหลดแล้ว ร้านที่เซฟอยู่ในเครื่องนี้จะถูกแทนที่</p><button class="btn pri wide" data-a="load">โหลดร้านนี้</button>`;
    return `<textarea class="code" id="incode" placeholder="วางรหัสที่ขึ้นต้นด้วย CHONG1." aria-label="วางรหัสเซฟ" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>${this.err ? `<p class="small" role="alert" style="color:var(--red);margin-bottom:8px">${this.err}</p>` : ''}<button class="btn wide" data-a="check">ตรวจรหัส</button>`;
  }
  _settings() {
    const sw = (k, t) => `<div class="opt">${t}<button class="sw" role="switch" aria-checked="${opt[k]}" aria-label="${t}" data-a="opt" data-v="${k}"></button></div>`;
    return { t: 'ตั้งค่า', m: '', b: `${sw('music', 'เพลงคาเฟ่')}${sw('sfx', 'เสียงประกอบ')}<div class="btns"><button class="btn wide" data-open="save">เซฟเกมและรหัสย้ายเครื่อง</button></div><h3>วิธีเล่น</h3>${this.how()}<h3>เริ่มใหม่</h3><p class="small dim">ลบร้านนี้แล้วเริ่มจากวันแรก กู้คืนไม่ได้</p><div class="btns"><button class="btn" data-a="reset">${this.sure === 'reset' ? 'แตะอีกครั้งเพื่อลบร้านนี้' : 'ลบร้านแล้วเริ่มใหม่'}</button></div>` };
  }
  how() { return `<p>ลูกค้าเดินเข้าร้าน ต่อคิว สั่ง รอ แล้วไปหาที่นั่งเอง หน้าที่ของคุณคือทำให้เขาบ่นน้อยลง</p><p class="chap"><b>แตะลูกค้าที่รอ</b> เพื่อยิ้มให้ เขาจะใจเย็นลง</p><p class="chap"><b>แตะแก้วเปล่าบนโต๊ะ</b> เพื่อเก็บ โต๊ะที่ยังไม่เก็บนั่งไม่ได้</p><p class="chap"><b>อ่านเสียงบ่น</b> แล้วแก้ร้านตามนั้น คะแนนดีคนยิ่งมา</p><p class="chap"><b>ทุก 7 วันต้องจ่ายค่าเช่า</b> ดูระดับกาแฟในแก้วยักษ์บนหลังคา ถ้าเงินไม่พอแม่จะช่วย แต่ช่วยได้ 3 ครั้ง</p><p class="chap"><b>เก็บเงิน ${N(DEED)} บ.</b> เพื่อซื้อตึกจากเจ๊หงส์ แล้วเปิดสาขาสองที่ริมทะเลได้</p>`; }

  /* ── เรื่องราว ── */
  who(L, n, d) { return `<div class="who"><img src="${face(L, '#a9b0e6')}" alt=""><div><b>${n}</b><span class="dim">${d || ''}</span></div></div>`; }
  fx(list) { return `<div class="fx">${list.map(([n, v]) => `<span class="chip ${typeof v === 'number' ? (v > 0 ? 'good' : 'bad') : ''}">${n} ${typeof v === 'number' ? (v > 0 ? '+' : '−') + (Math.abs(v) < 1 ? Math.abs(v).toFixed(2) : N(Math.abs(v))) : v}</span>`).join('')}</div>`; }
  _event(e) { const s = this.s; if (e.done) return { t: e.t, b: `${this.who(e.who, e.n)}<div class="bubble">${e.done.r}</div>${this.fx(e.done.fx)}<button class="btn pri wide" data-a="ok">กลับไปชงต่อ</button>` }; return { t: e.t, lock: 1, b: `${this.who(e.who, e.n, 'มีเรื่องมาถึงร้าน')}<div class="bubble">${e.d}</div>${e.c.map((c, i) => c.cond && !c.cond(s) ? '' : `<button class="btn choice" data-a="choose" data-v="${i}" ${c.do.m < 0 && s.money < -c.do.m ? 'disabled' : ''}>${c.t}${c.do.m < 0 ? ` (${N(-c.do.m)} บ.)` : ''}</button>`).join('')}` }; }
  _story({ reg, ch }) { const g = REGS[reg]; return { t: `เรื่องของ${g.n}`, m: `ตอน ${ch}/3`, b: `${this.who(g.look, g.n, g.job)}<div class="bubble">${g.ch[ch - 1]}</div>${ch === 3 ? `<div class="fx"><span class="chip good">${g.perk}</span></div>` : ''}<button class="btn pri wide" data-a="ok">${ch === 3 ? 'ขอบคุณที่แวะมา' : 'เติมให้อีกแก้ว'}</button>` }; }
  _week({ bill }) { const row = (a, b, c = '') => `<tr class="${c}"><td>${a}</td><td>${b}</td></tr>`, branch = bill.branch || 0, net = bill.inc + branch - bill.cost - bill.rent; return { t: `ปิดบัญชีสัปดาห์ที่ ${bill.week}`, b: `${!bill.rent ? '' : this.s.owned ? this.who(SAIT.look, SAIT.n, '“ค่าที่ริมหาดจ้ะ ทรายไม่คิดเงิน”') : this.who(REGS.hong.look, 'เจ๊หงส์', '“มาเก็บค่าเช่าจ้ะ”')}<table>${row(`รายได้ ${N(bill.cups)} แก้ว`, `+${N(bill.inc)}`)}${branch ? row('อีกสาขาส่งมา', `${branch > 0 ? '+' : '−'}${N(Math.abs(branch))}`) : ''}${row('ต้นทุน ค่าแรง ค่าดูแล', `−${N(bill.cost)}`)}${row('ค่าเช่า', `−${N(bill.rent)}`)}${row('เหลือจริง', `${net >= 0 ? '+' : '−'}${N(Math.abs(net))} บ.`, 'sum')}</table>${bill.top.length ? `<h3>ลูกค้าบ่นมากสุด</h3>${bill.top.map(([k, n]) => `<div class="why"><b>${WHY[k]}</b><span>${FIX[k]}</span><em>${n} คน</em></div>`).join('')}` : ''}${bill.loan ? `<div class="bubble" style="margin-top:14px">เงินไม่พอจ่าย แม่โอนมาให้ ${N(bill.loan)} บ. พร้อมข้อความ “กินข้าวหรือยังลูก” เหลือให้แม่ช่วยได้อีก ${3 - this.s.loans} ครั้ง</div>` : ''}<button class="btn pri wide" style="margin-top:14px" data-a="ok">เปิดร้านสัปดาห์ใหม่</button>` }; }
  _win() { const s = this.s; return { t: 'ตึกนี้เป็นของคุณ', b: `${this.who(REGS.hong.look, 'เจ๊หงส์', 'อดีตเจ้าของตึก')}<div class="bubble">เจ๊หงส์วางโฉนดลงบนเคาน์เตอร์ แล้วสั่งลาเต้ร้อนหนึ่งแก้ว “จากนี้เจ๊เป็นลูกค้าแล้วนะ ขอบ่นได้เต็มที่เลย” แล้วเจ๊ก็บ่นยาวสี่สิบนาที เป็นคำบ่นที่ไพเราะที่สุดที่ร้านเคยได้ยิน</div><table><tr><td>ใช้เวลา</td><td>${s.day} วัน</td></tr><tr><td>ชงไปทั้งหมด</td><td>${N(s.stats.cups)} แก้ว</td></tr><tr><td>คะแนนร้าน</td><td>${s.stars.toFixed(1)} ดาว</td></tr></table><p style="margin-top:12px">เจ๊หงส์ทิ้งท้ายว่า “มีที่ริมทะเลอยู่แปลงนึงนะ ของเพื่อนเจ๊เอง” ดูได้ที่ปุ่มต่อเติม เมื่อมีเงิน ${N(BRANCH_COST)} บ.</p><button class="btn grn wide" style="margin-top:14px" data-a="ok">เปิดร้านต่อ</button>${SNAP}` }; }
  _arrive() { return { t: 'หาดหวานน้อย', b: `${this.who(SAIT.look, SAIT.n, SAIT.job)}<div class="bubble">“เปิดร้านได้เลยลูก แต่ป้าขอบอกก่อน มีโรงแรมหกสิบชั้นจะมาตั้งตรงนี้ บังแดดทั้งหาด” ป้าทรายยื่นสมุดเปล่ามาให้หนึ่งเล่ม “ถ้ามีคนเซ็นชื่อว่ารักหาดนี้ครบ ${N(SIGN_GOAL)} ชื่อ เขาก็สร้างไม่ได้”</div><p class="chap"><b>ลูกค้าที่พอใจ</b> (เกือบ 4 ดาวขึ้นไป) จะเซ็นให้ ดูได้จากขวดยักษ์บนหลังคา</p><p class="chap"><b>น้ำขึ้นใหญ่ทุก 4 วัน</b> ช่วงบ่ายที่นั่งชั้นล่างใช้ไม่ได้ ต่อชั้นสองไว้หนีน้ำ</p><p class="chap"><b>วันหยุดคนแน่น</b> วันธรรมดาเงียบ มีแต่คนลาป่วย</p><p class="chap"><b>ร้านในซอยส่งเงินมาทุกคืน</b> กลับไปดูบ้างที่ปุ่มต่อเติม ไม่งั้นทีมงานเริ่มขี้เกียจ</p><button class="btn pri wide" style="margin-top:14px" data-a="ok">ถอดรองเท้าแล้วเปิดร้าน</button>` }; }
  _saved() { const s = this.s; return { t: 'หาดนี้ของทุกคน', b: `${this.who(SAIT.look, SAIT.n, SAIT.job)}<div class="bubble">ป้าทรายหอบสมุดหนึ่งเล่มไปวางบนโต๊ะประชุมชั้นสี่สิบ ห้องนั้นเงียบไปนาน แล้วโรงแรมหกสิบชั้นก็ย้ายไปสร้างที่อื่น ที่ซึ่งไม่มีใครรักมากขนาดนี้<br><br>เย็นนั้นเจ๊หงส์นั่งรถทัวร์มาถึงหาด สั่งลาเต้ร้อนกลางแดด นั่งข้างป้าทราย แล้วบ่นเรื่องทรายจนพระอาทิตย์ตก</div><table><tr><td>ใช้เวลาที่หาด</td><td>${s.day - s.beachDay} วัน</td></tr><tr><td>ลายเซ็น</td><td>${N(s.signs)} ชื่อ</td></tr><tr><td>ชงไปทั้งสองสาขา</td><td>${N(s.stats.cups)} แก้ว</td></tr></table><p style="margin-top:12px">ป้าทรายยกที่ให้ใช้ฟรีตลอดไป สาขาหาดไม่มีค่าเช่าอีกแล้ว</p><button class="btn grn wide" style="margin-top:14px" data-a="ok">ชงต่อทั้งสองสาขา</button>${SNAP}` }; }
  _over() { const s = this.s; return { t: 'ปิดร้านก่อนนะ', m: '', lock: 1, b: `<div class="bubble">แม่ช่วยครบสามครั้งแล้ว ${s.owned ? 'ป้าทราย' : 'เจ๊หงส์'}ก็รอมานานแล้ว คุณพลิกป้ายหน้าร้านเป็น “ปิด” แล้วเดินกลับบ้าน พร้อมเครื่องชงหนึ่งเครื่องและแมวหนึ่งตัวที่ตามมาเอง</div><p>ร้านอยู่มาได้ ${s.day} วัน ชงไป ${N(s.stats.cups)} แก้ว</p><button class="btn pri wide" style="margin-top:14px" data-a="again">เปิดร้านใหม่อีกครั้ง</button>` }; }
  _how() { return { t: 'ก่อนเปิดร้าน', m: '', b: `${this.how()}<button class="btn pri wide" style="margin-top:14px" data-a="ok">เปิดประตูร้าน</button>` }; }

  /* ── ปุ่มในแผ่น ── */
  act(a, v, el) {
    const sim = this.app.sim, s = this.s, sure = this.sure; this.sure = null; let snd = 'tap';
    switch (a) {
      case 'ok': return sfx('tap'), this.close(true);
      case 'tab': this.tab = v; if (this.lab) this.lab.res = null; sfx('tap'); return this.render(true);
      case 'look': sfx('tap'); return this.open(s.rooms[v] ? 'room' : 'slot', v);
      case 'make': if (sim.build(this.arg, v)) { sfx('build'); this.app.view.focus(this.arg); this.toast(`สร้าง${ROOMS[v].n}แล้ว`, 'good'); return this.close(true); } break;
      case 'up': if (sim.upgrade(v)) snd = 'build'; break;
      case 'sell': if (sure !== v) { this.sure = v; break; } sfx('wipe'); this.toast(`รื้อแล้ว ได้คืน ${N(sim.sell(v))} บ.`); return this.close(true);
      case 'floor': if (sim.addFloor()) { sfx('build'); this.app.view.focus(`${s.floors - 1},0`); this.toast(`ต่อเติมชั้น ${s.floors} แล้ว`, 'good'); return this.close(true); } break;
      case 'branch': if (sim.openBranch()) this.close(true); return this.app.flush();
      case 'travel': if (sure !== 'travel') { this.sure = 'travel'; break; } sim.travel(); this.close(true); return this.app.flush();
      case 'deed': if (sim.buyDeed()) { this.close(true); return; } break;
      case 'onmenu': { const r = sim.toggleMenu(v); if (r === 'full') this.toast(`บอร์ดเต็ม ${menuCap(s)} เมนู ปิดเมนูอื่นก่อน หรืออัปเคาน์เตอร์`, 'bad'); if (r === 'min') this.toast('ต้องมีอย่างน้อย 1 เมนู', 'bad'); break; }
      case 'price': { const [id, d] = v.split('|'); s.price[id] = Math.max(0, Math.min(3, (s.price[id] ?? 1) + +d)); break; }
      case 'base': this.lab.b = v; this.lab.a = this.lab.res = null; break;
      case 'add': this.lab.a = v; this.lab.res = null; break;
      case 'mix': { const r = sim.mix(this.lab.b, this.lab.a); if (r) { this.lab.res = r; this.lab.a = null; sfx('mix'); setTimeout(() => sfx(r.id ? 'good' : 'bad'), 480); if (r.id && !s.menu.includes(r.id)) this.toast('ได้สูตรใหม่ บอร์ดเต็มอยู่ ไปสลับเมนูที่แท็บบอร์ด'); this.render(true); return; } break; }
      case 'hire': if (sim.hire(v)) { snd = 'good'; this.toast('ยินดีต้อนรับเข้าทีม', 'good'); } break;
      case 'fire': if (sure !== v) { this.sure = v; break; } sim.fire(v); break;
      case 'rest': s.staff.find(w => w.id === v).rest = true; break;
      case 'treat': if (sim.treat(v)) snd = 'smile'; break;
      case 'reply': { const [id, k] = v.split('|'); if (sim.reply(+id, k)) snd = 'bell'; break; }
      case 'choose': this.arg = { ...this.arg, done: sim.choose(this.arg, +v) }; snd = 'bell'; break;
      case 'opt': opt[v] = !opt[v]; localStorage.setItem('chongpai.opt', JSON.stringify(opt)); music(); break;
      case 'copy': navigator.clipboard.writeText(this.code).then(() => this.toast('คัดลอกรหัสแล้ว', 'good'), () => { $('#outcode').select(); this.toast('เลือกรหัสไว้ให้แล้ว กดคัดลอกจากเมนูของเครื่อง'); }); return sfx('good');
      case 'quote': this.pick++; sfx('tap'); return this.shoot();
      case 'share': return navigator.share({ files: [this.shot.file] }).catch(e => { if (e.name !== 'AbortError') this.toast('แชร์จากเบราว์เซอร์นี้ไม่ได้ ลองบันทึกรูปแทน', 'bad'); });
      case 'check': decode($('#incode').value).then(p => { this.pre = p; sfx('bell'); }, () => { this.err = 'รหัสนี้ใช้ไม่ได้ อาจคัดลอกมาไม่ครบ ลองคัดลอกใหม่ทั้งก้อน'; sfx('bad'); }).then(() => this.render()); return;
      case 'load': { const p = this.pre; this.close(true); sfx('good'); this.app.start(p); return this.toast(`กลับมาที่ร้าน ${p.shop} แล้ว`, 'good'); }
      case 'reset': if (sure !== 'reset') { this.sure = 'reset'; break; } return this.app.reset();
      case 'again': return this.app.reset();
    }
    sfx(snd); this.app.flush(); this.render();
  }
}
