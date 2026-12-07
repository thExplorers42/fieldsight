import { Button } from "UIKit.lspkg/Scripts/Components/Button/Button";
import { addContentToElement } from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory";
import {
  isFlag, MapView, moistureClass, Observation, observations, plantCount, rowName, RowSession,
  SAMPLE_MOISTURE, SAMPLE_NITROGEN, SIMULATED_SUGGESTION,
} from "./RowSession";

/**
 * Leaf Scout: a field companion for one crop row. Walk a synthetic row, mark what
 * you see on each plant (a labelled, simulated AI suggestion sits beside the
 * reference), review the row, read a sample-data water and nutrient map on the
 * bed, and leave a row plan in place (or a simulated expert hand-off).
 *
 * Scene contract: this script sits on the `ScoutRow` root. Every object it
 * drives is a named descendant (see lens-source/README.md for the tree).
 * Row-local units are centimetres with y = 0 on the floor.
 */

const MARK_COLORS: Record<Observation, vec4> = {
  "Spots": new vec4(1.0, 0.56, 0.22, 1),
  "Yellowing": new vec4(1.0, 0.88, 0.26, 1),
  "Looks healthy": new vec4(0.48, 0.98, 0.70, 1),
};
const MARK_KEY: Record<Observation, string> = {
  "Spots": "Spots",
  "Yellowing": "Yellowing",
  "Looks healthy": "Healthy",
};
const WHITE = new vec4(0.96, 0.98, 0.96, 1);
const SOFT = new vec4(0.78, 0.90, 0.92, 1);
const CYAN = new vec4(0.60, 0.95, 1.0, 1);

/** Distance (cm, on the ground plane) at which a plant offers "Mark what I see". */
const FOCUS_RADIUS = 150;
/** Height factor of a flagged plant's beacon while walking (full height in the summary). */
const TRAIL = 0.3;
/** Seconds the prompt rests on a just-marked plant before offering "Pinch to change". */
const QUIET_SECONDS = 1.6;
/** Distance from the row-end ring that opens the summary on its own. */
const END_RADIUS = 75;
/** Seconds the title holds alone before the greeting and Start appear. */
const TITLE_SECONDS = 2.6;
/** Gap between finale bursts (matches the four bells in finale.wav). */
const BURST_GAP = 0.28;
const STRIP_KEY: Record<string, string> = { Dry: "Dry", OK: "Ok", Wet: "Wet" };

interface Section {
  strips: Map<string, SceneObject>;
  label: Text;
  drip: SceneObject;
  pin: SceneObject;
  pinLabel: Text;
}

interface Burst {
  target: SceneObject;
  at: number;
  until: number;
}

interface Plant {
  root: SceneObject;
  leafAnchor: SceneObject;
  halo: SceneObject;
  marks: Map<Observation, SceneObject>;
  markText: Text;
  beacons: Map<Observation, SceneObject>;
  shownMark: Observation | null;
}

interface Tween {
  target: SceneObject;
  from: vec3;
  to: vec3;
  elapsed: number;
  duration: number;
  delay: number;
  overshoot: boolean;
}

function find(parent: SceneObject, name: string): SceneObject {
  const queue = [parent];
  while (queue.length > 0) {
    const object = queue.shift()!;
    if (object.name === name) return object;
    for (let i = 0; i < object.getChildrenCount(); i++) queue.push(object.getChild(i));
  }
  throw new Error(`Leaf Scout: no object named ${name} under ${parent.name}`);
}

function textOf(parent: SceneObject, name: string): Text {
  const text = find(parent, name).getComponent("Component.Text");
  if (!text) throw new Error(`Leaf Scout: ${name} has no Text component`);
  return text;
}

@component
export class LeafRow extends BaseScriptComponent {
  /** The SPECS camera (Camera Object in the Base Template). */
  @input camera!: SceneObject;
  /** Show each plant's prompt by walking up to it. LEAF tests turn this off and call focus(). */
  @input autoFocus: boolean = true;
  /** Place the row on the ground found by World Query; otherwise use the assumed eye height. */
  @input placeOnGround: boolean = true;
  @input assumedEyeHeight: number = 150;
  /** Sound in place of haptics: open the card, set a mark, light the row, confirm an end action. */
  @input @allowUndefined sfxOpen: AudioTrackAsset;
  @input @allowUndefined sfxMark: AudioTrackAsset;
  @input @allowUndefined sfxSummary: AudioTrackAsset;
  @input @allowUndefined sfxConfirm: AudioTrackAsset;
  @input @allowUndefined sfxArrival: AudioTrackAsset;
  @input @allowUndefined sfxMap: AudioTrackAsset;
  @input @allowUndefined sfxFinale: AudioTrackAsset;
  /** Quiet looping field bed (wind and birds), kept well under the cues. */
  @input @allowUndefined ambience: AudioTrackAsset;

  static instance: LeafRow | null = null;

  readonly session = new RowSession();
  focused = 0;

