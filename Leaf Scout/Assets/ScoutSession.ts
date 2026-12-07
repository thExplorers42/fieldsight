export type Sample = "A" | "B";
export type Mark = "observed" | "review";

export const samples = {
  A: { label: "Sample A", feature: "Pale leaf edge" },
  B: { label: "Sample B", feature: "Dark speckles" },
} as const;

export const referenceLabel = "Reference · Even tone";
export const simulationLabel = "Simulated plant";

type Screen =
  | { kind: "plant" }
  | { kind: "compare"; sample: Sample }
  | { kind: "confirm"; sample: Sample; mark: Mark };

export class ScoutSession {
  screen: Screen = { kind: "plant" };
  private readonly marks: Partial<Record<Sample, Mark>> = {};
  private lastMarked: Sample | undefined;

  select(sample: Sample): void {
    if (this.screen.kind === "plant") {
      this.screen = { kind: "compare", sample };
    }
  }

  request(mark: Mark): void {
    if (this.screen.kind === "compare") {
      this.screen = { kind: "confirm", sample: this.screen.sample, mark };
    }
  }

  cancel(): void {
    if (this.screen.kind === "confirm") {
      this.screen = { kind: "compare", sample: this.screen.sample };
    }
  }

  back(): void {
    if (this.screen.kind === "compare") {
      this.screen = { kind: "plant" };
    }
  }

  confirm(): void {
    if (this.screen.kind !== "confirm") return;

    const { sample, mark } = this.screen;
    this.marks[sample] = mark;
    this.lastMarked = sample;
    this.screen = { kind: "plant" };
  }

  markFor(sample: Sample): Mark | undefined {
    return this.marks[sample];
  }

  get status(): string {
    if (!this.lastMarked) return "Select a sample leaf";

    const sample = this.lastMarked;
    const action = this.marks[sample] === "review"
      ? "Review flagged · This session"
      : "Observation recorded · This session";
    return `${samples[sample].label} · ${action}`;
  }
}
