import { useEffect, useRef, useState } from "react";
import type { ScoreSpec } from "../types";
import { renderScore } from "../lib/renderScore";

export function GrandStaff({ score }: { score: ScoreSpec }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let width = -1;

    const draw = () => {
      const next = Math.floor(host.clientWidth);
      if (next < 40 || next === width) return;
      width = next;
      try {
        renderScore(host, score, next);
        setError(null);
      } catch (caught) {
        host.replaceChildren();
        setError(caught instanceof Error ? caught.message : "This example could not be engraved.");
      }
    };

    draw();
    const observer = new ResizeObserver(() => {
      const next = Math.floor(host.clientWidth);
      if (next !== width) draw();
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [score]);

  return (
    <figure className="plate">
      <div ref={hostRef} className="staff-host" role="img" aria-label={score.caption} />
      {error ? <p className="staff-error">{error}</p> : null}
      <figcaption>{score.caption}</figcaption>
    </figure>
  );
}
