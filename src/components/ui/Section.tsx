import type { ReactNode } from "react";

type Props = {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: ReactNode;
  tone?: "shell" | "tide" | "basalt";
  as?: "h1" | "h2";
  children?: ReactNode;
};

const tones = {
  shell: "bg-shell text-basalt",
  tide: "bg-tide text-basalt",
  basalt: "bg-basalt text-shell",
};

export function Section({ id, eyebrow, title, intro, tone = "shell", as = "h2", children }: Props) {
  const H = as;
  return (
    <section id={id} className={tones[tone]}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {eyebrow && <p className={`label-caps mb-2 ${tone === "basalt" ? "text-mango" : "text-terrace"}`}>{eyebrow}</p>}
        {title && <H className={as === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"}>{title}</H>}
        {intro && <div className="mt-4 max-w-2xl text-lg">{intro}</div>}
        {children && <div className={title || intro ? "mt-8" : ""}>{children}</div>}
      </div>
    </section>
  );
}
