import { T } from "@/components/site";
import { tools } from "@/content/tools";
import { Page } from "./page";

export const toolsColor = "#FFC56E";

export const ToolsPage = () => (
  <Page color={toolsColor} tab={tools.tab} title={tools.title} lead={tools.lead}>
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
                  {item.icon ? (
                    <svg width="28" height="28" aria-hidden="true">
                      <use href={`/assets/icons/tools.svg#${item.icon}`} />
                    </svg>
                  ) : (
                    <i aria-hidden="true">{item.name[0]}</i>
                  )}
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
