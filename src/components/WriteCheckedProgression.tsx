import { useMemo, useState } from "react";
import { checkSatb, type Finding, type NoteRef, type SatbChord, type VoiceIndex } from "../lib/checkSatb";
import { midi } from "../lib/spacing";
import type { ScoreSpec, StemDirection, VoiceSpec } from "../types";
import { GrandStaff } from "./GrandStaff";

const MARK = "#8d2f2a";
const VOICES: { name: string; index: VoiceIndex; low: string; high: string }[] = [
  { name: "Soprano", index: 0, low: "c/4", high: "a/5" },
  { name: "Alto", index: 1, low: "g/3", high: "d/5" },
  { name: "Tenor", index: 2, low: "c/3", high: "a/4" },
  { name: "Bass", index: 3, low: "e/2", high: "e/4" },
];

const ROOT: Record<string, { pitchClass: number; name: string }> = {
  I: { pitchClass: 0, name: "C" },
  V7: { pitchClass: 7, name: "G" },
};

export function WriteCheckedProgression({ labels }: { labels: string[] }) {
  const [chords, setChords] = useState<string[][]>(() => labels.map(() => ["", "", "", ""]));
  const [findings, setFindings] = useState<Finding[] | null>(null);
  const complete = chords.every((chord) => chord.every(Boolean));
  const marked = useMemo(() => {
    const spots = new Set<string>();
    for (const finding of findings ?? []) {
      for (const note of finding.notes) spots.add(`${note.chord}:${note.voice}`);
    }
    return spots;
  }, [findings]);
  const score = useMemo(() => progressionScore(labels, chords, marked), [labels, chords, marked]);

  return (
    <div className="writer">
      <GrandStaff score={score} />
      <div className="writer-chords">
        {labels.map((label, chordIndex) => (
          <fieldset key={`${label}-${chordIndex}`}>
            <legend>{label}</legend>
            {VOICES.map((voice) => (
              <label key={voice.name}>
                {voice.name}
                <select
                  aria-label={`Chord ${chordIndex + 1} ${voice.name}`}
                  value={chords[chordIndex][voice.index]}
                  onChange={(event) => replacePitch(chordIndex, voice.index, event.target.value)}
                >
                  <option value="">Choose</option>
                  {scale(voice.low, voice.high).map((pitch) => (
                    <option key={pitch} value={pitch}>
                      {labelPitch(pitch)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <button type="button" className="writer-submit" disabled={!complete} onClick={submit}>
        Submit
      </button>
      {findings ? (
        <div className={findings.length === 0 ? "verdict good" : "verdict bad"} role="status">
          <strong>{findings.length === 0 ? "Right." : "Broken."}</strong>
          {findings.length === 0 ? (
            <p>The 7th of V7 resolves down to 3, and the voices do not break the part-writing rules.</p>
          ) : (
            <ul className="findings">
              {findings.map((finding) => (
                <li key={finding.message}>{finding.message}</li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );

  function replacePitch(chordIndex: number, voice: VoiceIndex, pitch: string) {
    setChords((current) =>
      current.map((chord, index) => (index === chordIndex ? chord.map((item, itemIndex) => (itemIndex === voice ? pitch : item)) : chord)),
    );
    setFindings(null);
  }

  function submit() {
    if (!complete) return;
    const progression: SatbChord[] = labels.map((label, index) => ({
      label,
      voices: chords[index] as SatbChord["voices"],
    }));
    const report = checkSatb(progression);
    const roots = progression.flatMap((chord, index) => rootFinding(chord, index));
    setFindings([...report.findings, ...roots]);
  }
}

function rootFinding(chord: SatbChord, index: number): Finding[] {
  const root = ROOT[chord.label ?? ""];
  if (!root || midi(chord.voices[3]) % 12 === root.pitchClass) return [];
  const note: NoteRef = { chord: index, voice: 3 };
  return [
    {
      rule: "root-position",
      notes: [note],
      message: `The bass of chord ${index + 1} (${chord.label}) should be the root, ${root.name}.`,
    },
  ];
}

function progressionScore(labels: string[], chords: string[][], marked: Set<string>): ScoreSpec {
  return {
    time: "4/4",
    clefs: ["treble", "bass"],
    caption: findingsCaption(marked),
    measureLabels: labels,
    measures: chords.map((chord, chordIndex) => ({
      staves: [
        {
          voices: [
            line(chord[0], "up", marked.has(`${chordIndex}:0`)),
            line(chord[1], "down", marked.has(`${chordIndex}:1`)),
          ],
        },
        {
          voices: [
            line(chord[2], "up", marked.has(`${chordIndex}:2`)),
            line(chord[3], "down", marked.has(`${chordIndex}:3`)),
          ],
        },
      ],
    })),
  };
}

function findingsCaption(marked: Set<string>): string {
  return marked.size === 0 ? "Your root-position I, V7, and I." : "Red noteheads are the notes named below.";
}

function line(pitch: string, stem: StemDirection, marked: boolean): VoiceSpec {
  if (!pitch) return { notes: [{ duration: "w" }], stem, autoBeam: false };
  return { notes: [{ duration: "w", keys: [pitch], color: marked ? MARK : undefined }], stem, autoBeam: false };
}

function scale(low: string, high: string): string[] {
  const letters = ["c", "d", "e", "f", "g", "a", "b"];
  const start = place(low);
  const end = place(high);
  const pitches: string[] = [];
  for (let step = start; step <= end; step += 1) {
    pitches.push(`${letters[step % 7]}/${Math.floor(step / 7)}`);
  }
  return pitches;
}

function place(pitch: string): number {
  const match = /^([a-g])\/([0-8])$/.exec(pitch);
  if (!match) throw new Error(`Bad pitch ${pitch}`);
  const letters = ["c", "d", "e", "f", "g", "a", "b"];
  return Number(match[2]) * 7 + letters.indexOf(match[1]);
}

function labelPitch(pitch: string): string {
  const match = /^([a-g])\/([0-8])$/.exec(pitch);
  if (!match) return pitch;
  return `${match[1].toUpperCase()}${match[2]}`;
}