  private plants: Plant[] = [];
  private tweens: Tween[] = [];
  /** Authored local scale per animated object (imported prefabs carry a x100 m-to-cm root scale). */
  private baseScales = new Map<SceneObject, vec3>();
  private markPrompt!: SceneObject;
  private markCaption!: Text;
  private markButtonHost!: SceneObject;
  private card!: SceneObject;
  private cardTitle!: Text;
  private cardClear!: SceneObject;
  private cardLeader!: SceneObject;
  private panels!: Record<string, SceneObject>;
  private rowEnd!: SceneObject;
  private floorNote!: Text;
  private pips: Text[] = [];
  private texts!: Record<string, Text>;
  private endArmed = true;
  private floorResolved = false;
  private floorTimer = 0;
  private hitSession: HitTestSession | null = null;
  private time = 0;
  /** Ignore presses for a moment after any change, so one pinch never lands on the next screen too. */
  private lockedUntil = 0;
  /** Plant whose prompt rests briefly after a mark, so the closing pinch can't land on it. */
  private quietPlant = 0;
  private quietUntil = 0;
  private sounds = new Map<string, AudioComponent>();
  /** Cues played this session, in order (read by LEAF scenarios; also logged). */
  readonly cues: string[] = [];
  private sections: Section[] = [];
  private fieldMap!: SceneObject;
  private plan!: SceneObject;
  /** True once the grower left the row plan; its stakes stay in the row until cleared. */
  planLeft = false;
  private bursts: Burst[] = [];
  private burstRings: SceneObject[] = [];
  private cardSuggest!: Text;
  private cardIssueRefs!: Map<string, SceneObject>;
  private introStart = 0;
  /** Arrival stage: 0 title alone, 1 greeting and Start shown. */
  private introStage = 1;
  private sweep!: SceneObject;
  private sweepUntil = 0;
  /** The map panel is easing back into view after the grower turned. */
  private following = false;
  /** Plan stakes breathe gently until this time, after the finale. */
  private glowUntil = 0;

  onAwake(): void {
    LeafRow.instance = this;
    this.createEvent("OnStartEvent").bind(() => this.setup());
    this.createEvent("UpdateEvent").bind(() => this.update(getDeltaTime()));
  }

  // ------------------------------------------------------------------ setup

  private setup(): void {
    const root = this.sceneObject;
    for (let i = 1; i <= plantCount; i++) this.plants.push(this.setupPlant(i));

    this.markPrompt = find(root, "MarkPrompt");
    this.markCaption = textOf(root, "MarkCaption");
    this.markButtonHost = this.bind("MarkWhatISee", "Mark what I see", 24, 7, () => {
      this.session.open(this.focused);
      this.cue("open");
    });

    this.card = find(root, "Card");
    this.cardTitle = textOf(root, "CardTitle");
    this.cardLeader = find(root, "CardLeader");
    this.cardLeader.enabled = false;
    this.cardSuggest = textOf(root, "CardSuggest");
    this.cardIssueRefs = new Map([
      ["Leaf spot", find(root, "CardIssueSpots")],
      ["Interveinal yellowing", find(root, "CardIssueYellowing")],
    ]);
    this.bind("ChooseSpots", "▲ Spots", 12, 6, () => this.choose("Spots"));
    this.bind("ChooseYellowing", "■ Yellowing", 13, 6, () => this.choose("Yellowing"));
    this.bind("ChooseHealthy", "● Looks healthy", 14.5, 6, () => this.choose("Looks healthy"));
    this.bind("CardBack", "Back", 10, 5, () => this.session.back());
    this.cardClear = this.bind("CardClear", "Clear mark", 13, 5, () => {
      if (this.session.mode.kind === "card") this.quiet(this.session.mode.plant);
      this.session.clearMark();
      this.cue("confirm");
    });

    this.rowEnd = find(root, "RowEnd");
    this.bind("ReviewRow", "Review row", 18, 6.5, () => this.openSummary());

    this.panels = {
      intro: find(root, "Intro"),
      summary: find(root, "Summary"),
      handoff: find(root, "Handoff"),
      finish: find(root, "Finish"),
      confirmClear: find(root, "ConfirmClear"),
      map: find(root, "MapPanel"),
    };
    this.bind("StartScouting", "Start scouting", 22, 7, () => this.session.start());
    this.bind("AskExpert", "Ask an expert", 18, 6.5, () => this.session.askExpert());
    this.bind("OpenMap", "Field map", 18, 6.5, () => {
      this.session.openMap();
      this.cue("map");
    });
    this.bind("SummaryBack", "Back to row", 14, 5, () => this.closeSummary());
    this.bind("SendHandoff", "Send (simulated)", 20, 6.5, () => {
      this.session.sendHandoff();
      this.finale();
    });
    this.bind("MapWater", "Water", 15, 6, () => this.showMap("water"));
    this.bind("MapNutrient", "Nutrients", 15, 6, () => this.showMap("nutrient"));
    this.bind("LeavePlan", "Leave row plan", 20, 6.5, () => {
      this.session.leavePlan();
      this.planLeft = true;
      this.finale();
    });
    this.bind("MapBack", "Back to summary", 17, 5, () => this.session.back());
    this.bind("HandoffBack", "Back", 10, 5, () => this.session.back());
    this.bind("ScoutAgain", "Scout again", 17, 6.5, () => this.session.scoutAgain());
    this.bind("FinishBack", "Back to summary", 17, 5, () => this.session.back());
    this.bind("ClearYes", "Clear marks", 16, 6.5, () => {
      this.session.confirmClear();
      this.planLeft = false;
      this.cue("confirm");
    });
    this.bind("ClearNo", "Keep marks", 15, 6.5, () => this.session.back());

    this.texts = {};
    for (const name of ["SummaryCount", "SummaryLines", "HandoffBody", "FinishTitle", "FinishBody",
      "ClearText", "SummaryHint", "MapTitle", "MapBody"]) {
      this.texts[name] = textOf(root, name);
    }
    for (let i = 1; i <= plantCount; i++) this.pips.push(textOf(root, `Pip${i}`));
    this.floorNote = textOf(root, "FloorNote");
    this.fieldMap = find(root, "FieldMap");
    this.plan = find(root, "RowPlan");
    for (let i = 1; i <= plantCount; i++) this.sections.push(this.setupSection(i));
    for (let i = 1; i <= 4; i++) {
      const ring = find(root, `FinaleBurst${i}`);
      ring.enabled = false;
      this.burstRings.push(ring);
    }
    this.sweep = find(root, "ArrivalSweep");
    this.sweep.enabled = false;
    this.paintStaticText(root);

    this.setupSounds();
    if (this.placeOnGround) this.startGroundSearch();
    else this.useAssumedFloor("Ground search off");
    this.placeInFront(this.panels.intro, 82, 0, 0);
    this.arrive();
    this.render();
  }

