import { SHOP_NAMES, RECIPES, TYPES, REGS, SOIS, placeOf, SAY } from './data.js';
import { JURY_SAY } from './cup.js';
import { DECO } from './deco.js';
import { Sim, newState, fall, pick } from './sim.js';
import { View } from './view.js';
import { UI, hm } from './ui.js';
import { clearCache } from './art.js';
import { sfx, wake, hush, opt, revive } from './sound.js';

const $ = q => document.querySelector(q), KEY = 'chongpai.v1';
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
Object.assign(opt, load('chongpai.opt') || {});

function demoState() { // ร้านตัวอย่างที่วิ่งอยู่หลังหน้าแรก
  const s = newState('ชงไปบ่นไป'); s.floors = 2; s.fame = 52; s.stars = 4.4; s.clock = 9;
  Object.assign(s.rooms, { '0,0': { k: 'counter', lv: 3 }, '0,1': { k: 'seats', lv: 3 }, '0,2': { k: 'bakery', lv: 2 }, '0,3': { k: 'toilet', lv: 2 }, '1,0': { k: 'cat', lv: 3 }, '1,1': { k: 'garden', lv: 3 }, '1,2': { k: 'photo', lv: 3 }, '1,3': { k: 'stage', lv: 2 } });
  s.menu = ['latte', 'thaitea', 'pinkmilk', 'matchalatte', 'orangecoffee', 'esyen', 'peasoda', 'cocoa'].filter(k => RECIPES[k]); s.known = [...s.menu]; return s;
}
const app = {
  playing: false, paused: false, speed: 1,
  start(state, fresh) {
    this.home = null; this.view.cars = []; this.view.says.clear(); this.sim = new Sim(state); this.sim.out.length = 0; this.ui.q.length = 0; this.playing = true; this.paused = false; this.speed = 1;
    $('#title').hidden = true; $('#hud').hidden = $('#nav').hidden = false; this.view.bottom = 88; this.view.fx = []; this.view.floors = state.floors; this.view.home(); this.ui.controls(); this.ui.seenPost = state.feed[0]?.id || 0; this.save(); if (fresh) this.ui.queue(state.soi ? 'settle' : 'how');
  },
  save() { if (!this.playing || this.sim.s.over) return false; try { localStorage.setItem(KEY, JSON.stringify(this.sim.snapshot())); return true; } catch { return false; } },
  reset() { localStorage.removeItem(KEY); this.playing = false; location.reload(); },
  flush() { // ส่งเหตุการณ์จากซิมไปหน้าจอ
    const { ui, view } = this;
    for (const e of this.sim.out.splice(0)) {
      if (e.type === 'pop') view.pop(e.x, e.f, e.t);
      if (!this.playing) continue;
      switch (e.type) {
        case 'coin': sfx('coin'); break;
        case 'toast': ui.toast(e.t, e.good ? 'good' : e.bad ? 'bad' : ''); if (e.bad) sfx('bad'); break;
        case 'legend': ui.toast(`ตำนานใหม่: ${e.n}`, 'legend'); sfx('good'); break;
        case 'event': ui.queue('event', e.e); break;
        case 'story': ui.queue('story', e); break;
        case 'week': ui.queue('week', e); break;
        case 'win': ui.queue('win'); sfx('good'); break;
        case 'over': // มีร้านอื่นในตระกูล: เซฟร้านนั้นแทนทันที เผื่อปิดหน้าเว็บตรงนี้
          if (this.sim.s.past?.length) { this.home = fall(this.sim.snapshot()); try { localStorage.setItem(KEY, JSON.stringify(this.home)); } catch { /* เก็บไม่ได้ก็ยังกลับร้านเดิมได้ */ } } else localStorage.removeItem(KEY);
          ui.queue('over'); break;
        case 'quest': sfx('bell'); break;
        case 'dayEnd': ui.toast(`ปิดร้าน ขายได้ ${e.cups} แก้ว รับ ${e.inc.toLocaleString('th-TH')} บ.${e.branch ? ` · ${e.branch > 0 ? 'อีกสาขาส่งมา' : 'จ่ายให้อีกสาขา'} ${Math.abs(e.branch).toLocaleString('th-TH')} บ.` : ''}${e.signs ? ` · ได้ลายเซ็นที่หาด ${e.signs} ชื่อ` : ''}${e.lost ? ` · เดินหนี ${e.lost} คน${e.line ? ` (คิวล้น ${e.line})` : ''}` : ''}`); break;
        case 'sign': view.pop(e.x, e.f, 'sign'); break;
        case 'travel': { const s = this.sim.s; view.fx = []; view.cars = []; view.says.clear(); view.floors = s.floors; view.home(); ui.seenPost = s.feed[0]?.id || 0; sfx('good'); ui.toast(`เดินทางถึง${placeOf(s)}แล้ว`, 'good'); if (e.first) ui.queue('arrive'); this.save(); break; }
        case 'balk': if (!view.says.size && Math.random() < .3) view.say(e.id, pick(SAY.line)); break;
        case 'saved': ui.queue('saved'); sfx('good'); break;
        case 'invite': case 'pass': ui.queue(e.type); break;
        case 'duel': ui.queue('duel', e); sfx(e.win ? 'good' : 'bad'); break;
        case 'jury': view.pop(e.x, e.f, e.v > 0 ? `กรรมการ +${e.v}` : e.v < 0 ? `กรรมการ −${-e.v}` : 'กรรมการส่ายหน้า'); break;
        case 'day': this.save(); break;
      }
    }
  },
  tap(x, y) {
    if (!this.playing || this.ui.busy) return; const { sim, view, ui } = this, h = view.hit(sim, x, y); if (!h) return;
    if (h.dirty) { if (sim.wipe(h.dirty)) sfx('wipe'); } else if (h.c) {
      const c = h.c; if (sim.smile(c.id)) { sfx('smile'); view.pop(c.x, c.f, 'heart'); const deco = Object.values(sim.s.deco); view.say(c.id, !c.jury && deco.length && Math.random() < .35 ? DECO[pick(deco)].say : pick(c.jury ? JURY_SAY : ['โอ๊ย ใจเย็นลงเลย', 'ยิ้มสวยนะเนี่ย', 'รอได้ค่ะ รอได้', 'เห็นแก่รอยยิ้มนะ'])); } else { sfx('tap'); const n = c.reg ? REGS[c.reg].n : c.jury ? 'กรรมการ (มั้ง)' : TYPES[c.type].n; view.say(c.id, c.st === 'sit' ? `${n}: ${RECIPES[c.drink].n}` : c.angry ? 'ไม่รอแล้ว!' : c.st === 'pose' ? 'ขออีกรูปนะ' : c.smiled ? 'ยังรออยู่นะ' : n); }
    } else if (h.key) { sfx('tap'); ui.open(sim.s.rooms[h.key] ? 'room' : 'slot', h.key); } else if (h.cup) { sfx('tap'); ui.open('money'); }
    this.flush();
  },
};
window.game = app;
app.sim = new Sim(demoState()); app.view = new View($('#world'), (x, y) => app.tap(x, y)); app.ui = new UI(app);
document.fonts?.addEventListener('loadingdone', clearCache); // ฟอนต์มาช้ากว่าภาพแรก ต้องวาดป้ายใหม่

