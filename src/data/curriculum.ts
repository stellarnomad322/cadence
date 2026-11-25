import type { Anchor, ArrowSpec, Category, NoteSpec, ScoreSpec, StaffName, StemDirection, VoiceSpec } from "../types";

function n(
  duration: string,
  pitch: string,
  text?: string,
  textPosition?: "top" | "bottom",
): NoteSpec {
  return {
    duration,
    keys: pitch === "rest" ? undefined : pitch.split("+"),
    text,
    textPosition,
  };
}

function v(
  notes: NoteSpec[],
  stem?: StemDirection,
  extra?: Pick<VoiceSpec, "beams" | "tuplets" | "autoBeam">,
): VoiceSpec {
  return { notes, stem, ...extra };
}

function at(measure: number, staff: StaffName, note: number, voice = 0, key = 0): Anchor {
  return { measure, staff, note, voice, key };
}

function arrow(from: Anchor, to: Anchor, label?: string): ArrowSpec {
  return { from, to, label };
}

const arrowNote =
  "Oxblood arrows are analytical overlays, not glissandi or other performance marks.";

const contrary: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `First species in C. Each whole note fills the bar. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0), at(1, "treble", 0), "contrary"),
    arrow(at(0, "bass", 0), at(1, "bass", 0)),
    arrow(at(5, "treble", 0), at(6, "treble", 0)),
    arrow(at(5, "bass", 0), at(6, "bass", 0), "8ve"),
  ],
  measures: [
    { treble: [v([n("w", "e/4")])], bass: [v([n("w", "c/3")])] },
    { treble: [v([n("w", "d/4")])], bass: [v([n("w", "f/3")])] },
    { treble: [v([n("w", "c/4")])], bass: [v([n("w", "e/3")])] },
    { treble: [v([n("w", "b/3")])], bass: [v([n("w", "g/3")])] },
    { treble: [v([n("w", "c/4")])], bass: [v([n("w", "f/3")])] },
    { treble: [v([n("w", "b/3")])], bass: [v([n("w", "g/3")])] },
    { treble: [v([n("w", "c/4")])], bass: [v([n("w", "c/3")])] },
  ],
};

const parallels: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `Outer voices move in parallel perfect fifths. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0), at(0, "treble", 1), "P5"),
    arrow(at(0, "bass", 0), at(0, "bass", 1)),
    arrow(at(0, "treble", 1), at(0, "treble", 2)),
    arrow(at(0, "bass", 1), at(0, "bass", 2)),
  ],
  measures: [
    {
      treble: [v([n("q", "g/4"), n("q", "a/4"), n("q", "b/4"), n("q", "c/5")])],
      bass: [v([n("q", "c/3"), n("q", "d/3"), n("q", "e/3"), n("q", "f/3")])],
    },
  ],
};

const repaired: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `The same bass, with the soprano turned against it. ${arrowNote}`,
  arrows: [arrow(at(0, "treble", 0), at(0, "treble", 1), "contrary")],
  measures: [
    {
      treble: [v([n("q", "g/4"), n("q", "f/4"), n("q", "g/4"), n("q", "a/4")])],
      bass: [v([n("q", "c/3"), n("q", "d/3"), n("q", "e/3"), n("q", "f/3")])],
    },
  ],
};

const dominantSeventh: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `Complete V7 resolves to an incomplete I, omitting the fifth of the tonic. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0, 0), at(1, "treble", 0, 0), "7th"),
    arrow(at(0, "bass", 0, 0), at(1, "bass", 0, 0), "LT"),
  ],
  measures: [
    {
      treble: [v([n("w", "f/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V7")], "down")],
    },
    {
      treble: [v([n("w", "e/4")], "up"), v([n("w", "c/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "c/3", "I")], "down")],
    },
  ],
};

const appliedExpanded: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `I – V7/ii – ii – V7 – I in C major. The C♯ is the leading tone of D, not a diatonic pitch. ${arrowNote}`,
  arrows: [
    arrow(at(1, "bass", 0, 0), at(2, "bass", 0, 0), "LT"),
    arrow(at(3, "treble", 0, 0), at(4, "treble", 0, 0), "7th"),
  ],
  measures: [
    {
      treble: [v([n("w", "e/4")], "up"), v([n("w", "c/4")], "down")],
      bass: [v([n("w", "g/3")], "up"), v([n("w", "c/3", "I")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "e/4")], "down")],
      bass: [v([n("w", "c#/4")], "up"), v([n("w", "a/2", "V7/ii")], "down")],
    },
    {
      treble: [v([n("w", "f/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "d/4")], "up"), v([n("w", "d/3", "ii")], "down")],
    },
    {
      treble: [v([n("w", "f/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V7")], "down")],
    },
    {
      treble: [v([n("w", "e/4")], "up"), v([n("w", "c/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "c/3", "I")], "down")],
    },
  ],
};

const appliedChords: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `The same progression compressed into quarter-note chords, then a tonic arrival. ${arrowNote}`,
  arrows: [arrow(at(0, "treble", 1, 0, 0), at(0, "treble", 2, 0, 0), "LT")],
  measures: [
    {
      treble: [
        v([
          n("q", "c/4+e/4+g/4"),
          n("q", "c#/4+e/4+g/4"),
          n("q", "d/4+f/4+a/4"),
          n("q", "d/4+f/4+b/4"),
        ]),
      ],
      bass: [v([n("q", "c/3", "I"), n("q", "a/2", "V7/ii"), n("q", "d/3", "ii"), n("q", "g/2", "V7")])],
    },
    {
      treble: [v([n("w", "e/4+g/4+c/5")])],
      bass: [v([n("w", "c/3", "I")])],
    },
  ],
};

const neapolitan: ScoreSpec = {
  key: "Cm",
  time: "4/4",
  caption: `N6 in C minor. The soprano ♭2 falls a diminished third into the leading tone. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0, 0), at(1, "treble", 0, 0), "d3"),
    arrow(at(0, "treble", 0, 1), at(1, "treble", 0, 1)),
    arrow(at(0, "bass", 0, 1), at(1, "bass", 0, 1)),
  ],
  measures: [
    {
      treble: [v([n("w", "db/5")], "up"), v([n("w", "ab/4")], "down")],
      bass: [v([n("w", "f/3")], "up"), v([n("w", "f/2", "N6")], "down")],
    },
    {
      treble: [v([n("w", "b/4")], "up"), v([n("w", "g/4")], "down")],
      bass: [v([n("w", "d/3")], "up"), v([n("w", "g/2", "V")], "down")],
    },
    {
      treble: [v([n("w", "c/5")], "up"), v([n("w", "g/4")], "down")],
      bass: [v([n("w", "eb/3")], "up"), v([n("w", "c/3", "i")], "down")],
    },
  ],
};