  private setupSection(index: number): Section {
    const root = find(this.sceneObject, `MapSection${index}`);
    const strips = new Map<string, SceneObject>();
    for (const key of ["Dry", "Ok", "Wet", "LowN", "Even"]) strips.set(key, find(root, `MapStrip${index}${key}`));
    const label = textOf(root, `MapLabel${index}`);
    label.textFill.color = WHITE;
    const pinLabel = textOf(this.sceneObject, `PlanLabel${index}`);
    pinLabel.textFill.color = WHITE;
    return { strips, label, drip: find(root, `DripGlow${index}`), pin: find(this.sceneObject, `PlanStake${index}`), pinLabel };
  }

  private setupPlant(index: number): Plant {
    const root = find(this.sceneObject, `Plant${index}`);
    const leafAnchor = find(root, `Plant${index}Leaf`);
    // Turn the leaf under scrutiny toward the aisle: blade facing the grower, tip out and up.
    const blade = new vec3(-0.35, 0.45, 0.82).normalize();
    const tip = new vec3(-0.90, 0.20, -0.49).normalize();
    leafAnchor.getTransform().setWorldRotation(quat.lookAt(blade, tip));
    const marks = new Map<Observation, SceneObject>();
    const beacons = new Map<Observation, SceneObject>();
    for (const o of observations) {
      const mark = find(root, `Plant${index}Mark${MARK_KEY[o]}`);
      mark.enabled = false;
      marks.set(o, mark);
      if (isFlag(o)) {
        const beacon = find(root, `Plant${index}Beacon${MARK_KEY[o]}`);
        beacon.enabled = false;
        beacons.set(o, beacon);
      }
    }
    const halo = find(root, `Plant${index}Halo`);
    halo.enabled = false;
    const markText = textOf(root, `Plant${index}MarkText`);
    textOf(root, `Plant${index}Tag`).textFill.color = SOFT;
    return { root, leafAnchor, halo, marks, markText, beacons, shownMark: null };
  }

  private paintStaticText(root: SceneObject): void {
    const tints: Array<[string, vec4]> = [
      ["IntroTitle", WHITE], ["IntroBody", WHITE], ["IntroNote", CYAN], ["SimBadge", CYAN],
      ["MarkCaption", CYAN], ["CardTitle", WHITE], ["CardPointer", CYAN], ["CardRefLabel", SOFT],
      ["CardNote", CYAN], ["RowEndLabel", WHITE], ["SummaryTitle", WHITE], ["SummaryCount", WHITE],
      ["SummaryLines", WHITE], ["SummaryHint", CYAN], ["SummaryNote", CYAN], ["HandoffTitle", WHITE],
      ["HandoffBody", WHITE], ["HandoffNote", CYAN], ["FinishTitle", WHITE], ["FinishBody", WHITE],
      ["ClearText", WHITE], ["FloorNote", SOFT], ["CardSuggestTitle", CYAN], ["CardSuggest", WHITE],
      ["CardConfirm", SOFT], ["MapTitle", WHITE], ["MapBody", WHITE], ["MapHint", CYAN], ["MapNote", CYAN],
    ];
    for (const [name, color] of tints) textOf(root, name).textFill.color = color;
  }

  /** Attach a UI Kit button to a named host object. */
  private bind(name: string, label: string, width: number, height: number, action: () => void): SceneObject {
    const host = find(this.sceneObject, name);
    const button = host.createComponent(Button.getTypeName()) as Button;
    button.setVariant({ theme: "System3", shape: "Rectangle", style: "Primary" });
    button.size = new vec3(width, height, 1);
    button.initialize();
    addContentToElement(host, { text: label });
    const unsubscribe = button.onTriggerUp.add(() => {
      if (this.time < this.lockedUntil) return;
      this.lockedUntil = this.time + 0.7;
      const before = this.session.mode.kind;
      action();
      this.afterAction(before);
      this.render();
    });
    this.createEvent("OnDestroyEvent").bind(unsubscribe);
    return host;
  }

  private choose(observation: Observation): void {
    const plant = this.session.mode.kind === "card" ? this.session.mode.plant : 0;
    this.session.choose(observation);
    if (plant > 0) {
      this.popMark(plant);
      this.quiet(plant);
      this.cue("mark");
    }
  }

