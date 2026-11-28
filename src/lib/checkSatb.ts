import { midi } from "./spacing";

export const VOICE_NAMES = ["Soprano", "Alto", "Tenor", "Bass"] as const;
export type VoiceIndex = 0 | 1 | 2 | 3;

export type SatbRule =
  | "spacing"
  | "crossing"
  | "overlap"
  | "doubled-leading-tone"
  | "two-roots-two-thirds"
  | "omitted-third"
  | "soprano-seventh"
  | "inner-seventh"
  | "parallel"
  | "hidden"
  | "fourth-with-bass"
  | "augmented-second";

export interface NoteRef {
  chord: number;
  voice: VoiceIndex;
}

export interface Finding {
  rule: SatbRule;
  message: string;
  notes: NoteRef[];
}

export interface SatbChord {
  /** Roman numeral in C major. When omitted, the bass note is treated as the root. */
  label?: string;
  voices: [string, string, string, string];
}

export interface SatbReport {
  ok: boolean;
  findings: Finding[];
}

const LETTER: Record<string, number> = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6 };
const LEADING_TONE = 11;
const TONIC = 0;
const DOMINANT = 7;

const TRIADS: Record<string, { root: number; third: number }> = {
  I: { root: 0, third: 4 },
  ii: { root: 2, third: 5 },
  iii: { root: 4, third: 7 },
  IV: { root: 5, third: 9 },
  V: { root: 7, third: 11 },
  vi: { root: 9, third: 0 },
  "vii°": { root: 11, third: 2 },
};

const FROM_BASS: Record<number, { root: number; third: number; label: string }> = {
  0: { root: 0, third: 4, label: "I" },
  2: { root: 2, third: 5, label: "ii" },
  4: { root: 4, third: 7, label: "iii" },
  5: { root: 5, third: 9, label: "IV" },
  7: { root: 7, third: 11, label: "V" },
  9: { root: 9, third: 0, label: "vi" },
  11: { root: 11, third: 2, label: "vii°" },
};

export function checkSatb(chords: SatbChord[]): SatbReport {
  const findings: Finding[] = [];
  chords.forEach((chord, index) => {
    findings.push(...verticalFindings(chord, index));
  });
  for (let index = 0; index < chords.length - 1; index += 1) {
    findings.push(...motionFindings(chords[index], chords[index + 1], index));
  }
  return { ok: findings.length === 0, findings };
}

function verticalFindings(chord: SatbChord, index: number): Finding[] {
  const findings: Finding[] = [];
  const pitches = chord.voices;
  findings.push(...spacingFindings(pitches, index, chord));
  findings.push(...crossingFindings(pitches, index, chord));
  findings.push(...doublingFindings(pitches, index, chord));
  findings.push(...fourthFindings(pitches, index, chord));
  return findings;
}

function spacingFindings(pitches: string[], index: number, chord: SatbChord): Finding[] {
  const pairs: [VoiceIndex, VoiceIndex][] = [
    [0, 1],
    [1, 2],
  ];
  const findings: Finding[] = [];
  for (const [upper, lower] of pairs) {
    const gap = midi(pitches[upper]) - midi(pitches[lower]);
    if (gap < 0 || gap <= 12) continue;
    findings.push({
      rule: "spacing",
      notes: [ref(index, upper), ref(index, lower)],
      message: `In ${where(index, chord)}, ${voice(upper)} ${pretty(pitches[upper])} and ${voice(lower).toLowerCase()} ${pretty(pitches[lower])} are more than an octave apart.`,
    });
  }
  return findings;
}

function crossingFindings(pitches: string[], index: number, chord: SatbChord): Finding[] {
  const findings: Finding[] = [];
  for (let upper = 0; upper < 3; upper += 1) {
    const lower = (upper + 1) as VoiceIndex;
    if (midi(pitches[lower]) <= midi(pitches[upper])) continue;
    findings.push({
      rule: "crossing",
      notes: [ref(index, upper as VoiceIndex), ref(index, lower)],
      message: `In ${where(index, chord)}, ${voice(lower).toLowerCase()} ${pretty(pitches[lower])} is above ${voice(upper as VoiceIndex).toLowerCase()} ${pretty(pitches[upper])}.`,
    });
  }
  return findings;
}

