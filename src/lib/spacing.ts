const PITCH_CLASS: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

export function midi(pitch: string): number {
  const match = /^([a-g])(#{1,2}|b{1,2}|n)?\/([0-8])$/.exec(pitch);
  if (!match) throw new Error(`Bad pitch ${pitch}`);
  let semitone = PITCH_CLASS[match[1]];
  const accidental = match[2] ?? "";
  if (accidental.startsWith("#")) semitone += accidental.length;
  if (accidental.startsWith("b")) semitone -= accidental.length;
  return (Number(match[3]) + 1) * 12 + semitone;
}

/**
 * Soprano–alto and alto–tenor must each be an octave or closer.
 * Tenor–bass may be wider. Distance is absolute, so this does not test voice crossing.
 */
export function followsSpacingRule(soprano: number, alto: number, tenor: number, _bass: number): boolean {
  return Math.abs(soprano - alto) <= 12 && Math.abs(alto - tenor) <= 12;
}