  private setupSounds(): void {
    const tracks: Array<[string, AudioTrackAsset | undefined]> = [
      ["open", this.sfxOpen], ["mark", this.sfxMark], ["summary", this.sfxSummary], ["confirm", this.sfxConfirm],
      ["arrival", this.sfxArrival], ["map", this.sfxMap], ["finale", this.sfxFinale],
    ];
    for (const [name, track] of tracks) {
      if (!track) continue;
      const audio = this.sceneObject.createComponent("Component.AudioComponent") as AudioComponent;
      audio.audioTrack = track;
      audio.playbackMode = Audio.PlaybackMode.LowLatency; // feedback tied to a pinch
      audio.volume = name === "summary" || name === "finale" ? 0.8 : 0.6;
      this.sounds.set(name, audio);
    }
    if (this.ambience) {
      const bed = this.sceneObject.createComponent("Component.AudioComponent") as AudioComponent;
      bed.audioTrack = this.ambience;
      bed.volume = 0.16; // a bed under the cues, never over them
      bed.play(-1);
    }
  }

  /** Graceful arrival: bed and plants grow in with a settle, a light ring sweeps the row, then the title. */
  private arrive(): void {
    this.introStart = this.time;
    this.introStage = 0;
    this.tween(find(this.sceneObject, "RaisedBed"), new vec3(1, 0.05, 1), vec3.one(), 0.6);
    for (let i = 0; i < this.plants.length; i++) {
      const body = find(this.plants[i].root, `Plant${i + 1}Body`);
      this.tween(body, new vec3(0.04, 0.04, 0.04), vec3.one(), 0.7, 0.25 + 0.14 * i, true);
    }
    this.tween(find(this.sceneObject, "HeroPot"), new vec3(0.04, 0.04, 0.04), vec3.one(), 0.7, 0.2, true);
    this.tween(this.panels.intro, new vec3(0.6, 0.6, 0.6), vec3.one(), 0.5, 0.4, true);
    this.sweep.enabled = true;
    this.sweepUntil = this.time + 1.6;
    this.cue("arrival");
  }

  /** Finish the arrival at once (a pinch or a test reset skips ahead). */
  private settleArrival(): void {
    this.introStage = 1;
    this.sweep.enabled = false;
    this.sweepUntil = 0;
  }

  private showMap(view: MapView): void {
    this.session.setMapView(view);
    this.cue("map");
    this.popStrips();
  }

  /** The finale: up to four bursts 0.28 s apart over the plan stakes (or flagged plants), with rising bells. */
  private finale(): void {
    this.cue("finale");
    const targets: SceneObject[] = [];
    if (this.planLeft) {
      for (let i = 0; i < this.sections.length; i++) {
        if (this.session.planFor(i + 1)) targets.push(this.sections[i].pin);
      }
    } else {
      for (const plant of this.session.flaggedPlants) targets.push(this.plants[plant - 1].halo);
    }
    if (targets.length === 0) return;
    this.bursts = [];
    for (let k = 0; k < this.burstRings.length; k++) {
      const ring = this.burstRings[k];
      const target = targets[k % targets.length];
      const t = ring.getTransform();
      const top = this.planLeft ? new vec3(0, 76, 0) : vec3.zero(); // the stake's cap
      t.setWorldPosition(target.getTransform().getWorldPosition().add(top));
      ring.enabled = false;
      this.bursts.push({ target: ring, at: this.time + 0.05 + BURST_GAP * k, until: this.time + 0.05 + BURST_GAP * k + 0.9 });
    }
    if (this.planLeft) {
      this.glowUntil = this.time + 4;
      let order = 0;
      for (const section of this.sections) {
        if (section.pin.enabled) this.tween(section.pin, new vec3(1, 0.05, 1), vec3.one(), 0.5, BURST_GAP * order++, true);
      }
    }
  }

  /** Play a feedback sound; every cue also has a visual change, so sound is never the only signal. */
  private cue(name: string): void {
    this.cues.push(name);
    print(`[LeafRow] cue ${name}`);
    const audio = this.sounds.get(name);
    if (!audio) return;
    if (audio.isPlaying()) audio.stop(false);
    audio.play(1);
  }

  /** Rest the prompt on this plant for a moment; it comes back with "Pinch to change". */
  private quiet(plant: number): void {
    this.quietPlant = plant;
    this.quietUntil = this.time + QUIET_SECONDS;
  }

  private openSummary(): void {
    this.session.review();
  }

  private closeSummary(): void {
    this.session.back();
    this.endArmed = false; // don't re-open until the grower walks away and back
  }

  // ------------------------------------------------------------------ public API (LEAF + demo)

  /** Offer "Mark what I see" at a plant (what walking up to it does). */
  focus(plant: number): void {
    this.focused = plant >= 1 && plant <= plantCount ? plant : 0;
    this.quietPlant = 0;
    this.render();
  }

  /** Back to onboarding with an empty row. */
  resetSession(): void {
    this.session.reset();
    this.settleArrival();
    this.planLeft = false;
    this.bursts = [];
    for (const ring of this.burstRings) ring.enabled = false;
    this.cues.length = 0;
    this.focused = 0;
    this.quietPlant = 0;
    this.endArmed = true;
    for (const plant of this.plants) plant.shownMark = null;
    this.placeInFront(this.panels.intro, 82, 0, 0);
    this.render();
  }

  // ------------------------------------------------------------------ frame loop

