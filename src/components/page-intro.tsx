import type { ReactNode } from "react";

type Props = { title: string; lead?: string; children?: ReactNode };

export function PageIntro({ title, lead, children }: Props) {
  return (
    <div className="wrap grid gap-x-6 gap-y-6 pt-[calc(var(--header)+clamp(48px,8vw,128px))] pb-[clamp(40px,5vw,80px)] md:grid-cols-12 md:items-end">
      <h1 data-reveal="rise" className="t-hero md:col-span-7">
        {title}
      </h1>
      {lead ? <p className="t-lead max-w-[42ch] md:col-span-5">{lead}</p> : null}
      {children}
    </div>
  );
}
