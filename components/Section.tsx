import { ReactNode } from "react";

type SectionProps = {
  id?: string;
  title?: string;
  eyebrow?: string;
  className?: string;
  children: ReactNode;
};

export default function Section({
  id,
  title,
  eyebrow,
  className = "",
  children
}: SectionProps) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-6 py-20 ${className}`.trim()}>
      {(eyebrow || title) && (
        <header className="mb-10">
          {eyebrow && (
            <p className="mb-3 text-xs uppercase tracking-[0.2em] text-muted">{eyebrow}</p>
          )}
          {title && <h2 className="font-serif text-4xl leading-tight text-ink md:text-5xl">{title}</h2>}
        </header>
      )}
      {children}
    </section>
  );
}