const saved = load(KEY); $('#shop').value = pick(SHOP_NAMES);
if (saved?.v === 1) { const c = $('#cont'); c.hidden = false; c.textContent = `เล่นต่อ: ${saved.shop}\n${saved.soi ? `${SOIS[saved.soi]?.n} ` : saved.loc === 'beach' ? 'สาขาหาด ' : ''}วันที่ ${saved.day}${saved.run && !saved.run.night ? ` เวลา ${hm(saved.clock)} น.` : ''}`; c.className = 'big'; $('#go').className = 'ghost'; $('#go').textContent = 'เปิดร้านใหม่'; $('#start').insertBefore(c, $('#start').firstChild); c.onclick = () => { wake(); sfx('bell'); app.start(saved); }; }
$('#code').onclick = () => { wake(); sfx('tap'); app.ui.open('load'); };
$('#dice').onclick = () => { const i = $('#shop'); let n; do n = pick(SHOP_NAMES); while (n === i.value); i.value = n; };
let sureNew = false;
$('#start').onsubmit = e => { e.preventDefault(); if (saved && !sureNew) { sureNew = true; $('#go').textContent = saved.past?.length ? `แตะอีกครั้ง ร้านเดิมจะหายไปทั้ง ${saved.past.length + 1} ร้าน` : 'แตะอีกครั้ง ร้านเดิมจะหายไป'; return; } wake(); sfx('bell'); document.activeElement?.blur(); app.start(newState($('#shop').value.trim() || 'ชงไปบ่นไป'), true); };
const toggle = () => { app.paused = !app.paused; app.ui.controls(); sfx('tap'); };
$('#pause').onclick = toggle; $('#speed').onclick = () => { app.speed = { 1: 2, 2: 4, 4: 1 }[app.speed]; app.paused = false; app.ui.controls(); sfx('tap'); }; $('#fit').onclick = () => { app.view.fit(); sfx('tap'); };
addEventListener('keydown', e => { if (e.code === 'Space' && app.playing && !app.ui.busy && !['BUTTON', 'INPUT'].includes(e.target.tagName)) { e.preventDefault(); toggle(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) app.save(); hush(document.hidden); });
addEventListener('pagehide', () => app.save()); addEventListener('touchend', revive); setInterval(() => app.save(), 10000);

let last = performance.now();
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!app.playing || (!app.paused && !app.ui.busy)) { const sp = app.playing ? app.speed : 1; let left = dt * sp; while (left > 0 && !app.ui.busy) { app.sim.tick(Math.min(left, .06)); left -= .06; app.flush(); } }
  app.view.sync(); app.view.draw(app.sim, dt); if (app.playing) app.ui.hud(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
