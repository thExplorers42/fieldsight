/**
 * Pure scouting-session logic for the Leaf Scout row. No Lens APIs, so it runs
 * under Node tests and inside Lens Studio unchanged.
 *
 * Everything here is a simulated practice record for one session: the plants
 * are synthetic, the grower makes every call, the "AI suggestion" is a fixed
 * stand-in table, soil values are sample data, and the expert hand-off sends
 * nothing anywhere.
 */
export type Observation = "Spots" | "Yellowing" | "Looks healthy";

export interface ScoutRecord {
  observation: Observation;
  recheck: boolean;
}

export type FinishKind = "handoff" | "plan";
export type MapView = "water" | "nutrient";

export type RowMode =
  | { kind: "intro" }
  | { kind: "row" }
  | { kind: "card"; plant: number }
  | { kind: "summary" }
  | { kind: "handoff" }
  | { kind: "map"; view: MapView }
  | { kind: "finish"; finish: FinishKind }
  | { kind: "confirmClear"; finish: FinishKind };

export const rowName = "Row 3";
export const plantCount = 5;
export const observations: readonly Observation[] = ["Spots", "Yellowing", "Looks healthy"];

/** Shape + word for each mark, so nothing depends on colour alone. */
export const markSymbol: Record<Observation, string> = {
  "Spots": "▲",
  "Yellowing": "■",
  "Looks healthy": "●",
};

export function isFlag(observation: Observation): boolean {
  return observation !== "Looks healthy";
}

/**
 * Stand-in for an on-device model: a fixed, labelled table per synthetic plant.
 * The Lens always shows it as "Simulated AI suggestion" and asks the grower to
 * confirm with an extension officer. It never decides the mark.
 */
export const SIMULATED_SUGGESTION: Record<number, { issue: string; confidence: number }> = {
  1: { issue: "No issue seen", confidence: 84 },
  2: { issue: "Leaf spot", confidence: 72 },
  3: { issue: "No issue seen", confidence: 79 },
  4: { issue: "Interveinal yellowing", confidence: 66 },
  5: { issue: "No issue seen", confidence: 81 },
};

/** Sample soil moisture per bed section (% volumetric water), one section per plant. */
export const SAMPLE_MOISTURE: readonly number[] = [26, 15, 24, 29, 38];
/** Sample nitrogen pattern per section: only a pattern to test for, never a dose. */
export const SAMPLE_NITROGEN: readonly ("even" | "low")[] = ["even", "even", "even", "low", "even"];

export type MoistureClass = "Dry" | "OK" | "Wet";
export function moistureClass(value: number): MoistureClass {
  return value < 20 ? "Dry" : value >= 35 ? "Wet" : "OK";
}

export class RowSession {
  mode: RowMode = { kind: "intro" };
  readonly records = new Map<number, ScoutRecord>();
  /** True once the simulated hand-off was "sent" in this session. */
  handedOff = false;

  start(): void {
    if (this.mode.kind === "intro") this.mode = { kind: "row" };
  }

  open(plant: number): void {
    if (this.mode.kind !== "row") return;
    if (!Number.isInteger(plant) || plant < 1 || plant > plantCount) return;
    this.mode = { kind: "card", plant };
  }

  choose(observation: Observation): void {
    if (this.mode.kind !== "card") return;
    if (!observations.includes(observation)) return;
    this.records.set(this.mode.plant, { observation, recheck: false });
    this.handedOff = false;
    this.mode = { kind: "row" };
  }

  clearMark(): void {
    if (this.mode.kind !== "card") return;
    this.records.delete(this.mode.plant);
    this.mode = { kind: "row" };
  }

  review(): void {
    if (this.mode.kind === "row") this.mode = { kind: "summary" };
  }

  askExpert(): void {
    if (this.mode.kind === "summary" && this.flaggedCount > 0) this.mode = { kind: "handoff" };
  }

  sendHandoff(): void {
    if (this.mode.kind !== "handoff") return;
    this.handedOff = true;
    this.mode = { kind: "finish", finish: "handoff" };
  }

  openMap(): void {
    if (this.mode.kind === "summary") this.mode = { kind: "map", view: "water" };
  }

  setMapView(view: MapView): void {
    if (this.mode.kind === "map") this.mode = { kind: "map", view };
  }

  /** Leave the row plan in place: flagged plants get a re-check tag on their stems. */
  leavePlan(): void {
    if (this.mode.kind !== "map") return;
    for (const record of this.records.values()) {
      if (isFlag(record.observation)) record.recheck = true;
    }
    this.mode = { kind: "finish", finish: "plan" };
  }

  scoutAgain(): void {
    if (this.mode.kind === "finish") this.mode = { kind: "confirmClear", finish: this.mode.finish };
  }

  confirmClear(): void {
    if (this.mode.kind !== "confirmClear") return;
    this.records.clear();
    this.handedOff = false;
    this.mode = { kind: "row" };
  }

  back(): void {
    switch (this.mode.kind) {
      case "card":
      case "summary":
        this.mode = { kind: "row" };
        break;
      case "handoff":
      case "map":
      case "finish":
        this.mode = { kind: "summary" };
        break;
      case "confirmClear":
        this.mode = { kind: "finish", finish: this.mode.finish };
        break;
    }
  }