const italian: ScoreSpec = {
  key: "Cm",
  time: "4/4",
  caption: `Italian sixth, Ab–C–F♯, resolving to V. The augmented sixth opens outward to the octave. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0, 0), at(1, "treble", 0, 0)),
    arrow(at(0, "bass", 0, 1), at(1, "bass", 0, 1), "aug6"),
  ],
  measures: [
    {
      treble: [v([n("w", "f#/4")], "up"), v([n("w", "c/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "ab/2", "It+6")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V")], "down")],
    },
  ],
};

const french: ScoreSpec = {
  key: "Cm",
  time: "4/4",
  caption: "French sixth, Ab–C–D–F♯. D is the common tone that stays while the augmented sixth resolves.",
  arrows: [
    arrow(at(0, "treble", 0, 0), at(1, "treble", 0, 0)),
    arrow(at(0, "bass", 0, 1), at(1, "bass", 0, 1), "aug6"),
  ],
  measures: [
    {
      treble: [v([n("w", "f#/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "ab/2", "Fr+6")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V")], "down")],
    },
  ],
};

const germanFault: ScoreSpec = {
  key: "Cm",
  time: "4/4",
  caption: `German sixth straight to V. Alto and bass both fall a half step and form parallel perfect fifths. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0, 1), at(1, "treble", 0, 1), "P5"),
    arrow(at(0, "bass", 0, 1), at(1, "bass", 0, 1)),
  ],
  measures: [
    {
      treble: [v([n("w", "f#/4")], "up"), v([n("w", "eb/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "ab/2", "Ger")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V")], "down")],
    },
  ],
};

