import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AccountDialog } from "../components/AccountDialog";
import { Header } from "../components/Header";
import { categories } from "../data/curriculum";

export function HomePage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [collapsedDuringSearch, setCollapsedDuringSearch] = useState<Record<string, boolean>>({});
  const [accountOpen, setAccountOpen] = useState(false);
  const normalized = query.trim().toLowerCase();

  useEffect(() => {
    setCollapsedDuringSearch({});
  }, [normalized]);

  useEffect(() => {
    document.title = "Cadence — Advanced Music Theory";
  }, []);

  const visible = useMemo(() => {
    return categories
      .map((category) => {
        const lessons = category.lessons.filter((lesson) => {
          if (!normalized) return true;
          const haystack = [category.title, category.blurb, lesson.title, lesson.summary, ...lesson.concepts]
            .join(" ")
            .toLowerCase();
          return haystack.includes(normalized);
        });
        return { category, lessons };
      })
      .filter((entry) => entry.lessons.length > 0);
  }, [normalized]);

  const isOpen = (id: string) => (normalized ? !collapsedDuringSearch[id] : Boolean(open[id]));

  const toggle = (id: string) => {
    if (normalized) {
      setCollapsedDuringSearch((current) => ({ ...current, [id]: !current[id] }));
      return;
    }
    setOpen((current) => ({ ...current, [id]: !current[id] }));
  };

  return (
    <div className="shell">
      <Header
        query={query}
        onQuery={(value) => {
          const next = new URLSearchParams(params);
          if (value) next.set("q", value);
          else next.delete("q");
          setParams(next, { replace: true });
        }}
        onAccount={() => setAccountOpen(true)}
      />
      <main className="home">
        <p className="lede">
          Four lessons on four-part writing, then Harmony 1.
        </p>
        <p className="playground-link">
          <Link to="/playground">Part-writing checker</Link>
        </p>
        {visible.length === 0 ? (
          <p className="empty">No lessons match “{query.trim()}”.</p>
        ) : (
          <div className="catalog">
            {visible.map(({ category, lessons }) => {
              const expanded = isOpen(category.id);
              const panelId = `${category.id}-lessons`;
              return (
                <section key={category.id} className={expanded ? "category open" : "category"}>
                  <h2>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={panelId}
                      onClick={() => toggle(category.id)}
                    >
                      <span>
                        <strong>{category.title}</strong>
                        <em>{category.blurb}</em>
                      </span>
                      <span className="category-meta">
                        {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 9 L12 15 L18 9" />
                        </svg>
                      </span>
                    </button>
                  </h2>
                  {expanded ? (
                    <ul id={panelId}>
                      {lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <Link to={`/lesson/${lesson.id}/1`}>
                            <strong>{lesson.title}</strong>
                            <span>{lesson.summary}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              );
            })}
          </div>
        )}
      </main>
      {accountOpen ? <AccountDialog onClose={() => setAccountOpen(false)} /> : null}
    </div>
  );
}
