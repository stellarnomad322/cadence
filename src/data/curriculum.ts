import type { ArrowSpec, Category, MeasureSpec, NoteSpec, ScoreSpec, StemDirection, VoiceSpec } from "../types";

function note(duration: string, pitch: string, text?: string, textPosition?: "top" | "bottom"): NoteSpec {
  return { duration, keys: [pitch], text, textPosition };
}

function voice(notes: NoteSpec[], stem?: StemDirection): VoiceSpec {
  return { notes, stem, autoBeam: false };
}

function satb(soprano: VoiceSpec, alto: VoiceSpec, tenor: VoiceSpec, bass: VoiceSpec): MeasureSpec {
  return { staves: [{ voices: [soprano, alto] }, { voices: [tenor, bass] }] };
}

function grand(caption: string, measures: MeasureSpec[], extra?: Partial<ScoreSpec>): ScoreSpec {
  return { time: "4/4", clefs: ["treble", "bass"], measures, caption, ...extra };
}

const ranges: ScoreSpec = {
  time: "8/4",
  clefs: ["treble", "treble", "tenor", "bass"],
  staffLabels: ["Soprano", "Alto", "Tenor", "Bass"],
  brace: false,
  showMeter: false,
  barlines: false,
  caption: "Sounding ranges. Soprano C4–A5 and alto G3–D5 in treble, tenor C3–A4 in tenor clef, bass E2–E4 in bass.",
  measures: [
    {
      staves: [
        { voices: [voice([note("w", "c/4", "C4", "bottom"), note("w", "a/5", "A5", "top")])] },
        { voices: [voice([note("w", "g/3", "G3", "bottom"), note("w", "d/5", "D5", "top")])] },
        { voices: [voice([note("w", "c/3", "C3", "bottom"), note("w", "a/4", "A4", "top")])] },
        { voices: [voice([note("w", "e/2", "E2", "bottom"), note("w", "e/4", "E4", "top")])] },
      ],
    },
  ],
};

const labeledChord: ScoreSpec = grand(
  "Root-position C major on the grand staff. Soprano G4 and alto E4 are in treble; tenor C4 and bass C3 are in bass.",
  [
    satb(
      voice([note("w", "g/4", "Soprano", "top")], "up"),
      voice([note("w", "e/4", "Alto", "bottom")], "down"),
      voice([note("w", "c/4", "Tenor", "top")], "up"),
      voice([note("w", "c/3", "Bass", "bottom")], "down"),
    ),
  ],
);

