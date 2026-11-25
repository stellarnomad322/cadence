import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface ProgressDockProps {
  part: number;
  total: number;
  previous: { href: string; label: string } | null;
  next: { href: string; label: string } | null;
}

export function ProgressDock({ part, total, previous, next }: ProgressDockProps) {
  const navigate = useNavigate();
  const value = Math.round((part / total) * 100);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowLeft" && previous) navigate(previous.href);
      if (event.key === "ArrowRight" && next) navigate(next.href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, next, previous]);

  return (
    <div className="dock">
      <button type="button" className="step-arrow" disabled={!previous} onClick={() => previous && navigate(previous.href)} aria-label={previous?.label ?? "Previous part"}>
        <Chevron direction="left" />
      </button>
      <div className="progress-block">
        <span>
          Part {part} of {total}
        </span>
        <div
          className="track"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={part}
          aria-valuetext={`Part ${part} of ${total}`}
          aria-label="Lesson progress"
        >
          <div className="fill" style={{ width: `${value}%` }} />
        </div>
      </div>
      <button type="button" className="step-arrow" disabled={!next} onClick={() => next && navigate(next.href)} aria-label={next?.label ?? "Next part"}>
        <Chevron direction="right" />
      </button>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {direction === "left" ? <path d="M14 6 L8 12 L14 18" /> : <path d="M10 6 L16 12 L10 18" />}
    </svg>
  );
}
