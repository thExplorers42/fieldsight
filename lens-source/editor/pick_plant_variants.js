// Show one chilli variant per row plant (A, B, C, A, B).
const scene = pluginSystem.findInterface(Editor.Model.IModel).project.scene;
const all = [];
const walk = o => { all.push(o); for (const c of o.children) walk(c); };
for (const r of scene.rootSceneObjects) walk(r);
const pick = {1: "ChilliA", 2: "ChilliB", 3: "ChilliC", 4: "ChilliA", 5: "ChilliB"};
const out = [];
for (let i = 1; i <= 5; i++) {
  const body = all.find(o => o.name === `Plant${i}Body`);
  const sub = []; const w2 = o => { sub.push(o); for (const c of o.children) w2(c); }; w2(body);
  for (const o of sub) if (/^Chilli[ABC]$/.test(o.name)) { o.enabled = o.name === pick[i]; out.push(`${i}:${o.name}=${o.enabled}`); }
}
return out;

