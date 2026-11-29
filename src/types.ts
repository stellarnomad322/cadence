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
  /** CSS color for `text`. Interval labels use the site accent. */
  textColor?: string;
  /** CSS color for the notehead, used to mark a broken rule. */
  color?: string;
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
  /** Extra label shift in pixels. Positive y moves the label down. */
  labelOffset?: { x?: number; y?: number };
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
  /** True when the answer to the yes/no prompt is yes. */
  followsRule: boolean;
  explanation: string;
}

export interface ScoreExample {
  paragraphs: string[];
  score: ScoreSpec;
}

export interface Step {
  heading: string;
  paragraphs: string[];
  score?: ScoreSpec;
  /** Paragraphs and staves shown in order, after any opening paragraphs. */
  examples?: ScoreExample[];
  practice?: PracticeProblem[];
  /** Interactive I–V writing exercise. `revise` is shown after the first completion. */
  writeProgression?: { revise: string };
  /** Root-position SATB progression checked by the four-part checker on submit. */
  writeChecked?: { labels: string[] };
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
