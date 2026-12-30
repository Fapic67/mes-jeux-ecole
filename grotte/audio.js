/* Sons générés : nappe grave, gouttes, effets. Aucun fichier. */
let C, out, wet; export let on = localStorage.gr_snd !== '0';
export function toggle() { on = !on; localStorage.gr_snd = on ? '1' : '0'; if (on) start(); if (out) out.gain.setTargetAtTime(on ? .8 : 0, C.currentTime, .2); return on; }
export function start() {
  if (C) { C.resume(); return; } if (!on) return;
  try { C = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  out = C.createGain(); out.gain.value = .8; out.connect(C.destination);
  const n = C.sampleRate * 3.2 | 0, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  wet = C.createConvolver(); wet.buffer = b; const w = C.createGain(); w.gain.value = .55; wet.connect(w); w.connect(out);
  for (const [f, g, p] of [[41.2, .1, .03], [61.8, .045, .05], [82.6, .03, .07], [123.4, .012, .11]]) { const o = C.createOscillator(), a = C.createGain(), l = C.createOscillator(), m = C.createGain(); o.type = f < 60 ? 'triangle' : 'sine'; o.frequency.value = f; a.gain.value = g; l.frequency.value = p; m.gain.value = g * .6; l.connect(m); m.connect(a.gain); o.connect(a); a.connect(out); a.connect(wet); o.start(); l.start(); }
  (function drip() { setTimeout(() => { if (on && !document.hidden) { const f = 900 + Math.random() * 1300; tone(f, .05, .16, 'sine', f * 1.5, .02); } drip(); }, 1800 + Math.random() * 5200); })();
  document.addEventListener('visibilitychange', () => document.hidden ? C.suspend() : C.resume());
}
function tone(f, g, d, type = 'sine', to, a = .005, t = 0) { if (!C || !on) return; const T = C.currentTime + t, o = C.createOscillator(), v = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + d); v.gain.setValueAtTime(0.0001, T); v.gain.exponentialRampToValueAtTime(g, T + a); v.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(v); v.connect(out); v.connect(wet); o.start(T); o.stop(T + d + .05); }
function hiss(g, d, f, q = 1, to, t = 0, type = 'bandpass') { if (!C || !on) return; const T = C.currentTime + t, n = C.sampleRate * d | 0, b = C.createBuffer(1, n, C.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = C.createBufferSource(), l = C.createBiquadFilter(), v = C.createGain(); s.buffer = b; l.type = type; l.frequency.setValueAtTime(f, T); if (to) l.frequency.exponentialRampToValueAtTime(to, T + d); l.Q.value = q; v.gain.setValueAtTime(g, T); v.gain.exponentialRampToValueAtTime(.0001, T + d); s.connect(l); l.connect(v); v.connect(out); v.connect(wet); s.start(T); }
export const sfx = {
  tap() { tone(520, .05, .07, 'sine', 700); }, step() { hiss(.16, .09, 420, 1.2); hiss(.12, .08, 360, 1.2, 0, .13); },
  stone() { hiss(.5, .5, 240, .7, 70, 0, 'lowpass'); tone(70, .3, .35, 'sine', 38); }, dice() { for (let i = 0; i < 6; i++) hiss(.18, .04, 1900 + Math.random() * 1500, 4, 0, i * .07 + Math.random() * .02); },
  good() { tone(523, .08, .5); tone(784, .07, .7, 'sine', 0, .005, .09); }, bad() { tone(196, .12, .5, 'triangle', 146); tone(185, .1, .6, 'triangle', 130, .005, .06); },
  hurt() { tone(150, .3, .3, 'sawtooth', 60); hiss(.25, .18, 700, .8); }, card() { hiss(.2, .35, 900, .7, 3200); tone(98, .2, 1.4, 'triangle', 92, .02, .15); },
  rumble() { hiss(.8, 1.6, 160, .6, 50, 0, 'lowpass'); }, water() { hiss(.35, 1.5, 500, .8, 1500); }, gas() { hiss(.22, 1.8, 3800, .9, 2200); },
  horror() { tone(740, .09, 1.5, 'sawtooth', 180, .3); tone(783, .08, 1.5, 'sawtooth', 160, .3); hiss(.2, 1.3, 1200, 5, 300); }, turn() { tone(392, .07, .5); tone(587, .06, .8, 'sine', 0, .005, .12); },
  boom() { hiss(1, 1.4, 900, .5, 60, 0, 'lowpass'); tone(80, .5, .8, 'sine', 28); }, win() { [392, 494, 587, 784].forEach((f, i) => tone(f, .1, 1.6, 'sine', 0, .02, i * .16)); }, lose() { [196, 185, 147, 98].forEach((f, i) => tone(f, .14, 1.8, 'triangle', 0, .03, i * .3)); },
};
export const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
