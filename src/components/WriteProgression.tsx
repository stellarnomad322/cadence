import { useMemo, useState } from "react";
import { checkProgression, type ProgressionReport } from "../lib/checkProgression";
import type { ScoreSpec, StemDirection, VoiceSpec } from "../types";
import { GrandStaff } from "./GrandStaff";

const VOICES: { name: string; pitches: string[] }[] = [
  { name: "Soprano", pitches: scale("c/4", "a/5") },
  { name: "Alto", pitches: scale("g/3", "d/5") },
  { name: "Tenor", pitches: scale("c/3", "a/4") },
  { name: "Bass", pitches: scale("e/2", "e/4") },
];

const EMPTY = ["", "", "", ""];

export function WriteProgression({ revise }: { revise: string }) {
  const [tonic, setTonic] = useState(EMPTY);
  const [dominant, setDominant] = useState(EMPTY);
  const [phase, setPhase] = useState<"draft" | "revise" | "checked">("draft");
  const [report, setReport] = useState<ProgressionReport | null>(null);
  const complete = tonic.every(Boolean) && dominant.every(Boolean);
  const score = useMemo(() => progressionScore(tonic, dominant), [tonic, dominant]);

  return (
    <div className="writer">
      <GrandStaff score={score} />
      <div className="writer-chords">
        <ChordEditor legend="I" values={tonic} onChange={(index, value) => edit("I", index, value)} />
        <ChordEditor legend="V" values={dominant} onChange={(index, value) => edit("V", index, value)} />
      </div>
      {phase !== "draft" ? <p className="revise">{revise}</p> : null}
      <button type="button" className="writer-submit" disabled={!complete} onClick={advance}>
        {phase === "draft" ? "Complete" : "Submit"}
      </button>
      {phase === "checked" && report ? (
        <div className={report.ok ? "verdict good" : "verdict bad"} role="status">
          <strong>{report.ok ? "Accurate." : "Needs changes."}</strong>
          <ul className="findings">
            {report.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );

  function edit(chord: "I" | "V", index: number, value: string) {
    const update = (current: string[]) => current.map((pitch, pitchIndex) => (pitchIndex === index ? value : pitch));
    if (chord === "I") setTonic(update);
    else setDominant(update);
    if (phase === "checked") {
      setPhase("revise");
      setReport(null);
    }
  }

  function advance() {
    if (!complete) return;
    if (phase === "draft") {
      setPhase("revise");
      return;
    }
    setReport(checkProgression(tonic, dominant));
    setPhase("checked");
  }
}

function ChordEditor({
  legend,
  values,
  onChange,
}: {
  legend: string;
  values: string[];
  onChange: (index: number, value: string) => void;
}) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {VOICES.map((voice, index) => (
        <label key={voice.name}>
          {voice.name}
          <select value={values[index]} onChange={(event) => onChange(index, event.target.value)}>
            <option value="">Choose</option>
            {voice.pitches.map((pitch) => (
              <option key={pitch} value={pitch}>
                {labelPitch(pitch)}
              </option>
            ))}
          </select>
        </label>
      ))}
    </fieldset>
  );
}

function progressionScore(tonic: string[], dominant: string[]): ScoreSpec {
  const chord = (pitches: string[]) => ({
    staves: [
      { voices: [line(pitches[0], "up"), line(pitches[1], "down")] },
      { voices: [line(pitches[2], "up"), line(pitches[3], "down")] },
    ],
  });
  return {
    time: "4/4",
    clefs: ["treble", "bass"],
    caption: "Your root-position I, then your root-position V.",
    measureLabels: ["I", "V"],
    measures: [chord(tonic), chord(dominant)],
  };
}

function line(pitch: string, stem: StemDirection): VoiceSpec {
  if (!pitch) return { notes: [{ duration: "w" }], stem, autoBeam: false };
  return { notes: [{ duration: "w", keys: [pitch] }], stem, autoBeam: false };
}

function scale(low: string, high: string): string[] {
  const letters = ["c", "d", "e", "f", "g", "a", "b"];
  const start = place(low);
  const end = place(high);
  const pitches: string[] = [];
  for (let step = start; step <= end; step += 1) {
    const octave = Math.floor(step / 7);
    pitches.push(`${letters[step % 7]}/${octave}`);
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
