import {
  Accidental,
  BarlineType,
  Beam,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveLine,
  StaveNote,
  Voice,
} from "vexflow";
import type { Anchor, MeasureSpec, ScoreSpec, StaffName, VoiceSpec } from "../types";
import { createVoice } from "./buildNotes";

const KEY_ACCIDENTALS: Record<string, number> = {
  C: 0,
  Am: 0,
  G: 1,
  Em: 1,
  D: 2,
  Bm: 2,
  A: 3,
  "F#m": 3,
  E: 4,
  B: 5,
  F: 1,
  Dm: 1,
  Bb: 2,
  Gm: 2,
  Eb: 3,
  Cm: 3,
  Ab: 4,
  Fm: 4,
};

function noteCount(measure: MeasureSpec, staff: StaffName): number {
  return measure[staff].reduce((sum, voice) => sum + voice.notes.length, 0);
}

function measuresPerSystem(measures: MeasureSpec[], width: number): number {
  const densest = Math.max(
    ...measures.map((measure) => Math.max(noteCount(measure, "treble"), noteCount(measure, "bass"))),
  );
  let count = width >= 980 ? 4 : width >= 680 ? 3 : width >= 460 ? 2 : 1;
  if (densest > 12) count = 1;
  else if (densest > 6) count = Math.min(count, 2);
  else if (densest > 4) count = Math.min(count, 3);
  return Math.min(count, measures.length);
}

function signatureWeight(key: string): number {
  return 1.42 + (KEY_ACCIDENTALS[key] ?? 0) * 0.11;
}

export function renderScore(host: HTMLDivElement, score: ScoreSpec, width: number): void {
  host.replaceChildren();
  const key = score.key && score.key.length > 0 ? score.key : "C";
  const [beats, beatValue] = score.time.split("/").map((part) => Number(part));
  if (!beats || !beatValue) throw new Error(`Unrecognized time signature ${score.time}.`);

  const perSystem = measuresPerSystem(score.measures, width);
  const systems: MeasureSpec[][] = [];
  for (let index = 0; index < score.measures.length; index += perSystem) {
    systems.push(score.measures.slice(index, index + perSystem));
  }

  const trebleY = 62;
  const bassY = 186;
  const systemHeight = 300;
  const height = systems.length * systemHeight + 8;
  const pixelWidth = Math.max(320, Math.floor(width));

  const renderer = new Renderer(host, Renderer.Backends.SVG);
  renderer.resize(pixelWidth, height);
  const context = renderer.getContext();
  context.setFont("Outfit, Palatino, serif", 12);

  const placed = new Map<string, StaveNote>();

  systems.forEach((systemMeasures, systemIndex) => {
    const y0 = systemIndex * systemHeight;
    const weights = systemMeasures.map((_, index) => (index === 0 ? signatureWeight(key) : 1));
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
    const leftPad = 30;
    let x = leftPad;
    const usable = pixelWidth - leftPad - 6;

    systemMeasures.forEach((measure, index) => {
      const measureWidth = (usable * weights[index]) / weightSum;
      const globalIndex = systemIndex * perSystem + index;
      const systemStart = index === 0;
      const lastMeasure = globalIndex === score.measures.length - 1;
      const staveWidth = Math.max(120, measureWidth - 8);
      const treble = new Stave(x, y0 + trebleY, staveWidth);
      const bass = new Stave(x, y0 + bassY, staveWidth);

      if (!systemStart) {
        treble.setBegBarType(BarlineType.NONE);
        bass.setBegBarType(BarlineType.NONE);
      }
      if (systemStart) {
        treble.addClef("treble").addTimeSignature(score.time);
        bass.addClef("bass").addTimeSignature(score.time);
        if (key !== "C") {
          treble.addKeySignature(key);
          bass.addKeySignature(key);
        }
      }
      const bar = lastMeasure ? BarlineType.END : BarlineType.SINGLE;
      treble.setEndBarType(bar);
      bass.setEndBarType(bar);
      treble.setContext(context).draw();
      bass.setContext(context).draw();

      if (systemStart) {
        new StaveConnector(treble, bass).setType("brace").setContext(context).draw();
        new StaveConnector(treble, bass).setType("singleLeft").setContext(context).draw();
      }
      if (index === systemMeasures.length - 1) {
        new StaveConnector(treble, bass).setType("singleRight").setContext(context).draw();
      }

      const drawn = drawMeasure(measure, treble, bass, context, beats, beatValue, key, score.time);
      drawn.treble.forEach((notes, voiceIndex) => {
        notes.forEach((note, noteIndex) => placed.set(anchorId(globalIndex, "treble", voiceIndex, noteIndex), note));
      });
      drawn.bass.forEach((notes, voiceIndex) => {
        notes.forEach((note, noteIndex) => placed.set(anchorId(globalIndex, "bass", voiceIndex, noteIndex), note));
      });

      x += measureWidth;
    });
  });

  for (const arrow of score.arrows ?? []) {
    if (systemOf(arrow.from.measure, perSystem) !== systemOf(arrow.to.measure, perSystem)) continue;
    const line = new StaveLine({
      first_note: requireNote(placed, arrow.from),
      last_note: requireNote(placed, arrow.to),
      first_indices: [arrow.from.key ?? 0],
      last_indices: [arrow.to.key ?? 0],
    });
    line.render_options.draw_end_arrow = true;
    line.render_options.line_width = 1.6;
    line.render_options.color = "#8d2f2a";
    line.render_options.arrowhead_length = 9;
    line.render_options.padding_left = 6;
    line.render_options.padding_right = 8;
    if (arrow.label) line.setText(arrow.label);
    line.setFont("Outfit, Palatino, serif", 12, "600");
    line.setContext(context).draw();
  }
}

