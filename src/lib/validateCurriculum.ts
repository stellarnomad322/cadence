import { Voice } from "vexflow";
import { allLessons, categories } from "../data/curriculum";
import { createVoice } from "./buildNotes";
import { checkProgression } from "./checkProgression";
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

if (categories.length !== 2 || categories[0].title !== "Introduction" || categories[1].title !== "Harmony 1") {
  fail("Expected Introduction, then Harmony 1");
}
if (categories[0]?.lessons.length !== 4) fail("Expected four introduction lessons");
const harmonyTitles = [
  "I, V, V7",
  "I6, V6",
  "V64, vii°6",
  "V7 inversions",
  "ii, ii6, IV",
  "IV6",
  "Cadential 64",
  "vi",
  "Plagal Expansions of Tonic I-IV-I",
  "ii7",
  "IV7",
  "vii°7",
  "Passing 6 and 64 Chords",
  "iii in Major",
  "Melodic Minor",
  "Sequences",
  "Neighbor Tones and Passing Tones",
  "Suspensions",
  "Synthesis Practice",
];
const harmonyLessons = categories[1]?.lessons ?? [];
if (harmonyLessons.map((lesson) => lesson.title).join("\n") !== harmonyTitles.join("\n")) {
  fail("Harmony 1 lessons are missing or out of order");
}
const [tonicDominant, ...laterHarmony] = harmonyLessons;
if (laterHarmony.some((lesson) => lesson.steps.length !== 0)) fail("Later Harmony 1 lessons should still be empty");
if (tonicDominant?.steps.length !== 4 || tonicDominant.steps[0].heading !== "I–V–I") {
  fail("I, V, V7 should open with an I–V–I part");
}
const cadenceStep = tonicDominant?.steps[1];
if (cadenceStep?.heading !== "Cadences") fail("I, V, V7 should have a Cadences part after I–V–I");
const cadenceText = [
  ...(cadenceStep?.paragraphs ?? []),
  ...(cadenceStep?.examples?.flatMap((example) => example.paragraphs) ?? []),
].join(" ");
if (!cadenceText.includes("halt in the musical motion") || !cadenceText.includes("longer note values")) {
  fail("The cadence part should describe the rhythmic and harmonic halt");
}
if (!cadenceText.includes("authentic cadence") || !cadenceText.includes("perfect authentic") || !cadenceText.includes("imperfect authentic")) {
  fail("The cadence part should distinguish perfect and imperfect authentic cadences");
}
if (!cadenceText.includes("half cadence")) fail("The cadence part should name the half cadence");
const cadenceExamples = cadenceStep?.examples ?? [];
if (cadenceExamples.length !== 5) fail("Cadences should show three authentic cadences and two half cadences");
const seventhStep = tonicDominant?.steps[2];
if (seventhStep?.heading !== "V7") fail("I, V, V7 should have a V7 part after Cadences");
const seventhText = [...(seventhStep?.paragraphs ?? []), ...(seventhStep?.examples?.flatMap((example) => example.paragraphs) ?? [])].join(" ");
if (!seventhText.includes("dissonant 7th") || !seventhText.includes("authentic cadence") || !seventhText.includes("half cadence")) {
  fail("The V7 part should say where the chord is useful");
}
if (!seventhText.includes("omit the 5th")) fail("The V7 part should allow omitting the 5th");
if (!seventhText.includes("down by step") || !seventhText.includes("scale degree 4") || !seventhText.includes("down to 3")) {
  fail("The V7 part should resolve the 7th down to 3");
}
if ((seventhStep?.examples ?? []).length !== 2) fail("The V7 part should show the 7th in an outer voice and an inner voice");
const writingStep = tonicDominant?.steps[3];
if (writingStep?.heading !== "Write I–V7–I" || writingStep.writeChecked?.labels.join(" ") !== "I V7 I") {
  fail("I, V, V7 should end with a checked I–V7–I exercise");
}
const cadenceVoices = (score: ScoreSpec | undefined, measure: number) =>
  score ? [0, 1].flatMap((staff) => score.measures[measure].staves[staff].voices.map((voice) => voice.notes[0].keys?.[0])) : [];
