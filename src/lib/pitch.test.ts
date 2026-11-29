import { fundamentalFrequency, readPitch } from "./pitch";

let failed = 0;

function test(name: string, run: () => void): void {
  try {
    run();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(error instanceof Error ? error.message : error);
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function sine(frequency: number, sampleRate: number, length: number): Float32Array {
  const samples = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    samples[index] = Math.sin((2 * Math.PI * frequency * index) / sampleRate);
  }
  return samples;
}

test("equal temperament hears A4 at 440 Hz", () => {
  const reading = readPitch(440, "equal");
  assert(reading.name === "A" && reading.octave === 4, `${reading.name}${reading.octave}`);
  assert(Math.abs(reading.cents) < 0.1, String(reading.cents));
});

test("equal temperament hears middle C near 261.6 Hz", () => {
  const reading = readPitch(440 * 2 ** (-9 / 12), "equal");
  assert(reading.name === "C" && reading.octave === 4, `${reading.name}${reading.octave}`);
  assert(Math.abs(reading.cents) < 0.1, String(reading.cents));
});

test("just intonation puts A4 at 440 and C a pure sixth below it", () => {
  const a = readPitch(440, "just");
  const c = readPitch(264, "just");
  assert(a.name === "A" && a.octave === 4 && Math.abs(a.cents) < 0.1, `${a.name}${a.octave} ${a.cents}`);
  assert(c.name === "C" && c.octave === 4 && Math.abs(c.cents) < 0.1, `${c.name}${c.octave} ${c.cents}`);
  assert(Math.abs(c.target - 264) < 0.01, String(c.target));
});

test("264 Hz is C in just intonation and sharp of equal-tempered C", () => {
  const just = readPitch(264, "just");
  const equal = readPitch(264, "equal");
  assert(just.name === "C" && Math.abs(just.cents) < 0.1, `${just.cents}`);
  assert(equal.name === "C" && equal.cents > 10, `${equal.name} ${equal.cents}`);
});

test("a pure fifth above just C is G", () => {
  const reading = readPitch(396, "just");
  assert(reading.name === "G" && reading.octave === 4, `${reading.name}${reading.octave}`);
  assert(Math.abs(reading.cents) < 0.1, String(reading.cents));
});

test("a pitch just below C still belongs to C", () => {
  const reading = readPitch(260, "just");
  assert(reading.name === "C" && reading.octave === 4, `${reading.name}${reading.octave}`);
  assert(reading.cents < 0, String(reading.cents));
});

test("the next just A is A5", () => {
  const reading = readPitch(880, "just");
  assert(reading.name === "A" && reading.octave === 5 && Math.abs(reading.cents) < 0.1, `${reading.name}${reading.octave} ${reading.cents}`);
});

test("a clear sine wave reports its frequency", () => {
  for (const frequency of [110, 264, 440, 880]) {
    const heard = fundamentalFrequency(sine(frequency, 44100, 4096), 44100);
    assert(heard !== null && Math.abs(heard - frequency) < 1, `${frequency} heard as ${heard}`);
  }
});

test("silence has no pitch", () => {
  assert(fundamentalFrequency(new Float32Array(2048), 44100) === null, "silence should be null");
});

if (failed > 0) throw new Error(`${failed} test(s) failed`);
console.log("All pitch tests passed.");