function doublingFindings(pitches: string[], index: number, chord: SatbChord): Finding[] {
  const findings: Finding[] = [];
  const leading = pitches
    .map((pitch, voiceIndex) => ({ pitch, voiceIndex: voiceIndex as VoiceIndex }))
    .filter((item) => pitchClass(item.pitch) === LEADING_TONE);
  if (leading.length > 1) {
    const names = leading.map((item) => `${voice(item.voiceIndex).toLowerCase()} ${pretty(item.pitch)}`);
    findings.push({
      rule: "doubled-leading-tone",
      notes: leading.map((item) => ref(index, item.voiceIndex)),
      message: `In ${where(index, chord)}, ${joinNames(names)} double the leading tone.`,
    });
  }

  const triad = triadOf(chord);
  if (!triad) return findings;
  const roots = voicesOf(pitches, triad.root);
  const thirds = voicesOf(pitches, triad.third);
  if (roots.length >= 2 && thirds.length >= 2) {
    findings.push({
      rule: "two-roots-two-thirds",
      notes: [...roots, ...thirds].map((item) => ref(index, item.voiceIndex)),
      message: `In ${where(index, chord)}, the root and the 3rd are both doubled. Two roots and two thirds should be avoided.`,
    });
  }
  if (thirds.length === 0) {
    findings.push({
      rule: "omitted-third",
      notes: [0, 1, 2, 3].map((voiceIndex) => ref(index, voiceIndex as VoiceIndex)),
      message: `In ${where(index, chord)}, the 3rd is missing.`,
    });
  }
  return findings;
}

function fourthFindings(pitches: string[], index: number, chord: SatbChord): Finding[] {
  const bass = midi(pitches[3]);
  const findings: Finding[] = [];
  for (let voiceIndex = 0; voiceIndex < 3; voiceIndex += 1) {
    const interval = midi(pitches[voiceIndex]) - bass;
    if (interval <= 0 || interval % 12 !== 5) continue;
    findings.push({
      rule: "fourth-with-bass",
      notes: [ref(index, voiceIndex as VoiceIndex), ref(index, 3)],
      message: `In ${where(index, chord)}, ${voice(voiceIndex as VoiceIndex).toLowerCase()} ${pretty(pitches[voiceIndex])} is a 4th above bass ${pretty(pitches[3])}.`,
    });
  }
  return findings;
}

function motionFindings(from: SatbChord, to: SatbChord, index: number): Finding[] {
  return [
    ...overlapFindings(from, to, index),
    ...tendencyFindings(from, to, index),
    ...parallelAndHidden(from, to, index),
    ...augmentedFindings(from, to, index),
  ];
}

function overlapFindings(from: SatbChord, to: SatbChord, index: number): Finding[] {
  const findings: Finding[] = [];
  for (let upper = 0; upper < 3; upper += 1) {
    const lower = (upper + 1) as VoiceIndex;
    const upperIndex = upper as VoiceIndex;
    if (midi(to.voices[lower]) > midi(from.voices[upperIndex])) {
      findings.push({
        rule: "overlap",
        notes: [ref(index, upperIndex), ref(index + 1, lower)],
        message: `From ${where(index, from)} to ${where(index + 1, to)}, ${voice(lower).toLowerCase()} ${pretty(to.voices[lower])} climbs above ${pretty(from.voices[upperIndex])}, the note ${voice(upperIndex).toLowerCase()} just sang.`,
      });
    }
    if (midi(to.voices[upperIndex]) < midi(from.voices[lower])) {
      findings.push({
        rule: "overlap",
        notes: [ref(index, lower), ref(index + 1, upperIndex)],
        message: `From ${where(index, from)} to ${where(index + 1, to)}, ${voice(upperIndex).toLowerCase()} ${pretty(to.voices[upperIndex])} dips below ${pretty(from.voices[lower])}, the note ${voice(lower).toLowerCase()} just sang.`,
      });
    }
  }
  return findings;
}

function tendencyFindings(from: SatbChord, to: SatbChord, index: number): Finding[] {
  const findings: Finding[] = [];
  from.voices.forEach((pitch, voiceIndex) => {
    if (pitchClass(pitch) !== LEADING_TONE) return;
    const next = to.voices[voiceIndex];
    const riseToTonic = midi(next) > midi(pitch) && pitchClass(next) === TONIC;
    const fallToFifth = midi(next) < midi(pitch) && pitchClass(next) === DOMINANT;
    const name = voice(voiceIndex as VoiceIndex);
    if (voiceIndex === 0) {
      if (riseToTonic) return;
      findings.push({
        rule: "soprano-seventh",
        notes: [ref(index, 0), ref(index + 1, 0)],
        message: `From ${where(index, from)} to ${where(index + 1, to)}, soprano ${pretty(pitch)} moves to ${pretty(next)}. Scale degree 7 in the soprano must rise to 1.`,
      });
      return;
    }
    if (riseToTonic || fallToFifth) return;
    findings.push({
      rule: "inner-seventh",
      notes: [ref(index, voiceIndex as VoiceIndex), ref(index + 1, voiceIndex as VoiceIndex)],
      message: `From ${where(index, from)} to ${where(index + 1, to)}, ${name.toLowerCase()} ${pretty(pitch)} moves to ${pretty(next)}. An inner-voice 7 must rise to 1 or fall to 5.`,
    });
  });
  return findings;
}