const germanRepair: ScoreSpec = {
  key: "Cm",
  time: "4/4",
  caption: `The same German sixth goes to a cadential 6/4 before V, so Eb does not fall with Ab. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0, 0), at(1, "treble", 0, 0), "#4"),
    arrow(at(1, "treble", 0, 1), at(2, "treble", 0, 1)),
    arrow(at(1, "bass", 0, 0), at(2, "bass", 0, 0)),
  ],
  measures: [
    {
      treble: [v([n("w", "f#/4")], "up"), v([n("w", "eb/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "ab/2", "Ger")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "eb/4")], "down")],
      bass: [v([n("w", "c/4")], "up"), v([n("w", "g/2", "I64")], "down")],
    },
    {
      treble: [v([n("w", "g/4")], "up"), v([n("w", "d/4")], "down")],
      bass: [v([n("w", "b/3")], "up"), v([n("w", "g/2", "V")], "down")],
    },
  ],
};

const presentation: ScoreSpec = {
  key: "G",
  time: "4/4",
  caption: "Presentation of a sentence in G major: a two-bar basic idea on I, answered on V.",
  measures: [0, 1].map((bar) => sentenceBar(bar)),
};

const sentenceFull: ScoreSpec = {
  key: "G",
  time: "4/4",
  caption: "Complete eight-bar sentence. Bars 5–7 fragment the rhythm and accelerate toward the cadence.",
  measures: [0, 1, 2, 3, 4, 5, 6, 7].map((bar) => sentenceBar(bar)),
};

function sentenceBar(index: number): ScoreSpec["measures"][number] {
  const melody = [
    ["g/4", "b/4", "d/5", "b/4"],
    ["f#/4", "a/4", "f#/4", "a/4"],
    ["a/4", "c/5", "e/5", "c/5"],
    ["b/4", "d/5", "b/4", "a/4"],
    ["e/4", "g/4", "b/4", "g/4"],
    ["d/5", "c/5", "b/4", "a/4"],
    ["f#/4", "g/4", "a/4", "f#/4"],
    ["g/4"],
  ][index];
  const bass = ["g/3", "d/3", "a/3", "d/3", "e/3", "d/3", "d/3", "g/3"][index];
  const numeral = ["I", "V", "ii", "V", "vi", "V", "V", "I"][index];
  const treble =
    melody.length === 1 ? v([n("w", melody[0])]) : v(melody.map((pitch) => n("q", pitch)));
  return {
    treble: [treble],
    bass: [v([n("w", bass, numeral)])],
  };
}

const period: ScoreSpec = {
  key: "Bb",
  time: "4/4",
  caption: "Parallel period in B♭. The antecedent ends on V; the consequent rhymes with it and ends on I.",
  measures: [
    {
      treble: [v([n("q", "bb/4"), n("q", "d/5"), n("q", "f/5"), n("q", "d/5")])],
      bass: [v([n("w", "bb/3", "I")])],
    },
    {
      treble: [v([n("q", "c/5"), n("q", "a/4"), n("h", "a/4")])],
      bass: [v([n("w", "f/3", "V")])],
    },
    {
      treble: [v([n("q", "bb/4"), n("q", "c/5"), n("q", "d/5"), n("q", "f/5")])],
      bass: [v([n("w", "bb/3", "I")])],
    },
    {
      treble: [v([n("h", "a/4"), n("h", "f/5")])],
      bass: [v([n("w", "f/3", "V")])],
    },
    {
      treble: [v([n("q", "bb/4"), n("q", "d/5"), n("q", "f/5"), n("q", "d/5")])],
      bass: [v([n("w", "bb/3", "I")])],
    },
    {
      treble: [v([n("q", "c/5"), n("q", "d/5"), n("h", "eb/5")])],
      bass: [v([n("w", "eb/3", "IV")])],
    },
    {
      treble: [v([n("q", "d/5"), n("q", "c/5"), n("q", "a/4"), n("q", "c/5")])],
      bass: [v([n("w", "f/3", "V")])],
    },
    {
      treble: [v([n("w", "bb/4")])],
      bass: [v([n("w", "bb/3", "I")])],
    },
  ],
};

const longValues: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: "Whole, half, quarter, and eighth notes, with matching rests in the bass.",
  measures: [
    { treble: [v([n("w", "c/4")])], bass: [v([n("wr", "rest")])] },
    {
      treble: [v([n("h", "d/4"), n("h", "e/4")])],
      bass: [v([n("hr", "rest"), n("h", "g/3")])],
    },
    {
      treble: [v([n("q", "c/4"), n("q", "d/4"), n("q", "e/4"), n("q", "f/4")])],
      bass: [v([n("qr", "rest"), n("q", "e/3"), n("q", "g/3"), n("q", "c/4")])],
    },
    {
      treble: [
        v([
          n("8", "c/4"),
          n("8", "d/4"),
          n("8", "e/4"),
          n("8", "f/4"),
          n("8", "g/4"),
          n("8", "a/4"),
          n("8", "b/4"),
          n("8", "c/5"),
        ]),
      ],
      bass: [
        v([
          n("8r", "rest"),
          n("8", "c/3"),
          n("8", "d/3"),
          n("8", "e/3"),
          n("8", "f/3"),
          n("8", "g/3"),
          n("8", "a/3"),
          n("8", "b/3"),
        ]),
      ],
    },
  ],
};

const shortValues: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: "Sixteenth, thirty-second, and sixty-fourth notes, including rests at each of those levels.",
  measures: [
    {
      treble: [
        v(
          [
            "c/4",
            "d/4",
            "e/4",
            "f/4",
            "g/4",
            "a/4",
            "b/4",
            "c/5",
            "d/5",
            "e/5",
            "f/5",
            "e/5",
            "d/5",
            "c/5",
            "b/4",
            "a/4",
          ].map((pitch) => n("16", pitch)),
        ),
      ],
      bass: [v([n("w", "c/3")])],
    },
    {
      treble: [
        v([
          n("32", "c/4"),
          n("32", "d/4"),
          n("32", "e/4"),
          n("32", "f/4"),
          n("32", "g/4"),
          n("32", "a/4"),
          n("32", "b/4"),
          n("32", "c/5"),
          n("q", "d/5"),
          n("h", "c/5"),
        ]),
      ],
      bass: [v([n("w", "g/3")])],
    },
    {
      treble: [
        v([
          n("64r", "rest"),
          n("64", "c/5"),
          n("64r", "rest"),
          n("64", "d/5"),
          n("16", "e/5"),
          n("8", "f/5"),
          n("hd", "e/5"),
        ]),
      ],
      bass: [v([n("w", "c/3")])],
    },
    {
      treble: [
        v([
          n("16r", "rest"),
          n("16", "e/4"),
          n("32r", "rest"),
          n("32", "f/4"),
          n("32r", "rest"),
          n("32", "g/4"),
          n("8r", "rest"),
          n("8", "a/4"),
          n("qr", "rest"),
          n("q", "g/4"),
        ]),
      ],
      bass: [v([n("wr", "rest")])],
    },
  ],
};

const dotsAndChords: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: "Dotted and double-dotted values, block chords, and an eighth-note triplet.",
  measures: [
    {
      treble: [v([n("qd", "c/4"), n("8", "d/4"), n("h", "e/4")])],
      bass: [v([n("w", "c/3")])],
    },
    {
      treble: [v([n("qdd", "e/4"), n("16", "f/4"), n("qd", "g/4"), n("8", "e/4")])],
      bass: [v([n("w", "c/3")])],
    },
    {
      treble: [v([n("h", "c/4+e/4+g/4", "I"), n("h", "b/3+d/4+g/4", "V")])],
      bass: [v([n("h", "c/3"), n("h", "g/2")])],
    },
    {
      treble: [
        v(
          [n("q", "c/4"), n("8", "d/4"), n("8", "e/4"), n("8", "f/4"), n("h", "g/4")],
          undefined,
          {
            autoBeam: false,
            beams: [[1, 2, 3]],
            tuplets: [{ notes: [1, 2, 3], num: 3, into: 2 }],
          },
        ),
      ],
      bass: [v([n("w", "c/3")])],
    },
  ],
};

const cutTime: ScoreSpec = {
  key: "C",
  time: "2/2",
  caption: `Cut time. The half note is the beat, and the whole note still fills the measure. ${arrowNote}`,
  arrows: [arrow(at(0, "treble", 0), at(0, "treble", 1), "beat")],
  measures: [
    {
      treble: [v([n("h", "e/4"), n("h", "g/4")])],
      bass: [v([n("h", "c/3"), n("h", "c/3")])],
    },
    {
      treble: [v([n("h", "d/4"), n("h", "f/4")])],
      bass: [v([n("h", "g/2", "V"), n("h", "g/2")])],
    },
    {
      treble: [v([n("w", "e/4")])],
      bass: [v([n("w", "c/3", "I")])],
    },
  ],
};

const hemiolaMelody: ScoreSpec = {
  key: "A",
  time: "3/4",
  caption: `Two bars of 3/4 regrouped as three half-note beats. The bass keeps the written meter. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0), at(0, "treble", 1)),
    arrow(at(0, "treble", 1), at(1, "treble", 0), "2"),
    arrow(at(1, "treble", 0), at(1, "treble", 1)),
  ],
  measures: [
    {
      treble: [v([n("h", "e/5"), n("q", "c#/5")])],
      bass: [v([n("hd", "a/3", "3")])],
    },
    {
      treble: [v([n("q", "d/5"), n("h", "c#/5")])],
      bass: [v([n("hd", "e/3", "4")])],
    },
  ],
};

const hemiolaBoth: ScoreSpec = {
  key: "A",
  time: "3/4",
  caption: "The same regrouping written in both hands. Key signature: three sharps, A major.",
  arrows: [arrow(at(0, "bass", 1), at(1, "bass", 0), "across")],
  measures: [
    {
      treble: [v([n("h", "c#/5"), n("q", "b/4")])],
      bass: [v([n("h", "a/3"), n("q", "e/3")])],
    },
    {
      treble: [v([n("q", "a/4"), n("h", "a/4")])],
      bass: [v([n("q", "f#/3"), n("h", "e/3")])],
    },
  ],
};

