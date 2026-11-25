import { Voice } from "vexflow";
import { allLessons } from "../data/curriculum";
import { createVoice } from "./buildNotes";
import type { ScoreSpec, StaffName } from "../types";

const pitch = /^[a-g](#{1,2}|b{1,2}|n)?\/[0-8]$/;

function expectFull(score: ScoreSpec, staff: StaffName, measureIndex: number, voiceIndex: number): void {
  const measure = score.measures[measureIndex];
  const spec = measure[staff][voiceIndex];
  const built = createVoice(spec, staff);
  const voice = new Voice(score.time).setStrict(false);
  voice.addTickables(built.notes);
  const expected = new Voice(score.time).getTotalTicks();
  if (!voice.getTicksUsed().equals(expected)) {
    throw new Error(
      `${staff} voice ${voiceIndex + 1} in bar ${measureIndex + 1} fills ${voice.getTicksUsed().toString()} of ${score.time} (${expected.toString()})`,
    );
  }
  for (const note of spec.notes) {
    if (!note.duration.includes("r")) {
      for (const key of note.keys ?? []) {
        if (!pitch.test(key)) throw new Error(`Bad pitch ${key}`);
      }
    }
  }
  for (const group of spec.tuplets ?? []) {
    for (const index of group.notes) {
      if (!spec.notes[index]) throw new Error(`Tuplet index ${index} missing`);
    }
  }
  for (const group of spec.beams ?? []) {
    for (const index of group) {
      if (!spec.notes[index]) throw new Error(`Beam index ${index} missing`);
    }
  }
}

function checkScore(score: ScoreSpec, label: string): void {
  score.measures.forEach((measure, measureIndex) => {
    if (!measure.treble.length || !measure.bass.length) {
      throw new Error(`${label} bar ${measureIndex + 1} needs both staves`);
    }
    measure.treble.forEach((_, voiceIndex) => expectFull(score, "treble", measureIndex, voiceIndex));
    measure.bass.forEach((_, voiceIndex) => expectFull(score, "bass", measureIndex, voiceIndex));
  });
  for (const arrow of score.arrows ?? []) {
    for (const end of [arrow.from, arrow.to]) {
      const voices = score.measures[end.measure]?.[end.staff];
      const voice = voices?.[end.voice ?? 0];
      if (!voice?.notes[end.note]) {
        throw new Error(`${label} arrow misses a note in bar ${end.measure + 1}`);
      }
      const note = voice.notes[end.note];
      const keyCount = note.keys?.length ?? 1;
      if ((end.key ?? 0) >= keyCount) throw new Error(`${label} arrow key index is outside the chord`);
    }
  }
}

const ids = new Set<string>();
let failures = 0;
for (const { lesson } of allLessons()) {
  if (ids.has(lesson.id)) {
    console.error(`Duplicate lesson id ${lesson.id}`);
    failures += 1;
  }
  ids.add(lesson.id);
  if (lesson.steps.length < 2) {
    console.error(`${lesson.id} needs at least two parts`);
    failures += 1;
  }
  const scored = lesson.steps.some((step) => step.score);
  if (!scored) {
    console.error(`${lesson.id} has no engraved example`);
    failures += 1;
  }
  lesson.steps.forEach((step, index) => {
    if (!step.score) return;
    try {
      checkScore(step.score, `${lesson.id} / ${index + 1} ${step.heading}`);
    } catch (error) {
      failures += 1;
      console.error(`${lesson.id} part ${index + 1}:`, error instanceof Error ? error.message : error);
    }
  });
}

if (failures > 0) {
  throw new Error(`${failures} curriculum check(s) failed`);
}
console.log(`Checked ${ids.size} lessons.`);
