import { useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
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
      <div className="brand-block">
        <h1 className="brand">
          <Link to="/">Cadence</Link>
          <span>Advanced theory</span>
        </h1>
        <ChromeTabs />
      </div>
      <div className="top-center">
        {lessonTitle ? (
          <p className="lesson-name">{lessonTitle}</p>
        ) : onQuery ? (
          <label className="search">
            <span className="visually-hidden">Search lessons</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6" />
              <path d="M16 16 L20 20" />
            </svg>
            <input
              type="search"
              value={query ?? ""}
              placeholder="Search lessons and concepts"
              onChange={(event) => onQuery?.(event.target.value)}
              autoComplete="off"
            />
          </label>
        ) : null}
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

type Section = "lessons" | "tools";

function sectionFor(pathname: string): Section {
  return pathname === "/tools" || pathname.startsWith("/tools/") ? "tools" : "lessons";
}

function ChromeTabs() {
  const { pathname } = useLocation();
  const section = sectionFor(pathname);
  const navRef = useRef<HTMLElement>(null);
  const [bar, setBar] = useState({ x: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const place = () => {
      const tab = nav.querySelector<HTMLElement>(`[data-section="${section}"]`);
      if (!tab) return;
      setBar({ x: tab.offsetLeft, width: tab.offsetWidth, ready: true });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [section]);

  return (
    <nav ref={navRef} className={bar.ready ? "chrome-tabs ready" : "chrome-tabs"} aria-label="Site">
      <Link to="/" data-section="lessons" aria-current={section === "lessons" ? "page" : undefined} className={section === "lessons" ? "is-active" : undefined}>
        Lessons
      </Link>
      <Link to="/tools" data-section="tools" aria-current={section === "tools" ? "page" : undefined} className={section === "tools" ? "is-active" : undefined}>
        Tools
      </Link>
      <span className="chrome-underline" style={{ width: bar.width, transform: `translateX(${bar.x}px)` }} />
    </nav>
  );
}
