import { checkSatb, type Finding, type SatbChord, type SatbRule, type VoiceIndex } from "./checkSatb";

let failed = 0;

function test(name: string, run: () => void): void {
  try {
    run();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(error instanceof Error ? error.message : error);
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function chord(label: string, soprano: string, alto: string, tenor: string, bass: string): SatbChord {
  return { label, voices: [soprano, alto, tenor, bass] };
}

const clean: SatbChord[] = [
  chord("I", "g/4", "e/4", "c/4", "c/3"),
  chord("V", "b/4", "g/4", "d/4", "g/3"),
  chord("I", "c/5", "g/4", "e/4", "c/3"),
];

function ofRule(chords: SatbChord[], rule: SatbRule): Finding[] {
  return checkSatb(chords).findings.filter((finding) => finding.rule === rule);
}

function touches(finding: Finding, chordIndex: number, voice: VoiceIndex): boolean {
  return finding.notes.some((note) => note.chord === chordIndex && note.voice === voice);
}

test("a resolved I–V–I breaks no taught rule", () => {
  const report = checkSatb(clean);
  assert(report.ok, report.findings.map((finding) => finding.message).join(" "));
});

test("spacing allows an octave and a wide tenor–bass gap", () => {
  const report = checkSatb([chord("I", "g/4", "e/4", "c/4", "c/2")]);
  assert(report.ok, report.findings.map((finding) => finding.message).join(" "));
  assert(ofRule([chord("I", "c/5", "c/4", "g/3", "c/3")], "spacing").length === 0, "an octave between soprano and alto is allowed");
});

test("spacing names the voices more than an octave apart", () => {
  const found = ofRule([chord("I", "c/5", "g/3", "e/3", "c/3")], "spacing");
  assert(found.length === 1, `expected one spacing finding, got ${found.length}`);
  assert(touches(found[0], 0, 0) && touches(found[0], 0, 1), found[0].message);
  assert(found[0].message.includes("Soprano C5") && found[0].message.includes("alto G3"), found[0].message);
});

test("ordered voices are not crossing", () => {
  assert(ofRule(clean, "crossing").length === 0, "the clean progression was marked as crossing");
});

test("crossing names the voice that sits above its neighbor", () => {
  const found = ofRule([chord("I", "e/4", "c/5", "g/4", "c/3")], "crossing");
  assert(found.some((finding) => touches(finding, 0, 0) && touches(finding, 0, 1)), "soprano and alto were not both marked");
  assert(found[0].message.includes("alto C5") && found[0].message.includes("soprano E4"), found[0].message);
});

test("stepwise motion inside the previous chord is not overlap", () => {
  assert(ofRule(clean, "overlap").length === 0, "the clean progression was marked as overlap");
});

test("overlap names the alto note that climbs above the soprano’s previous note", () => {
  const found = ofRule(
    [chord("I", "g/4", "e/4", "c/4", "c/3"), chord("vi", "c/5", "a/4", "e/4", "a/3")],
    "overlap",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 0, 0) && touches(found[0], 1, 1), found[0].message);
  assert(found[0].message.includes("alto A4") && found[0].message.includes("G4"), found[0].message);
});

test("one leading tone is allowed", () => {
  assert(ofRule(clean, "doubled-leading-tone").length === 0, "the single soprano B was marked as doubled");
});

test("a doubled leading tone names both voices", () => {
  const found = ofRule(
    [chord("I", "g/4", "e/4", "c/4", "c/3"), chord("V", "b/4", "b/4", "d/4", "g/3")],
    "doubled-leading-tone",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 1, 0) && touches(found[0], 1, 1), found[0].message);
  assert(found[0].message.includes("soprano B4") && found[0].message.includes("alto B4"), found[0].message);
});

test("one root and two thirds is not two roots and two thirds", () => {
  const report = checkSatb([chord("I", "e/4", "c/4", "g/3", "e/3")]);
  assert(
    ofRule([chord("I", "e/4", "c/4", "g/3", "e/3")], "two-roots-two-thirds").length === 0,
    report.findings.map((finding) => finding.message).join(" "),
  );
});

test("two roots and two thirds names the chord", () => {
  const found = ofRule([chord("I", "c/5", "e/4", "c/4", "e/3")], "two-roots-two-thirds");
  assert(found.length === 1, `expected the doubling finding, got ${found.map((finding) => finding.rule).join(" ")}`);
  assert([0, 1, 2, 3].every((voice) => touches(found[0], 0, voice as VoiceIndex)), found[0].message);
  assert(found[0].message.includes("chord 1 (I)"), found[0].message);
});

test("a complete triad does not omit the 3rd", () => {
  assert(ofRule(clean, "omitted-third").length === 0, "a complete triad was marked as missing its 3rd");
});