function parallelAndHidden(from: SatbChord, to: SatbChord, index: number): Finding[] {
  const findings: Finding[] = [];
  for (let left = 0; left < 4; left += 1) {
    for (let right = left + 1; right < 4; right += 1) {
      const start = midi(from.voices[right]) - midi(from.voices[left]);
      const end = midi(to.voices[right]) - midi(to.voices[left]);
      const leftMotion = midi(to.voices[left]) - midi(from.voices[left]);
      const rightMotion = midi(to.voices[right]) - midi(from.voices[right]);
      const sameWay = leftMotion * rightMotion > 0;
      if (!sameWay) continue;
      const startClass = Math.abs(start) % 12;
      const endClass = Math.abs(end) % 12;
      const perfect = (value: number) => value === 0 || value === 7;
      const notes = [
        ref(index, left as VoiceIndex),
        ref(index, right as VoiceIndex),
        ref(index + 1, left as VoiceIndex),
        ref(index + 1, right as VoiceIndex),
      ];
      const pair = `${voice(left as VoiceIndex).toLowerCase()} and ${voice(right as VoiceIndex).toLowerCase()}`;
      if (perfect(startClass) && startClass === endClass) {
        findings.push({
          rule: "parallel",
          notes,
          message: `From ${where(index, from)} to ${where(index + 1, to)}, ${pair} move in parallel ${intervalName(Math.abs(end), endClass)}: ${pretty(from.voices[left])}–${pretty(from.voices[right])} to ${pretty(to.voices[left])}–${pretty(to.voices[right])}.`,
        });
        continue;
      }
      if (left === 0 && right === 3 && leaps(from.voices[0], to.voices[0]) && perfect(endClass)) {
        findings.push({
          rule: "hidden",
          notes,
          message: `From ${where(index, from)} to ${where(index + 1, to)}, soprano ${pretty(from.voices[0])} leaps to ${pretty(to.voices[0])} and bass ${pretty(from.voices[3])} moves the same way to ${pretty(to.voices[3])}. They arrive on ${arrivalName(Math.abs(end), endClass)}, so this is hidden.`,
        });
      }
    }
  }
  return findings;
}

function augmentedFindings(from: SatbChord, to: SatbChord, index: number): Finding[] {
  const findings: Finding[] = [];
  from.voices.forEach((pitch, voiceIndex) => {
    const next = to.voices[voiceIndex];
    if (!isAugmentedSecond(pitch, next)) return;
    findings.push({
      rule: "augmented-second",
      notes: [ref(index, voiceIndex as VoiceIndex), ref(index + 1, voiceIndex as VoiceIndex)],
      message: `${voice(voiceIndex as VoiceIndex)} ${pretty(pitch)} to ${pretty(next)} is an augmented 2nd.`,
    });
  });
  return findings;
}

function triadOf(chord: SatbChord): { root: number; third: number } | null {
  if (chord.label && TRIADS[chord.label]) return TRIADS[chord.label];
  const bass = FROM_BASS[pitchClass(chord.voices[3])];
  return bass ? { root: bass.root, third: bass.third } : null;
}

function voicesOf(pitches: string[], pitchClassValue: number): { voiceIndex: VoiceIndex }[] {
  return pitches.flatMap((pitch, voiceIndex) =>
    pitchClass(pitch) === pitchClassValue ? [{ voiceIndex: voiceIndex as VoiceIndex }] : [],
  );
}

function where(index: number, chord: SatbChord): string {
  const inferred = !chord.label ? FROM_BASS[pitchClass(chord.voices[3])]?.label : undefined;
  const label = chord.label ?? inferred;
  return label ? `chord ${index + 1} (${label})` : `chord ${index + 1}`;
}

function voice(index: VoiceIndex): string {
  return VOICE_NAMES[index];
}

function ref(chord: number, voiceIndex: VoiceIndex): NoteRef {
  return { chord, voice: voiceIndex };
}

function joinNames(names: string[]): string {
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

function intervalName(semitones: number, pitchClassValue: number): string {
  if (pitchClassValue === 7) return "5ths";
  if (semitones === 0) return "unisons";
  return "octaves";
}

function arrivalName(semitones: number, pitchClassValue: number): string {
  if (pitchClassValue === 7) return "a 5th";
  if (semitones === 0) return "a unison";
  return "an octave";
}

function pitchClass(pitch: string): number {
  return midi(pitch) % 12;
}

function leaps(start: string, end: string): boolean {
  return Math.abs(diatonic(start) - diatonic(end)) > 1;
}

function isAugmentedSecond(start: string, end: string): boolean {
  return Math.abs(diatonic(start) - diatonic(end)) === 1 && Math.abs(midi(start) - midi(end)) === 3;
}

function diatonic(pitch: string): number {
  const match = /^([a-g])(?:#{1,2}|b{1,2}|n)?\/([0-8])$/.exec(pitch);
  if (!match) throw new Error(`Bad pitch ${pitch}`);
  return Number(match[2]) * 7 + LETTER[match[1]];
}

function pretty(pitch: string): string {
  const match = /^([a-g])(#{1,2}|b{1,2})?\/([0-8])$/.exec(pitch);
  if (!match) return pitch;
  const accidental = (match[2] ?? "").replace(/#/g, "♯").replace(/b/g, "♭");
  return `${match[1].toUpperCase()}${accidental}${match[3]}`;
}
