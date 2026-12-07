import assert from "node:assert/strict";
import test from "node:test";
import { plantCount, RowSession } from "./RowSession.ts";

function mark(row, plant, observation) {
  row.open(plant);
  row.choose(observation);
}

test("starts in onboarding and only Start enters the row", () => {
  const row = new RowSession();
  assert.equal(row.mode.kind, "intro");
  row.open(1);
  row.review();
  assert.equal(row.mode.kind, "intro");
  row.start();
  assert.equal(row.mode.kind, "row");
  assert.equal(row.countText, `0 of ${plantCount} checked · 0 flagged\n${plantCount} not checked`);
});

test("one pinch per plant leaves a mark; Back leaves nothing", () => {
  const row = new RowSession();
  row.start();
  row.open(2);
  assert.deepEqual(row.mode, { kind: "card", plant: 2 });
  row.back();
  assert.equal(row.mode.kind, "row");
  assert.equal(row.records.size, 0);
  mark(row, 2, "Spots");
  assert.equal(row.mode.kind, "row");
  assert.equal(row.markLabel(2), "▲ Spots");
  assert.equal(row.flaggedCount, 1);
});

test("a wrong mark can be changed or cleared", () => {
  const row = new RowSession();
  row.start();
  mark(row, 4, "Looks healthy");
  mark(row, 4, "Yellowing");
  assert.equal(row.markLabel(4), "■ Yellowing");
  row.open(4);
  row.clearMark();
  assert.equal(row.records.has(4), false);
  assert.equal(row.mode.kind, "row");
});

test("invalid plants and observations are ignored", () => {
  const row = new RowSession();
  row.start();
  for (const plant of [0, 6, 1.5, NaN]) row.open(plant);
  assert.equal(row.mode.kind, "row");
  row.open(1);
  row.choose("Blight");
  assert.equal(row.records.size, 0);
});

test("summary counts, lists flags in row order and hands off only when something is flagged", () => {
  const row = new RowSession();
  row.start();
  row.review();
  row.askExpert();
  assert.equal(row.mode.kind, "summary", "no hand-off with nothing flagged");
  row.back();
  mark(row, 4, "Yellowing");
  mark(row, 1, "Looks healthy");
  mark(row, 2, "Spots");
  row.review();
  assert.equal(row.countText, "3 of 5 checked · 2 flagged\n2 not checked");
  assert.equal(row.flaggedLines, "Plant 2 · ▲ Spots\nPlant 4 · ■ Yellowing");
  assert.equal(row.pip(3), "○\n3");
  row.askExpert();
  assert.equal(row.mode.kind, "handoff");
  assert.match(row.handoffText, /• Plant 2 · Spots\n• Plant 4 · Yellowing/);
  assert.match(row.handoffText, /no photos/);
  row.sendHandoff();
  assert.deepEqual(row.mode, { kind: "finish", finish: "handoff" });
  assert.equal(row.handedOff, true);
  assert.match(row.finishText, /2 plants queued for an expert\nSimulated: nothing was sent/);
});

test("field map then row plan tags only flagged plants and lists sample actions", () => {
  const row = new RowSession();
  row.start();
  mark(row, 3, "Spots");
  mark(row, 5, "Looks healthy");
  row.review();
  row.openMap();
  assert.deepEqual(row.mode, { kind: "map", view: "water" });
  assert.equal(row.sectionLabel(2, "water"), "Dry · 15%");
  assert.equal(row.sectionLabel(5, "water"), "Wet · 38%");
  assert.match(row.mapText("water"), /sample values\nSection 2 is dry: water there/);
  row.setMapView("nutrient");
  assert.deepEqual(row.mode, { kind: "map", view: "nutrient" });
  assert.equal(row.sectionLabel(4, "nutrient"), "Low N pattern?\nGet a soil test");
  assert.equal(row.sectionLabel(1, "nutrient"), "");
  assert.doesNotMatch(row.mapText("nutrient") + row.planText, /\d+\s*(kg|g|ml|l)\b/i, "never a dosage");
  row.back();
  assert.equal(row.mode.kind, "summary");
  row.openMap();
  row.leavePlan();
  assert.deepEqual(row.mode, { kind: "finish", finish: "plan" });
  assert.equal(row.markLabel(3), "▲ Spots · re-check");
  assert.equal(row.markLabel(5), "● Looks healthy");
  assert.deepEqual(row.planItems, ["Water section 2", "Re-check plant 3", "Soil test near plant 4"]);
  assert.match(row.finishText, /Row plan left in the row/);
  assert.equal(row.planFor(2), "Water here");
  assert.equal(row.planFor(3), "Re-check");
  assert.equal(row.planFor(4), "Soil test");
  assert.equal(row.planFor(5), "");
});

test("simulated suggestion is labelled data, never the mark", () => {
  const row = new RowSession();
  row.start();
  assert.equal(row.suggestionText(2), "Leaf spot · 72% confidence");
  assert.equal(row.suggestsIssue(2), true);
  assert.equal(row.suggestsIssue(1), false);
  row.open(2);
  row.choose("Looks healthy"); // the grower can disagree with the suggestion
  assert.equal(row.markLabel(2), "● Looks healthy");
});

test("scout again asks first; Keep returns, Clear empties the row", () => {
  const row = new RowSession();
  row.start();
  mark(row, 1, "Spots");
  row.review();
  row.openMap();
  row.leavePlan();
  row.scoutAgain();
  assert.deepEqual(row.mode, { kind: "confirmClear", finish: "plan" });
  row.back();
  assert.deepEqual(row.mode, { kind: "finish", finish: "plan" });
  assert.equal(row.records.size, 1);
  row.scoutAgain();
  row.confirmClear();
  assert.equal(row.mode.kind, "row");
  assert.equal(row.records.size, 0);
  assert.equal(row.handedOff, false);
});

test("back walks up one level from every screen", () => {
  const row = new RowSession();
  row.start();
  mark(row, 2, "Spots");
  row.review();
  row.askExpert();
  row.back();
  assert.equal(row.mode.kind, "summary");
  row.back();
  assert.equal(row.mode.kind, "row");
  row.reset();
  assert.equal(row.mode.kind, "intro");
  assert.equal(row.records.size, 0);
});
