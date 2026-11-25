import { Link } from "react-router-dom";
import { useProfile } from "../profile";

interface HeaderProps {
  query?: string;
  onQuery?: (value: string) => void;
  lessonTitle?: string;
  onAccount: () => void;
  onInfo?: () => void;
  infoOpen?: boolean;
}

export function Header({ query, onQuery, lessonTitle, onAccount, onInfo, infoOpen }: HeaderProps) {
  const { profile } = useProfile();
  const accountLabel = profile?.name ?? "Account";

  return (
    <header className="topbar">
      <h1 className="brand">
        <Link to="/">Cadence</Link>
        <span>Advanced theory</span>
      </h1>
      <div className="top-center">
        {lessonTitle ? (
          <p className="lesson-name">{lessonTitle}</p>
        ) : (
          <label className="search">
            <span className="visually-hidden">Search lessons</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6" />
              <path d="M16 16 L20 20" />
            </svg>
            <input
              type="search"
              value={query ?? ""}
              placeholder="Search lessons, chords, meters"
              onChange={(event) => onQuery?.(event.target.value)}
              autoComplete="off"
            />
          </label>
        )}
      </div>
      <div className="account-stack">
        <button type="button" className="account-button" onClick={onAccount}>
          {accountLabel}
        </button>
        {onInfo ? (
          <button
            type="button"
            className="info-button"
            aria-expanded={infoOpen}
            onClick={onInfo}
          >
            Info
          </button>
        ) : null}
      </div>
    </header>
  );
}
