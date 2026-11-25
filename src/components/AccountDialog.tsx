import { useEffect, useId, useRef, useState } from "react";
import { cleanName, useProfile } from "../profile";

export function AccountDialog({ onClose }: { onClose: () => void }) {
  const { profile, save, signOut } = useProfile();
  const [name, setName] = useState(profile?.name ?? "");
  const fieldId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="scrim" onMouseDown={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>Account</h2>
        <p className="dialog-copy">
          A name for this browser only. Cadence does not send it anywhere, and it is not a password.
        </p>
        {profile ? <p className="signed-in">Signed in on this device as {profile.name}.</p> : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const cleaned = cleanName(name);
            if (!cleaned) return;
            save(cleaned);
            onClose();
          }}
        >
          <label htmlFor={fieldId}>Display name</label>
          <input
            id={fieldId}
            ref={inputRef}
            value={name}
            maxLength={40}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
          />
          <div className="dialog-actions">
            <button type="submit" className="primary" disabled={!cleanName(name)}>
              {profile ? "Update name" : "Sign in on this device"}
            </button>
            {profile ? (
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  signOut();
                  setName("");
                }}
              >
                Sign out
              </button>
            ) : null}
            <button type="button" className="ghost" onClick={onClose}>
              Close
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