  private update(dt: number): void {
    this.time += dt;
    if (!this.floorResolved) this.searchGround(dt);
    if (this.autoFocus && this.session.mode.kind === "row") this.trackGrower();
    this.runTweens(dt);
    this.runArrival();
    this.runBursts();
    if (this.time < this.glowUntil && this.tweens.length === 0) {
      const breathe = 1 + 0.07 * Math.sin(this.time * 6);
      for (const section of this.sections) {
        if (section.pin.enabled) section.pin.getTransform().setLocalScale(this.base(section.pin).uniformScale(breathe));
      }
    }
    if (this.session.mode.kind === "map") this.followGaze(this.panels.map, dt);
    if (this.session.mode.kind === "map") {
      const glow = 1 + 0.08 * Math.sin(this.time * 4);
      for (const section of this.sections) {
        if (section.drip.enabled) section.drip.getTransform().setLocalScale(this.base(section.drip).uniformScale(glow));
      }
    }
    if (this.quietPlant > 0 && this.time >= this.quietUntil) {
      this.quietPlant = 0;
      this.render();
    }
    if (this.session.mode.kind === "card") {
      const plant = this.plants[this.session.mode.plant - 1];
      const pulse = 1 + 0.06 * Math.sin(this.time * 5);
      plant.halo.getTransform().setLocalScale(this.base(plant.halo).uniformScale(pulse));
    }
  }

  private runArrival(): void {
    if (this.introStage === 0 && this.time - this.introStart >= TITLE_SECONDS) {
      this.introStage = 1;
      this.render();
      for (const name of ["IntroBody", "IntroNote", "StartScouting"]) {
        this.tween(find(this.panels.intro, name), new vec3(0.7, 0.7, 0.7), vec3.one(), 0.35, 0, true);
      }
    }
    if (this.sweepUntil > 0) {
      // a soft ring of light runs down the bed from the grower's end to the far end
      const k = 1 - Math.max(0, this.sweepUntil - this.time) / 1.6;
      const e = 1 - Math.pow(1 - k, 2);
      this.sweep.getTransform().setLocalPosition(new vec3(30, 2, -75 - 460 * e));
      if (k >= 1) {
        this.sweep.enabled = false;
        this.sweepUntil = 0;
      }
    }
  }

  /**
   * Lazy follow: while the grower reads the bed, the map controls wait compact at the lower
   * right of their view and ease back only after they turn more than ~24 degrees away.
   */
  private followGaze(panel: SceneObject, dt: number): void {
    const eyeT = this.camera.getTransform();
    const eye = eyeT.getWorldPosition();
    const rot = eyeT.getWorldRotation();
    const look = rot.multiplyVec3(new vec3(0, 0, -1));
    const right = rot.multiplyVec3(new vec3(1, 0, 0));
    const up = rot.multiplyVec3(new vec3(0, 1, 0));
    const desired = eye.add(look.uniformScale(85)).add(right.uniformScale(6)).add(up.uniformScale(-12));
    const t = panel.getTransform();
    const p = t.getWorldPosition();
    const toPanel = p.sub(eye).normalize();
    const angle = Math.acos(Math.max(-1, Math.min(1, toPanel.dot(look)))) * 180 / Math.PI;
    if (!this.following && angle < 24) return;
    this.following = true;
    const next = vec3.lerp(p, desired, Math.min(1, dt * 6));
    t.setWorldPosition(next);
    this.faceGrower(panel);
    if (next.distance(desired) < 1.5) this.following = false;
  }

  private runBursts(): void {
    for (const b of this.bursts) {
      const on = this.time >= b.at && this.time < b.until;
      b.target.enabled = on;
      if (!on) continue;
      const k = (this.time - b.at) / (b.until - b.at);
      this.faceGrower(b.target);
      b.target.getTransform().setLocalScale(this.base(b.target).uniformScale(0.5 + 3.2 * (1 - Math.pow(1 - k, 3))));
    }
    if (this.bursts.length > 0 && this.time >= this.bursts[this.bursts.length - 1].until) {
      for (const b of this.bursts) b.target.enabled = false;
      this.bursts = [];
    }
  }

  private trackGrower(): void {
    const eyeT = this.camera.getTransform();
    const eye = eyeT.getWorldPosition();
    const look = eyeT.getWorldRotation().multiplyVec3(new vec3(0, 0, -1));
    const flat = new vec3(look.x, 0, look.z);
    const forward = flat.length > 1e-3 ? flat.normalize() : new vec3(0, 0, -1);
    // The plant the grower is facing and closest to (within reach of a short step) gets the prompt.
    let best = 0;
    let bestScore = Number.MAX_VALUE;
    for (let i = 0; i < this.plants.length; i++) {
      const p = this.plants[i].root.getTransform().getWorldPosition();
      const to = new vec3(p.x - eye.x, 0, p.z - eye.z);
      const d = to.length;
      if (d > FOCUS_RADIUS || d < 1e-3) continue;
      const facing = to.uniformScale(1 / d).dot(forward);
      if (facing < 0.55) continue; // behind or well off to the side
      const score = d * (1.15 - facing);
      if (score < bestScore) {
        bestScore = score;
        best = i + 1;
      }
    }
    if (best !== this.focused) {
      if (best !== this.quietPlant) this.quietPlant = 0;
      this.focused = best;
      this.render();
    }
    const end = this.rowEnd.getTransform().getWorldPosition();
    const atEnd = Math.hypot(end.x - eye.x, end.z - eye.z) < END_RADIUS;
    if (atEnd && this.endArmed && this.session.checkedCount > 0) {
      this.endArmed = false;
      const before = this.session.mode.kind;
      this.session.review();
      this.afterAction(before);
      this.render();
    } else if (!atEnd && Math.hypot(end.x - eye.x, end.z - eye.z) > END_RADIUS * 2) {
      this.endArmed = true;
    }
  }