const compoundBeams: ScoreSpec = {
  key: "Eb",
  time: "6/8",
  caption: "6/8 beams eighths in two groups of three. Sixteenths subdivide one dotted-quarter beat.",
  measures: [
    {
      treble: [v([n("8", "eb/4"), n("8", "f/4"), n("8", "g/4"), n("8", "ab/4"), n("8", "bb/4"), n("8", "g/4")])],
      bass: [v([n("hd", "eb/3")])],
    },
    {
      treble: [v([n("qd", "bb/4"), n("qd", "g/4")])],
      bass: [v([n("hd", "eb/3")])],
    },
    {
      treble: [
        v([
          n("16", "eb/4"),
          n("16", "f/4"),
          n("16", "g/4"),
          n("16", "ab/4"),
          n("16", "bb/4"),
          n("16", "g/4"),
          n("qd", "bb/4"),
        ]),
      ],
      bass: [v([n("hd", "eb/3")])],
    },
  ],
};

const compoundMix: ScoreSpec = {
  key: "Eb",
  time: "6/8",
  caption: "Each dotted-quarter beat can mix eighths and sixteenths, but the beam still marks the beat.",
  measures: [
    {
      treble: [
        v([
          n("8", "eb/4"),
          n("8", "f/4"),
          n("16", "g/4"),
          n("16", "ab/4"),
          n("16", "bb/4"),
          n("16", "g/4"),
          n("8", "eb/5"),
          n("8", "d/5"),
        ]),
      ],
      bass: [v([n("hd", "eb/3", "beat")])],
    },
  ],
};

const augmentedSet: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `C–E–G♯ is an augmented triad, set class 3-12, prime form [0,4,8]. ${arrowNote}`,
  arrows: [
    arrow(at(1, "treble", 0), at(1, "treble", 1), "M3"),
    arrow(at(1, "treble", 1), at(1, "treble", 2), "M3"),
  ],
  measures: [
    {
      treble: [v([n("w", "c/4+e/4+g#/4", "3-12", "top")])],
      bass: [v([n("wr", "rest")])],
    },
    {
      treble: [v([n("q", "c/4"), n("q", "e/4"), n("q", "g#/4"), n("qr", "rest")])],
      bass: [v([n("wr", "rest")])],
    },
  ],
};

const trichord014: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `C–C♯–E is prime form [0,1,4], Forte 3-3. The chord shows the same pitches as a simultaneity. ${arrowNote}`,
  arrows: [arrow(at(0, "treble", 0), at(0, "treble", 1), "m2")],
  measures: [
    {
      treble: [v([n("q", "c/4"), n("q", "c#/4"), n("q", "e/4"), n("qr", "rest")])],
      bass: [v([n("wr", "rest")])],
    },
    {
      treble: [v([n("w", "c/4+c#/4+e/4", "[014]", "top")])],
      bass: [v([n("wr", "rest")])],
    },
  ],
};

