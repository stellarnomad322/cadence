import type { ArrowSpec, Category, Lesson, MeasureSpec, NoteSpec, ScoreSpec, StemDirection, VoiceSpec } from "../types";

function note(duration: string, pitch: string, text?: string, textPosition?: "top" | "bottom"): NoteSpec {
  return { duration, keys: [pitch], text, textPosition };
}

const intervalRed = "#8d2f2a";

function interval(duration: string, pitch: string, text: string, textPosition: "top" | "bottom"): NoteSpec {
  return { duration, keys: [pitch], text, textPosition, textColor: intervalRed };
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
      voice([interval("w", "g/4", "5th", "top")], "up"),
      voice([interval("w", "e/4", "3rd", "bottom")], "down"),
      voice([interval("w", "c/4", "root", "top")], "up"),
      voice([interval("w", "c/3", "root", "bottom")], "down"),
    ),
    satb(
      voice([interval("w", "c/5", "root", "top")], "up"),
      voice([interval("w", "e/4", "3rd", "bottom")], "down"),
      voice([interval("w", "g/3", "5th", "top")], "up"),
      voice([interval("w", "c/3", "root", "bottom")], "down"),
    ),
    satb(
      voice([interval("w", "c/5", "root", "top")], "up"),
      voice([interval("w", "e/4", "3rd", "bottom")], "down"),
      voice([interval("w", "c/4", "root", "top")], "up"),
      voice([interval("w", "c/3", "root", "bottom")], "down"),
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

function rest(duration: string, key?: string): NoteSpec {
  return key ? { duration, keys: [key] } : { duration };
}

function emptyLesson(id: string, title: string): Lesson {
  return { id, title, summary: "", concepts: [], objectives: [], prerequisites: [], steps: [] };
}

function treble(caption: string, measures: MeasureSpec[], extra?: Partial<ScoreSpec>): ScoreSpec {
  return { time: "4/4", clefs: ["treble"], brace: false, measures, caption, ...extra };
}

function pair(soprano: [string, string], alto: [string, string], tenor: [string, string], bass: [string, string]): MeasureSpec {
  return satb(
    voice([note("h", soprano[0]), note("h", soprano[1])], "up"),
    voice([note("h", alto[0]), note("h", alto[1])], "down"),
    voice([note("h", tenor[0]), note("h", tenor[1])], "up"),
    voice([note("h", bass[0]), note("h", bass[1])], "down"),
  );
}

const tendencies: ScoreSpec = treble(
  "In C major the 2nd falls to C, the 4th falls to E, and the 7th rises to C. The last measure doubles the 7th, which should be avoided.",
  [
    { staves: [{ voices: [voice([note("h", "d/4"), note("h", "c/4")])] }] },
    { staves: [{ voices: [voice([note("h", "f/4"), note("h", "e/4")])] }] },
    { staves: [{ voices: [voice([note("h", "b/4"), note("h", "c/5")])] }] },
    {
      staves: [
        {
          voices: [
            voice([note("h", "b/4"), note("h", "c/5")], "up"),
            voice([note("h", "b/3"), note("h", "c/4")], "down"),
          ],
        },
      ],
    },
  ],
  { measureLabels: ["2nd", "4th", "7th", "Doubled 7th"] },
);

function motionArrow(measure: number, voiceIndex: number, from: number, to: number): ArrowSpec {
  return {
    from: { measure, staff: 0, voice: voiceIndex, note: from },
    to: { measure, staff: 0, voice: voiceIndex, note: to },
  };
}

const motionArrows: ArrowSpec[] = [
  motionArrow(0, 0, 0, 1),
  motionArrow(0, 0, 1, 2),
  motionArrow(1, 0, 0, 1),
  motionArrow(1, 0, 1, 2),
  motionArrow(2, 1, 0, 1),
  motionArrow(3, 0, 0, 1),
  motionArrow(3, 1, 0, 1),
  motionArrow(4, 0, 0, 1),
  motionArrow(4, 1, 0, 1),
  motionArrow(5, 0, 0, 1),
  motionArrow(5, 1, 0, 1),
];

const motions: ScoreSpec = treble(
  "Neighbor and passing are one voice. Oblique, parallel, similar, and contrary are two voices. Red arrows follow the notes that move.",
  [
    { staves: [{ voices: [voice([note("q", "c/4"), note("q", "d/4"), note("q", "c/4"), rest("qr")])] }] },
    { staves: [{ voices: [voice([note("q", "c/4"), note("q", "d/4"), note("q", "e/4"), rest("qr")])] }] },
    {
      staves: [
        {
          voices: [
            voice([note("h", "c/5"), note("h", "c/5")], "up"),
            voice([note("h", "e/4"), note("h", "f/4")], "down"),
          ],
        },
      ],
    },
    {
      staves: [
        {
          voices: [
            voice([note("h", "c/5"), note("h", "d/5")], "up"),
            voice([note("h", "a/4"), note("h", "b/4")], "down"),
          ],
        },
      ],
    },
    {
      staves: [
        {
          voices: [
            voice([note("h", "c/5"), note("h", "e/5")], "up"),
            voice([note("h", "g/4"), note("h", "a/4")], "down"),
          ],
        },
      ],
    },
    {
      staves: [
        {
          voices: [
            voice([note("h", "c/5"), note("h", "d/5")], "up"),
            voice([note("h", "g/4"), note("h", "e/4")], "down"),
          ],
        },
      ],
    },
  ],
  { measureLabels: ["Neighbor", "Passing", "Oblique", "Parallel", "Similar", "Contrary"], arrows: motionArrows },
);

const resolutionArrows: ArrowSpec[] = [
  { from: { measure: 0, staff: 0, voice: 0, note: 0 }, to: { measure: 0, staff: 0, voice: 0, note: 1 }, label: "up to the tonic" },
  {
    from: { measure: 1, staff: 0, voice: 1, note: 0 },
    to: { measure: 1, staff: 0, voice: 1, note: 1 },
    label: "down to the 5th",
    labelPosition: "bottom",
    labelOffset: { y: 24 },
  },
];

const resolutions: ScoreSpec = grand(
  "Two V–I cadences in C. The soprano’s B must rise to C. The alto’s B falls to G, the 5th of the tonic.",
  [
    satb(
      voice([note("h", "b/4"), note("h", "c/5")], "up"),
      voice([note("h", "g/4"), note("h", "g/4")], "down"),
      voice([note("h", "d/4"), note("h", "e/4")], "up"),
      voice([note("h", "g/3", "V", "bottom"), note("h", "c/3", "I", "bottom")], "down"),
    ),
    satb(
      voice([note("h", "d/5"), note("h", "c/5")], "up"),
      voice([note("h", "b/4"), note("h", "g/4")], "down"),
      voice([note("h", "g/4"), note("h", "e/4")], "up"),
      voice([note("h", "g/3", "V", "bottom"), note("h", "c/3", "I", "bottom")], "down"),
    ),
  ],
  { measureLabels: ["Outer voice", "Inner voice"], arrows: resolutionArrows },
);

const parallelIntervals: ScoreSpec = grand(
  "Parallel octaves between soprano and bass, parallel unisons between soprano and alto, and parallel 5ths between soprano and alto.",
  [
    pair(["c/5", "d/5"], ["e/4", "f/4"], ["g/3", "f/3"], ["c/3", "d/3"]),
    pair(["c/5", "d/5"], ["c/5", "d/5"], ["e/4", "f/4"], ["c/3", "a/3"]),
    pair(["d/5", "e/5"], ["g/4", "a/4"], ["b/3", "c/4"], ["g/3", "e/3"]),
  ],
  { measureLabels: ["Parallel octaves", "Parallel unisons", "Parallel 5ths"] },
);

const fourths: ScoreSpec = grand(
  "The first chord has a 4th between soprano and alto. The second has a 4th between the tenor and the bass.",
  [
    satb(
      voice([note("w", "c/5")], "up"),
      voice([note("w", "g/4")], "down"),
      voice([note("w", "e/4")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
    satb(
      voice([note("w", "g/4")], "up"),
      voice([note("w", "e/4")], "down"),
      voice([note("w", "c/4")], "up"),
      voice([note("w", "g/3")], "down"),
    ),
  ],
  { measureLabels: ["Upper 4th", "4th with the bass"] },
);

const hiddenArrows: ArrowSpec[] = [
  {
    from: { measure: 0, staff: 0, voice: 0, note: 0 },
    to: { measure: 0, staff: 0, voice: 0, note: 1 },
    label: "soprano",
  },
  {
    from: { measure: 0, staff: 1, voice: 1, note: 0 },
    to: { measure: 0, staff: 1, voice: 1, note: 1 },
    label: "bass",
    labelPosition: "bottom",
  },
  {
    from: { measure: 1, staff: 0, voice: 0, note: 0 },
    to: { measure: 1, staff: 0, voice: 0, note: 1 },
    label: "soprano",
  },
  {
    from: { measure: 1, staff: 1, voice: 1, note: 0 },
    to: { measure: 1, staff: 1, voice: 1, note: 1 },
    label: "bass",
    labelPosition: "bottom",
  },
];

const hiddenIntervals: ScoreSpec = grand(
  "The soprano leaps and the bass moves the same way. They arrive on an octave, then on a 5th.",
  [
    pair(["c/5", "g/4"], ["g/4", "d/4"], ["c/4", "b/3"], ["e/3", "g/2"]),
    pair(["e/4", "c/5"], ["c/4", "a/4"], ["g/3", "f/4"], ["c/3", "f/3"]),
  ],
  { measureLabels: ["Hidden octave", "Hidden 5th"], arrows: hiddenArrows },
);

const augmentedSecond: ScoreSpec = grand(
  "F to G-sharp is an augmented 2nd. Do not give that interval to one singer.",
  [
    {
      staves: [
        { voices: [voice([note("h", "f/4"), note("h", "g#/4")], "up")] },
        // F3 keeps this half rest on the middle line.
        { voices: [voice([rest("hr", "f/3"), rest("hr", "f/3")], "up")] },
      ],
    },
  ],
  { measureLabels: ["Augmented 2nd"] },
);

function progression(
  caption: string,
  soprano: [string, string],
  alto: [string, string],
  tenor: [string, string],
  bass: [string, string],
  numerals: [string, string],
): ScoreSpec {
  return grand(caption, [
    satb(
      voice([note("h", soprano[0]), note("h", soprano[1])], "up"),
      voice([note("h", alto[0]), note("h", alto[1])], "down"),
      voice([note("h", tenor[0]), note("h", tenor[1])], "up"),
      voice([note("h", bass[0], numerals[0], "bottom"), note("h", bass[1], numerals[1], "bottom")], "down"),
    ),
  ]);
}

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

const planSketch: ScoreSpec = grand(
  "The frame of a phrase: opening I, a bar left open for the cadences, and the ending V–I.",
  [
    satb(
      voice([rest("wr")], "up"),
      voice([rest("wr")], "down"),
      voice([rest("wr")], "up"),
      voice([note("w", "c/3", "I", "bottom")], "down"),
    ),
    satb(
      voice([rest("wr")], "up"),
      voice([rest("wr")], "down"),
      voice([rest("wr")], "up"),
      voice([rest("wr")], "down"),
    ),
    satb(
      voice([rest("hr"), rest("hr")], "up"),
      voice([rest("hr"), rest("hr")], "down"),
      voice([rest("hr"), rest("hr")], "up"),
      voice([note("h", "g/3", "V", "bottom"), note("h", "c/3", "I", "bottom")], "down"),
    ),
  ],
  { measureLabels: ["Opening tonic", "Cadences", "Ending"] },
);

const outerSketch: ScoreSpec = grand(
  "Soprano C–B–C and bass C–G–C. The alto and tenor are still empty.",
  [
    {
      staves: [
        { voices: [voice([note("h", "c/5"), note("h", "b/4")], "up")] },
        { voices: [voice([note("h", "c/3"), note("h", "g/3")], "down")] },
      ],
    },
    {
      staves: [
        { voices: [voice([note("w", "c/5")], "up")] },
        { voices: [voice([note("w", "c/3")], "down")] },
      ],
    },
  ],
  { measureLabels: ["I to V", "Final I"] },
);

const innerSketch: ScoreSpec = grand(
  "The alto keeps the common tone G. The tenor moves by step, E–D–E.",
  [
    satb(
      voice([note("h", "c/5"), note("h", "b/4")], "up"),
      voice([note("h", "g/4"), note("h", "g/4")], "down"),
      voice([note("h", "e/4"), note("h", "d/4")], "up"),
      voice([note("h", "c/3"), note("h", "g/3")], "down"),
    ),
    satb(
      voice([note("w", "c/5")], "up"),
      voice([note("w", "g/4")], "down"),
      voice([note("w", "e/4")], "up"),
      voice([note("w", "c/3")], "down"),
    ),
  ],
  { measureLabels: ["I to V", "Final I"] },
);

function tonicPhrase(
  caption: string,
  chords: Array<{ numeral: string; soprano: string; alto: string; tenor: string; bass: string }>,
): ScoreSpec {
  return grand(
    caption,
    chords.map((chord) =>
      satb(
        voice([note("w", chord.soprano)], "up"),
        voice([note("w", chord.alto)], "down"),
        voice([note("w", chord.tenor)], "up"),
        voice([note("w", chord.bass, chord.numeral, "bottom")], "down"),
      ),
    ),
    { measureLabels: chords.map((chord) => chord.numeral) },
  );
}

const leadingToneResolves: ScoreSpec = tonicPhrase(
  "The soprano’s B is the leading tone, and it rises to C.",
  [
    { numeral: "I", soprano: "c/5", alto: "g/4", tenor: "e/4", bass: "c/3" },
    { numeral: "V", soprano: "b/4", alto: "g/4", tenor: "d/4", bass: "g/3" },
    { numeral: "I", soprano: "c/5", alto: "g/4", tenor: "e/4", bass: "c/3" },
  ],
);

const leadingToneOption: ScoreSpec = tonicPhrase(
  "The tenor’s B is the leading tone, and it falls to G.",
  [
    { numeral: "I", soprano: "e/5", alto: "g/4", tenor: "c/4", bass: "c/3" },
    { numeral: "V", soprano: "d/5", alto: "g/4", tenor: "b/3", bass: "g/3" },
    { numeral: "I", soprano: "c/5", alto: "e/4", tenor: "g/3", bass: "c/3" },
  ],
);

const perfectAuthentic: ScoreSpec = tonicPhrase(
  "V–I in C major. The soprano of I is C, scale degree 1.",
  [
    { numeral: "V", soprano: "b/4", alto: "g/4", tenor: "d/4", bass: "g/3" },
    { numeral: "I", soprano: "c/5", alto: "g/4", tenor: "e/4", bass: "c/3" },
  ],
);

const imperfectOnTheThird: ScoreSpec = tonicPhrase(
  "V–I in C major. The soprano of I is E, scale degree 3.",
  [
    { numeral: "V", soprano: "d/5", alto: "g/4", tenor: "b/3", bass: "g/3" },
    { numeral: "I", soprano: "e/5", alto: "g/4", tenor: "c/4", bass: "c/3" },
  ],
);

const imperfectOnTheFifth: ScoreSpec = tonicPhrase(
  "V–I in C major. The soprano of I is G, scale degree 5.",
  [
    { numeral: "V", soprano: "g/4", alto: "d/4", tenor: "b/3", bass: "g/3" },
    { numeral: "I", soprano: "g/4", alto: "e/4", tenor: "c/4", bass: "c/3" },
  ],
);

const dominantSeventhOuter: ScoreSpec = {
  ...tonicPhrase("The soprano’s F is the 7th of V7. It steps down to E, and the cadence stops on I.", [
    { numeral: "I", soprano: "g/4", alto: "e/4", tenor: "c/4", bass: "c/3" },
    { numeral: "V7", soprano: "f/4", alto: "d/4", tenor: "b/3", bass: "g/3" },
    { numeral: "I", soprano: "e/4", alto: "c/4", tenor: "c/4", bass: "c/3" },
  ]),
  arrows: [
    {
      from: { measure: 1, staff: 0, voice: 0, note: 0 },
      to: { measure: 2, staff: 0, voice: 0, note: 0 },
      label: "down to 3",
    },
  ],
};

const dominantSeventhInner: ScoreSpec = {
  ...tonicPhrase("The 5th is omitted. The alto’s F, the 7th, steps down to E, and the soprano’s B rises to C.", [
    { numeral: "I", soprano: "c/5", alto: "g/4", tenor: "e/4", bass: "c/3" },
    { numeral: "V7", soprano: "b/4", alto: "f/4", tenor: "g/3", bass: "g/3" },
    { numeral: "I", soprano: "c/5", alto: "e/4", tenor: "g/3", bass: "c/3" },
  ]),
  arrows: [
    {
      from: { measure: 1, staff: 0, voice: 1, note: 0 },
      to: { measure: 2, staff: 0, voice: 1, note: 0 },
      label: "down to 3",
      labelPosition: "bottom",
    },
  ],
};

const halfToTheSecond: ScoreSpec = tonicPhrase(
  "I–V in C major. The soprano ends on D.",
  [
    { numeral: "I", soprano: "c/5", alto: "g/4", tenor: "e/4", bass: "c/3" },
    { numeral: "V", soprano: "d/5", alto: "g/4", tenor: "b/3", bass: "g/3" },
  ],
);

const halfOnTheFifth: ScoreSpec = tonicPhrase(
  "I–V in C major. The soprano holds G.",
  [
    { numeral: "I", soprano: "g/4", alto: "e/4", tenor: "c/4", bass: "c/3" },
    { numeral: "V", soprano: "g/4", alto: "d/4", tenor: "b/3", bass: "g/3" },
  ],
);

export const categories: Category[] = [
  {
    id: "introduction",
    title: "Introduction",
    blurb: "Ranges, voicing, voice leading, and how to sculpt a progression.",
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
        summary: "Spacing, position, crossing, overlap, doubling, and tendency tones.",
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
          "tendency tone",
          "leading tone",
          "four-part harmony",
        ],
        objectives: [
          "Keep soprano–alto and alto–tenor within an octave.",
          "Allow tenor and bass to sit farther apart.",
          "Tell closed position from open position.",
          "Spot soprano and alto crossing and rewrite the chord so they do not cross.",
          "Spot a voice overlapping the note an adjacent voice just sang.",
          "Double a tonic with two roots, one 3rd, and one 5th, or end with three roots and a 3rd.",
          "Resolve scale degrees 2, 4, and 7, and avoid doubling them.",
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
                prompt: "Does this follow the spacing rule?",
                followsRule: true,
                explanation:
                  "Yes. Soprano G4 to alto E4 is a minor third, alto to tenor C4 is a major third, and tenor to bass C3 is an octave. None of those is more than an octave.",
                score: chord("g/4", "e/4", "c/4", "c/3"),
              },
              {
                id: "wide-f",
                prompt: "Does this follow the spacing rule?",
                followsRule: false,
                explanation:
                  "No. Soprano C5 to alto A3 is a minor tenth, more than an octave. That pair is not tenor and bass, so the gap is too wide.",
                score: chord("c/5", "a/3", "f/3", "f/2"),
              },
              {
                id: "wide-bass-g",
                prompt: "Does this follow the spacing rule?",
                followsRule: true,
                explanation:
                  "Yes. Soprano B4 to alto G4 is a major third, and alto to tenor D4 is a perfect fourth. Tenor D4 to bass G2 is more than an octave, and that is the pair the rule allows.",
                score: chord("b/4", "g/4", "d/4", "g/2"),
              },
              {
                id: "wide-at-am",
                prompt: "Does this follow the spacing rule?",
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
              "The first tonic can have two roots, one 3rd, and one 5th. The first chord is that C major: the root is in the tenor and the bass, the 3rd is in the alto, and the 5th is in the soprano.",
              "The final tonic has two options: two roots, one 3rd, and one 5th, or three roots and a 3rd. The middle chord has the root in the soprano and the bass, the 3rd in the alto, and the 5th in the tenor. The last chord has the root in the soprano, tenor, and bass, and the 3rd in the alto. It omits the 5th.",
              "Two roots and two thirds should generally be avoided. It is important not to omit the 3rds.",
            ],
            score: doubling,
          },
          {
            heading: "Tendency tones",
            paragraphs: [
              "The 2nd, the 4th, and the 7th of the scale are tendency tones. Each one pulls toward another note. In C major the 2nd, D, pulls down to C. The 4th, F, pulls down to E. The 7th, B, pulls up to C.",
              "Doubling tendency tones should be avoided. If two singers have the same one, both are pulled to the same next note. The last measure doubles B, and both voices have to climb to C.",
            ],
            score: tendencies,
          },
        ],
      },
      {
        id: "voice-leading-intro",
        title: "Voice Leading Intro",
        summary: "How one voice and two voices move, how a leading tone resolves, and which intervals to keep out of the part writing.",
        concepts: [
          "neighbor tone",
          "passing tone",
          "oblique motion",
          "parallel motion",
          "similar motion",
          "contrary motion",
          "leading tone",
          "tendency tone",
          "parallel fifths",
          "parallel octaves",
          "hidden fifth",
          "hidden octave",
          "augmented second",
          "voice leading",
        ],
        objectives: [
          "Name neighbor, passing, oblique, parallel, similar, and contrary motion.",
          "Resolve an outer-voice leading tone up to the tonic, and know the inner-voice alternative.",
          "Avoid parallel octaves, unisons, and fifths, a fourth with the bass, hidden octaves and fifths, and augmented 2nds.",
          "Judge a ii–V or I6–ii6 fragment after the soprano and bass move.",
        ],
        prerequisites: ["SATB voices and clefs", "Spacing, crossing, and doubling"],
        steps: [
          {
            heading: "Types of motion",
            paragraphs: [
              "One voice can move by step in two ways. Neighbor motion steps away and comes back: C steps up to D, then returns to C. A lower neighbor would step down and come back. Passing motion steps between two different notes: D passes from C up to E.",
              "Two voices move in one of four ways. Oblique motion holds one voice still while the other moves. Parallel motion sends both the same direction by the same interval, here up a step, staying a third apart. Similar motion sends both the same direction by different intervals: the upper voice rises a third while the lower voice rises a step. Contrary motion sends them in opposite directions. Red arrows follow the notes that move.",
            ],
            score: motions,
          },
          {
            heading: "Resolve the leading tone",
            paragraphs: [
              "Tendency tones have to resolve correctly. The leading tone is the 7th of the scale. In an outer voice it must resolve up to the tonic. In the first cadence the soprano’s B rises to C.",
              "An inner-voice leading tone does not have to resolve to the tonic. It can fall to the 5th of the tonic instead. In the second cadence the alto’s B falls to G, while the soprano’s D, the 2nd, resolves down to C.",
            ],
            score: resolutions,
          },
          {
            heading: "Intervals to avoid",
            paragraphs: [],
            examples: [
              {
                paragraphs: [
                  "When two voices move, do not let them keep an octave, a unison, or a 5th. A chord may contain an octave or a 5th. The problem is moving from one of those intervals to the same interval in the same direction.",
                ],
                score: parallelIntervals,
              },
              {
                paragraphs: [
                  "A 4th is fine, except a 4th between the bass and another voice. The first chord has C a 4th above the alto G. The second chord puts C a 4th above the bass G.",
                ],
                score: fourths,
              },
              {
                paragraphs: [
                  "Hidden octaves or 5ths are checked only when the soprano leaps and the bass moves in the same direction. The arrows follow those two voices. If they arrive on an octave or a 5th, rewrite the part. If the soprano only steps, or the bass moves the other way, do not call it hidden.",
                ],
                score: hiddenIntervals,
              },
              {
                paragraphs: [
                  "Do not put an augmented 2nd in a singer’s part. F to G-sharp is three semitones on adjacent letter names. A major or minor 2nd is fine. An augmented 2nd is not.",
                ],
                score: augmentedSecond,
              },
            ],
          },
          {
            heading: "Check the outer voices",
            paragraphs: [
              "Each problem is part of a progression in four voices. The bass is marked with the chord. Decide whether the harmony is good after the soprano and bass move. Parallel octaves, unisons, and 5ths are not good. A hidden octave or 5th is not good when the soprano leaps and the bass moves the same way. After you answer, the page tells you whether you were right.",
            ],
            practice: [
              {
                id: "ii-v-good",
                prompt: "ii to V. After the soprano and bass move, is this voice leading good?",
                followsRule: true,
                explanation:
                  "Yes. The soprano steps up from A4 to B4, and the bass leaps up from D3 to G3. They leave a 5th and arrive on a 10th, so there is no parallel 5th or octave, and the soprano does not leap into one.",
                score: progression(
                  "ii to V. Soprano A4–B4, bass D3–G3.",
                  ["a/4", "b/4"],
                  ["f/4", "d/4"],
                  ["d/4", "d/4"],
                  ["d/3", "g/3"],
                  ["ii", "V"],
                ),
              },
              {
                id: "ii-v-fifths",
                prompt: "ii to V. After the soprano and bass move, is this voice leading good?",
                followsRule: false,
                explanation:
                  "No. There is one problem. Soprano and bass both rise a 4th, from A4 and D3 to D5 and G3, so a 5th moves to another 5th in the same direction: parallel 5ths. The tenor stays on D and does not add another parallel.",
                score: progression(
                  "ii to V. Soprano A4–D5 and bass D3–G3 move in parallel 5ths. The tenor stays on D4.",
                  ["a/4", "d/5"],
                  ["f/4", "b/4"],
                  ["d/4", "d/4"],
                  ["d/3", "g/3"],
                  ["ii", "V"],
                ),
              },
              {
                id: "i6-ii6-good",
                prompt: "I6 to ii6. After the soprano and bass move, is this voice leading good?",
                followsRule: true,
                explanation:
                  "Yes. The soprano steps down from G4 to F4 while the bass steps up from E3 to F3. Opposite directions may arrive on an octave. This is not parallel, and it is not hidden.",
                score: progression(
                  "I6 to ii6. Soprano G4–F4, bass E3–F3.",
                  ["g/4", "f/4"],
                  ["e/4", "d/4"],
                  ["c/4", "a/3"],
                  ["e/3", "f/3"],
                  ["I6", "ii6"],
                ),
              },
              {
                id: "i6-ii6-hidden",
                prompt: "I6 to ii6. After the soprano and bass move, is this voice leading good?",
                followsRule: false,
                explanation:
                  "No. The soprano leaps up from C5 to F5, and the bass moves up from E3 to F3. They arrive on an octave. A leap in the soprano and the same direction in the bass makes that a hidden octave.",
                score: progression(
                  "I6 to ii6. Soprano C5–F5, bass E3–F3.",
                  ["c/5", "f/5"],
                  ["g/4", "d/5"],
                  ["e/4", "a/4"],
                  ["e/3", "f/3"],
                  ["I6", "ii6"],
                ),
              },
            ],
          },
        ],
      },
      {
        id: "sculpting-a-harmony",
        title: "Sculpting a Harmony",
        summary: "Plan the harmony from the big picture, write the outer voices, then fill the inner voices.",
        concepts: [
          "harmonic plan",
          "opening tonic",
          "cadence",
          "outer voices",
          "inner voices",
          "common tone",
          "nearest chord tone",
          "I to V",
          "sculpting",
        ],
        objectives: [
          "Sketch a phrase from the opening tonic to the ending V–I before filling every chord.",
          "Write the soprano and bass for the whole phrase before writing the inner voices.",
          "Fill the alto and tenor by common tone or by step.",
          "Revise a I–V progression when parallel motion creates an octave, unison, or 5th.",
        ],
        prerequisites: ["SATB voicing", "Voice leading and tendency tones"],
        steps: [
          {
            heading: "The harmonic plan",
            paragraphs: [
              "A soprano line or a bass line already implies certain harmonies. Come up with a harmonic plan from what is given. Do not go chord by chord.",
              "Start with the big picture and zoom in. Write the opening tonic, I. Then write the ending, V–I. Then the cadences in between, which are usually inversions of V and I. The details come last.",
              "You do not know enough yet to fill all of that in. Bookmark the idea: work from the big picture to the details, not chord by chord.",
            ],
            score: planSketch,
          },
          {
            heading: "The outer voices",
            paragraphs: [
              "Next write the outer voices in their entirety. Never write all four voices at once, chord by chord. Know the notes in each chord before you choose a soprano or a bass note.",
              "Outer voices are guided by stepwise motion, contrary motion, and goal-oriented lines with a nice shape. Below, the soprano moves C–B–C and the bass moves C–G–C. Into the V the two lines move in opposite directions, and both are aimed at the final tonic.",
              "Even while sculpting the outer voices, the voice-leading and doubling compass stays on. In the V, ask whether the leading tone is in the line and what to do with it. Here the soprano has B. An outer-voice leading tone resolves up to the tonic, so the next soprano note is C.",
            ],
            score: outerSketch,
          },
          {
            heading: "The inner voices",
            paragraphs: [
              "Then write the inner voices. They are easy. They are guided by going nowhere: keep a common tone when possible, or move to the nearest chord tone, usually stepwise.",
              "The alto keeps G, the note shared by I and V. The tenor moves E–D–E, each time to the nearest chord tone by step. The voice-leading and doubling compass stays on: each chord keeps its 3rd, and the leading tone is not doubled.",
            ],
            score: innerSketch,
          },
          {
            heading: "Write I to V",
            paragraphs: [
              "Write a root-position I and a root-position V in C major, in four voices. Choose a note for every voice. The staff shows what you have written. When every note is chosen, complete the progression.",
            ],
            writeProgression: {
              revise:
                "Edit the progression before you submit it. Check for illegal parallels, and for parallel motion that causes unwanted intervals. You do not yet know every harmony trick. For now, the best move is to do anything but that bad thing.",
            },
          },
        ],
      },
    ],
  },
  {
    id: "harmony-1",
    title: "Harmony 1",
    blurb: "Diatonic harmony, from tonic and dominant through embellishment.",
    lessons: [
      {
        id: "i-v-v7",
        title: "I, V, V7",
        summary: "I is home, V is the goal before the return, and V7 adds a dissonant 7th that resolves down.",
        concepts: ["tonic", "dominant", "dominant seventh", "leading tone", "cadence", "authentic cadence", "half cadence"],
        objectives: [
          "Hear I–V–I as the cycle of a phrase and of a whole piece.",
          "Resolve 7 up to 1 in the soprano, and know the inner-voice option.",
          "Do not double the leading tone, and raise 7 in a minor V chord.",
          "Tell a perfect authentic cadence, an imperfect authentic cadence, and a half cadence apart.",
          "Resolve the 7th of V7 down by step to 3, and know that the 5th may be omitted.",
        ],
        prerequisites: ["SATB voices and clefs", "Leading-tone resolution"],
        steps: [
          {
            heading: "I–V–I",
            paragraphs: [
              "The fundamental progression of Western music, in the big picture and in the small one, is I–V–I. I is home. V is the place you always go, the goal, before you return home. That trip makes a cycle, an arrow of time.",
              "On the small scale, I–V–I is in just about every phrase, and the cycle repeats through the piece. On the large scale, a whole piece can be heard as one big I–V–I: in the beginning there was a tonic, then time passes, and then “the end.”",
              "Scale degree 7 in the soprano must resolve to 1. Scale degree 7 in an inner voice has one other option: it may fall to the 5th of the tonic.",
              "Never double the leading tone, scale degree 7. In minor, 7 has to be raised in the V chord so that the chord has a leading tone.",
            ],
            examples: [
              {
                paragraphs: [
                  "The leading tone must resolve in this scenario. The soprano sings B in the V chord, so the next soprano note is C.",
                ],
                score: leadingToneResolves,
              },
              {
                paragraphs: [
                  "The leading tone has another option in this scenario. The tenor sings B in the V chord, and that B falls to G, the 5th of the tonic.",
                ],
                score: leadingToneOption,
              },
            ],
          },
          {
            heading: "Cadences",
            paragraphs: [
              "A cadence is the end of a musical phrase or section, a halt in the musical motion. It is a rhythmic thing and a harmonic thing together. The rhythm slows down, in longer note values, and that pause lines up with a couple of chords that can be used at such a stop, such as V–I.",
              "V–I is an authentic cadence. If scale degree 1 is in the soprano of the I chord, it is a perfect authentic cadence. Otherwise it is an imperfect authentic cadence.",
              "I–V is a half cadence. The phrase pauses on V, so a leading tone in that chord does not resolve yet.",
            ],
            examples: [
              {
                paragraphs: [
                  "Perfect authentic cadence. The soprano of the I chord is C, scale degree 1. The B in the V chord rises to that C.",
                ],
                score: perfectAuthentic,
              },
              {
                paragraphs: [
                  "Imperfect authentic cadence. The soprano of the I chord is E, scale degree 3, so this V–I is not perfect.",
                ],
                score: imperfectOnTheThird,
              },
              {
                paragraphs: [
                  "Imperfect authentic cadence. The soprano of the I chord is G, scale degree 5. The tenor’s B rises to C.",
                ],
                score: imperfectOnTheFifth,
              },
              {
                paragraphs: ["Half cadence. I moves to V, and the phrase stops. The soprano ends on D."],
                score: halfToTheSecond,
              },
              {
                paragraphs: ["Half cadence. The soprano holds G, and the tenor stops on B, the leading tone."],
                score: halfOnTheFifth,
              },
            ],
          },
          {
            heading: "V7",
            paragraphs: [
              "V7 is like V, with one added note: the dissonant 7th above the bass. It is a good chord at an authentic cadence, where the phrase stops on I. It is not a good chord at a half cadence, where the phrase stops on the dominant.",
              "In a root-position V7 you can omit the 5th. That frees a voice, and you might do it for better voice leading. Keep the root, the 3rd, and the 7th.",
              "The 7th of every seventh chord is a tendency tone, like the leading tone, but this one is a dissonance. A dissonance must resolve down by step, in an inner voice or an outer one. In V7, the 7th above the bass is scale degree 4. It must resolve down to 3.",
            ],
            examples: [
              {
                paragraphs: [
                  "The 7th is in an outer voice. The soprano’s F steps down to E, scale degree 3, and the cadence is authentic.",
                ],
                score: dominantSeventhOuter,
              },
              {
                paragraphs: [
                  "The 5th is omitted, so the root is doubled. The 7th is in an inner voice, and the alto’s F steps down to E.",
                ],
                score: dominantSeventhInner,
              },
            ],
          },
          {
            heading: "Write I–V7–I",
            paragraphs: [
              "Build a root-position I–V7–I in C major. The 7th of V7, F, has to step down to E. You may omit the 5th of V7. Submit the progression, and the part-writing checker will show what is right and what is broken.",
            ],
            writeChecked: { labels: ["I", "V7", "I"] },
          },
        ],
      },
      emptyLesson("i6-v6", "I6, V6"),
      emptyLesson("v64-vii6", "V64, vii°6"),
      emptyLesson("v7-inversions", "V7 inversions"),
      emptyLesson("ii-ii6-iv", "ii, ii6, IV"),
      emptyLesson("iv6", "IV6"),
      emptyLesson("cadential-64", "Cadential 64"),
      emptyLesson("vi", "vi"),
      emptyLesson("plagal-expansions", "Plagal Expansions of Tonic I-IV-I"),
      emptyLesson("ii7", "ii7"),
      emptyLesson("iv7", "IV7"),
      emptyLesson("vii7", "vii°7"),
      emptyLesson("passing-6-and-64", "Passing 6 and 64 Chords"),
      emptyLesson("iii-in-major", "iii in Major"),
      emptyLesson("melodic-minor", "Melodic Minor"),
      emptyLesson("sequences", "Sequences"),
      emptyLesson("neighbor-and-passing-tones", "Neighbor Tones and Passing Tones"),
      emptyLesson("suspensions", "Suspensions"),
      emptyLesson("synthesis-practice", "Synthesis Practice"),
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