  // ------------------------------------------------------------------ ground placement

  private startGroundSearch(): void {
    try {
      const worldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule;
      const options = HitTestSessionOptions.create();
      options.filter = true;
      this.hitSession = worldQuery.createHitTestSessionWithOptions(options);
      this.hitSession.start();
      this.floorNote.text = "Finding the ground…";
    } catch (e) {
      this.useAssumedFloor("World Query unavailable");
    }
  }

  private searchGround(dt: number): void {
    if (!this.hitSession) return;
    this.floorTimer += dt;
    if (this.floorTimer > 3) {
      this.hitSession.stop();
      this.hitSession = null;
      this.useAssumedFloor("No ground hit");
      return;
    }
    const eye = this.camera.getTransform();
    const start = eye.getWorldPosition();
    const look = eye.getWorldRotation().multiplyVec3(new vec3(0, 0, -1));
    const flat = new vec3(look.x, 0, look.z).normalize();
    const end = start.add(flat.uniformScale(300)).add(new vec3(0, -220, 0));
    this.hitSession.hitTest(start, end, (hit: WorldQueryHitTestResult | null) => {
      if (this.floorResolved || !hit) return;
      const drop = start.y - hit.position.y;
      if (hit.normal.y < 0.85 || drop < 80 || drop > 220) return;
      this.floorResolved = true;
      this.hitSession?.stop();
      this.hitSession = null;
      this.setFloor(hit.position.y, `Ground detected ${Math.round(drop)} cm below eye`);
    });
  }

  private useAssumedFloor(reason: string): void {
    const eyeY = this.camera.getTransform().getWorldPosition().y;
    this.floorResolved = true;
    this.setFloor(eyeY - this.assumedEyeHeight, `${reason}: ground assumed ${this.assumedEyeHeight} cm below eye`);
  }

  private setFloor(y: number, note: string): void {
    const t = this.sceneObject.getTransform();
    const p = t.getWorldPosition();
    t.setWorldPosition(new vec3(p.x, y, p.z));
    this.floorNote.text = note;
    print(`Leaf Scout: ${note} (row y = ${y.toFixed(1)})`);
    this.placeInFront(this.panels.intro, 82, 0, 0);
  }

  // ------------------------------------------------------------------ placement helpers

  /** Put a panel ~1 m ahead of the grower, a little below eye level, facing them. */
  private placeInFront(panel: SceneObject, distance = 95, drop = 10, left = 0): void {
    const eye = this.camera.getTransform();
    const start = eye.getWorldPosition();
    const look = eye.getWorldRotation().multiplyVec3(new vec3(0, 0, -1));
    let flat = new vec3(look.x, 0, look.z);
    flat = flat.length > 1e-3 ? flat.normalize() : new vec3(0, 0, -1);
    const side = new vec3(-flat.z, 0, flat.x); // to the grower's right
    const position = start.add(flat.uniformScale(distance)).add(new vec3(0, -drop, 0)).add(side.uniformScale(-left));
    const t = panel.getTransform();
    t.setWorldPosition(position);
    this.faceGrower(panel);
  }

  private faceGrower(object: SceneObject): void {
    const t = object.getTransform();
    const eye = this.camera.getTransform().getWorldPosition();
    const p = t.getWorldPosition();
    const toEye = new vec3(eye.x - p.x, 0, eye.z - p.z);
    if (toEye.length < 1e-3) return;
    t.setWorldRotation(quat.lookAt(toEye.normalize(), vec3.up()));
  }

  /**
   * Offset from the plant's leaf in the grower's own frame: `left` to the grower's left,
   * `up`, and `near` toward the grower. Keeps the leaf clear from wherever they stand.
   */
  private besideLeaf(leaf: vec3, left: number, up: number, near: number): vec3 {
    const eye = this.camera.getTransform().getWorldPosition();
    let toEye = new vec3(eye.x - leaf.x, 0, eye.z - leaf.z);
    toEye = toEye.length > 1e-3 ? toEye.normalize() : new vec3(-1, 0, 0);
    const right = new vec3(toEye.z, 0, -toEye.x); // grower's right while facing the leaf
    return leaf.add(right.uniformScale(-left)).add(new vec3(0, up, 0)).add(toEye.uniformScale(near));
  }

  /** Card to the grower's left of the plant's own leaf, turned toward them. */
  private placeCard(plant: Plant): void {
    const leaf = plant.halo.getTransform().getWorldPosition();
    this.card.getTransform().setWorldPosition(this.besideLeaf(leaf, 26, 2, 8));
    this.faceGrower(this.card);
    // dashed leader from the card's "this leaf →" pointer to the real leaf
    const from = this.card.getTransform().getWorldTransform().multiplyPoint(new vec3(15, 3, 0));
    const reach = leaf.sub(from);
    const to = from.add(reach.normalize().uniformScale(Math.max(1, reach.length - 10))); // stop at the halo
    const span = to.sub(from);
    const leaderT = this.cardLeader.getTransform();
    leaderT.setWorldPosition(from);
    leaderT.setWorldRotation(quat.rotationFromTo(new vec3(1, 0, 0), span.normalize()));
    // the leader mesh is 1 m long in import units; its root already carries the x100 import scale
    const base = this.base(this.cardLeader);
    leaderT.setLocalScale(new vec3(base.x * span.length / 100, base.y, base.z));
  }

