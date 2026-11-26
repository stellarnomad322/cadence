import { Voice } from "vexflow";
import { allLessons, categories } from "../data/curriculum";
import { createVoice } from "./buildNotes";
import { followsSpacingRule, midi } from "./spacing";
import type { ScoreSpec } from "../types";

const pitch = /^[a-g](#{1,2}|b{1,2}|n)?\/[0-8]$/;

function expectFull(score: ScoreSpec, measureIndex: number, staffIndex: number, voiceIndex: number): void {
  const measure = score.measures[measureIndex];
  const spec = measure.staves[staffIndex]?.voices[voiceIndex];
  if (!spec) throw new Error(`Missing voice ${voiceIndex + 1} on staff ${staffIndex + 1}`);
  const built = createVoice(spec, score.clefs[staffIndex]);
  const voice = new Voice(score.time).setStrict(false);
  voice.addTickables(built.notes);
  const expected = new Voice(score.time).getTotalTicks();
  if (!voice.getTicksUsed().equals(expected)) {
    throw new Error(
      `staff ${staffIndex + 1} voice ${voiceIndex + 1} in bar ${measureIndex + 1} fills ${voice.getTicksUsed().toString()} of ${score.time} (${expected.toString()})`,
    );
  }
  for (const note of spec.notes) {
    if (!note.duration.includes("r")) {
      for (const key of note.keys ?? []) {
        if (!pitch.test(key)) throw new Error(`Bad pitch ${key}`);
      }
    }
  }
}

function checkScore(score: ScoreSpec, label: string): void {
  if (score.clefs.length === 0) throw new Error(`${label} needs a clef`);
  score.measures.forEach((measure, measureIndex) => {
    if (measure.staves.length !== score.clefs.length) {
      throw new Error(`${label} bar ${measureIndex + 1} does not match its clefs`);
    }
    measure.staves.forEach((staff, staffIndex) => {
      if (!staff.voices.length) throw new Error(`${label} bar ${measureIndex + 1} has an empty staff`);
      staff.voices.forEach((_, voiceIndex) => expectFull(score, measureIndex, staffIndex, voiceIndex));
    });
  });
  for (const arrow of score.arrows ?? []) {
    for (const end of [arrow.from, arrow.to]) {
      const voice = score.measures[end.measure]?.staves[end.staff]?.voices[end.voice ?? 0];
      if (!voice?.notes[end.note]) throw new Error(`${label} arrow misses a note`);
      const keyCount = voice.notes[end.note].keys?.length ?? 1;
      if ((end.key ?? 0) >= keyCount) throw new Error(`${label} arrow key index is outside the chord`);
    }
  }
}

function satbPitches(score: ScoreSpec): [number, number, number, number] {
  const measure = score.measures[0];
  const read = (staff: number, voiceIndex: number) => {
    const note = measure.staves[staff].voices[voiceIndex].notes[0];
    if (!note.keys || note.keys.length !== 1) throw new Error("Expected one pitch");
    return midi(note.keys[0]);
  };
  return [read(0, 0), read(0, 1), read(1, 0), read(1, 1)];
}

let failures = 0;
function fail(message: string): void {
  failures += 1;
  console.error(message);
}

if (categories.length !== 1 || categories[0].title !== "Introduction") {
  fail("Expected a single Introduction category");
}
if (categories[0]?.lessons.length !== 2) fail("Expected two lessons");
const [intro, voicing] = categories[0]?.lessons ?? [];
if (intro?.title !== "SATB Intro" || intro.steps.length !== 2) fail("SATB Intro should have two parts");
if (voicing?.title !== "4-Part Voicing Rules" || voicing.steps.length !== 6) fail("Voicing lesson should have six parts");

const rangeScore = intro?.steps[0].score;
if (rangeScore?.clefs.join(",") !== "treble,treble,tenor,bass") {
  fail("Range chart should use treble, treble, tenor, and bass clefs");
}

const practice = voicing?.steps[1].practice ?? [];
if (practice.length < 4) fail("Expected at least four spacing problems");
const truths = new Set(practice.map((problem) => problem.followsRule));
if (!truths.has(true) || !truths.has(false)) fail("Practice needs both valid and invalid chords");

for (const problem of practice) {
  try {
    checkScore(problem.score, problem.id);
    const [soprano, alto, tenor, bass] = satbPitches(problem.score);
    if (!(soprano > alto && alto > tenor && tenor > bass)) {
      throw new Error("practice chord crosses or stacks voices");
    }
    if (followsSpacingRule(soprano, alto, tenor, bass) !== problem.followsRule) {
      throw new Error(`answer key does not match the spacing rule (${soprano}, ${alto}, ${tenor}, ${bass})`);
    }
  } catch (error) {
    fail(`${problem.id}: ${error instanceof Error ? error.message : error}`);
  }
}

const ruleText = voicing?.steps[0].paragraphs.join(" ") ?? "";
if (!ruleText.includes("never be more than an octave") || !ruleText.includes("tenor and bass")) {
  fail("Spacing part should state the octave rule and the tenor–bass exception");
}
const crossText = voicing?.steps[3].paragraphs.join(" ") ?? "";
if (!crossText.includes("Voices should not cross")) fail("Crossing part should say voices should not cross");
const overlapText = voicing?.steps[4].paragraphs.join(" ") ?? "";
if (
  !overlapText.includes("climbs above the pitch the voice above it just sang") ||
  !overlapText.includes("dips below the pitch the voice below it just sang")
) {
  fail("Overlap part should define both directions");
}
const doublingText = voicing?.steps[5].paragraphs.join(" ") ?? "";
if (!doublingText.includes("two roots, one 3rd, and one 5th") || !doublingText.includes("three roots and a 3rd")) {
  fail("Doubling part should give the tonic options");
}
if (!doublingText.includes("Two roots and two thirds should generally be avoided") || !doublingText.includes("not to omit the 3rds")) {
  fail("Doubling part should warn against two roots with two thirds, and against omitting thirds");
}

const ids = new Set<string>();
for (const { lesson } of allLessons()) {
  if (ids.has(lesson.id)) fail(`Duplicate lesson id ${lesson.id}`);
  ids.add(lesson.id);
  lesson.steps.forEach((step, index) => {
    if (!step.score && !step.practice?.length) fail(`${lesson.id} part ${index + 1} has no example`);
    if (!step.score) return;
    try {
      checkScore(step.score, `${lesson.id} / ${index + 1} ${step.heading}`);
    } catch (error) {
      fail(`${lesson.id} part ${index + 1}: ${error instanceof Error ? error.message : error}`);
    }
  });
}

if (failures > 0) throw new Error(`${failures} curriculum check(s) failed`);
console.log(`Checked ${ids.size} lessons.`);
