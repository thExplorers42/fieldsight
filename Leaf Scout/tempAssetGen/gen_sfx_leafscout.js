// Offline cues for Leaf Scout (CLAD build-sfx presets, local synthesis only).
const path = require('path');
const fs = require('fs');
const audio = require('/Users/saurabh/.codex/plugins/cache/ls-extensions/ls-clad/1.1.0/skills/build-sfx/tools');
const PROJECT_ASSETS_SFX = '/Users/saurabh/.t3/worktrees/ar-with-specs/specs-farming-c33b2861af4b2c7b/Leaf Scout/Assets/GeneratedSFX';
fs.mkdirSync(PROJECT_ASSETS_SFX, { recursive: true });
const p = audio.sfx_presets;
const SR = audio.SAMPLE_RATE;
function out(name, buf, gain) {
  audio.mix_bus.masterChain(buf, { normalize: 'peak' });
  const g = buf.left ? buf : null;
  const scale = (b) => { for (let i = 0; i < b.length; i++) b[i] *= gain; };
  if (g) { scale(g.left); scale(g.right); } else scale(buf);
  audio.WavBuilder.write(buf, path.join(PROJECT_ASSETS_SFX, name + '.wav'));
}
// card opens: quiet airy focus + soft blip
const open = new Float32Array(Math.floor(0.35 * SR));
audio.addInto(open, p.uiHover({ seed: 11 }), 0, 0.8);
audio.addInto(open, p.uiBlip({ seed: 12, pitch: -3 }), Math.floor(0.02 * SR), 0.5);
out('leaf_open', open, 0.55);
// mark: a stake pushed into soil (soft wood knock + low thump)
const stake = p.impact({ material: 'wood', size: 0.35, seed: 21 });
const mark = new Float32Array(Math.floor(0.6 * SR));
audio.addInto(mark, stake.left || stake, 0, 0.9);
audio.addInto(mark, p.uiPop({ seed: 22, pitch: -5 }), Math.floor(0.03 * SR), 0.35);
out('leaf_mark', mark, 0.7);
// summary: the row lights up
out('row_summary', p.magicChime({ seed: 31 }), 0.55);
// end-flow confirm (send / re-check / clear)
out('soft_confirm', p.uiClick({ character: 'soft', seed: 41 }), 0.6);
console.log('ok');
