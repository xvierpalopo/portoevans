import type { CSSProperties } from "react";
import { Lit } from "@/components/lit";
import { T } from "@/components/site";
import { Bench, Chip } from "@/components/table";
import { tools } from "@/content/tools";
import { Page } from "./page";
import "./tools.css";

/** One list for the desk, made once, so the scene isn’t built again when the language changes. */
const everything = tools.groups.flatMap((group) => group.items);

export const ToolsPage = () => (
  <Page tone="tools" lamp={["30%", "0%"]} big tab={tools.tab} title={tools.title} lead={tools.lead} extra={<Bench items={everything} hint={tools.hint} tidy={tools.tidy} />}>
    <section className="white">
      <div className="wrap shelf">
        {tools.groups.map((group) => (
          <section key={group.name.en}>
            <h2 className="h2">
              <T v={group.name} />
            </h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.name} data-thing={item.thing}>
                  <span className="shelf-chip" data-logo={item.icon ? "" : undefined} aria-hidden="true" style={{ "--face": item.face, "--ink": item.ink } as CSSProperties}>
                    <Chip item={item} />
                  </span>
                  <h3>{item.name}</h3>
                  <p>
                    <T v={item.use} />
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>

    <Lit tone="tools" lamp={["70%", "0%"]} className="tongues">
      <div className="wrap">
        <h2 className="lead">
          <T v={tools.languagesTitle} />
        </h2>
        {[true, false].map((daily) => (
          <section key={String(daily)} data-daily={daily || undefined}>
            <h3>
              <T v={daily ? tools.daily : tools.learning} />
            </h3>
            <dl>
              {tools.languages
                .filter((l) => l.daily === daily)
                .map((l) => (
                  <div key={l.name}>
                    <dt>{l.name}</dt>
                    <dd>
                      <T v={l.use} />
                    </dd>
                  </div>
                ))}
            </dl>
          </section>
        ))}
      </div>
    </Lit>
  </Page>
);