  /** Prompt floats up and to the aisle side of the plant's leaf, never over it. */
  private placePrompt(plant: Plant): void {
    const leaf = plant.halo.getTransform().getWorldPosition();
    this.markPrompt.getTransform().setWorldPosition(this.besideLeaf(leaf, 22, 20, 8));
    this.faceGrower(this.markPrompt);
  }

  // ------------------------------------------------------------------ animation

  private base(target: SceneObject): vec3 {
    let scale = this.baseScales.get(target);
    if (!scale) {
      scale = target.getTransform().getLocalScale();
      this.baseScales.set(target, scale);
    }
    return scale;
  }

  /** Animate scale between two factors of the object's authored scale. */
  private tween(target: SceneObject, from: vec3, to: vec3, duration: number, delay = 0, overshoot = false): void {
    const base = this.base(target);
    this.tweens = this.tweens.filter(t => t.target !== target);
    const start = base.mult(from);
    target.getTransform().setLocalScale(start);
    this.tweens.push({ target, from: start, to: base.mult(to), elapsed: 0, duration, delay, overshoot });
  }

  private runTweens(dt: number): void {
    for (const t of this.tweens) {
      t.elapsed += dt;
      const k = Math.min(1, Math.max(0, (t.elapsed - t.delay) / t.duration));
      let e = 1 - Math.pow(1 - k, 3);
      if (t.overshoot) e = k < 1 ? 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2) : 1;
      t.target.getTransform().setLocalScale(vec3.lerp(t.from, t.to, e));
    }
    this.tweens = this.tweens.filter(t => t.elapsed < t.delay + t.duration);
  }

  private popMark(index: number): void {
    const plant = this.plants[index - 1];
    const record = this.session.records.get(index);
    if (!record) return;
    const mark = plant.marks.get(record.observation)!;
    mark.enabled = true;
    plant.shownMark = record.observation;
    this.tween(mark, new vec3(0.05, 0.05, 0.05), vec3.one(), 0.45, 0, true);
    // a short beacon grows out of a flagged plant, so the row's hotspots stay visible as you walk
    for (const [o, beacon] of plant.beacons) {
      beacon.enabled = o === record.observation;
      if (beacon.enabled) this.tween(beacon, new vec3(1, 0.02, 1), new vec3(1, TRAIL, 1), 0.6, 0.25);
    }
  }

  private afterAction(before: string): void {
    const now = this.session.mode.kind;
    const panelModes = ["summary", "handoff", "finish", "confirmClear", "map"];
    if (now === "summary" && !panelModes.includes(before)) {
      // Summary appears where the grower stands; the rest of the end flow swaps in place.
      this.placeInFront(this.panels.summary);
      this.alignPanelsTo(this.panels.summary);
      this.raiseBeacons();
      this.cue("summary");
    }
    if (now === "map" && before !== "map") {
      this.panels.map.getTransform().setLocalScale(this.base(this.panels.map).uniformScale(0.7));
      this.following = false;
      this.popStrips();
      this.setBeaconHeight(TRAIL); // keep the bed in view under the map
    }
    if (now === "summary" && before === "map") this.raiseBeacons();
    if (now === "finish" && before === "map") {
      // the plan's finish card appears where the map controls were, so the grower sees the bed and the finale
      const from = this.panels.map.getTransform();
      const to = this.panels.finish.getTransform();
      to.setWorldPosition(from.getWorldPosition());
      to.setWorldRotation(from.getWorldRotation());
      to.setLocalScale(this.base(this.panels.finish).uniformScale(0.7));
    }
    if (now === "summary" && before === "finish") {
      this.panels.finish.getTransform().setLocalScale(this.base(this.panels.finish));
      this.alignPanelsTo(this.panels.summary);
    }
    if (now === "row" && before === "confirmClear") this.focused = 0;
    if (now === "row" && panelModes.includes(before)) this.setBeaconHeight(TRAIL);
  }

  private alignPanelsTo(anchor: SceneObject): void {
    const t = anchor.getTransform();
    for (const key of ["handoff", "finish", "confirmClear", "map"]) {
      const other = this.panels[key].getTransform();
      other.setWorldPosition(t.getWorldPosition());
      other.setWorldRotation(t.getWorldRotation());
    }
  }

  /** Map bands settle onto the bed one section after another. */
  private popStrips(): void {
    for (let i = 0; i < this.sections.length; i++) {
      for (const strip of this.sections[i].strips.values()) {
        this.tween(strip, new vec3(0.2, 1, 0.2), vec3.one(), 0.45, 0.08 * i, true);
      }
    }
  }

  private raiseBeacons(): void {
    this.setBeaconHeight(1, 0.15);
  }

  private setBeaconHeight(height: number, stagger = 0): void {
    let order = 0;
    for (let i = 0; i < this.plants.length; i++) {
      const record = this.session.records.get(i + 1);
      for (const [o, beacon] of this.plants[i].beacons) {
        const on = !!record && record.observation === o;
        beacon.enabled = on;
        if (!on) continue;
        const now = beacon.getTransform().getLocalScale().y / this.base(beacon).y;
        this.tween(beacon, new vec3(1, now, 1), new vec3(1, height, 1), 0.9, stagger * order++);
      }
    }
  }

  // ------------------------------------------------------------------ render

  private render(): void {
    const mode = this.session.mode;
    const endFlow = ["summary", "handoff", "finish", "confirmClear", "map"].includes(mode.kind);

    this.panels.intro.enabled = mode.kind === "intro";
    for (const name of ["IntroBody", "IntroNote", "StartScouting"]) {
      find(this.panels.intro, name).enabled = this.introStage >= 1;
    }
    this.panels.map.enabled = mode.kind === "map";
    this.panels.summary.enabled = mode.kind === "summary";
    this.panels.handoff.enabled = mode.kind === "handoff";
    this.panels.finish.enabled = mode.kind === "finish";
    this.panels.confirmClear.enabled = mode.kind === "confirmClear";
    this.rowEnd.enabled = mode.kind === "row";

    // per-plant marks, labels, halos and beacons
    for (let i = 0; i < this.plants.length; i++) {
      const plant = this.plants[i];
      const record = this.session.records.get(i + 1);
      for (const [o, mark] of plant.marks) {
        const on = !!record && record.observation === o;
        if (on && plant.shownMark !== o) {
          plant.shownMark = o;
          this.tween(mark, new vec3(0.05, 0.05, 0.05), vec3.one(), 0.45, 0, true);
        }
        mark.enabled = on;
      }
      if (!record) plant.shownMark = null;
      plant.markText.text = this.session.markLabel(i + 1);
      plant.markText.textFill.color = record ? MARK_COLORS[record.observation] : WHITE;
      plant.halo.enabled = mode.kind === "card" && mode.plant === i + 1;
      for (const [o, beacon] of plant.beacons) {
        beacon.enabled = !!record && record.observation === o;
      }
    }

    // walking prompt
    const prompt = mode.kind === "row" && this.focused > 0 && this.focused !== this.quietPlant;
    this.markPrompt.enabled = prompt;
    if (prompt) {
      const plant = this.plants[this.focused - 1];
      this.placePrompt(plant);
      const marked = this.session.records.has(this.focused);
      this.markCaption.text = marked
        ? `Plant ${this.focused} · ${this.session.markLabel(this.focused)}\nPinch to change`
        : `Plant ${this.focused}\nStand-in for leaf recognition`;
    }

    // comparison card
    const cardWasOpen = this.card.enabled;
    this.card.enabled = mode.kind === "card";
    this.cardLeader.enabled = mode.kind === "card";
    if (mode.kind === "card") {
      const plant = this.plants[mode.plant - 1];
      this.placeCard(plant);
      if (!cardWasOpen) this.tween(this.card, new vec3(0.35, 0.35, 0.35), vec3.one(), 0.25);
      this.cardTitle.text = `Plant ${mode.plant} · compare to reference`;
      this.cardClear.enabled = this.session.records.has(mode.plant);
      // the simulated suggestion sits beside the reference; it never sets the mark
      this.cardSuggest.text = this.session.suggestionText(mode.plant);
      const issue = SIMULATED_SUGGESTION[mode.plant].issue;
      for (const [name, ref] of this.cardIssueRefs) ref.enabled = name === issue;
    }

    // field map on the bed (sample values) and the row plan's stakes
    const view: MapView | null = mode.kind === "map" ? mode.view : null;
    this.fieldMap.enabled = view !== null;
    this.plan.enabled = this.planLeft;
    for (let i = 0; i < this.sections.length; i++) {
      const section = this.sections[i];
      const moisture = STRIP_KEY[moistureClass(SAMPLE_MOISTURE[i])];
      const nitrogen = SAMPLE_NITROGEN[i] === "low" ? "LowN" : "Even";
      for (const [key, strip] of section.strips) {
        strip.enabled = view === "water" ? key === moisture : view === "nutrient" ? key === nitrogen : false;
      }
      section.drip.enabled = view === "water" && moisture === "Dry";
      if (view) {
        section.label.text = this.session.sectionLabel(i + 1, view);
        this.faceGrower(section.label.getSceneObject());
      }
      const tag = this.session.planFor(i + 1);
      section.pin.enabled = this.planLeft && tag !== "";
      section.pinLabel.text = tag;
      if (section.pin.enabled) this.faceGrower(section.pinLabel.getSceneObject());
    }
    if (view) {
      this.texts.MapTitle.text = view === "water" ? "Water map · sample values" : "Nutrient map · sample values";
      this.texts.MapBody.text = this.session.mapText(view);
    }

    // end flow text
    if (endFlow) {
      this.texts.SummaryCount.text = this.session.countText;
      this.texts.SummaryLines.text = this.session.flaggedLines;
      this.texts.SummaryHint.text = this.session.flaggedCount > 0
        ? "Look back: flagged plants glow"
        : "Nothing flagged · keep scouting";
      for (let i = 0; i < this.pips.length; i++) {
        const record = this.session.records.get(i + 1);
        this.pips[i].text = this.session.pip(i + 1);
        this.pips[i].textFill.color = record ? MARK_COLORS[record.observation] : SOFT;
      }
      this.texts.HandoffBody.text = this.session.handoffText;
      this.texts.FinishTitle.text = `${rowName} scouted`;
      this.texts.FinishBody.text = mode.kind === "finish" && mode.finish === "plan"
        ? this.session.planText
        : this.session.finishText;
      this.texts.ClearText.text = `Clear all ${this.session.checkedCount} marks in ${rowName}\nand start over?`;
      find(this.panels.summary, "AskExpert").enabled = this.session.flaggedCount > 0;
      // with nothing flagged, the field map is the only next step
      const openMap = find(this.panels.summary, "OpenMap");
      openMap.getTransform().setLocalPosition(new vec3(this.session.flaggedCount > 0 ? 10 : 0, -12.5, 1));
    }
  }
}
