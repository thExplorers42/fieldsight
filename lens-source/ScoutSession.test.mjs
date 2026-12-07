import assert from "node:assert/strict";
import test from "node:test";
import { referenceLabel, samples, ScoutSession, simulationLabel } from "./ScoutSession.ts";

test("starts clean with an explicit simulation label and distinct fixtures", () => {
  const session = new ScoutSession();
  assert.deepEqual(session.screen, { kind: "plant" });
  assert.equal(session.markFor("A"), undefined);
  assert.equal(session.markFor("B"), undefined);
  assert.equal(simulationLabel, "Simulated plant");
  assert.match(referenceLabel, /Reference/);
  assert.notEqual(samples.A.feature, samples.B.feature);
});

test("either sample can be opened and dismissed", () => {
  const session = new ScoutSession();
  for (const sample of ["A", "B"]) {
    session.select(sample);
    assert.deepEqual(session.screen, { kind: "compare", sample });
    session.back();
    assert.deepEqual(session.screen, { kind: "plant" });
  }
});

test("cancel leaves the prior marker and the selected sample intact", () => {
  const session = new ScoutSession();
  session.select("A");
  session.request("observed");
  session.confirm();
  session.select("A");
  session.request("review");
  session.cancel();
  assert.deepEqual(session.screen, { kind: "compare", sample: "A" });
  assert.equal(session.markFor("A"), "observed");
});

test("confirmed observation and review attach to separate samples", () => {
  const session = new ScoutSession();
  session.select("A");
  session.request("observed");
  assert.equal(session.markFor("A"), undefined);
  session.confirm();
  assert.equal(session.markFor("A"), "observed");
  assert.match(session.status, /Sample A · Observation recorded/);

  session.select("B");
  session.request("review");
  session.confirm();
  assert.equal(session.markFor("A"), "observed");
  assert.equal(session.markFor("B"), "review");
  assert.equal(session.status, "Sample B · Review flagged · This session");

  const restarted = new ScoutSession();
  assert.equal(restarted.markFor("A"), undefined);
  assert.equal(restarted.markFor("B"), undefined);
});

test("ignores actions from unavailable controls and duplicate confirmation", () => {
  const session = new ScoutSession();
  session.request("review");
  session.confirm();
  assert.deepEqual(session.screen, { kind: "plant" });
  session.select("A");
  session.request("observed");
  session.select("B");
  session.request("review");
  session.back();
  session.confirm();
  session.confirm();
  assert.equal(session.markFor("A"), "observed");
  assert.equal(session.markFor("B"), undefined);
});
