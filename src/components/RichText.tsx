import { Fragment } from "react";

/** `**word**` is drawn in the accent color. Other text is unchanged. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <span key={index} className="interval-word">
            {part.slice(2, -2)}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function plainText(text: string): string {
  return text.replaceAll("**", "");
}
