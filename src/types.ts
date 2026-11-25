export type StaffName = "treble" | "bass";
export type StemDirection = "up" | "down";
export type TextPlacement = "top" | "bottom";

export interface NoteSpec {
  /** VexFlow duration, including rests: "w", "hd", "qdd", "8", "16", "32", "64", "qr". */
  duration: string;
  /** Pitches low to high, such as ["c/4", "e/4", "g/4"]. Omit for a rest. */
  keys?: string[];
  /** Analytical label printed with the note. Not performed text. */
  text?: string;
  textPosition?: TextPlacement;
}

export interface TupletSpec {
  notes: number[];
  /** Number of written notes in the group. */
  num: number;
  /** How many of those written values the group occupies. */
  into: number;
}

export interface VoiceSpec {
  notes: NoteSpec[];
  stem?: StemDirection;
  /** Explicit beam groups by note index. When set, automatic beaming is skipped. */
  beams?: number[][];
  tuplets?: TupletSpec[];
  autoBeam?: boolean;
}

export interface MeasureSpec {
  treble: VoiceSpec[];
  bass: VoiceSpec[];
}

export interface Anchor {
  measure: number;
  staff: StaffName;
  voice?: number;
  note: number;
  /** Index into a chord, low to high. Defaults to 0. */
  key?: number;
}

export interface ArrowSpec {
  from: Anchor;
  to: Anchor;
  label?: string;
}

export interface ScoreSpec {
  /** VexFlow key signature. Defaults to C. */
  key?: string;
  time: string;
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

export interface Step {
  heading: string;
  paragraphs: string[];
  score?: ScoreSpec;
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
