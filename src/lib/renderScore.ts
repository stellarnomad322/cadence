import {
  Accidental,
  BarlineType,
  Beam,
  Formatter,
  Renderer,
  Stave,
  StaveConnector,
  StaveLine,
  StaveModifierPosition,
  StaveNote,
  StaveText,
  Voice,
} from "vexflow";
import type { Anchor, ArrowSpec, MeasureSpec, ScoreSpec, VoiceSpec } from "../types";
import { alignIntervalLabels, createVoice } from "./buildNotes";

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

function noteCount(measure: MeasureSpec): number {
  return Math.max(...measure.staves.map((staff) => staff.voices.reduce((sum, voice) => sum + voice.notes.length, 0)));
}

function measuresPerSystem(measures: MeasureSpec[], width: number): number {
  const densest = Math.max(...measures.map((measure) => noteCount(measure)));
  let count = width >= 980 ? 4 : width >= 680 ? 3 : width >= 460 ? 2 : 1;
  if (densest > 12) count = 1;
  else if (densest > 6) count = Math.min(count, 2);
  else if (densest > 4) count = Math.min(count, 3);
  return Math.min(count, measures.length);
}

function signatureWeight(key: string, showMeter: boolean): number {
  return (showMeter ? 1.42 : 1.05) + (KEY_ACCIDENTALS[key] ?? 0) * 0.11;
}

function braced(score: ScoreSpec): boolean {
  if (score.brace !== undefined) return score.brace;
  return score.clefs.length > 1 && !score.staffLabels?.some(Boolean);
}

