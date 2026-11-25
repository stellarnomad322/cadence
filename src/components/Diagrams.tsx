import type { ReactNode } from "react";
import type { DiagramSpec } from "../types";

const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

export function Diagram({ spec }: { spec: DiagramSpec }) {
  switch (spec.kind) {
    case "motion":
      return <Motion />;
    case "tritone":
      return <Tritone />;
    case "sentence":
      return <Sentence />;
    case "period":
      return <Period />;
    case "clock":
      return <Clock pitches={spec.pitches} name={spec.name} />;
    case "row":
      return <Row prime={spec.prime} retrograde={spec.retrograde} />;
    case "octatonic":
      return <Octatonic />;
    case "aug6":
      return <AugmentedSixth />;
    case "hemiola":
      return <Hemiola />;
    default:
      return null;
  }
}

function Plate({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 640 220" role="img" aria-label={label} className="diagram">
      {children}
    </svg>
  );
}

function Motion() {
  return (
    <Plate label="Contrary motion changes the interval. Parallel fifths copy it.">
      <text x="40" y="36" className="diagram-label">
        Contrary
      </text>
      <path d="M70 70 H250 M70 110 H250" className="staff-line" />
      <path d="M90 104 L210 78" className="diagram-arrow" markerEnd="url(#arrow)" />
      <path d="M90 128 L210 154" className="diagram-arrow" />
      <text x="40" y="156" className="diagram-label">
        Parallel fifths
      </text>
      <path d="M70 176 H250" className="staff-line" />
      <path d="M90 168 L220 150" className="diagram-bad" />
      <path d="M90 196 L220 178" className="diagram-bad" />
      <text x="300" y="78" className="diagram-note">
        A tenth becomes a sixth. The lines stay independent.
      </text>
      <text x="300" y="168" className="diagram-note">
        C–G then D–A. The same two voices copy a perfect fifth.
      </text>
      <ArrowDef />
    </Plate>
  );
}

function Tritone() {
  return (
    <Plate label="Leading tone rises, seventh falls.">
      <text x="48" y="48" className="diagram-pitch">
        F
      </text>
      <text x="250" y="78" className="diagram-pitch">
        E
      </text>
      <text x="48" y="150" className="diagram-pitch">
        B
      </text>
      <text x="250" y="118" className="diagram-pitch">
        C
      </text>
      <path d="M78 42 C140 42 160 70 236 70" className="diagram-arrow" markerEnd="url(#arrow)" />
      <path d="M78 142 C140 142 160 112 236 112" className="diagram-arrow" markerEnd="url(#arrow)" />
      <text x="130" y="188" className="diagram-label">
        diminished fifth
      </text>
      <text x="320" y="100" className="diagram-note">
        The seventh falls. The leading tone rises. The tritone becomes the third of the tonic.
      </text>
      <ArrowDef />
    </Plate>
  );
}

function Sentence() {
  return (
    <Plate label="Sentence proportions: two bars, two bars, four bars.">
      <rect x="36" y="70" width="120" height="48" className="block" />
      <rect x="164" y="70" width="120" height="48" className="block" />
      <rect x="292" y="70" width="248" height="48" className="block block-strong" />
      <text x="96" y="99" textAnchor="middle" className="diagram-label">
        idea
      </text>
      <text x="224" y="99" textAnchor="middle" className="diagram-label">
        repeat
      </text>
      <text x="416" y="99" textAnchor="middle" className="diagram-label">
        continuation → cadence
      </text>
      <text x="36" y="150" className="diagram-note">
        2
      </text>
      <text x="164" y="150" className="diagram-note">
        2
      </text>
      <text x="292" y="150" className="diagram-note">
        4
      </text>
    </Plate>
  );
}

function Period() {
  return (
    <Plate label="Parallel period: antecedent ends on a half cadence, consequent on an authentic cadence.">
      <rect x="36" y="64" width="260" height="56" className="block" />
      <rect x="312" y="64" width="260" height="56" className="block block-strong" />
      <text x="166" y="88" textAnchor="middle" className="diagram-label">
        antecedent
      </text>
      <text x="166" y="108" textAnchor="middle" className="diagram-note">
        ends V · half cadence
      </text>
      <text x="442" y="88" textAnchor="middle" className="diagram-label">
        consequent
      </text>
      <text x="442" y="108" textAnchor="middle" className="diagram-note">
        ends I · authentic cadence
      </text>
    </Plate>
  );
}