test("a missing 3rd is marked on that chord", () => {
  const found = ofRule([chord("I", "c/5", "g/4", "g/3", "c/3")], "omitted-third");
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(found[0].message.includes("chord 1 (I)") && found[0].message.includes("3rd"), found[0].message);
  assert([0, 1, 2, 3].every((voice) => touches(found[0], 0, voice as VoiceIndex)), "every voice of the chord should be marked");
});

test("soprano 7 rising to 1 is accepted", () => {
  assert(ofRule(clean, "soprano-seventh").length === 0, "B rising to C was rejected");
});

test("soprano 7 that does not rise to 1 names both notes", () => {
  const found = ofRule(
    [chord("V", "b/4", "g/4", "d/4", "g/3"), chord("I", "d/5", "g/4", "e/4", "c/3")],
    "soprano-seventh",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 0, 0) && touches(found[0], 1, 0), found[0].message);
  assert(found[0].message.includes("B4") && found[0].message.includes("D5"), found[0].message);
});

test("an inner 7 may rise to 1 or fall to 5", () => {
  const fell = checkSatb([chord("V", "d/5", "g/4", "b/3", "g/3"), chord("I", "c/5", "e/4", "g/3", "c/3")]);
  assert(fell.ok, fell.findings.map((finding) => finding.message).join(" "));
  const rose = checkSatb([chord("V", "d/5", "b/4", "g/3", "g/3"), chord("I", "c/5", "c/5", "e/4", "c/3")]);
  assert(ofRule([chord("V", "d/5", "b/4", "g/3", "g/3"), chord("I", "c/5", "c/5", "e/4", "c/3")], "inner-seventh").length === 0, rose.findings.map((finding) => finding.message).join(" "));
});

test("an inner 7 that goes elsewhere names that voice", () => {
  const found = ofRule(
    [chord("V", "d/5", "g/4", "b/3", "g/3"), chord("I", "c/5", "e/4", "a/3", "c/3")],
    "inner-seventh",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 0, 2) && touches(found[0], 1, 2), found[0].message);
  assert(found[0].message.includes("tenor B3") && found[0].message.includes("A3"), found[0].message);
});

test("parallel octaves name both voices and both chords", () => {
  const found = ofRule(
    [chord("I", "c/5", "e/4", "g/3", "c/3"), chord("V", "d/5", "f/4", "b/3", "d/3")],
    "parallel",
  );
  const octaves = found.filter((finding) => finding.message.includes("parallel octaves"));
  assert(octaves.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(octaves[0], 0, 0) && touches(octaves[0], 0, 3) && touches(octaves[0], 1, 0) && touches(octaves[0], 1, 3), octaves[0].message);
});

test("parallel unisons name the two voices that stay together", () => {
  const found = ofRule(
    [chord("I", "c/5", "c/5", "e/4", "c/3"), chord("V", "d/5", "d/5", "b/3", "g/3")],
    "parallel",
  );
  const unisons = found.filter((finding) => finding.message.includes("parallel unisons"));
  assert(unisons.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(unisons[0], 0, 0) && touches(unisons[0], 0, 1), unisons[0].message);
});

test("parallel 5ths name soprano and bass", () => {
  const found = ofRule(
    [chord("I", "g/4", "e/4", "c/4", "c/3"), chord("V", "d/5", "b/4", "d/4", "g/3")],
    "parallel",
  );
  const fifths = found.filter((finding) => finding.message.includes("parallel 5ths"));
  assert(fifths.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(fifths[0], 0, 0) && touches(fifths[0], 0, 3) && touches(fifths[0], 1, 0) && touches(fifths[0], 1, 3), fifths[0].message);
});

test("similar motion into a perfect interval is not hidden when the soprano only steps", () => {
  const report = checkSatb([chord("I", "c/5", "g/4", "e/4", "c/3"), chord("V", "d/5", "g/4", "b/3", "g/3")]);
  assert(report.ok, report.findings.map((finding) => finding.message).join(" "));
  assert(ofRule([chord("I", "c/5", "g/4", "e/4", "c/3"), chord("V", "d/5", "g/4", "b/3", "g/3")], "hidden").length === 0, "a stepwise soprano was called hidden");
});

test("a soprano leap with the bass the other way is not hidden", () => {
  const chords = [chord("I", "c/5", "g/4", "e/4", "c/3"), chord("IV", "f/4", "c/5", "a/4", "f/3")];
  assert(ofRule(chords, "hidden").length === 0, checkSatb(chords).findings.map((finding) => finding.message).join(" "));
});

