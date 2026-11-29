import { Fragment, useEffect, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { AccountDialog } from "../components/AccountDialog";
import { Diagram } from "../components/Diagrams";
import { GrandStaff } from "../components/GrandStaff";
import { Header } from "../components/Header";
import { InfoPanel } from "../components/InfoPanel";
import { Practice } from "../components/Practice";
import { WriteCheckedProgression } from "../components/WriteCheckedProgression";
import { WriteProgression } from "../components/WriteProgression";
import { ProgressDock } from "../components/ProgressDock";
import { findLesson, lessonByOffset } from "../data/curriculum";

export function LessonPage() {
  const { lessonId = "", step = "" } = useParams();
  const located = findLesson(lessonId);
  const [accountOpen, setAccountOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const stepNumber = Number(step);
  const stageRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const lessonRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!located) return;
    document.title = `${located.lesson.title} — Cadence`;
  }, [located]);

  useEffect(() => {
    const stage = stageRef.current;
    const pane = paneRef.current;
    const lesson = lessonRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!stage || !pane || !lesson || !track || !thumb) return;

    const sync = () => {
      const stageBox = stage.getBoundingClientRect();
      const paneBox = pane.getBoundingClientRect();
      const gap = Math.max(0, (stageBox.height - paneBox.height) / 2);
      const trackHeight = paneBox.height;
      track.style.top = `${gap}px`;
      track.style.height = `${trackHeight}px`;
      const max = lesson.scrollHeight - lesson.clientHeight;
      const visible = max > 1;
      track.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const thumbHeight = Math.max(36, (lesson.clientHeight / lesson.scrollHeight) * trackHeight);
      const travel = Math.max(1, trackHeight - thumbHeight);
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translateY(${(lesson.scrollTop / max) * travel}px)`;
    };

    sync();
    lesson.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(stage);
    observer.observe(pane);
    const article = lesson.querySelector("article");
    if (article) observer.observe(article);
    return () => {
      lesson.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [lessonId, stepNumber]);

  if (!located) {
    return <Navigate to="/" replace />;
  }

  const { lesson } = located;
  const index = stepNumber - 1;
  const empty = lesson.steps.length === 0;
  if (!empty && (!Number.isInteger(stepNumber) || index < 0 || index >= lesson.steps.length)) {
    return <Navigate to={`/lesson/${lesson.id}/1`} replace />;
  }

  const current = empty ? null : lesson.steps[index];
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
      <div className="lesson-stage" ref={stageRef}>
        <div className="lesson-pane" ref={paneRef}>
          <main className="lesson" ref={lessonRef}>
        <article>
          {current ? (
            <>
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
              {current.writeChecked ? <WriteCheckedProgression labels={current.writeChecked.labels} /> : null}
              {current.diagram ? (
                <figure className="plate diagram-plate">
                  <Diagram spec={current.diagram} />
                  {current.diagramCaption ? <figcaption>{current.diagramCaption}</figcaption> : null}
                </figure>
              ) : null}
            </>
          ) : (
            <>
              <p className="eyebrow">{located.category.title}</p>
              <h2>{lesson.title}</h2>
            </>
          )}
        </article>
          </main>
        </div>
        {current ? <ProgressDock part={index + 1} total={lesson.steps.length} previous={previous} next={next} /> : null}
        <div className="lesson-rail" aria-hidden="true">
          <div
            className="lesson-rail-track"
            ref={trackRef}
            onPointerDown={(event) => {
              const lessonEl = lessonRef.current;
              const track = trackRef.current;
              const thumb = thumbRef.current;
              if (!lessonEl || !track || !thumb) return;
              const max = lessonEl.scrollHeight - lessonEl.clientHeight;
              const travel = Math.max(1, track.clientHeight - thumb.clientHeight);
              if (event.target === thumb) {
                const startY = event.clientY;
                const startScroll = lessonEl.scrollTop;
                const move = (ev: PointerEvent) => {
                  lessonEl.scrollTop = startScroll + ((ev.clientY - startY) / travel) * max;
                };
                const up = () => {
                  window.removeEventListener("pointermove", move);
                  window.removeEventListener("pointerup", up);
                };
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", up);
                return;
              }
              const y = event.clientY - track.getBoundingClientRect().top - thumb.clientHeight / 2;
              lessonEl.scrollTop = (y / travel) * max;
            }}
          >
            <div className="lesson-rail-thumb" ref={thumbRef} />
          </div>
        </div>
      </div>
      {infoOpen ? <InfoPanel lesson={lesson} part={empty ? 0 : index + 1} onClose={() => setInfoOpen(false)} /> : null}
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