const expectedCadences = [
  [
    ["b/4", "g/4", "d/4", "g/3"],
    ["c/5", "g/4", "e/4", "c/3"],
  ],
  [
    ["d/5", "g/4", "b/3", "g/3"],
    ["e/5", "g/4", "c/4", "c/3"],
  ],
  [
    ["g/4", "d/4", "b/3", "g/3"],
    ["g/4", "e/4", "c/4", "c/3"],
  ],
  [
    ["c/5", "g/4", "e/4", "c/3"],
    ["d/5", "g/4", "b/3", "g/3"],
  ],
  [
    ["g/4", "e/4", "c/4", "c/3"],
    ["g/4", "d/4", "b/3", "g/3"],
  ],
];
if (
  JSON.stringify(cadenceExamples.map((example) => [0, 1].map((measure) => cadenceVoices(example.score, measure)))) !==
  JSON.stringify(expectedCadences)
) {
  fail("The cadence staves should be the three V–I examples and the two I–V examples");
}
const tonicText = [
  ...(tonicDominant?.steps[0].paragraphs ?? []),
  ...(tonicDominant?.steps[0].examples?.flatMap((example) => example.paragraphs) ?? []),
].join(" ");
if (!tonicText.includes("I–V–I") || !tonicText.includes("arrow of time") || !tonicText.includes("the end")) {
  fail("The I–V–I part should describe the cycle");
}
if (!tonicText.includes("must resolve to 1") || !tonicText.includes("one other option")) {
  fail("The I–V–I part should state the leading-tone resolutions");
}
if (!tonicText.includes("Never double the leading tone") || !tonicText.includes("raised in the V chord")) {
  fail("The I–V–I part should state the doubling rule");
}
if (!tonicText.includes("must resolve in this scenario") || !tonicText.includes("another option in this scenario")) {
  fail("Each I–V–I staff needs its leading-tone sentence");
}
const tonicExamples = tonicDominant?.steps[0].examples ?? [];
const voicesOf = (score: ScoreSpec, measure: number) =>
  [0, 1].flatMap((staff) =>
    score.measures[measure].staves[staff].voices.map((voice) => voice.notes[0].keys?.[0]),
  );
if (tonicExamples.length !== 2) fail("I–V–I should have two staves");
const mustResolve = tonicExamples[0]?.score;
const otherOption = tonicExamples[1]?.score;
if (
  !mustResolve ||
  JSON.stringify([0, 1, 2].map((measure) => voicesOf(mustResolve, measure))) !==
    JSON.stringify([
      ["c/5", "g/4", "e/4", "c/3"],
      ["b/4", "g/4", "d/4", "g/3"],
      ["c/5", "g/4", "e/4", "c/3"],
    ])
) {
  fail("The first I–V–I should be C–G–E–C, B–G–D–G, C–G–E–C");
}
if (
  !otherOption ||
  JSON.stringify([0, 1, 2].map((measure) => voicesOf(otherOption, measure))) !==
    JSON.stringify([
      ["e/5", "g/4", "c/4", "c/3"],
      ["d/5", "g/4", "b/3", "g/3"],
      ["c/5", "e/4", "g/3", "c/3"],
    ])
) {
  fail("The second I–V–I should be E–G–C–C, D–G–B–G, C–E–G–C");
}
const [intro, voicing, leading, sculpting] = categories[0]?.lessons ?? [];
if (intro?.title !== "SATB Intro" || intro.steps.length !== 2) fail("SATB Intro should have two parts");
if (voicing?.title !== "4-Part Voicing Rules" || voicing.steps.length !== 7) fail("Voicing lesson should have seven parts");
if (leading?.title !== "Voice Leading Intro" || leading.steps.length !== 4) fail("Voice Leading Intro should have four parts");
if (sculpting?.title !== "Sculpting a Harmony" || sculpting.steps.length !== 4) fail("Sculpting a Harmony should have four parts");

const rangeScore = intro?.steps[0].score;
if (rangeScore?.clefs.join(",") !== "treble,treble,tenor,bass") {
  fail("Range chart should use treble, treble, tenor, and bass clefs");
}

