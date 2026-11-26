import { midi } from "./spacing";

export interface ProgressionReport {
  ok: boolean;
  items: string[];
}

const VOICES = ["Soprano", "Alto", "Tenor", "Bass"] as const;
type VoiceName = (typeof VOICES)[number];

const RANGE: Record<VoiceName, [string, string]> = {
  Soprano: ["c/4", "a/5"],
  Alto: ["g/3", "d/5"],
  Tenor: ["c/3", "a/4"],
  Bass: ["e/2", "e/4"],
};

const LETTER: Record<string, number> = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6 };

/** C, E, G and G, B, D. */
const TONIC = new Set([0, 4, 7]);
const DOMINANT = new Set([7, 11, 2]);

export function checkProgression(tonic: string[], dominant: string[]): ProgressionReport {
  const items: string[] = [];
  if (tonic.length !== 4 || dominant.length !== 4) {
    return { ok: false, items: ["Each chord needs a soprano, alto, tenor, and bass."] };
  }

  items.push(...chordIssues("I", tonic, TONIC, 0));
  items.push(...chordIssues("V", dominant, DOMINANT, 7));
  items.push(...doublingIssues(tonic, dominant));

  tonic.forEach((pitch, index) => items.push(...rangeIssue(VOICES[index], pitch)));
  dominant.forEach((pitch, index) => items.push(...rangeIssue(VOICES[index], pitch)));

  items.push(...orderIssues("I", tonic));
  items.push(...orderIssues("V", dominant));
  items.push(...spacingIssues("I", tonic));
  items.push(...spacingIssues("V", dominant));

  VOICES.forEach((name, index) => {
    if (isAugmentedSecond(tonic[index], dominant[index])) {
      items.push(`${name} moves by an augmented 2nd. Do not put that in a singer’s part.`);
    }
  });

  items.push(...motionIssues(tonic, dominant));

  if (items.length === 0) {
    return {
      ok: true,
      items: [
        "Both chords use the right notes, the 3rds are there, the leading tone is not doubled, and the voices do not make parallel octaves, unisons, or 5ths.",
      ],
    };
  }
  return { ok: false, items };
}

function chordIssues(name: "I" | "V", voices: string[], allowed: Set<number>, root: number): string[] {
  const items: string[] = [];
  const tones = name === "I" ? "C, E, and G" : "G, B, and D";
  voices.forEach((pitch, index) => {
    if (!allowed.has(midi(pitch) % 12)) {
      items.push(`${VOICES[index]} ${pretty(pitch)} is not a note of ${name}. ${name} uses ${tones}.`);
    }
  });
  if (midi(voices[3]) % 12 !== root) {
    items.push(`The bass of ${name} should be the root, ${name === "I" ? "C" : "G"}.`);
  }
  return items;
}

function doublingIssues(tonic: string[], dominant: string[]): string[] {
  const items: string[] = [];
  const tonicCount = count(tonic);
  const root = tonicCount.get(0) ?? 0;
  const third = tonicCount.get(4) ?? 0;
  const fifth = tonicCount.get(7) ?? 0;
  if (third === 0) items.push("I omits the 3rd. Keep the 3rd.");
  else if (root >= 2 && third >= 2 && fifth === 0) {
    items.push("I has two roots and two 3rds. That doubling should generally be avoided.");
  } else if (fifth === 0) {
    items.push("The opening I omits the 5th. Use two roots, one 3rd, and one 5th.");
  } else if (third > 1) {
    items.push("I doubles the 3rd. The usual opening tonic doubles the root.");
  }

  const dominantCount = count(dominant);
  const leading = dominantCount.get(11) ?? 0;
  const dominantFifth = dominantCount.get(2) ?? 0;
  if (leading === 0) items.push("V omits the 3rd, so the leading tone is missing.");
  if (leading > 1) items.push("V doubles the leading tone, B. Do not double a tendency tone.");
  else if (leading === 1 && dominantFifth === 0) items.push("V omits the 5th.");
  return items;
}

function rangeIssue(name: VoiceName, pitch: string): string[] {
  const [low, high] = RANGE[name];
  const value = midi(pitch);
  if (value < midi(low) || value > midi(high)) {
    return [`${name} ${pretty(pitch)} is outside the ${name.toLowerCase()} range, ${pretty(low)}–${pretty(high)}.`];
  }
  return [];
}

function orderIssues(chord: string, voices: string[]): string[] {
  const items: string[] = [];
  for (let index = 0; index < 3; index += 1) {
    if (midi(voices[index]) < midi(voices[index + 1])) {
      items.push(`In ${chord}, ${VOICES[index + 1].toLowerCase()} is above ${VOICES[index].toLowerCase()}.`);
    }
  }
  return items;
}

function spacingIssues(chord: string, voices: string[]): string[] {
  const items: string[] = [];
  const pairs: [number, number, string][] = [
    [0, 1, "soprano and alto"],
    [1, 2, "alto and tenor"],
  ];
  for (const [upper, lower, label] of pairs) {
    if (midi(voices[upper]) < midi(voices[lower])) continue;
    if (midi(voices[upper]) - midi(voices[lower]) > 12) {
      items.push(`In ${chord}, ${label} are more than an octave apart.`);
    }
  }
  return items;
}

function motionIssues(tonic: string[], dominant: string[]): string[] {
  const items: string[] = [];
  for (let left = 0; left < 4; left += 1) {
    for (let right = left + 1; right < 4; right += 1) {
      const start = Math.abs(midi(tonic[left]) - midi(tonic[right]));
      const end = Math.abs(midi(dominant[left]) - midi(dominant[right]));
      const sameWay = (midi(dominant[left]) - midi(tonic[left])) * (midi(dominant[right]) - midi(tonic[right])) > 0;
      if (!sameWay) continue;
      const startClass = start % 12;
      const endClass = end % 12;
      const perfect = (value: number) => value === 0 || value === 7;
      const pair = `${VOICES[left]} and ${VOICES[right].toLowerCase()}`;
      if (perfect(startClass) && startClass === endClass) {
        items.push(`${pair} move in parallel ${intervalName(end, endClass)}.`);
        continue;
      }
      if (left === 0 && right === 3 && sopranoLeaps(tonic[0], dominant[0]) && perfect(endClass)) {
        items.push(
          `${pair} move in the same direction into ${endClass === 0 && end === 0 ? "a unison" : endClass === 0 ? "an octave" : "a 5th"}. The soprano leaps, so this is hidden.`,
        );
      }
    }
  }
  return items;
}

function intervalName(semitones: number, pitchClass: number): string {
  if (pitchClass === 7) return "5ths";
  if (semitones === 0) return "unisons";
  return "octaves";
}

function count(voices: string[]): Map<number, number> {
  const totals = new Map<number, number>();
  for (const pitch of voices) {
    const pitchClass = midi(pitch) % 12;
    totals.set(pitchClass, (totals.get(pitchClass) ?? 0) + 1);
  }
  return totals;
}

function sopranoLeaps(start: string, end: string): boolean {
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