const spacingDemo: ScoreSpec = grand(
  "Both chords follow the spacing rule. The second bass is more than an octave below the tenor, which is the allowed exception.",
  [
    satb(
      voice([note("w", "g/4")], "up"),
      voice([note("w", "e/4")], "down"),
      voice([note("w", "c/4")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
    satb(
      voice([note("w", "g/4")], "up"),
      voice([note("w", "e/4")], "down"),
      voice([note("w", "c/4")], "up"),
      voice([note("w", "g/2", "more than an octave", "bottom")], "down"),
    ),
  ],
  { measureLabels: ["Within an octave", "Tenor–bass exception"] },
);

const positions: ScoreSpec = grand(
  "Closed position keeps G4, E4, and C4 within an octave. Open position spreads G4, C4, and E3 past an octave.",
  [
    satb(
      voice([note("w", "g/4")], "up"),
      voice([note("w", "e/4")], "down"),
      voice([note("w", "c/4")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
    satb(
      voice([note("w", "g/4")], "up"),
      voice([note("w", "c/4")], "down"),
      voice([note("w", "e/3")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
  ],
  { measureLabels: ["Closed position", "Open position"] },
);

const crossingArrows: ArrowSpec[] = [
  { from: { measure: 0, staff: 0, voice: 0, note: 0 }, to: { measure: 0, staff: 0, voice: 0, note: 1 }, label: "soprano" },
  {
    from: { measure: 0, staff: 0, voice: 1, note: 0 },
    to: { measure: 0, staff: 0, voice: 1, note: 1 },
    label: "alto",
    labelPosition: "bottom",
  },
];

const overlapArrows: ArrowSpec[] = [
  {
    from: { measure: 0, staff: 0, voice: 0, note: 0 },
    to: { measure: 0, staff: 0, voice: 1, note: 1 },
    label: "overlap",
  },
  {
    from: { measure: 1, staff: 0, voice: 1, note: 0 },
    to: { measure: 1, staff: 0, voice: 0, note: 1 },
    label: "overlap",
    labelPosition: "bottom",
  },
];

const overlap: ScoreSpec = grand(
  "The alto's A4 climbs above the G4 the soprano just sang. Then the soprano's G4 dips below the A4 the alto just sang.",
  [
    satb(
      voice([note("h", "g/4"), note("h", "c/5")], "up"),
      voice([note("h", "e/4"), note("h", "a/4")], "down"),
      voice([note("h", "c/4"), note("h", "e/4")], "up"),
      voice([note("h", "c/3"), note("h", "a/3")], "down"),
    ),
    satb(
      voice([note("h", "c/5"), note("h", "g/4")], "up"),
      voice([note("h", "a/4"), note("h", "e/4")], "down"),
      voice([note("h", "e/4"), note("h", "c/4")], "up"),
      voice([note("h", "a/3"), note("h", "c/3")], "down"),
    ),
  ],
  { measureLabels: ["Climbs above", "Dips below"], arrows: overlapArrows },
);

const doubling: ScoreSpec = grand(
  "Three C major tonics. The first and the middle double the root and keep the 3rd and the 5th. The last has three roots and a 3rd.",
  [
    satb(
      voice([note("w", "g/4", "5th", "top")], "up"),
      voice([note("w", "e/4", "3rd", "bottom")], "down"),
      voice([note("w", "c/4", "root", "top")], "up"),
      voice([note("w", "c/3", "root", "bottom")], "down"),
    ),
    satb(
      voice([note("w", "c/5", "root", "top")], "up"),
      voice([note("w", "e/4", "3rd", "bottom")], "down"),
      voice([note("w", "g/3", "5th", "top")], "up"),
      voice([note("w", "c/3", "root", "bottom")], "down"),
    ),
    satb(
      voice([note("w", "c/5", "root", "top")], "up"),
      voice([note("w", "e/4", "3rd", "bottom")], "down"),
      voice([note("w", "c/4", "root", "top")], "up"),
      voice([note("w", "c/3", "root", "bottom")], "down"),
    ),
  ],
  { measureLabels: ["First tonic", "Final tonic", "Three roots"] },
);

const crossing: ScoreSpec = grand(
  "The soprano and alto trade places, and the arrows cross. The second chord keeps soprano above alto, alto above tenor, and tenor above bass.",
  [
    satb(
      voice([note("h", "c/5"), note("h", "e/4")], "up"),
      voice([note("h", "e/4"), note("h", "c/5")], "down"),
      voice([note("w", "g/3")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
    satb(
      voice([note("w", "a/4")], "up"),
      voice([note("w", "f/4")], "down"),
      voice([note("w", "c/4")], "up"),
      voice([note("w", "f/3")], "down"),
    ),
  ],
  { measureLabels: ["Crossed", "Correct"], arrows: crossingArrows },
);

function chord(soprano: string, alto: string, tenor: string, bass: string): ScoreSpec {
  return grand("Four-part harmony.", [
    satb(
      voice([note("w", soprano, "S", "top")], "up"),
      voice([note("w", alto, "A", "bottom")], "down"),
      voice([note("w", tenor, "T", "top")], "up"),
      voice([note("w", bass, "B", "bottom")], "down"),
    ),
  ]);
}

export const categories: Category[] = [
  {
    id: "introduction",
    title: "Introduction",
    blurb: "Ranges, clefs, and the first rules of four-part spacing.",
    lessons: [
      {
        id: "satb-intro",
        title: "SATB Intro",
        summary: "Where soprano, alto, tenor, and bass sit, and which clef each voice uses.",
        concepts: ["SATB", "soprano", "alto", "tenor", "bass", "treble clef", "tenor clef", "bass clef", "vocal range", "grand staff"],
        objectives: [
          "Name the usual range of each SATB voice.",
          "Read soprano and alto in treble, tenor in tenor clef, and bass in bass.",
          "Find soprano, alto, tenor, and bass in a four-part chord.",
        ],
        prerequisites: ["Note names and octave numbers", "Treble and bass clefs"],
        steps: [
          {
            heading: "The four ranges",
            paragraphs: [
              "Four-part writing uses soprano, alto, tenor, and bass. Each voice has a usual range, and each range is written on the clef that fits it.",
              "Soprano and alto read treble clef. Soprano usually runs from C4 to A5, and alto from G3 to D5. Tenor usually runs from C3 to A4. Those pitches sit on the tenor clef, where middle C is the fourth line, so the tenor range is written there. Bass reads bass clef, usually from E2 to E4.",
              "Choir parts sometimes rewrite the tenor in treble clef an octave higher than it sounds. The notes below are the sounding ranges.",
            ],
            score: ranges,
          },
          {
            heading: "One chord, four voices",
            paragraphs: [
              "On a grand staff the soprano and alto share the treble clef, and the tenor and bass share the bass clef. Soprano stems point up, alto stems point down, tenor stems point up, and bass stems point down.",
              "The chord below is root-position C major. The soprano sings G4, the alto E4, the tenor C4, and the bass C3. Each label sits on that voice.",
            ],
            score: labeledChord,
          },
        ],
      },
      {
        id: "four-part-voicing",
        title: "4-Part Voicing Rules",
        summary: "Spacing, open and closed position, crossing, overlap, and how to double a tonic triad.",
        concepts: [
          "spacing",
          "octave",
          "tenor and bass",
          "open position",
          "closed position",
          "voice crossing",
          "voice overlap",
          "doubling",
          "tonic",
          "root",
          "third",
          "fifth",
          "four-part harmony",
        ],
        objectives: [
          "Keep soprano–alto and alto–tenor within an octave.",
          "Allow tenor and bass to sit farther apart.",
          "Tell closed position from open position.",
          "Spot soprano and alto crossing and rewrite the chord so they do not cross.",
          "Spot a voice overlapping the note an adjacent voice just sang.",
          "Double a tonic with two roots, one 3rd, and one 5th, or end with three roots and a 3rd.",
        ],
        prerequisites: ["SATB voices and clefs", "Octave distance on the staff"],
        steps: [
          {
            heading: "Stay within an octave",
            paragraphs: [
              "The spacing between adjacent voices should never be more than an octave. Soprano to alto, and alto to tenor, stay an octave apart or closer. An octave itself is allowed. A ninth or anything wider is not.",
              "The only exception is the spacing between tenor and bass. Those two may sit more than an octave apart.",
              "In the first chord every pair is within an octave: soprano G4 to alto E4 is a minor third, alto to tenor C4 is a major third, and tenor to bass C3 is an octave. The second chord keeps those same upper voices and drops the bass to G2. The tenor–bass gap is now more than an octave, and that is allowed.",
            ],
            score: spacingDemo,
          },
          {
            heading: "Check the spacing",
            paragraphs: [
              "Each problem is a four-part chord. Decide whether it follows the spacing rule. A gap larger than an octave is allowed only between tenor and bass. After you answer, the page tells you whether you were right.",
            ],
            practice: [
              {
                id: "close-c",
                prompt: "C major. Does this follow the spacing rule?",
                followsRule: true,
                explanation:
                  "Yes. Soprano G4 to alto E4 is a minor third, alto to tenor C4 is a major third, and tenor to bass C3 is an octave. None of those is more than an octave.",
                score: chord("g/4", "e/4", "c/4", "c/3"),
              },
              {
                id: "wide-f",
                prompt: "F major. Does this follow the spacing rule?",
                followsRule: false,
                explanation:
                  "No. Soprano C5 to alto A3 is a minor tenth, more than an octave. That pair is not tenor and bass, so the gap is too wide.",
                score: chord("c/5", "a/3", "f/3", "f/2"),
              },
              {
                id: "wide-bass-g",
                prompt: "G major. Does this follow the spacing rule?",
                followsRule: true,
                explanation:
                  "Yes. Soprano B4 to alto G4 is a major third, and alto to tenor D4 is a perfect fourth. Tenor D4 to bass G2 is more than an octave, and that is the pair the rule allows.",
                score: chord("b/4", "g/4", "d/4", "g/2"),
              },
              {
                id: "wide-at-am",
                prompt: "A minor. Does this follow the spacing rule?",
                followsRule: false,
                explanation:
                  "No. Alto C5 to tenor A3 is a minor tenth. Alto and tenor have to stay within an octave. The wide gap is not between tenor and bass.",
                score: chord("e/5", "c/5", "a/3", "a/2"),
              },
            ],
          },
          {
            heading: "Open and closed",
            paragraphs: [
              "Closed position keeps the upper three voices within an octave, with no chord tone left between them. Open position spreads soprano, alto, and tenor so that a chord tone could sit between neighbors, and soprano to tenor is more than an octave.",
              "Both chords below are C major, and both still follow the spacing rule. Open or closed describes the upper voices. It is separate from the tenor–bass exception. The closed chord is G4, E4, and C4 over C3. The open chord keeps G4, then C4 and E3 over C3: E4 would fit between soprano and alto, and G3 would fit between alto and tenor.",
            ],
            score: positions,
          },
          {
            heading: "Voices should not cross",
            paragraphs: [
              "Voices should not cross. Crossing means a lower voice goes above a higher one.",
              "In the first chord the soprano starts on C5, above the alto’s E4. On the next beat the soprano falls to E4 and the alto rises to C5. The arrows follow those two voices, and the lines cross.",
              "The second chord is the correction, an F major chord with the voices back in order: soprano A4, alto F4, tenor C4, and bass F3.",
            ],
            score: crossing,
          },
          {
            heading: "Voice overlap",
            paragraphs: [
              "Voice overlap is different from crossing. The voices can still be in order at each moment. Overlap happens between one chord and the next: a voice climbs above the pitch the voice above it just sang, or dips below the pitch the voice below it just sang.",
              "In the first measure the alto moves to A4. That note is still below the soprano’s C5, so the voices do not cross. A4 is higher than the G4 the soprano just sang, so the alto has overlapped the soprano.",
              "In the second measure the soprano moves to G4. That note is still above the alto’s E4. G4 is lower than the A4 the alto just sang, so the soprano has overlapped the alto.",
            ],
            score: overlap,
          },
          {
            heading: "Doubling",
            paragraphs: [
              "Doubling means two singers sing the same note. A triad has three pitches and four-part writing has four singers, so one chord tone has to be assigned twice.",
              "The first tonic can have two roots, one 3rd, and one 5th. The first chord is that C major: root in the tenor and the bass, 3rd in the alto, 5th in the soprano.",
              "The final tonic has two options: two roots, one 3rd, and one 5th, or three roots and a 3rd. The middle chord keeps the 5th, with the root in the soprano and the bass. The last chord omits the 5th: the root is in the soprano, tenor, and bass, and the alto keeps the 3rd.",
              "Two roots and two thirds should generally be avoided. It is important not to omit the 3rds.",
            ],
            score: doubling,
          },
        ],
      },
    ],
  },
];

export interface LessonLocation {
  category: Category;
  lesson: Category["lessons"][number];
  index: number;
}

export function allLessons(): LessonLocation[] {
  const list: LessonLocation[] = [];
  for (const category of categories) {
    category.lessons.forEach((lesson, index) => list.push({ category, lesson, index }));
  }
  return list;
}

export function findLesson(id: string): LessonLocation | undefined {
  return allLessons().find((entry) => entry.lesson.id === id);
}

export function lessonByOffset(id: string, offset: number): LessonLocation | undefined {
  const list = allLessons();
  const index = list.findIndex((entry) => entry.lesson.id === id);
  if (index < 0) return undefined;
  return list[index + offset];
}
