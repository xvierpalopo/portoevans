import { T } from "@/components/site";
import { Table } from "@/components/table";
import { tools } from "@/content/tools";
import { Page } from "./page";
import "./tools.css";

export const toolsColor = "#FFC56E";

export const ToolsPage = () => (
  <Page color={toolsColor} tab={tools.tab} title={tools.title} lead={tools.lead}>
    <section className="bench-band">
      <div className="wrap">
        <Table items={tools.groups.flatMap((group) => group.items)} hint={tools.hint} />
      </div>
    </section>
    <section className="white">
      <div className="wrap">
        {tools.groups.map((group) => (
          <div key={group.name.en} className="kit">
            <h2 className="h2">
              <T v={group.name} />
            </h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.name}>
                  <span className="kit-chip" data-thing={item.thing} aria-hidden="true">
                    {item.icon ? (
                      <svg viewBox="0 0 24 24">
                        <use href={`/assets/icons/tools.svg#${item.icon}`} />
                      </svg>
                    ) : (
                      <b>{item.mark ?? item.name[0]}</b>
                    )}
                  </span>
                  <div>
                    <h3>{item.name}</h3>
                    <p>
                      <T v={item.use} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="kit">
          <h2 className="h2">
            <T v={tools.languagesTitle} />
          </h2>
          <div className="langs">
            {[true, false].map((daily) => (
              <div key={String(daily)}>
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  </Page>
);