function drawMeasure(
  measure: MeasureSpec,
  treble: Stave,
  bass: Stave,
  context: ReturnType<Renderer["getContext"]>,
  beats: number,
  beatValue: number,
  key: string,
  time: string,
): { treble: StaveNote[][]; bass: StaveNote[][] } {
  const trebleBuilt = measure.treble.map((voice) => createVoice(voice, "treble"));
  const bassBuilt = measure.bass.map((voice) => createVoice(voice, "bass"));
  const trebleVoices = trebleBuilt.map((built) => toVoice(built.notes, beats, beatValue));
  const bassVoices = bassBuilt.map((built) => toVoice(built.notes, beats, beatValue));

  if (trebleVoices.length) Accidental.applyAccidentals(trebleVoices, key);
  if (bassVoices.length) Accidental.applyAccidentals(bassVoices, key);

  const beams = [
    ...beamsFor(measure.treble, trebleBuilt.map((built) => built.notes), time),
    ...beamsFor(measure.bass, bassBuilt.map((built) => built.notes), time),
  ];
  const tuplets = [...trebleBuilt, ...bassBuilt].flatMap((built) => built.tuplets);

  const all = [...trebleVoices, ...bassVoices];
  const justify = Math.max(treble.getNoteEndX() - treble.getNoteStartX() - 10, 36);
  new Formatter().joinVoices(all).format(all, justify);
  trebleVoices.forEach((voice) => voice.draw(context, treble));
  bassVoices.forEach((voice) => voice.draw(context, bass));
  beams.forEach((beam) => beam.setContext(context).draw());
  tuplets.forEach((tuplet) => tuplet.setContext(context).draw());

  return {
    treble: trebleBuilt.map((built) => built.notes),
    bass: bassBuilt.map((built) => built.notes),
  };
}

function beamsFor(specs: VoiceSpec[], noteGroups: StaveNote[][], time: string): Beam[] {
  const beams: Beam[] = [];
  specs.forEach((spec, index) => {
    const notes = noteGroups[index];
    if (spec.beams?.length) {
      for (const group of spec.beams) {
        beams.push(new Beam(group.map((noteIndex) => notes[noteIndex])));
      }
      return;
    }
    if (spec.autoBeam === false) return;
    beams.push(
      ...Beam.generateBeams(notes, {
        groups: Beam.getDefaultBeamGroups(time),
        maintain_stem_directions: Boolean(spec.stem),
      }),
    );
  });
  return beams;
}

function toVoice(notes: StaveNote[], beats: number, beatValue: number): Voice {
  const voice = new Voice({ num_beats: beats, beat_value: beatValue }).setStrict(true);
  voice.addTickables(notes);
  return voice;
}

function systemOf(measure: number, perSystem: number): number {
  return Math.floor(measure / perSystem);
}

function anchorId(measure: number, staff: StaffName, voice: number, note: number): string {
  return `${measure}:${staff}:${voice}:${note}`;
}

function requireNote(placed: Map<string, StaveNote>, anchor: Anchor): StaveNote {
  const note = placed.get(anchorId(anchor.measure, anchor.staff, anchor.voice ?? 0, anchor.note));
  if (!note) throw new Error(`Arrow is attached to a missing note in measure ${anchor.measure + 1}.`);
  return note;
}
