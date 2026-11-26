import { useEffect } from "react";
import type { Lesson } from "../types";

export function InfoPanel({
  lesson,
  part,
  onClose,
}: {
  lesson: Lesson;
  part: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside className="info-panel" aria-label="Lesson information">
      <div className="info-head">
        <h2>About this lesson</h2>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      {lesson.summary ? <p>{lesson.summary}</p> : null}
      {lesson.steps.length > 0 ? (
        <p className="info-meta">
          Part {part} of {lesson.steps.length}
        </p>
      ) : null}
      {lesson.objectives.length > 0 ? (
        <>
          <h3>You’ll be able to</h3>
          <ul>
            {lesson.objectives.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
      {lesson.prerequisites.length > 0 ? (
        <>
          <h3>Before this</h3>
          <ul>
            {lesson.prerequisites.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
      {lesson.concepts.length > 0 ? (
        <>
          <h3>Concepts</h3>
          <ul className="chips">
            {lesson.concepts.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      ) : null}
    </aside>
  );
}
