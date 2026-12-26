import { Footer } from "@/components/footer";
import { Title } from "@/components/site";
import { arena } from "@/content/arena";
import { toneOf } from "@/lib/tones";
import { ArenaPlay } from "./arena-play";
import "./arena.css";

const { tab, title, game, ask, load, newTab, full } = arena;

/** One question on one set. What the game is, the game says itself. */
export const ArenaPage = () => (
  <>
    <style>{`:root{--ground:${toneOf("arena").deep}}`}</style>
    <Title v={tab} />
    <main>
      <ArenaPlay {...{ game, ask, load, newTab, full }} name={title} />
    </main>
    <Footer />
  </>
);
