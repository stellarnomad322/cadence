import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AccountDialog } from "../components/AccountDialog";
import { Header } from "../components/Header";

const tools = [
  {
    id: "tuner",
    title: "Tuner",
    detail: "Use the microphone. Choose equal temperament or just intonation.",
    href: "/tools/tuner",
  },
];

export function ToolsPage() {
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    document.title = "Tools — Cadence";
  }, []);

  return (
    <div className="shell">
      <Header onAccount={() => setAccountOpen(true)} />
      <main className="home tools">
        <p className="lede">Listening tools. Each one opens on its own page.</p>
        <div className="catalog">
          {tools.map((tool) => (
            <section key={tool.id} className="category">
              <h2>
                <button type="button" onClick={() => navigate(tool.href)}>
                  <span>
                    <strong>{tool.title}</strong>
                    <em>{tool.detail}</em>
                  </span>
                </button>
              </h2>
            </section>
          ))}
        </div>
      </main>
      {accountOpen ? <AccountDialog onClose={() => setAccountOpen(false)} /> : null}
    </div>
  );
}
