import { Annotation, AnnotationHorizontalJustify, AnnotationVerticalJustify, Dot, StaveNote, Stem, Tuplet } from "vexflow";
import type { ClefName, TextPlacement, VoiceSpec } from "../types";

export interface BuiltVoice {
  notes: StaveNote[];
  tuplets: Tuplet[];
}

const REST_KEY: Record<ClefName, string> = {
  treble: "b/4",
  bass: "d/3",
  alto: "c/4",
  tenor: "a/3",
};

const alignedAnnotations = new WeakMap<Annotation, TextPlacement>();

/**
 * Line interval labels up on one row per staff and side, so a word above a
 * high note and the same kind of word above a lower note share a baseline.
 * Call this after each note has a stave and Y positions.
 */
export function alignIntervalLabels(notes: StaveNote[]): void {
  const distance = 10;
  const groups = new Map<string, Array<{ note: StaveNote; annotation: Annotation; position: TextPlacement }>>();
  for (const note of notes) {
    const stave = note.getStave();
    if (!stave) continue;
    for (const modifier of note.getModifiers()) {
      if (!(modifier instanceof Annotation)) continue;
      const position = alignedAnnotations.get(modifier);
      if (!position) continue;
      const key = `${Math.round(stave.getY())}:${position}`;
      const group = groups.get(key);
      const entry = { note, annotation: modifier, position };
      if (group) group.push(entry);
      else groups.set(key, [entry]);
    }
  }

  for (const group of groups.values()) {
    const stave = group[0].note.checkStave();
    const position = group[0].position;
    if (position === "top") {
      let target = stave.getTopLineTopY() - distance;
      for (const { note } of group) {
        const tight = Math.min(...note.getYs()) - distance * 2;
        if (tight < target) target = tight;
      }
      for (const { note, annotation } of group) {
        const topY = Math.min(...note.getYs());
        annotation.setTextLine(Math.max(0, (topY - target) / distance - 1));
      }
      continue;
    }
    let target = stave.getYForLine(stave.getNumLines() - 1) + distance * 2;
    for (const { note } of group) {
      const tight = Math.max(...note.getYs()) + distance * 2 + 14;
      if (tight > target) target = tight;
    }
    for (const { note, annotation } of group) {
      const bottomY = Math.max(...note.getYs());
      annotation.setTextLine(Math.max(0, (target - bottomY - 14) / distance - 1));
    }
  }
}

export function createVoice(spec: VoiceSpec, clef: ClefName): BuiltVoice {
  const notes = spec.notes.map((item) => {
    const isRest = item.duration.includes("r") || !item.keys?.length;
    const keys = isRest ? [item.keys?.[0] ?? REST_KEY[clef]] : item.keys;
    if (!keys || keys.length === 0) {
      throw new Error("A note needs pitches or a rest duration.");
    }
    const stemDirection = spec.stem === "up" ? Stem.UP : spec.stem === "down" ? Stem.DOWN : undefined;
    const note = new StaveNote({
      keys,
      duration: item.duration,
      clef,
      stem_direction: stemDirection,
      auto_stem: !isRest && stemDirection === undefined,
    });
    const dots = item.duration.replace(/r$/, "").match(/d+$/)?.[0].length ?? 0;
    for (let index = 0; index < dots; index += 1) {
      Dot.buildAndAttach([note], { all: true });
    }
    if (item.color && !isRest) {
      note.setKeyStyle(0, { fillStyle: item.color, strokeStyle: item.color });
    }
    if (item.text && !isRest) {
      const annotation = new Annotation(item.text);
      const position: TextPlacement = item.textPosition === "top" ? "top" : "bottom";
      annotation.setVerticalJustification(
        position === "top" ? AnnotationVerticalJustify.TOP : AnnotationVerticalJustify.BOTTOM,
      );
      annotation.setJustification(AnnotationHorizontalJustify.CENTER);
      annotation.setFont("Outfit, Palatino, serif", 13, "600");
      if (item.textColor) {
        annotation.setStyle({ fillStyle: item.textColor });
        alignedAnnotations.set(annotation, position);
      }
      note.addModifier(annotation, 0);
    }
    return note;
  });

  const tuplets: Tuplet[] = [];
  for (const group of spec.tuplets ?? []) {
    const members = group.notes.map((index) => {
      const note = notes[index];
      if (!note) throw new Error(`Tuplet points at missing note ${index}.`);
      return note;
    });
    tuplets.push(
      new Tuplet(members, {
        num_notes: group.num,
        notes_occupied: group.into,
        bracketed: true,
        ratioed: false,
      }),
    );
  }

  return { notes, tuplets };
}
