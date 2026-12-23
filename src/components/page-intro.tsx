import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";

type Props = { title: string; lead?: string; children?: ReactNode; className?: string };

export function PageIntro({ title, lead, children, className = "" }: Props) {
  return (
    <div className={`on-backdrop ${className}`}>
      <SiteHeader />
      <div className="wrap pt-[clamp(48px,8vw,120px)] pb-[clamp(56px,8vw,112px)]">
        <h1 data-reveal="wide" className="display text-[clamp(3rem,9vw,9rem)]">
          {title}
        </h1>
        {lead ? <p className="prose-serif mt-7">{lead}</p> : null}
        {children}
      </div>
    </div>
  );
}