function Clock({ pitches, name }: { pitches: number[]; name: string }) {
  const cx = 160;
  const cy = 112;
  const r = 78;
  const point = (pc: number, radius: number) => {
    const angle = (Math.PI * 2 * pc) / 12 - Math.PI / 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  };
  const polygon = pitches
    .map((pc) => point(pc, r - 18))
    .map(([x, y]) => `${x},${y}`)
    .join(" ");

  return (
    <svg viewBox="0 0 640 220" role="img" aria-label={`Pitch-class clock for ${name}`} className="diagram">
      <circle cx={cx} cy={cy} r={r} className="clock-ring" />
      {NAMES.map((label, pc) => {
        const [x, y] = point(pc, r + 16);
        const active = pitches.includes(pc);
        return (
          <text key={label} x={x} y={y} textAnchor="middle" className={active ? "diagram-pitch active" : "diagram-note"}>
            {label}
          </text>
        );
      })}
      <polygon points={polygon} className="clock-set" />
      {pitches.map((pc) => {
        const [x, y] = point(pc, r - 18);
        return <circle key={pc} cx={x} cy={y} r="4.5" className="clock-dot" />;
      })}
      <text x="330" y="108" className="diagram-label">
        {name}
      </text>
      <text x="330" y="132" className="diagram-note">
        0 = C. Read clockwise.
      </text>
    </svg>
  );
}

function Row({ prime, retrograde }: { prime: string[]; retrograde: string[] }) {
  return (
    <svg viewBox="0 0 640 220" role="img" aria-label="Prime row and its retrograde" className="diagram">
      <text x="24" y="48" className="diagram-label">
        P
      </text>
      {prime.map((pc, index) => (
        <g key={`p-${pc}-${index}`}>
          <rect x={58 + index * 46} y="24" width="40" height="36" className="block" />
          <text x={78 + index * 46} y="47" textAnchor="middle" className="diagram-pitch">
            {pc}
          </text>
        </g>
      ))}
      <text x="24" y="132" className="diagram-label">
        R
      </text>
      {retrograde.map((pc, index) => (
        <g key={`r-${pc}-${index}`}>
          <rect x={58 + index * 46} y="108" width="40" height="36" className="block block-strong" />
          <text x={78 + index * 46} y="131" textAnchor="middle" className="diagram-pitch">
            {pc}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Octatonic() {
  const rows = [
    ["C", "D", "E♭", "F", "F♯", "G♯", "A", "B"],
    ["C♯", "D♯", "E", "F♯", "G", "A", "B♭", "C"],
    ["D", "E", "F", "G", "G♯", "A♯", "B", "C♯"],
  ];
  return (
    <svg viewBox="0 0 640 220" role="img" aria-label="Three octatonic collections" className="diagram">
      {rows.map((row, rowIndex) => (
        <g key={row[0]}>
          <text x="24" y={48 + rowIndex * 58} className="diagram-label">
            T{rowIndex}
          </text>
          {row.map((pc, index) => (
            <text key={pc + index} x={70 + index * 68} y={48 + rowIndex * 58} className="diagram-pitch">
              {pc}
            </text>
          ))}
        </g>
      ))}
    </svg>
  );
}

function AugmentedSixth() {
  return (
    <Plate label="Augmented sixth resolving outward to an octave.">
      <text x="80" y="64" className="diagram-pitch">
        F♯
      </text>
      <text x="250" y="96" className="diagram-pitch">
        G
      </text>
      <text x="80" y="160" className="diagram-pitch">
        A♭
      </text>
      <text x="250" y="128" className="diagram-pitch">
        G
      </text>
      <path d="M112 56 C160 70 190 88 236 90" className="diagram-arrow" markerEnd="url(#arrow)" />
      <path d="M112 152 C160 140 190 126 236 122" className="diagram-arrow" markerEnd="url(#arrow)" />
      <text x="320" y="110" className="diagram-note">
        A♭ falls. F♯ rises. Both land on G, an octave apart.
      </text>
      <ArrowDef />
    </Plate>
  );
}

function Hemiola() {
  return (
    <Plate label="Two bars of three regrouped as three groups of two.">
      <text x="36" y="48" className="diagram-label">
        written 3/4
      </text>
      {[0, 1, 2, 3, 4, 5].map((cell) => (
        <rect key={cell} x={36 + cell * 46} y="64" width="40" height="36" className="block" />
      ))}
      <path d="M166 64 V108" className="barline" />
      <text x="36" y="140" className="diagram-label">
        heard as 3 × 2
      </text>
      {[0, 1, 2].map((group) => (
        <rect key={group} x={36 + group * 96} y="156" width="86" height="36" className="block block-strong" />
      ))}
    </Plate>
  );
}

function ArrowDef() {
  return (
    <defs>
      <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0 0 L6 3 L0 6 Z" fill="#8d2f2a" />
      </marker>
    </defs>
  );
}
