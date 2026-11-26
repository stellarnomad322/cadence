import { useState } from "react";
import type { PracticeProblem } from "../types";
import { GrandStaff } from "./GrandStaff";

export function Practice({ problems }: { problems: PracticeProblem[] }) {
  const [choices, setChoices] = useState<Array<boolean | undefined>>(() => problems.map(() => undefined));

  return (
    <ol className="practice">
      {problems.map((problem, index) => {
        const choice = choices[index];
        const answered = choice !== undefined;
        const right = answered && choice === problem.followsRule;
        return (
          <li key={problem.id}>
            <h3>Problem {index + 1}</h3>
            <p>{problem.prompt}</p>
            <GrandStaff score={problem.score} />
            <div className="choices" role="group" aria-label={`Problem ${index + 1} answer`}>
              <button
                type="button"
                className={choiceClass(answered, choice === true, problem.followsRule)}
                aria-pressed={choice === true}
                onClick={() => choose(index, true)}
              >
                Yes
              </button>
              <button
                type="button"
                className={choiceClass(answered, choice === false, !problem.followsRule)}
                aria-pressed={choice === false}
                onClick={() => choose(index, false)}
              >
                No
              </button>
            </div>
            {answered ? (
              <p className={right ? "verdict good" : "verdict bad"} role="status">
                <strong>{right ? "Right." : "Not right."}</strong> {problem.explanation}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );

  function choose(index: number, value: boolean) {
    setChoices((current) => current.map((choice, choiceIndex) => (choiceIndex === index ? value : choice)));
  }
}

function choiceClass(answered: boolean, pressed: boolean, isCorrectChoice: boolean): string | undefined {
  if (!answered) return pressed ? "selected" : undefined;
  if (isCorrectChoice) return "right";
  if (pressed) return "wrong";
  return undefined;
}
