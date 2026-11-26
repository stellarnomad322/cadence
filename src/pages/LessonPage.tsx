import { Fragment, useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { AccountDialog } from "../components/AccountDialog";
import { Diagram } from "../components/Diagrams";
import { GrandStaff } from "../components/GrandStaff";
import { Header } from "../components/Header";
import { InfoPanel } from "../components/InfoPanel";
import { Practice } from "../components/Practice";
import { WriteProgression } from "../components/WriteProgression";
import { ProgressDock } from "../components/ProgressDock";
import { findLesson, lessonByOffset } from "../data/curriculum";

export function LessonPage() {
  const { lessonId = "", step = "" } = useParams();
  const located = findLesson(lessonId);
  const [accountOpen, setAccountOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const stepNumber = Number(step);

  useEffect(() => {
    if (!located) return;
    document.title = `${located.lesson.title} — Cadence`;
  }, [located]);

  if (!located) {
    return <Navigate to="/" replace />;
  }

  const { lesson } = located;
  const index = stepNumber - 1;
  if (!Number.isInteger(stepNumber) || index < 0 || index >= lesson.steps.length) {
    return <Navigate to={`/lesson/${lesson.id}/1`} replace />;
  }

  const current = lesson.steps[index];
  const previous = destination(lesson.id, index, -1);
  const next = destination(lesson.id, index, 1);

  return (
    <div className={infoOpen ? "shell lesson-shell with-info" : "shell lesson-shell"}>
      <Header
        lessonTitle={lesson.title}
        onAccount={() => setAccountOpen(true)}
        onInfo={() => setInfoOpen((open) => !open)}
        infoOpen={infoOpen}
      />
      <div className="lesson-pane">
        <main className="lesson">
        <article>
          <p className="eyebrow">
            {located.category.title} · Part {index + 1}
          </p>
          <h2>{current.heading}</h2>
          {current.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {current.score ? <GrandStaff score={current.score} /> : null}
          {current.examples?.map((example) => (
            <Fragment key={example.score.caption}>
              {example.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <GrandStaff score={example.score} />
            </Fragment>
          ))}
          {current.practice ? <Practice key={`${lesson.id}-${index}`} problems={current.practice} /> : null}
          {current.writeProgression ? <WriteProgression revise={current.writeProgression.revise} /> : null}
          {current.diagram ? (
            <figure className="plate diagram-plate">
              <Diagram spec={current.diagram} />
              {current.diagramCaption ? <figcaption>{current.diagramCaption}</figcaption> : null}
            </figure>
          ) : null}
        </article>
        </main>
      </div>
      <ProgressDock part={index + 1} total={lesson.steps.length} previous={previous} next={next} />
      {infoOpen ? <InfoPanel lesson={lesson} part={index + 1} onClose={() => setInfoOpen(false)} /> : null}
      {accountOpen ? <AccountDialog onClose={() => setAccountOpen(false)} /> : null}
    </div>
  );
}

function destination(lessonId: string, index: number, delta: number): { href: string; label: string } | null {
  const located = findLesson(lessonId);
  if (!located) return null;
  const nextIndex = index + delta;
  if (nextIndex >= 0 && nextIndex < located.lesson.steps.length) {
    return {
      href: `/lesson/${lessonId}/${nextIndex + 1}`,
      label: delta < 0 ? "Previous part" : "Next part",
    };
  }
  const neighbor = lessonByOffset(lessonId, delta);
  if (!neighbor) return null;
  const part = delta < 0 ? neighbor.lesson.steps.length : 1;
  const word = delta < 0 ? "Previous lesson" : "Next lesson";
  return {
    href: `/lesson/${neighbor.lesson.id}/${part}`,
    label: `${word}: ${neighbor.lesson.title}`,
  };
}
