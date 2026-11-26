import { Annotation, AnnotationHorizontalJustify, AnnotationVerticalJustify, Dot, StaveNote, Stem, Tuplet } from "vexflow";
import type { ClefName, VoiceSpec } from "../types";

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
    if (item.text && !isRest) {
      const annotation = new Annotation(item.text);
      annotation.setVerticalJustification(
        item.textPosition === "top" ? AnnotationVerticalJustify.TOP : AnnotationVerticalJustify.BOTTOM,
      );
      annotation.setJustification(AnnotationHorizontalJustify.CENTER);
      annotation.setFont("Outfit, Palatino, serif", 13, "600");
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
