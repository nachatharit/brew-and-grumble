// เสียงสังเคราะห์ทั้งหมด ไม่มีไฟล์เสียง
let ac, out, mus, timer; export const opt = { sfx: true, music: true };
const tone = (f, t, d, v = .1, type = 'sine', to, dest = out) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(dest); o.start(t); o.stop(t + d + .02); };
const noise = (t, d, v, f, q = 1, dest = out) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); n.buffer = b; const l = ac.createBiquadFilter(), g = ac.createGain(); l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = v; n.connect(l).connect(g).connect(dest); n.start(t); };
export function wake() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; mus.connect(lp).connect(ac.destination); } revive(); music(); }
export const revive = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }; // iPhone พักเสียงเองตอนล็อกจอหรือมีสายเข้า ต้องปลุกตอนนิ้วแตะ
export const hush = q => q ? ac?.suspend() : revive();
let last = 0;
export function sfx(k) {
  if (!ac || !opt.sfx) return; const t = ac.currentTime;
  if (k === 'coin') { if (t - last < .09) return; last = t; tone(1180, t, .09, .035, 'triangle'); tone(1760, t + .05, .16, .03, 'triangle'); }
  if (k === 'tap') tone(420, t, .06, .06, 'triangle', 300);
  if (k === 'smile') { tone(660, t, .12, .07); tone(990, t + .07, .2, .06); }
  if (k === 'wipe') { noise(t, .16, .22, 2600, 2); tone(1400, t + .1, .12, .04); }
  if (k === 'build') { for (const i of [0, .11, .22]) { noise(t + i, .07, .5, 700, 1); tone(180, t + i, .08, .12, 'square', 90); } tone(880, t + .36, .3, .06); }
  if (k === 'good') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .07, .28, .06, 'triangle'));
  if (k === 'bad') { tone(240, t, .2, .1, 'triangle', 160); tone(180, t + .15, .3, .1, 'triangle', 110); }
  if (k === 'bell') { tone(1568, t, .6, .07); tone(2093, t + .12, .8, .06); }
  if (k === 'mix') { noise(t, .5, .25, 900, 3); for (let i = 0; i < 6; i++) tone(300 + i * 90, t + i * .07, .09, .04, 'sine', 420 + i * 90); }
}
// เพลงคาเฟ่วนไม่รู้จบ: คอร์ด ii-V-I-vi นุ่มๆ กับทำนองสุ่ม
const CH = [[62, 65, 69, 72], [55, 65, 71, 74], [60, 64, 67, 71], [57, 64, 67, 72]], hz = m => 440 * 2 ** ((m - 69) / 12), SC = [72, 74, 76, 79, 81, 84]; let bar = 0, next = 0;
export function music() {
  if (!ac) return; mus.gain.value = opt.music ? .5 : 0; if (timer) return; next = ac.currentTime + .1;
  timer = setInterval(() => { if (!opt.music || ac.state !== 'running') { next = Math.max(next, ac.currentTime + .1); return; } while (next < ac.currentTime + .6) { const c = CH[bar % 4], B = .72; c.forEach((m, i) => { tone(hz(m), next + i * .025, 2.6, .045, 'triangle', 0, mus); tone(hz(m), next + B * 2.5 + i * .015, .9, .022, 'triangle', 0, mus); }); tone(hz(c[0] - 12), next, 1.3, .1, 'sine', 0, mus); tone(hz(c[0] - 5), next + B * 2, 1, .07, 'sine', 0, mus); for (let i = 0; i < 4; i++) { noise(next + i * B + B / 2 * 1.12, .05, .05, 6000, 1, mus); if (Math.random() < .42) tone(hz(SC[Math.floor(Math.random() * 6)]), next + i * B + (Math.random() < .4 ? B * .56 : 0), .7, .035, 'sine', 0, mus); } bar++; next += B * 4; } }, 200);
}