export function renderScore(host: HTMLDivElement, score: ScoreSpec, width: number): void {
  host.replaceChildren();
  const key = score.key && score.key.length > 0 ? score.key : "C";
  const [beats, beatValue] = score.time.split("/").map((part) => Number(part));
  if (!beats || !beatValue) throw new Error(`Unrecognized time signature ${score.time}.`);
  if (score.clefs.length === 0) throw new Error("A score needs a clef.");

  const showMeter = score.showMeter !== false;
  const barlines = score.barlines !== false;
  const brace = braced(score);
  const labeled = Boolean(score.staffLabels?.some(Boolean));
  const hasMeasureLabels = Boolean(score.measureLabels?.some(Boolean));
  const leftPad = labeled ? 108 : brace ? 36 : 14;
  const gap = labeled ? 136 : 164;
  const top = (hasMeasureLabels ? 40 : 10) + (labeled ? 28 : 8);
  const bottom = labeled ? 78 : brace ? 48 : 28;
  const perSystem = measuresPerSystem(score.measures, width);
  const systems: MeasureSpec[][] = [];
  for (let index = 0; index < score.measures.length; index += perSystem) {
    systems.push(score.measures.slice(index, index + perSystem));
  }

  const systemHeight = top + Math.max(0, score.clefs.length - 1) * gap + 88 + bottom;
  const height = systems.length * systemHeight + 8;
  const pixelWidth = Math.max(320, Math.floor(width));

  const renderer = new Renderer(host, Renderer.Backends.SVG);
  renderer.resize(pixelWidth, height);
  const context = renderer.getContext();
  context.setFont("Outfit, Palatino, serif", 12);

  const placed = new Map<string, StaveNote>();

  systems.forEach((systemMeasures, systemIndex) => {
    const y0 = systemIndex * systemHeight;
    const weights = systemMeasures.map((_, index) => (index === 0 ? signatureWeight(key, showMeter) : 1));
    const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
    let x = leftPad;
    const usable = pixelWidth - leftPad - 8;

    const prepared: PreparedMeasure[] = [];
    systemMeasures.forEach((measure, index) => {
      if (measure.staves.length !== score.clefs.length) {
        throw new Error(`Measure ${systemIndex * perSystem + index + 1} does not match the clefs.`);
      }
      const measureWidth = (usable * weights[index]) / weightSum;
      const globalIndex = systemIndex * perSystem + index;
      const systemStart = index === 0;
      const lastMeasure = globalIndex === score.measures.length - 1;
      const staveWidth = Math.max(120, measureWidth - 8);
      const staveList = score.clefs.map((clef, staffIndex) => {
        const stave = new Stave(x, y0 + top + staffIndex * gap, staveWidth);
        if (!barlines || !systemStart) stave.setBegBarType(BarlineType.NONE);
        if (systemStart) {
          stave.addClef(clef);
          if (showMeter) stave.addTimeSignature(score.time);
          if (key !== "C") stave.addKeySignature(key);
          const label = score.staffLabels?.[staffIndex];
          if (label) {
            const staffName = new StaveText(label, StaveModifierPosition.LEFT);
            staffName.setFont("Outfit, Palatino, serif", 15, "600");
            stave.addModifier(staffName);
          }
        }
        const bar = !barlines ? BarlineType.NONE : lastMeasure ? BarlineType.END : BarlineType.SINGLE;
        stave.setEndBarType(bar);
        stave.setContext(context).draw();
        return stave;
      });

      if (brace && staveList.length > 1) {
        const topStave = staveList[0];
        const bottomStave = staveList[staveList.length - 1];
        if (systemStart) {
          new StaveConnector(topStave, bottomStave).setType("brace").setContext(context).draw();
          new StaveConnector(topStave, bottomStave).setType("singleLeft").setContext(context).draw();
        }
        if (index === systemMeasures.length - 1) {
          new StaveConnector(topStave, bottomStave).setType("singleRight").setContext(context).draw();
        }
      }

      const label = score.measureLabels?.[globalIndex];
      if (label) {
        context.save();
        context.setFont("Fraunces, Palatino, serif", 16, "600");
        context.setFillStyle("#1c1915");
        context.fillText(label, staveList[0].getNoteStartX(), staveList[0].getY() + 2);
        context.restore();
      }

      const item = prepareMeasure(measure, staveList, score, beats, beatValue, key);
      prepared.push(item);
      item.notes.forEach((voices, staffIndex) => {
        voices.forEach((notes, voiceIndex) => {
          notes.forEach((note, noteIndex) => placed.set(anchorId(globalIndex, staffIndex, voiceIndex, noteIndex), note));
        });
      });

      x += measureWidth;
    });
    alignIntervalLabels(prepared.flatMap((item) => item.notes.flat(2)));
    prepared.forEach((item) => item.draw(context));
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
    line.render_options.padding_left = 8;
    line.render_options.padding_right = 12;
    if (arrow.labelPosition === "bottom") {
      line.render_options.text_position_vertical = StaveLine.TextVerticalPosition.BOTTOM;
    }
    if (arrow.label && !arrow.labelOffset) line.setText(arrow.label);
    line.setFont("Outfit, Palatino, serif", 12, "600");
    line.setContext(context).draw();
    if (arrow.label && arrow.labelOffset) {
      drawArrowLabel(context, requireNote(placed, arrow.from), requireNote(placed, arrow.to), arrow);
    }
  }
}

function drawArrowLabel(
  context: ReturnType<Renderer["getContext"]>,
  start: StaveNote,
  end: StaveNote,
  arrow: ArrowSpec,
): void {
  const label = arrow.label ?? "";
  const stave = start.checkStave();
  const base = arrow.labelPosition === "bottom" ? stave.getYForBottomText(1) : stave.getYForTopText();
  context.save();
  context.setFont("Outfit, Palatino, serif", 12, "600");
  context.setFillStyle("#8d2f2a");
  const width = context.measureText(label).width;
  const x = (start.getAbsoluteX() + end.getAbsoluteX()) / 2 - width / 2 + (arrow.labelOffset?.x ?? 0);
  context.fillText(label, x, base + (arrow.labelOffset?.y ?? 0));
  context.restore();
}

interface PreparedMeasure {
  notes: StaveNote[][][];
  draw: (context: ReturnType<Renderer["getContext"]>) => void;
}

function prepareMeasure(
  measure: MeasureSpec,
  staveList: Stave[],
  score: ScoreSpec,
  beats: number,
  beatValue: number,
  key: string,
): PreparedMeasure {
  const built = measure.staves.map((staff, staffIndex) =>
    staff.voices.map((voice) => createVoice(voice, score.clefs[staffIndex])),
  );
  const voices = built.map((staff) => staff.map((voice) => toVoice(voice.notes, beats, beatValue)));
  voices.forEach((staffVoices) => {
    if (staffVoices.length) Accidental.applyAccidentals(staffVoices, key);
  });

  const beams = measure.staves.flatMap((staff, staffIndex) =>
    beamsFor(
      staff.voices,
      built[staffIndex].map((voice) => voice.notes),
      score.time,
    ),
  );
  const tuplets = built.flat().flatMap((voice) => voice.tuplets);
  const all = voices.flat();
  const justify = Math.max(staveList[0].getNoteEndX() - staveList[0].getNoteStartX() - 10, 36);
  new Formatter().joinVoices(all).format(all, justify);
  alignStackedNoteheads(built);
  built.forEach((staff, staffIndex) => {
    for (const voice of staff) {
      for (const note of voice.notes) {
        if (!note.getStave()) note.setStave(staveList[staffIndex]);
      }
    }
  });
  return {
    notes: built.map((staff) => staff.map((voice) => voice.notes)),
    draw(context) {
      voices.forEach((staffVoices, staffIndex) => {
        staffVoices.forEach((voice) => voice.draw(context, staveList[staffIndex]));
      });
      beams.forEach((beam) => beam.setContext(context).draw());
      tuplets.forEach((tuplet) => tuplet.setContext(context).draw());
    },
  };
}

/** A second or a unison shifts the lower notehead right. Thirds and wider stay in one column. */
function alignStackedNoteheads(staves: { notes: StaveNote[] }[][]): void {
  for (const staff of staves) {
    const byTick = new Map<number, StaveNote[]>();
    for (const voice of staff) {
      for (const note of voice.notes) {
        const tickId = note.getTickContext().getTickID();
        const group = byTick.get(tickId);
        if (group) group.push(note);
        else byTick.set(tickId, [note]);
      }
    }
    for (const group of byTick.values()) {
      for (const note of group) note.setXShift(0);
      const pitched = group
        .filter((note) => !note.isRest() && note.getKeyProps().length > 0)
        .map((note) => ({ note, line: note.getKeyProps()[0].line }))
        .sort((a, b) => b.line - a.line);
      for (let index = 0; index < pitched.length - 1; index += 1) {
        const upper = pitched[index];
        const lower = pitched[index + 1];
        const diatonicSteps = Math.round((upper.line - lower.line) * 2);
        if (diatonicSteps === 0 || diatonicSteps === 1) lower.note.setXShift(lower.note.getGlyphWidth());
      }
    }
  }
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

function anchorId(measure: number, staff: number, voice: number, note: number): string {
  return `${measure}:${staff}:${voice}:${note}`;
}

function requireNote(placed: Map<string, StaveNote>, anchor: Anchor): StaveNote {
  const note = placed.get(anchorId(anchor.measure, anchor.staff, anchor.voice ?? 0, anchor.note));
  if (!note) throw new Error(`Arrow is attached to a missing note in measure ${anchor.measure + 1}.`);
  return note;
}