const practice = voicing?.steps[1].practice ?? [];
if (practice.length < 4) fail("Expected at least four spacing problems");
const truths = new Set(practice.map((problem) => problem.followsRule));
if (!truths.has(true) || !truths.has(false)) fail("Practice needs both valid and invalid chords");

for (const problem of practice) {
  if (/\b(major|minor)\b/i.test(problem.prompt)) fail(`${problem.id} should not name the key`);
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
if (doublingText.includes("**")) fail("Doubling paragraphs should stay plain black text");
const doublingLabels = voicing?.steps[5].score?.measures.flatMap((measure) =>
  measure.staves.flatMap((staff) => staff.voices.flatMap((voice) => voice.notes.map((item) => item.text))),
);
if (doublingLabels?.some((label) => label !== "root" && label !== "3rd" && label !== "5th")) {
  fail("Doubling staff should label only root, 3rd, and 5th");
}
const doublingColors = voicing?.steps[5].score?.measures.flatMap((measure) =>
  measure.staves.flatMap((staff) => staff.voices.flatMap((voice) => voice.notes.map((item) => item.textColor))),
);
if (doublingColors?.some((color) => color !== "#8d2f2a")) {
  fail("Doubling interval words should be the accent red");
}
if (!doublingText.includes("two roots, one 3rd, and one 5th") || !doublingText.includes("three roots and a 3rd")) {
  fail("Doubling part should give the tonic options");
}
if (!doublingText.includes("Two roots and two thirds should generally be avoided") || !doublingText.includes("not to omit the 3rds")) {
  fail("Doubling part should warn against two roots with two thirds, and against omitting thirds");
}
const tendencyText = voicing?.steps[6].paragraphs.join(" ") ?? "";
if (!tendencyText.includes("2nd") || !tendencyText.includes("4th") || !tendencyText.includes("7th")) {
  fail("Tendency part should name the 2nd, 4th, and 7th");
}
if (!tendencyText.toLowerCase().includes("doubling tendency tones should be avoided")) {
  fail("Tendency part should say doubling tendency tones should be avoided");
}

const motionText = leading?.steps[0].paragraphs.join(" ") ?? "";
for (const word of ["Neighbor", "Passing", "Oblique", "Parallel", "Similar", "Contrary"]) {
  if (!motionText.includes(word)) fail(`Motion part should explain ${word.toLowerCase()} motion`);
}
const motionScore = leading?.steps[0].score;
function hasMotionArrow(measure: number, voice: number, from: number, to: number): boolean {
  return (
    motionScore?.arrows?.some(
      (arrow) =>
        arrow.from.measure === measure &&
        (arrow.from.voice ?? 0) === voice &&
        arrow.from.note === from &&
        arrow.to.measure === measure &&
        (arrow.to.voice ?? 0) === voice &&
        arrow.to.note === to,
    ) ?? false
  );
}
if (
  !hasMotionArrow(0, 0, 0, 1) ||
  !hasMotionArrow(0, 0, 1, 2) ||
  !hasMotionArrow(1, 0, 0, 1) ||
  !hasMotionArrow(1, 0, 1, 2) ||
  !hasMotionArrow(2, 1, 0, 1) ||
  hasMotionArrow(2, 0, 0, 1) ||
  !hasMotionArrow(3, 0, 0, 1) ||
  !hasMotionArrow(3, 1, 0, 1) ||
  !hasMotionArrow(4, 0, 0, 1) ||
  !hasMotionArrow(4, 1, 0, 1) ||
  !hasMotionArrow(5, 0, 0, 1) ||
  !hasMotionArrow(5, 1, 0, 1)
) {
  fail("Motion staff should arrow the notes that move, and not the held oblique note");
}
const resolveText = leading?.steps[1].paragraphs.join(" ") ?? "";
if (!resolveText.includes("must resolve up to the tonic") || !resolveText.includes("fall to the 5th")) {
  fail("Resolution part should give both leading-tone treatments");
}
const intervalStep = leading?.steps[2];
const intervalText = [
  ...(intervalStep?.paragraphs ?? []),
  ...(intervalStep?.examples?.flatMap((example) => example.paragraphs) ?? []),
].join(" ");
if ((intervalStep?.examples?.length ?? 0) < 4) fail("Interval part should give each idea its own paragraph and staff");
const hiddenExample = intervalStep?.examples?.find((example) => example.score.arrows?.length);
if (!hiddenExample || (hiddenExample.score.arrows?.length ?? 0) < 4) {
  fail("Hidden-interval staff should arrow the soprano and the bass in both measures");
}
if (!intervalText.includes("octave") || !intervalText.includes("unison") || !intervalText.includes("5th")) {
  fail("Interval part should name octaves, unisons, and 5ths");
}
if (!intervalText.includes("except a 4th between the bass and another voice")) {
  fail("Interval part should except a 4th with the bass");
}
if (!intervalText.includes("soprano leaps") || !intervalText.includes("augmented 2nd")) {
  fail("Interval part should cover hidden intervals and augmented 2nds");
}

const leadingPractice = leading?.steps[3].practice ?? [];
if (leadingPractice.length < 4) fail("Voice-leading practice needs at least four problems");
const leadingTruths = new Set(leadingPractice.map((problem) => problem.followsRule));
if (!leadingTruths.has(true) || !leadingTruths.has(false)) fail("Voice-leading practice needs both good and bad examples");

const letterIndex: Record<string, number> = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6 };

