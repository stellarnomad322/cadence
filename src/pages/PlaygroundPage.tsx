import { useMemo, useState } from "react";
import { checkSatb, type SatbChord, type VoiceIndex } from "../lib/checkSatb";
import type { ScoreSpec, StemDirection, VoiceSpec } from "../types";
import { AccountDialog } from "../components/AccountDialog";
import { GrandStaff } from "../components/GrandStaff";
import { Header } from "../components/Header";

const MARK = "#8d2f2a";
const NUMERALS = ["I", "ii", "iii", "IV", "V", "vi", "vii°"] as const;
const VOICES: { name: string; index: VoiceIndex; low: number; high: number }[] = [
  { name: "Soprano", index: 0, low: 60, high: 81 },
  { name: "Alto", index: 1, low: 55, high: 74 },
  { name: "Tenor", index: 2, low: 48, high: 69 },
  { name: "Bass", index: 3, low: 40, high: 64 },
];

const CLEAN: SatbChord[] = [
  { label: "I", voices: ["g/4", "e/4", "c/4", "c/3"] },
  { label: "V", voices: ["b/4", "g/4", "d/4", "g/3"] },
  { label: "I", voices: ["c/5", "g/4", "e/4", "c/3"] },
];

export function PlaygroundPage() {
  const [chords, setChords] = useState<SatbChord[]>(CLEAN);
  const [accountOpen, setAccountOpen] = useState(false);
  const report = useMemo(() => checkSatb(chords), [chords]);
  const marked = useMemo(() => {
    const spots = new Set<string>();
    for (const finding of report.findings) {
      for (const note of finding.notes) spots.add(`${note.chord}:${note.voice}`);
    }
    return spots;
  }, [report]);
  const score = useMemo(() => progressionScore(chords, marked, report.ok), [chords, marked, report.ok]);

  return (
    <div className="shell">
      <Header lessonTitle="Part-writing checker" onAccount={() => setAccountOpen(true)} />
      <main className="home playground">
        <p className="lede">
          Edit a short progression in C major. Red notes are the ones that break a rule already taught: spacing, crossing, overlap, doubling, tendency tones, parallel and hidden perfect intervals, a 4th with the bass, or an augmented 2nd.
        </p>
        <GrandStaff score={score} />
        <div className="writer-chords">
          {chords.map((chord, chordIndex) => (
            <fieldset key={chordIndex}>
              <legend>Chord {chordIndex + 1}</legend>
              <label>
                Numeral
                <select
                  aria-label={`Chord ${chordIndex + 1} numeral`}
                  value={chord.label}
                  onChange={(event) => update(chordIndex, { ...chord, label: event.target.value })}
                >
                  {NUMERALS.map((numeral) => (
                    <option key={numeral} value={numeral}>
                      {numeral}
                    </option>
                  ))}
                </select>
              </label>
              {VOICES.map((voice) => (
                <label key={voice.name}>
                  {voice.name}
                  <select
                    aria-label={`Chord ${chordIndex + 1} ${voice.name}`}
                    value={chord.voices[voice.index]}
                    onChange={(event) => replacePitch(chordIndex, voice.index, event.target.value)}
                  >
                    {chromatic(voice.low, voice.high).map((pitch) => (
                      <option key={pitch.key} value={pitch.key}>
                        {pitch.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="playground-actions">
          <button type="button" className="writer-submit" disabled={chords.length >= 4} onClick={addChord}>
            Add chord
          </button>
          <button type="button" className="writer-submit secondary" disabled={chords.length <= 2} onClick={removeChord}>
            Remove chord
          </button>
        </div>
        <div className={report.ok ? "verdict good" : "verdict bad"} role="status">
          <strong>{report.ok ? "No broken rules." : `${report.findings.length} ${report.findings.length === 1 ? "problem" : "problems"}.`}</strong>
          {report.ok ? null : (
            <ul className="findings">
              {report.findings.map((finding) => (
                <li key={finding.message}>{finding.message}</li>
              ))}
            </ul>
          )}
        </div>
      </main>
      {accountOpen ? <AccountDialog onClose={() => setAccountOpen(false)} /> : null}
    </div>
  );

  function update(index: number, chord: SatbChord) {
    setChords((current) => current.map((item, itemIndex) => (itemIndex === index ? chord : item)));
  }

  function replacePitch(chordIndex: number, voice: VoiceIndex, pitch: string) {
    setChords((current) =>
      current.map((chord, index) => {
        if (index !== chordIndex) return chord;
        const voices = [...chord.voices] as SatbChord["voices"];
        voices[voice] = pitch;
        return { ...chord, voices };
      }),
    );
  }

  function addChord() {
    setChords((current) => {
      if (current.length >= 4) return current;
      const last = current[current.length - 1];
      return [...current, { label: last.label, voices: [...last.voices] }];
    });
  }

  function removeChord() {
    setChords((current) => (current.length <= 2 ? current : current.slice(0, -1)));
  }
}

function progressionScore(chords: SatbChord[], marked: Set<string>, ok: boolean): ScoreSpec {
  return {
    time: "4/4",
    clefs: ["treble", "bass"],
    caption: ok ? "Nothing in this progression breaks a taught rule." : "Red noteheads are the voices, chords, and notes named below.",
    measureLabels: chords.map((chord) => chord.label ?? ""),
    measures: chords.map((chord, chordIndex) => ({
      staves: [
        {
          voices: [
            line(chord.voices[0], "up", marked.has(`${chordIndex}:0`)),
            line(chord.voices[1], "down", marked.has(`${chordIndex}:1`)),
          ],
        },
        {
          voices: [
            line(chord.voices[2], "up", marked.has(`${chordIndex}:2`)),
            line(chord.voices[3], "down", marked.has(`${chordIndex}:3`)),
          ],
        },
      ],
    })),
  };
}

function line(pitch: string, stem: StemDirection, marked: boolean): VoiceSpec {
  return { notes: [{ duration: "w", keys: [pitch], color: marked ? MARK : undefined }], stem, autoBeam: false };
}

const SHARP = ["c", "c#", "d", "d#", "e", "f", "f#", "g", "g#", "a", "a#", "b"];
const SHARP_NAME = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

function chromatic(low: number, high: number): { key: string; label: string }[] {
  const pitches: { key: string; label: string }[] = [];
  for (let value = low; value <= high; value += 1) {
    const pitchClass = ((value % 12) + 12) % 12;
    const octave = Math.floor(value / 12) - 1;
    pitches.push({ key: `${SHARP[pitchClass]}/${octave}`, label: `${SHARP_NAME[pitchClass]}${octave}` });
  }
  return pitches;
}
