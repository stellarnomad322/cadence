import { useEffect, useRef, useState } from "react";
import { AccountDialog } from "../components/AccountDialog";
import { Header } from "../components/Header";
import { fundamentalFrequency, readPitch, type PitchReading, type Temperament } from "../lib/pitch";

type ListenState = "idle" | "quiet" | "hearing" | "denied";

export function TunerPage() {
  const [accountOpen, setAccountOpen] = useState(false);
  const [temperament, setTemperament] = useState<Temperament>("equal");
  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState<ListenState>("idle");
  const [reading, setReading] = useState<PitchReading | null>(null);
  const [heard, setHeard] = useState<number | null>(null);
  const temperamentRef = useRef(temperament);
  temperamentRef.current = temperament;

  useEffect(() => {
    document.title = "Tuner — Cadence";
  }, []);

  useEffect(() => {
    if (heard == null) return;
    setReading(readPitch(heard, temperament));
  }, [heard, temperament]);

  useEffect(() => {
    if (!listening) return;
    let cancelled = false;
    let frame = 0;
    let context: AudioContext | null = null;
    let stream: MediaStream | null = null;

    const stopStream = () => {
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
    };

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setStatus("denied");
          setListening(false);
        }
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
      } catch {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
          if (!cancelled) {
            setStatus("denied");
            setListening(false);
          }
          return;
        }
      }
      if (cancelled) {
        stopStream();
        return;
      }
      context = new AudioContext();
      if (context.state === "suspended") await context.resume();
      const source = context.createMediaStreamSource(stream);
      const analyser = context.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = 0;
      source.connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      const recent: number[] = [];
      let last = 0;

      const tick = (time: number) => {
        if (cancelled) return;
        frame = requestAnimationFrame(tick);
        if (time - last < 50) return;
        last = time;
        analyser.getFloatTimeDomainData(samples);
        const frequency = fundamentalFrequency(samples, context?.sampleRate ?? 44100);
        if (frequency == null) {
          recent.length = 0;
          setHeard(null);
          setReading(null);
          setStatus("quiet");
          return;
        }
        recent.push(frequency);
        if (recent.length > 5) recent.shift();
        const sorted = [...recent].sort((a, b) => a - b);
        const mid = sorted[Math.floor(sorted.length / 2)];
        setHeard(mid);
        setReading(readPitch(mid, temperamentRef.current));
        setStatus("hearing");
      };
      frame = requestAnimationFrame(tick);
    };

    void start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stopStream();
      void context?.close();
    };
  }, [listening]);

  const cents = reading == null ? 0 : Math.max(-50, Math.min(50, reading.cents));
  const close = reading != null && Math.abs(reading.cents) < 5;

  return (
    <div className="shell">
      <Header lessonTitle="Tuner" onAccount={() => setAccountOpen(true)} />
      <main className="home tuner">
        <p className="lede">Play or sing a note. The needle shows how far that pitch sits from the note you chose.</p>
        <div className="temperament" role="radiogroup" aria-label="Temperament">
          <button type="button" role="radio" aria-checked={temperament === "equal"} onClick={() => setTemperament("equal")}>
            Equal temperament
          </button>
          <button type="button" role="radio" aria-checked={temperament === "just"} onClick={() => setTemperament("just")}>
            Just intonation
          </button>
        </div>
        <p className="temperament-note">
          {temperament === "equal"
            ? "Twelve equal steps in the octave. A4 is 440 Hz."
            : "Pure ratios from C. A, a pure major sixth above C, is 440 Hz. The fifth is 3/2 and the major third is 5/4."}
        </p>
        <p className={close ? "tuner-pitch in-tune" : "tuner-pitch"}>{reading ? `${reading.name}${reading.octave}` : "—"}</p>
        <div className="meter" aria-hidden="true">
          <div className="meter-track">
            <span className="meter-center" />
            {reading ? (
              <span className={close ? "meter-needle in-tune" : "meter-needle"} style={{ left: `${50 + cents}%` }} />
            ) : null}
          </div>
          <div className="meter-scale">
            <span>flat</span>
            <span>in tune</span>
            <span>sharp</span>
          </div>
        </div>
        <p className="tuner-status" role="status">
          {statusText(status, reading, heard)}
        </p>
        <button type="button" className="writer-submit" onClick={() => setListening((on) => !on)}>
          {listening && status !== "denied" ? "Stop" : "Use the microphone"}
        </button>
      </main>
      {accountOpen ? <AccountDialog onClose={() => setAccountOpen(false)} /> : null}
    </div>
  );
}

function statusText(status: ListenState, reading: PitchReading | null, heard: number | null): string {
  if (status === "denied") return "The browser did not allow the microphone.";
  if (status === "idle") return "Start the microphone, then play or sing a note.";
  if (status === "quiet" || reading == null || heard == null) return "Listening.";
  const rounded = Math.round(reading.cents);
  const direction = Math.abs(rounded) < 1 ? "In tune" : rounded > 0 ? `${rounded} cents sharp` : `${Math.abs(rounded)} cents flat`;
  return `${direction}. Heard ${heard.toFixed(1)} Hz. Target ${reading.target.toFixed(1)} Hz.`;
}