test("a hidden octave names the soprano leap and the bass", () => {
  const found = ofRule(
    [chord("I", "c/5", "g/4", "e/4", "e/3"), chord("ii", "f/5", "d/5", "a/4", "f/3")],
    "hidden",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(found[0].message.includes("octave") && found[0].message.includes("C5") && found[0].message.includes("F5"), found[0].message);
  assert(touches(found[0], 0, 0) && touches(found[0], 1, 0) && touches(found[0], 0, 3) && touches(found[0], 1, 3), found[0].message);
});

test("a hidden 5th names the arrival", () => {
  const found = ofRule(
    [chord("I", "e/4", "c/4", "g/3", "c/3"), chord("IV", "c/5", "e/4", "a/3", "f/3")],
    "hidden",
  );
  assert(found.some((finding) => finding.message.includes("5th")), found.map((finding) => finding.message).join(" "));
  const fifth = found.find((finding) => finding.message.includes("5th"));
  assert(fifth && touches(fifth, 0, 0) && touches(fifth, 1, 3), fifth?.message ?? "missing");
});

test("a hidden unison names the shared arrival", () => {
  const found = ofRule(
    [chord("I", "g/4", "c/4", "g/3", "e/4"), chord("I", "c/4", "a/3", "f/3", "c/4")],
    "hidden",
  );
  const unison = found.find((finding) => finding.message.includes("unison"));
  assert(unison, found.map((finding) => finding.message).join(" ") || "no hidden finding");
  assert(touches(unison, 0, 0) && touches(unison, 1, 3), unison.message);
});

test("a 4th between upper voices is allowed", () => {
  assert(ofRule([chord("I", "c/5", "g/4", "e/4", "c/3")], "fourth-with-bass").length === 0, "the soprano–alto 4th was blamed on the bass");
});

test("a 4th with the bass names that voice", () => {
  const found = ofRule([chord("V", "c/5", "g/4", "b/3", "g/3")], "fourth-with-bass");
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 0, 0) && touches(found[0], 0, 3), found[0].message);
  assert(found[0].message.includes("C5") && found[0].message.includes("G3"), found[0].message);
});

test("a major 2nd in one voice is allowed", () => {
  const report = checkSatb([chord("IV", "a/4", "f/4", "d/4", "f/3"), chord("V", "b/4", "g/4", "d/4", "g/2")]);
  assert(ofRule([chord("IV", "a/4", "f/4", "d/4", "f/3"), chord("V", "b/4", "g/4", "d/4", "g/2")], "augmented-second").length === 0, report.findings.map((finding) => finding.message).join(" "));
});

test("an augmented 2nd names the voice that sings it", () => {
  const found = ofRule(
    [chord("IV", "a/4", "f/4", "d/4", "f/3"), chord("V", "b/4", "g#/4", "d/4", "g/3")],
    "augmented-second",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" "));
  assert(touches(found[0], 0, 1) && touches(found[0], 1, 1), found[0].message);
  assert(found[0].message.includes("Alto F4") && found[0].message.includes("G♯4"), found[0].message);
});

test("a V7 may omit the 5th when the 7th resolves down to 3", () => {
  const report = checkSatb([
    chord("I", "c/5", "g/4", "e/4", "c/3"),
    chord("V7", "b/4", "f/4", "g/3", "g/3"),
    chord("I", "c/5", "e/4", "g/3", "c/3"),
  ]);
  assert(report.ok, report.findings.map((finding) => finding.message).join(" "));
  const complete = checkSatb([
    chord("I", "g/4", "e/4", "c/4", "c/3"),
    chord("V7", "f/4", "d/4", "b/3", "g/3"),
    chord("I", "e/4", "c/4", "c/4", "c/3"),
  ]);
  assert(complete.ok, complete.findings.map((finding) => finding.message).join(" "));
});

test("the 7th of V7 must resolve down by step to 3", () => {
  const found = ofRule(
    [
      chord("I", "c/5", "g/4", "e/4", "c/3"),
      chord("V7", "f/4", "d/4", "b/3", "g/3"),
      chord("I", "g/4", "c/4", "c/4", "c/3"),
    ],
    "seventh-resolution",
  );
  assert(found.length === 1, found.map((finding) => finding.message).join(" ") || "no resolution finding");
  assert(touches(found[0], 1, 0) && touches(found[0], 2, 0), found[0].message);
  assert(found[0].message.includes("F4"), found[0].message);
});

test("V7 without its 7th is marked", () => {
  const found = ofRule([chord("V7", "d/5", "b/4", "g/4", "g/3")], "missing-seventh");
  assert(found.length === 1, found.map((finding) => finding.message).join(" ") || "the 7th was not required");
});

if (failed > 0) {
  throw new Error(`${failed} test(s) failed`);
}
console.log("All SATB checker tests passed.");
