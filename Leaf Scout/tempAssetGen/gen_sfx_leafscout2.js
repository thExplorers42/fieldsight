// Leaf Scout ambience and choreography cues (CLAD build-sfx engine, offline synthesis only).
const path = require('path');
const fs = require('fs');
const audio = require('/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools');
const PROJECT_ASSETS_SFX = '/Users/saurabh/.t3/worktrees/ar-with-specs/specs-farming-c33b2861af4b2c7b/Leaf Scout/Assets/GeneratedSFX';
fs.mkdirSync(PROJECT_ASSETS_SFX, { recursive: true });
const SR = audio.SAMPLE_RATE;
const p = audio.sfx_presets;
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function finish(name, buf, peak) {
  const chans = buf.left ? [buf.left, buf.right] : [buf];
  let m = 0; for (const c of chans) for (let i = 0; i < c.length; i++) m = Math.max(m, Math.abs(c[i]));
  for (const c of chans) for (let i = 0; i < c.length; i++) c[i] *= peak / (m || 1);
  audio.WavBuilder.write(buf, path.join(PROJECT_ASSETS_SFX, name + '.wav'));
}

// --- ambience: soft wind with sparse birdsong, 24 s, seamless (crossfaded tail into head)
const DUR = 24, XF = 2;
const wind = audio.granular.windTexture(DUR + XF, 0.35, { seed: 4 });
const L = new Float32Array(Math.floor((DUR + XF) * SR)), R = new Float32Array(L.length);
const wl = wind.left || wind, wr = wind.right || wind;
for (let i = 0; i < L.length; i++) { L[i] = wl[i] * 0.55; R[i] = wr[i] * 0.55; }
const r = rnd(77);
function chirp(at, base, pan) {
  // a small songbird phrase: 2-5 quick FM sweeps
  const notes = 2 + Math.floor(r() * 4);
  let t = at;
  for (let k = 0; k < notes; k++) {
    const len = 0.05 + r() * 0.09;
    const f0 = base * (0.9 + r() * 0.3), f1 = f0 * (1.15 + r() * 0.5);
    const s = audio.sweep(f0, f1, len, 'sine', 'exponential');
    audio.adsrExp(s, 0.004, len * 0.4, 0.4, len * 0.4, 3);
    const off = Math.floor(t * SR);
    audio.addInto(L, s, off, 0.12 * (1 - pan));
    audio.addInto(R, s, off, 0.12 * (1 + pan));
    t += len + 0.03 + r() * 0.05;
  }
}
for (let t = 1.0; t < DUR - 1; t += 1.6 + r() * 3.2) chirp(t, 2600 + r() * 1800, r() * 1.4 - 0.7);
const n = Math.floor(DUR * SR), x = Math.floor(XF * SR);
const outL = L.slice(0, n), outR = R.slice(0, n);
for (let i = 0; i < x; i++) { const g = i / x; outL[i] = outL[i] * g + L[n + i] * (1 - g); outR[i] = outR[i] * g + R[n + i] * (1 - g); }
finish('ambience_field', { left: outL, right: outR }, 0.5);

// --- arrival: a soft rising swell and a warm two-note chime
const arrive = new Float32Array(Math.floor(2.2 * SR));
const swell = p.riser({ duration: 1.1, seed: 5 });
audio.addInto(arrive, swell.left || swell, 0, 0.35);
audio.addInto(arrive, audio.synth_voices.bell(76, 1.2, 80, 120), Math.floor(0.95 * SR), 0.5);
audio.addInto(arrive, audio.synth_voices.bell(83, 1.2, 70, 120), Math.floor(1.15 * SR), 0.4);
finish('arrival', audio.mix_bus.applyFx(arrive, { reverb: 'mediumRoom', gain: 0.9 }), 0.7);

// --- map opens: a gentle low whoosh
finish('map_open', p.whoosh({ duration: 0.7, size: 0.4, direction: 'up', seed: 9 }), 0.55);

// --- finale: four bell bursts 0.28 s apart on a rising major arpeggio, sparkle on the last
const fin = new Float32Array(Math.floor(2.6 * SR));
[72, 76, 79, 84].forEach((m, k) => audio.addInto(fin, audio.synth_voices.bell(m, 1.4, 95 - k * 4, 120), Math.floor(k * 0.28 * SR), 0.6));
const sp = p.sparkle({ duration: 1.2, seed: 13 });
audio.addInto(fin, sp.left || sp, Math.floor(0.84 * SR), 0.25);
finish('finale', audio.mix_bus.applyFx(fin, { reverb: 'mediumRoom', gain: 0.9 }), 0.75);
console.log('ok');