const rowScore: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `A twelve-tone row in the treble and its retrograde in the bass. Accidentals hold only to the barline. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0), at(0, "treble", 1)),
    arrow(at(0, "treble", 1), at(0, "treble", 2), "order"),
    arrow(at(0, "treble", 2), at(0, "treble", 3)),
  ],
  measures: [
    {
      treble: [v([n("q", "c/4", "P", "top"), n("q", "d/4"), n("q", "eb/4"), n("q", "g/4")])],
      bass: [v([n("q", "c#/3", "R"), n("q", "ab/3"), n("q", "b/3"), n("q", "f/3")])],
    },
    {
      treble: [v([n("q", "f#/4"), n("q", "a/4"), n("q", "bb/4"), n("q", "e/4")])],
      bass: [v([n("q", "e/3"), n("q", "bb/3"), n("q", "a/3"), n("q", "f#/3")])],
    },
    {
      treble: [v([n("q", "f/4"), n("q", "b/4"), n("q", "ab/4"), n("q", "c#/5")])],
      bass: [v([n("q", "g/3"), n("q", "eb/3"), n("q", "d/3"), n("q", "c/3")])],
    },
  ],
};

const octatonicScale: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: `Whole-half octatonic on C in the treble, and the collection a semitone higher in the bass. ${arrowNote}`,
  arrows: [
    arrow(at(0, "treble", 0), at(0, "treble", 1), "W"),
    arrow(at(0, "treble", 1), at(0, "treble", 2), "H"),
  ],
  measures: [
    {
      treble: [
        v([
          n("8", "c/4"),
          n("8", "d/4"),
          n("8", "eb/4"),
          n("8", "f/4"),
          n("8", "f#/4"),
          n("8", "g#/4"),
          n("8", "a/4"),
          n("8", "b/4"),
        ]),
      ],
      bass: [
        v([
          n("8", "c#/3"),
          n("8", "d#/3"),
          n("8", "e/3"),
          n("8", "f#/3"),
          n("8", "g/3"),
          n("8", "a/3"),
          n("8", "bb/3"),
          n("8", "c/4"),
        ]),
      ],
    },
  ],
};

const diminishedSubsets: ScoreSpec = {
  key: "C",
  time: "4/4",
  caption: "Each octatonic collection contains two fully diminished seventh chords.",
  measures: [
    {
      treble: [v([n("w", "c/4+eb/4+f#/4+a/4", "dim7", "top")])],
      bass: [v([n("wr", "rest")])],
    },
    {
      treble: [v([n("w", "c#/4+e/4+g/4+bb/4", "dim7", "top")])],
      bass: [v([n("wr", "rest")])],
    },
  ],
};

export const categories: Category[] = [
  {
    id: "voice-leading",
    title: "Voice leading",
    blurb: "How two or more lines move, and which verticals they are allowed to form.",
    lessons: [
      {
        id: "contrary-motion",
        title: "Contrary motion in first species",
        summary: "Whole note against whole note, with the outer voices preferably moving in opposite directions.",
        concepts: ["first species", "cantus firmus", "contrary motion", "consonance", "whole note"],
        objectives: [
          "Read a two-voice first-species example on the grand staff.",
          "Hear contrary motion into a final octave as the normal close.",
        ],
        prerequisites: ["Major scale", "Perfect and imperfect consonances"],
        steps: [
          {
            heading: "One note against one note",
            paragraphs: [
              "In first species the two voices share a single duration. Here the whole note is the beat of the exercise: each measure is one vertical sonority, and every vertical is a consonance (third, fifth, sixth, octave, or their compounds).",
              "The opening tenth and the later sixths are imperfect consonances, so they can be approached in similar motion. Perfect fifths and octaves are saved for contrary motion.",
            ],
            score: contrary,
          },
          {
            heading: "Why the arrows point against each other",
            paragraphs: [
              "From bar 1 to bar 2 the bass rises C–F while the treble falls E–D. That pair is marked because it is the texture’s default: when one voice leaps, the other steps the other way.",
              "The last two bars do the same thing into an octave. B moves up to C and G moves down to C. Contrary motion is the cleanest way to arrive on a perfect consonance, and it is the cadence this exercise is built to reach.",
            ],
            score: contrary,
            diagram: { kind: "motion" },
            diagramCaption: "Contrary motion changes the interval. Parallel motion copies it.",
          },
        ],
      },
      {
        id: "parallel-fifths",
        title: "Parallel fifths, and the repair",
        summary: "Perfect fifths between the same two voices may not follow one another in similar motion.",
        concepts: ["parallel fifths", "direct fifth", "similar motion", "outer voices"],
        objectives: [
          "Spot a chain of parallel perfect fifths.",
          "Rewrite the soprano so the fifths become thirds and sixths.",
        ],
        prerequisites: ["Contrary motion in first species"],
        steps: [
          {
            heading: "The forbidden chain",
            paragraphs: [
              "Each beat stacks a perfect fifth: C–G, D–A, E–B, F–C. Both voices step in the same direction, so the fifth is copied rather than reinterpreted. In two voices this is the classic faulty succession.",
              "Fourths between upper voices can be useful. Fifths between the bass and a higher voice, repeated like this, empty the texture out and erase the independence of the lines.",
            ],
            score: parallels,
          },
          {
            heading: "Turn one voice around",
            paragraphs: [
              "The bass can keep its scale. The soprano answers the first step by falling, so C–G is left by contrary motion and the next vertical is a third, not another fifth.",
              "The rest of the bar stays with imperfect consonances approached mostly by step. Nothing in the repaired bar is a perfect fifth followed by a perfect fifth.",
            ],
            score: repaired,
          },
        ],
      },
      {
        id: "dominant-seventh",
        title: "Resolving the dominant seventh",
        summary: "The tritone inside V7 collapses to a third, and the seventh falls.",
        concepts: ["dominant seventh", "tritone", "leading tone", "incomplete tonic"],
        objectives: [
          "Resolve the seventh down and the leading tone up.",
          "Explain why the tonic chord that follows is often missing its fifth.",
        ],
        prerequisites: ["Parallel fifths, and the repair"],
        steps: [
          {
            heading: "Four voices, one tritone",
            paragraphs: [
              "V7 in C is G–B–D–F. The dissonant pair is the diminished fifth B–F (or the augmented fourth, if the voices are inverted). B is the leading tone and rises to C. F is the seventh and falls to E. Those two arrows are the whole resolution.",
              "A complete seventh chord has four pitch classes and a triad has three, so one tone has to be dropped or doubled. The usual choice is a complete V7 moving to an I that triples the root and omits the fifth. The alto’s D falls to C, and the bass leaps from G to C.",
            ],
            score: dominantSeventh,
            diagram: { kind: "tritone" },
            diagramCaption: "The tritone resolves inward when the seventh is above the leading tone.",
          },
          {
            heading: "What not to double",
            paragraphs: [
              "The leading tone is not doubled, because both copies would want to rise and would produce parallel octaves. The seventh is not doubled, because both copies would want to fall.",
              "The root of V can be doubled when the chord is incomplete. In this voicing the root is not doubled: every member of V7 is present once, and the compromise is made on the chord that follows.",
            ],
            score: dominantSeventh,
          },
        ],
      },
    ],
  },
  {
    id: "chromatic",
    title: "Chromatic harmony",
    blurb: "Chords that borrow a leading tone, a lowered second, or an augmented sixth.",
    lessons: [
      {
        id: "secondary-dominants",
        title: "Secondary dominants",
        summary: "A dominant seventh built on a scale degree other than 5, used to tonicize the chord a fifth below.",
        concepts: ["secondary dominant", "applied dominant", "tonicization", "V7/ii", "leading tone"],
        objectives: [
          "Spell V7/ii in a major key and resolve its leading tone.",
          "Read the same progression as block chords and as SATB whole notes.",
        ],
        prerequisites: ["Resolving the dominant seventh"],
        steps: [
          {
            heading: "Tonicizing ii",
            paragraphs: [
              "In C major, ii is D minor. Its dominant is A7: A–C♯–E–G. The C♯ is not in the signature. It is an accidental because it is the leading tone of D, and it must rise.",
              "The seventh of A7 is G, and it falls to F, which is the third of the D minor chord. After ii, an ordinary V7–I cadence closes the phrase. The second arrow is that later seventh, F falling to E.",
            ],
            score: appliedExpanded,
          },
          {
            heading: "The same chords, stacked",
            paragraphs: [
              "Quarter-note chords make the harmonic rhythm obvious: one chord per beat, then a whole-note tonic. The root sits in the bass so the upper staff can keep the third, fifth, and seventh.",
              "The arrow still starts on C♯. Even inside a block chord, that pitch is a tendency tone. It belongs to the same voice that sings D on the next beat.",
            ],
            score: appliedChords,
          },
        ],
      },
      {
        id: "neapolitan",
        title: "The Neapolitan sixth",
        summary: "♭II in first inversion, the usual pre-dominant of a minor-key cadence.",
        concepts: ["Neapolitan", "bII6", "lowered second", "Phrygian", "cadence"],
        objectives: [
          "Spell N6 in a minor key and double the bass, not the root.",
          "Resolve ♭2 down into the leading tone when the chord moves directly to V.",
        ],
        prerequisites: ["Secondary dominants"],
        steps: [
          {
            heading: "A major chord on the lowered second",
            paragraphs: [
              "In C minor the Neapolitan is a D♭ major triad. In first inversion the bass is F, scale degree 4, which is why the chord is labeled N6 rather than ♭II. The bass note is doubled, in octaves, and the root D♭ is left to the soprano.",
              "D♭ down to B is a diminished third. That is the expressive point of resolving N6 directly to V: ♭2 collapses into the leading tone instead of stepping politely to C. The alto’s A♭ falls to G at the same time, so the perfect fifth D♭–A♭ becomes a sixth rather than a second fifth.",
            ],
            score: neapolitan,
          },
          {
            heading: "Then the cadence",
            paragraphs: [
              "V still needs its own resolution. The leading tone B rises to C, the bass leaps from G to C, and E♭ enters as the minor third. The alto can hold G, which is already the fifth of the tonic.",
              "The signature does the routine work: E♭, A♭, and B♭ are not reprinted on every note. D♭ and the B-natural of the dominant are the accidentals, because they contradict the key.",
            ],
            score: neapolitan,
          },
        ],
      },
      {
        id: "augmented-sixths",
        title: "Augmented sixth chords",
        summary: "Italian, French, and German forms, and why the German sixth usually touches a cadential 6/4.",
        concepts: ["augmented sixth", "Italian sixth", "French sixth", "German sixth", "cadential six-four"],
        objectives: [
          "Spell all three augmented sixths in a minor key.",
          "Explain the parallel fifths in a German sixth that moves directly to V.",
        ],
        prerequisites: ["The Neapolitan sixth"],
        steps: [
          {
            heading: "Italian: three pitch classes",
            paragraphs: [
              "The Italian sixth above a C-minor dominant is A♭–C–F♯. The frame is the augmented sixth A♭–F♯, which resolves outward to the octave G–G. C, the third of the chord, is doubled.",
              "Those two C’s leave the unison in contrary motion, one to D and one to B. That gives V its third and its fifth without copying a perfect interval.",
            ],
            score: italian,
            diagram: { kind: "aug6" },
            diagramCaption: "The augmented sixth opens to an octave on the dominant.",
          },
          {
            heading: "French: add scale degree 2",
            paragraphs: [
              "The French sixth adds D to the Italian frame: A♭–C–D–F♯. D is scale degree 2, and it is already a member of the dominant chord, so it can stay.",
              "The augmented sixth still opens to G. Because there is no E♭ in the chord, there is no perfect fifth above the bass waiting to slide down in parallel.",
            ],
            score: french,
          },
          {
            heading: "German: the fifth that wants to move",
            paragraphs: [
              "The German sixth is A♭–C–E♭–F♯. E♭ puts a perfect fifth (compound) above the bass A♭. If both voices fall a semitone, A♭–E♭ becomes G–D, another perfect fifth. The arrows in this example are those two voices.",
              "The resolution of the augmented sixth itself is still correct. The problem is only the fifth that comes along for the ride.",
            ],
            score: germanFault,
          },
          {
            heading: "Park the fifth on a cadential 6/4",
            paragraphs: [
              "Move the bass A♭ to G, and let F♯ rise to G, but keep E♭ and C where they are. The chord just reached is G–C–E♭–G: a cadential 6/4. E♭ has not fallen yet, so the parallel fifth never happens.",
              "On the next bar the 6/4 behaves normally. E♭ falls to D and C falls to B, while G stays. That is V, and the fifths are no longer parallel with the bar before them.",
            ],
            score: germanRepair,
          },
        ],
      },
    ],
  },
  {
    id: "form",
    title: "Phrase and form",
    blurb: "How a melody’s rhythm and cadence turn eight bars into a sentence or a period.",
    lessons: [
      {
        id: "sentence",
        title: "The musical sentence",
        summary: "A two-bar idea, its repetition, then a four-bar continuation that cadences.",
        concepts: ["sentence", "basic idea", "continuation", "fragmentation", "cadence"],
        objectives: [
          "Divide an eight-bar sentence into presentation and continuation.",
          "Follow a harmonic plan of I and V under a repeating idea.",
        ],
        prerequisites: ["Resolving the dominant seventh"],
        steps: [
          {
            heading: "Presentation",
            paragraphs: [
              "A sentence begins with a presentation: a short basic idea and one repetition of it. In this G-major example the idea is four quarters, arpeggiating the tonic. The repetition keeps the rhythm and moves to the dominant, so the harmony, not the rhythm, supplies the contrast.",
              "Roman numerals under the bass are analytical labels. They are not lyrics, and they are not part of the engraving of the piece. They name the chord the bar is sitting on.",
            ],
            score: presentation,
            diagram: { kind: "sentence" },
            diagramCaption: "2 + 2 + 4. The continuation is as long as the whole presentation.",
          },
          {
            heading: "Continuation and cadence",
            paragraphs: [
              "Bar 3 sequences the idea onto ii, and bar 4 returns to V. That is still presentation-length material. The continuation proper starts at bar 5, where the arpeggio shrinks and the line starts to run down by step.",
              "Bars 6 and 7 stay on the dominant so the ear hears a cadence gathering, not a new theme. Bar 8 answers with a whole-note tonic. The longer final note is the punctuation: the sentence stops accelerating and lands.",
            ],
            score: sentenceFull,
          },
        ],
      },
      {
        id: "parallel-period",
        title: "The parallel period",
        summary: "Two phrases that begin alike. The first ends open, on V. The second ends closed, on I.",
        concepts: ["period", "antecedent", "consequent", "half cadence", "authentic cadence"],
        objectives: [
          "Tell a half cadence from an authentic cadence in a scored phrase.",
          "See how a consequent can rhyme with its antecedent and still change the ending.",
        ],
        prerequisites: ["The musical sentence"],
        steps: [
          {
            heading: "Antecedent, then consequent",
            paragraphs: [
              "A parallel period is eight bars in two groups of four. Both groups open with the same basic idea, here a tonic arpeggio in B♭. The first group is the antecedent. It reaches F major in bar 4 and stops. That is a half cadence: the phrase is grammatically unfinished because the harmony is still the dominant.",
              "The consequent copies bar 1, then leaves the model. Bar 6 moves to IV, bar 7 returns to V with scale degree 2 on top, and bar 8 steps down to B♭ over B♭. Bass up a fourth, soprano down a step: contrary motion into the final octave. That is a perfect authentic cadence.",
            ],
            score: period,
            diagram: { kind: "period" },
            diagramCaption: "Same opening, different cadence. HC leaves the phrase open. PAC closes it.",
          },
          {
            heading: "Reading the signature",
            paragraphs: [
              "B♭ major puts two flats in the signature, B♭ and E♭. The E♭ in bar 6 is not an accidental. It is already in force, which is why the notehead is printed without a flat beside it. That is the ordinary rule, and the engraver follows it.",
              "Nothing in this period tonicizes a new key. The E♭ chord is IV, a diatonic pre-dominant that makes the final V feel earned rather than abrupt.",
            ],
            score: period,
          },
        ],
      },
    ],
  },
  {
    id: "rhythm",
    title: "Rhythm and meter",
    blurb: "Durations, dots, beams, and the meters that regroup them.",
    lessons: [
      {
        id: "durations",
        title: "Durations, dots, and the beat",
        summary: "Every common notehead and rest, then the dotted values and a triplet, then cut time.",
        concepts: ["note values", "rests", "dots", "triplet", "cut time", "chords"],
        objectives: [
          "Name whole through sixty-fourth notes and their rests.",
          "Count a dotted value and an eighth-note triplet inside 4/4.",
          "Read 2/2, where the half note is the beat.",
        ],
        prerequisites: ["Major scale in treble and bass clef"],
        steps: [
          {
            heading: "From the whole note down to the eighth",
            paragraphs: [
              "A whole note fills 4/4. A half note fills half of it. Four quarters, or eight eighths, fill it again. The bass of each bar shows the rest that matches the level being introduced: whole rest, half rest, quarter rest, eighth rest.",
              "Eighths are beamed by the quarter-note beat. That is a notation rule, not a style choice. Two eighths that belong to the same beat share a beam, and the next beat starts a new one.",
            ],
            score: longValues,
          },
          {
            heading: "Sixteenths, thirty-seconds, sixty-fourths",
            paragraphs: [
              "Each flag or beam level cuts the previous value in half. Sixteen sixteenths fill the bar. Eight thirty-seconds fill only one beat, so the rest of that measure is given back to a quarter and a half.",
              "The sixty-fourth is rare in tonal writing and common the moment a slow tempo needs a turn or a mordent written out. It is still a rational duration: four of them equal one sixteenth. Rests exist at every one of these levels, and a rest’s duration is written with the same flags as the note it replaces.",
            ],
            score: shortValues,
          },
          {
            heading: "Dots, chords, and a triplet",
            paragraphs: [
              "A dot adds half the value it follows. A second dot adds half of that half. The double-dotted quarter in the second bar is therefore a quarter plus an eighth plus a sixteenth, and the sixteenth that follows it completes the half-bar.",
              "The third bar is a chord, not four melodies: C–E–G against the root, then B–D–G. The last bar puts three eighths where two would normally stand. The 3 and the beam are the tuplet. Those three notes together take the time of one quarter, which is why the bar still totals four beats.",
            ],
            score: dotsAndChords,
          },
          {
            heading: "Cut time",
            paragraphs: [
              "2/2 does not make the notes shorter on the page. It changes which note is the beat. Two half notes fill the bar, and a whole note fills it too, just as a whole note fills 4/4. The difference is the pulse a player counts.",
              "The arrow marks the two beats of the first bar. Bar 2 is the dominant, spelled in half notes, and bar 3 returns to a tonic whole note. Signatures and barlines work exactly as they do in 4/4.",
            ],
            score: cutTime,
          },
        ],
      },
      {
        id: "hemiola",
        title: "Hemiola",
        summary: "Two bars of triple meter heard as three bars of duple, without changing the time signature.",
        concepts: ["hemiola", "3/4", "regrouping", "A major"],
        objectives: [
          "See three half-note beats spread across two 3/4 bars.",
          "Keep the written barline even when the accent crosses it.",
        ],
        prerequisites: ["Durations, dots, and the beat"],
        steps: [
          {
            heading: "Three beats across the barline",
            paragraphs: [
              "The signature stays 3/4. The bass even holds a dotted half so the written bar is obvious. The melody does something else: half plus quarter, then quarter plus half. Laid end to end, those durations are three half notes.",
              "The middle half note is the one that crosses the barline. That crossing is the hemiola. Nothing in the notation deletes the barline. The regrouping is rhythmic, and the arrows are only there to show it.",
            ],
            score: hemiolaMelody,
            diagram: { kind: "hemiola" },
            diagramCaption: "Two groups of three become three groups of two.",
          },
          {
            heading: "Both staves, three sharps",
            paragraphs: [
              "Once the rhythm is clear, both hands can share it. The bass now crosses the barline too: its quarter note at the end of bar 1 and its quarter note at the start of bar 2 form the middle half-note beat.",
              "A major is three sharps: F♯, C♯, G♯. The C♯s in this line are in the signature, so they are not printed again on the noteheads. A later C-natural in the same bar would need a natural. None is required here.",
            ],
            score: hemiolaBoth,
          },
        ],
      },
      {
        id: "compound-meter",
        title: "Compound meter",
        summary: "6/8 as two dotted-quarter beats, and how sixteenths sit inside them.",
        concepts: ["6/8", "compound meter", "beaming", "dotted quarter", "E-flat major"],
        objectives: [
          "Beam 6/8 in two groups of three eighths.",
          "Subdivide one compound beat into sixteenths without hiding the beat.",
        ],
        prerequisites: ["Hemiola"],
        steps: [
          {
            heading: "The beat is a dotted quarter",
            paragraphs: [
              "6/8 is not six beats. It is two beats, and each beat is a dotted quarter: three eighths, or six sixteenths, or any mix that totals three eighths. The beam is what makes that visible. Eighths are grouped by the dotted quarter, not by the quarter note as they would be in 3/4.",
              "E♭ major supplies three flats. A♭ and B♭ in the tune are signature tones. The second bar replaces six eighths with two dotted quarters, which is the beat written as a single notehead. The third bar splits only the first beat into sixteenths and leaves the second beat whole.",
            ],
            score: compoundBeams,
          },
          {
            heading: "Mixing values inside the beat",
            paragraphs: [
              "A compound beat can start with two eighths and finish with two sixteenths, or the reverse. The beam either continues across those values or breaks only where the beat breaks.",
              "If the same pitches were barred in groups of two, a reader would count 3/4. The time signature and the beam say the same thing, and they have to. That agreement is one of the ordinary rules of engraving.",
            ],
            score: compoundMix,
          },
        ],
      },
    ],
  },
  {
    id: "post-tonal",
    title: "Post-tonal pitch",
    blurb: "Sets, rows, and the octatonic scale, still written on a grand staff.",
    lessons: [
      {
        id: "pitch-class-sets",
        title: "Pitch-class sets",
        summary: "Transpose a chord until it is packed at zero, and name the set that remains.",
        concepts: ["pitch class", "prime form", "Forte number", "augmented triad", "3-3", "3-12"],
        objectives: [
          "Read an augmented triad as prime form [0,4,8].",
          "Identify [0,1,4] both as a line and as a chord.",
        ],
        prerequisites: ["Intervals up to the major third"],
        steps: [
          {
            heading: "The augmented triad",
            paragraphs: [
              "C, E, and G♯ are four semitones apart, twice. Stacked, they are an augmented triad. As a set of pitch classes the octave does not matter and spelling is a convenience, so G♯ and A♭ are the same point on the clock. The most compact reading that starts on C is [0,4,8]. Forte’s catalog calls it 3-12.",
              "Its interval vector is <000300>: no seconds, no fifths, three major thirds. That sameness is why the chord has no leading tone of its own. The arrows mark the two major thirds in the melodic spelling.",
            ],
            score: augmentedSet,
            diagram: { kind: "clock", pitches: [0, 4, 8], name: "[0,4,8]" },
            diagramCaption: "Pitch-class clock. 0 is C. The augmented triad divides the octave in three.",
          },
          {
            heading: "A chromatic trichord",
            paragraphs: [
              "[0,1,4] is the other extreme: a semitone plus a major third, Forte 3-3. It is common in twentieth-century melody because it is compact and still has a sharp interval inside it. C–C♯ is the semitone the arrow marks. C–E, not arrowed, is the major third.",
              "The second bar stacks the same three pitch classes. C and C♯ share a staff position, so the engraving displaces one notehead. That displacement is the standard way to print a second. The accidental on C♯ is required. The C beside it is natural, and the sharp does not leak onto it.",
            ],
            score: trichord014,
            diagram: { kind: "clock", pitches: [0, 1, 4], name: "[0,1,4]" },
            diagramCaption: "3-3 in prime form. One semitone, then a skip.",
          },
        ],
      },
      {
        id: "twelve-tone",
        title: "A row and its retrograde",
        summary: "Twelve pitch classes, each once, then the same series read backwards.",
        concepts: ["twelve-tone", "row", "prime", "retrograde", "accidentals"],
        objectives: [
          "Trace a twelve-tone prime from left to right.",
          "Check a retrograde by reading the prime backwards, including the spelling.",
        ],
        prerequisites: ["Pitch-class sets"],
        steps: [
          {
            heading: "Prime above, retrograde below",
            paragraphs: [
              "The treble states a row: C D E♭ G, F♯ A B♭ E, F B A♭ C♯. Each pitch class appears once. The bass is that series reversed, starting on C♯ and ending on C. Retrograde reverses order. It does not invert intervals. That would be a different operation.",
              "There is no key signature, so every accidental is printed. Inside a measure an accidental stays in force for that letter and octave: the E♭ in bar 1 would make a later E in the same bar need a natural. The next bar starts clean. The arrows only number the opening of the prime so the left-to-right order is unambiguous.",
            ],
            score: rowScore,
            diagram: {
              kind: "row",
              prime: ["C", "D", "E♭", "G", "F♯", "A", "B♭", "E", "F", "B", "A♭", "C♯"],
              retrograde: ["C♯", "A♭", "B", "F", "E", "B♭", "A", "F♯", "G", "E♭", "D", "C"],
            },
            diagramCaption: "Read the prime left to right. The retrograde is that line reversed, not transposed.",
          },
          {
            heading: "What the row does not decide",
            paragraphs: [
              "A row fixes pitch-class order. It does not fix rhythm, register, or chord. This example happens to use quarters and a single register so the order is easy to check. The same series could be a chord, a canon, or a line that jumps two octaves.",
              "Spelling is still a musical choice. A♭ and G♯ are the same pitch class. The row here keeps flats for the notes that fell flat in the prime, including when they show up in the retrograde, so the two staves are easy to match by eye.",
            ],
            score: rowScore,
          },
        ],
      },
      {
        id: "octatonic",
        title: "The octatonic scale",
        summary: "Messiaen’s second mode of limited transposition: a scale that alternates whole and half steps.",
        concepts: ["octatonic", "Messiaen", "mode of limited transposition", "diminished seventh"],
        objectives: [
          "Write the whole-half octatonic collection on C.",
          "Find the diminished seventh chords inside it.",
        ],
        prerequisites: ["Pitch-class sets"],
        steps: [
          {
            heading: "Two collections at once",
            paragraphs: [
              "Whole step, half step, and repeat: C D E♭ F F♯ G♯ A B. That is one octatonic collection. Starting a semitone higher gives the next one, written here in the bass: C♯ D♯ E F♯ G A B♭ C. A third start, on D, is the only one left. After that the pattern repeats, which is what “limited transposition” means.",
              "The arrows mark the first whole step and the first half step. Every later pair alternates in the same way. Because there is no signature, E♭, F♯, and G♯ each carry their own accidental, and a new measure would cancel them automatically.",
            ],
            score: octatonicScale,
            diagram: { kind: "octatonic" },
            diagramCaption: "The three whole-half collections. The fourth transposition is the first one again.",
          },
          {
            heading: "The diminished sevenths inside",
            paragraphs: [
              "Take every other note of the C collection and you get C–E♭–F♯–A, a fully diminished seventh. The notes you skipped are C♯–E–G–B♭, the other diminished seventh, and they belong to the neighboring collection as well.",
              "Both chords are printed as whole-note stacks. The accidentals sit in separate columns when two of them would otherwise collide, which is the usual accidental layout for a chromatic chord.",
            ],
            score: diminishedSubsets,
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