function placed(pitchName: string): { midi: number; step: number } {
  const match = /^([a-g])(#{1,2}|b{1,2}|n)?\/([0-8])$/.exec(pitchName);
  if (!match) throw new Error(`Bad pitch ${pitchName}`);
  return { midi: midi(pitchName), step: Number(match[3]) * 7 + letterIndex[match[1]] };
}

function twoPitches(score: ScoreSpec, staff: number, voiceIndex: number): [{ midi: number; step: number }, { midi: number; step: number }] {
  const notes = score.measures[0]?.staves[staff]?.voices[voiceIndex]?.notes ?? [];
  if (notes.length !== 2 || !notes[0].keys?.[0] || !notes[1].keys?.[0]) throw new Error("Expected two sung pitches");
  return [placed(notes[0].keys[0]), placed(notes[1].keys[0])];
}

function intervalClass(left: number, right: number): number {
  return Math.abs(left - right) % 12;
}

function sameWay(fromA: number, toA: number, fromB: number, toB: number): boolean {
  return (toA - fromA) * (toB - fromB) > 0;
}

function outerIssue(score: ScoreSpec): string | null {
  const [sopranoStart, sopranoEnd] = twoPitches(score, 0, 0);
  const [bassStart, bassEnd] = twoPitches(score, 1, 1);
  const start = intervalClass(sopranoStart.midi, bassStart.midi);
  const end = intervalClass(sopranoEnd.midi, bassEnd.midi);
  const forward = sameWay(sopranoStart.midi, sopranoEnd.midi, bassStart.midi, bassEnd.midi);
  const leap = Math.abs(sopranoEnd.step - sopranoStart.step) > 1;
  if (forward && start === 0 && end === 0) return "parallel octave or unison";
  if (forward && start === 7 && end === 7) return "parallel fifth";
  if (forward && leap && start !== 0 && end === 0) return "hidden octave";
  if (forward && leap && start !== 7 && end === 7) return "hidden fifth";
  return null;
}

function parallelPerfect(score: ScoreSpec): boolean {
  const voices = [twoPitches(score, 0, 0), twoPitches(score, 0, 1), twoPitches(score, 1, 0), twoPitches(score, 1, 1)];
  for (let left = 0; left < voices.length; left += 1) {
    for (let right = left + 1; right < voices.length; right += 1) {
      const [a1, a2] = voices[left];
      const [b1, b2] = voices[right];
      if (!sameWay(a1.midi, a2.midi, b1.midi, b2.midi)) continue;
      const start = intervalClass(a1.midi, b1.midi);
      const end = intervalClass(a2.midi, b2.midi);
      if ((start === 0 && end === 0) || (start === 7 && end === 7)) return true;
    }
  }
  return false;
}

for (const problem of leadingPractice) {
  try {
    checkScore(problem.score, problem.id);
    const issue = outerIssue(problem.score);
    if (problem.followsRule && issue) throw new Error(`marked good but soprano and bass have a ${issue}`);
    if (!problem.followsRule && !issue) throw new Error("marked bad but soprano and bass follow the outer-voice rules");
    if (problem.followsRule && parallelPerfect(problem.score)) {
      throw new Error("marked good but some pair moves in parallel octaves or fifths");
    }
    const [soprano, alto, tenor, bass] = [0, 1, 2, 3].map((index) => twoPitches(problem.score, index < 2 ? 0 : 1, index % 2));
    for (const [start, end] of [
      [soprano[0], alto[0]],
      [alto[0], tenor[0]],
      [tenor[0], bass[0]],
      [soprano[1], alto[1]],
      [alto[1], tenor[1]],
      [tenor[1], bass[1]],
    ] as const) {
      if (start.midi < end.midi) throw new Error("voices cross");
    }
  } catch (error) {
    fail(`${problem.id}: ${error instanceof Error ? error.message : error}`);
  }
}

const fifths = leading?.steps[3].practice?.find((problem) => problem.id === "ii-v-fifths");
const tenorOnV = fifths?.score.measures[0]?.staves[1]?.voices[0]?.notes[1]?.keys?.[0];
if (tenorOnV !== "d/4") fail("The second outer-voice problem should keep the tenor on D in V");
if (!fifths?.explanation.includes("There is one problem") || !fifths.explanation.includes("parallel 5ths")) {
  fail("The second outer-voice problem should give one parallel-fifths reason");
}

const planText = sculpting?.steps[0].paragraphs.join(" ") ?? "";
if (!planText.includes("opening tonic") || !planText.includes("not chord by chord")) {
  fail("The harmonic plan should bookmark big-picture work");
}
const outerText = sculpting?.steps[1].paragraphs.join(" ") ?? "";
if (!outerText.includes("Never write all four voices at once") || !outerText.includes("contrary motion")) {
  fail("The outer-voice part should say to write outers first, guided by contrary motion");
}
const innerText = sculpting?.steps[2].paragraphs.join(" ") ?? "";
if (!innerText.includes("keep a common tone") || !innerText.includes("nearest chord tone")) {
  fail("The inner-voice part should teach common tones and nearest chord tones");
}
const revise = sculpting?.steps[3].writeProgression?.revise ?? "";
if (!revise.includes("illegal parallels") || !revise.includes("anything but that bad thing")) {
  fail("The writing exercise should ask for a revision before the check");
}

const accurate = checkProgression(["g/4", "e/4", "c/4", "c/3"], ["b/4", "g/4", "d/4", "g/3"]);
if (!accurate.ok) fail(`A standard I–V was rejected: ${accurate.items.join(" ")}`);
const parallel = checkProgression(["g/4", "e/4", "c/4", "c/3"], ["d/5", "b/4", "d/4", "g/3"]);
if (parallel.ok || !parallel.items.some((item) => item.includes("parallel 5ths"))) {
  fail(`Parallel 5ths were not reported: ${parallel.items.join(" ")}`);
}
const doubled = checkProgression(["g/4", "e/4", "c/4", "c/3"], ["b/4", "b/4", "d/4", "g/3"]);
if (!doubled.items.some((item) => item.includes("leading tone"))) fail("Doubled leading tone should be reported");

const ids = new Set<string>();
for (const { lesson } of allLessons()) {
  if (ids.has(lesson.id)) fail(`Duplicate lesson id ${lesson.id}`);
  ids.add(lesson.id);
  lesson.steps.forEach((step, index) => {
    const scores = [step.score, ...(step.examples?.map((example) => example.score) ?? [])].filter((score) => score !== undefined);
    if (!scores.length && !step.practice?.length && !step.writeProgression && !step.writeChecked) {
      fail(`${lesson.id} part ${index + 1} has no example`);
    }
    scores.forEach((score, scoreIndex) => {
      try {
        checkScore(score, `${lesson.id} / ${index + 1} ${step.heading} / ${scoreIndex + 1}`);
      } catch (error) {
        fail(`${lesson.id} part ${index + 1}: ${error instanceof Error ? error.message : error}`);
      }
    });
  });
}

if (failures > 0) throw new Error(`${failures} curriculum check(s) failed`);
console.log(`Checked ${ids.size} lessons.`);
