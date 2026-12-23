import type { ReactNode } from "react";
import { bargain, grade, lumi, ring, seats, sing, skillsDemo, snapbar, toolmate } from "@/content/demos";
import { skills } from "@/content/work";
import { Bargain, Shelf } from "./flow";
import { Grade } from "./grade";
import { Lumi } from "./lumi";
import { Ring } from "./ring";
import { Seats } from "./seats";
import { Sing } from "./sing";
import { Skills } from "./skills";
import { Steps } from "./steps";

/** Something to play with, by project. */
export const demos: Record<string, ReactNode> = {
  putaranfile: <Ring words={ring} />,
  "bahasa-dugong": <Sing words={sing} />,
  toolmate: <Steps words={toolmate} />,
  "lumi-lite": <Lumi words={lumi} />,
  titiket: <Seats words={seats} />,
  peniruwarna: <Grade words={grade} />,
  "customflow-snapbar": (
    <div className="demo-pair">
      <Bargain words={bargain} />
      <Shelf words={snapbar} />
    </div>
  ),
  "agent-skills": <Skills words={skillsDemo} skills={skills} />,
};
