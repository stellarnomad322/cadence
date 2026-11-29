export type Temperament = "equal" | "just";

export interface PitchReading {
  name: string;
  octave: number;
  cents: number;
  target: number;
}

const NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"] as const;

/** A4. Just intonation places this A a pure 5/3 above C. */
const A4 = 440;
const JUST_RATIOS = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8];
const JUST_C4 = (A4 * 3) / 5;

export function readPitch(frequency: number, temperament: Temperament): PitchReading {
  return temperament === "equal" ? readEqual(frequency) : readJust(frequency);
}

function readEqual(frequency: number): PitchReading {
  const midi = 69 + 12 * Math.log2(frequency / A4);
  const nearest = Math.round(midi);
  const pitchClass = ((nearest % 12) + 12) % 12;
  return {
    name: NAMES[pitchClass],
    octave: Math.floor(nearest / 12) - 1,
    cents: (midi - nearest) * 100,
    target: A4 * 2 ** ((nearest - 69) / 12),
  };
}

function readJust(frequency: number): PitchReading {
  const centsFromC4 = 1200 * Math.log2(frequency / JUST_C4);
  const octaveShift = Math.floor(centsFromC4 / 1200);
  const within = centsFromC4 - octaveShift * 1200;
  let bestIndex = 0;
  let bestCents = within;
  let bestDistance = Math.abs(within);
  let nextOctave = false;
  for (let index = 0; index < JUST_RATIOS.length; index += 1) {
    const step = 1200 * Math.log2(JUST_RATIOS[index]);
    const distance = Math.abs(within - step);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
      bestCents = within - step;
      nextOctave = false;
    }
  }
  if (Math.abs(within - 1200) < bestDistance) {
    bestIndex = 0;
    bestCents = within - 1200;
    nextOctave = true;
  }
  const octave = 4 + octaveShift + (nextOctave ? 1 : 0);
  return {
    name: NAMES[bestIndex],
    octave,
    cents: bestCents,
    target: JUST_C4 * 2 ** (octave - 4) * JUST_RATIOS[bestIndex],
  };
}

/**
 * Fundamental frequency by the YIN cumulative-mean difference.
 * Returns null when the buffer is quiet or has no clear pitch.
 */
export function fundamentalFrequency(samples: Float32Array, sampleRate: number): number | null {
  const prepared = samples.length > 2048 ? downsample(samples, sampleRate) : { data: samples, rate: sampleRate };
  return yin(prepared.data, prepared.rate);
}

function downsample(samples: Float32Array, sampleRate: number): { data: Float32Array; rate: number } {
  const length = Math.floor(samples.length / 2);
  const data = new Float32Array(length);
  for (let index = 0; index < length; index += 1) {
    data[index] = (samples[index * 2] + samples[index * 2 + 1]) / 2;
  }
  return { data, rate: sampleRate / 2 };
}

function yin(samples: Float32Array, sampleRate: number): number | null {
  let energy = 0;
  for (let index = 0; index < samples.length; index += 1) energy += samples[index] * samples[index];
  if (Math.sqrt(energy / samples.length) < 0.01) return null;

  const minHz = 70;
  const maxHz = 1200;
  const maxLag = Math.min(samples.length - 2, Math.floor(sampleRate / minHz));
  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  if (maxLag <= minLag) return null;
  const window = samples.length - maxLag;

  const difference = new Float32Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau += 1) {
    let sum = 0;
    for (let index = 0; index < window; index += 1) {
      const delta = samples[index] - samples[index + tau];
      sum += delta * delta;
    }
    difference[tau] = sum;
  }

  const normalized = new Float32Array(maxLag + 1);
  normalized[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxLag; tau += 1) {
    running += difference[tau];
    normalized[tau] = (difference[tau] * tau) / running;
  }

  const threshold = 0.15;
  let tau = minLag;
  let found = false;
  for (; tau <= maxLag; tau += 1) {
    if (normalized[tau] < threshold) {
      while (tau + 1 <= maxLag && normalized[tau + 1] < normalized[tau]) tau += 1;
      found = true;
      break;
    }
  }
  if (!found) {
    tau = minLag;
    for (let index = minLag + 1; index <= maxLag; index += 1) {
      if (normalized[index] < normalized[tau]) tau = index;
    }
    if (normalized[tau] > 0.45) return null;
  }

  const frequency = sampleRate / parabolic(normalized, tau, maxLag);
  if (frequency < minHz || frequency > maxHz) return null;
  return frequency;
}

function parabolic(values: Float32Array, tau: number, maxLag: number): number {
  const previous = tau > 0 ? values[tau - 1] : values[tau];
  const next = tau < maxLag ? values[tau + 1] : values[tau];
  const denominator = 2 * values[tau] - next - previous;
  if (denominator === 0) return tau;
  return tau + (next - previous) / (2 * denominator);
}