  /** Test and demo reset: back to the onboarding state with no records. */
  reset(): void {
    this.records.clear();
    this.handedOff = false;
    this.mode = { kind: "intro" };
  }

  get checkedCount(): number {
    return this.records.size;
  }

  get flaggedCount(): number {
    let count = 0;
    for (const record of this.records.values()) if (isFlag(record.observation)) count++;
    return count;
  }

  get flaggedPlants(): number[] {
    const plants: number[] = [];
    for (let plant = 1; plant <= plantCount; plant++) {
      const record = this.records.get(plant);
      if (record && isFlag(record.observation)) plants.push(plant);
    }
    return plants;
  }

  markLabel(plant: number): string {
    const record = this.records.get(plant);
    if (!record) return "";
    const base = `${markSymbol[record.observation]} ${record.observation}`;
    return record.recheck ? `${base} · re-check` : base;
  }

  /** One short glyph per plant for the summary's row map. */
  pip(plant: number): string {
    const record = this.records.get(plant);
    return record ? `${markSymbol[record.observation]}\n${plant}` : `○\n${plant}`;
  }

  get countText(): string {
    const unchecked = plantCount - this.checkedCount;
    const flagged = this.flaggedCount;
    // Short lines (<= 32 characters) read at a glance; hollow pips also show the unchecked plants.
    const line = `${this.checkedCount} of ${plantCount} checked · ${flagged} flagged`;
    return unchecked > 0 ? `${line}\n${unchecked} not checked` : line;
  }

  get flaggedLines(): string {
    const lines = this.flaggedPlants.map(plant => `Plant ${plant} · ${this.markLabel(plant)}`);
    return lines.length > 0 ? lines.join("\n") : "No plants flagged in this row.";
  }

  get handoffText(): string {
    const plants = this.flaggedPlants;
    const lines = plants.map(plant => `• Plant ${plant} · ${this.records.get(plant)!.observation}`);
    return [
      "To: crop advisor (demo contact)",
      `${rowName} · ${plants.length} ${plants.length === 1 ? "plant" : "plants"} flagged`,
      ...lines,
      "Your marks only · no photos",
    ].join("\n");
  }

  get finishText(): string {
    const count = this.flaggedCount;
    const plants = `${count} ${count === 1 ? "plant" : "plants"}`;
    if (this.mode.kind === "finish" || this.mode.kind === "confirmClear") {
      return this.mode.finish === "handoff"
        ? `${plants} queued for an expert\nSimulated: nothing was sent`
        : `Row plan left in the row\nThis session only`;
    }
    return "";
  }

  suggestionText(plant: number): string {
    const s = SIMULATED_SUGGESTION[plant];
    return s ? `${s.issue} · ${s.confidence}% confidence` : "";
  }

  /** True when the simulated suggestion names an issue (drives the issue reference image). */
  suggestsIssue(plant: number): boolean {
    const s = SIMULATED_SUGGESTION[plant];
    return !!s && s.issue !== "No issue seen";
  }

  get drySections(): number[] {
    return SAMPLE_MOISTURE.map((v, i) => (moistureClass(v) === "Dry" ? i + 1 : 0)).filter(i => i > 0);
  }

  get lowNitrogenSections(): number[] {
    return SAMPLE_NITROGEN.map((n, i) => (n === "low" ? i + 1 : 0)).filter(i => i > 0);
  }

  /** Label floating over one bed section in the current map view. */
  sectionLabel(section: number, view: MapView): string {
    if (view === "water") {
      const v = SAMPLE_MOISTURE[section - 1];
      return `${moistureClass(v)} · ${v}%`;
    }
    return SAMPLE_NITROGEN[section - 1] === "low" ? "Low N pattern?\nGet a soil test" : "";
  }

  mapText(view: MapView): string {
    if (view === "water") {
      const dry = this.drySections;
      return dry.length > 0
        ? `Soil moisture · sample values\nSection ${dry.join(", ")} is dry: water there`
        : "Soil moisture · sample values\nNo dry sections";
    }
    const low = this.lowNitrogenSections;
    return low.length > 0
      ? `Possible nitrogen pattern\nnear plant ${low.join(", ")} → get a soil test`
      : "Nutrients · sample values\nNo pattern to test for";
  }

  /** The plan items left in the row, in walking order. */
  get planItems(): string[] {
    const items: string[] = [];
    for (const s of this.drySections) items.push(`Water section ${s}`);
    const flagged = this.flaggedPlants;
    if (flagged.length > 0) items.push(`Re-check plant${flagged.length > 1 ? "s" : ""} ${flagged.join(", ")}`);
    for (const s of this.lowNitrogenSections) items.push(`Soil test near plant ${s}`);
    return items;
  }

  /** Tag left on one section's stake in the row plan ("" when nothing is planned there). */
  planFor(section: number): string {
    const items: string[] = [];
    if (this.drySections.includes(section)) items.push("Water here");
    const record = this.records.get(section);
    if (record && isFlag(record.observation)) items.push("Re-check");
    if (this.lowNitrogenSections.includes(section)) items.push("Soil test");
    return items.join("\n");
  }

  get planText(): string {
    return [`${rowName} plan · this session`, ...this.planItems.map(i => `• ${i}`)].join("\n");
  }
}
