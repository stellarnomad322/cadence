export type ClefName = "treble" | "bass" | "alto" | "tenor";
export type StemDirection = "up" | "down";
export type TextPlacement = "top" | "bottom";

export interface NoteSpec {
  /** VexFlow duration, including rests: "w", "h", "q", "8", "qr". */
  duration: string;
  /** Pitches low to high, such as ["c/4", "e/4", "g/4"]. Omit for a rest. */
  keys?: string[];
  /** Analytical label printed with the note. Not performed text. */
  text?: string;
  textPosition?: TextPlacement;
}

export interface TupletSpec {
  notes: number[];
  num: number;
  into: number;
}

export interface VoiceSpec {
  notes: NoteSpec[];
  stem?: StemDirection;
  beams?: number[][];
  tuplets?: TupletSpec[];
  autoBeam?: boolean;
}

export interface StaffMeasure {
  voices: VoiceSpec[];
}

export interface MeasureSpec {
  staves: StaffMeasure[];
}

export interface Anchor {
  measure: number;
  /** Index into `ScoreSpec.clefs`. */
  staff: number;
  voice?: number;
  note: number;
  /** Index into a chord, low to high. Defaults to 0. */
  key?: number;
}

export interface ArrowSpec {
  from: Anchor;
  to: Anchor;
  label?: string;
  labelPosition?: TextPlacement;
}

export interface ScoreSpec {
  /** VexFlow key signature. Defaults to C. */
  key?: string;
  time: string;
  /** One clef per staff, top staff first. */
  clefs: ClefName[];
  /** Names printed to the left of each staff, such as "Soprano". */
  staffLabels?: string[];
  /** Brace every staff into one system. Defaults to true for an unlabeled multi-staff score. */
  brace?: boolean;
  /** Print the time signature. Defaults to true. Notes still have to fill the bar. */
  showMeter?: boolean;
  /** Print barlines. Defaults to true. */
  barlines?: boolean;
  /** Text centered over each measure. */
  measureLabels?: string[];
  measures: MeasureSpec[];
  arrows?: ArrowSpec[];
  caption: string;
}

export type DiagramSpec =
  | { kind: "motion" }
  | { kind: "tritone" }
  | { kind: "sentence" }
  | { kind: "period" }
  | { kind: "clock"; pitches: number[]; name: string }
  | { kind: "row"; prime: string[]; retrograde: string[] }
  | { kind: "octatonic" }
  | { kind: "aug6" }
  | { kind: "hemiola" };

export interface PracticeProblem {
  id: string;
  prompt: string;
  score: ScoreSpec;
  /** True when soprano–alto and alto–tenor are each an octave or smaller. */
  followsRule: boolean;
  explanation: string;
}

export interface Step {
  heading: string;
  paragraphs: string[];
  score?: ScoreSpec;
  practice?: PracticeProblem[];
  diagram?: DiagramSpec;
  diagramCaption?: string;
}

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  concepts: string[];
  objectives: string[];
  prerequisites: string[];
  steps: Step[];
}

export interface Category {
  id: string;
  title: string;
  blurb: string;
  lessons: Lesson[];
}
