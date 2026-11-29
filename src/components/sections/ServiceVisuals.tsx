import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import type { ServiceVisualKind } from "@/data/expertise";
import { defaultLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

const delay = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Redesign: one page, the same blocks, first crammed and askew, then put in
 * order. The blocks only move; nothing is added, which is what a redesign is.
 * Decorative: the sentence beside it says the same thing in words.
 */
function RedesignVisual({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  return (
    <div className="fx fx-redo" aria-hidden="true">
      <span className="fx-tag">
        <span className="fx-before">{before}</span>
        <span className="fx-after">{after}</span>
      </span>
      <div className="fx-page">
        <i className="fx-b fx-bar" style={delay(0)} />
        <i className="fx-b fx-title" style={delay(1)} />
        <i className="fx-b fx-line" style={delay(2)} />
        <i className="fx-b fx-cta" style={delay(3)} />
        <i className="fx-b fx-image" style={delay(2)} />
        <i className="fx-b fx-card fx-card-1" style={delay(4)} />
        <i className="fx-b fx-card fx-card-2" style={delay(5)} />
        <i className="fx-b fx-card fx-card-3" style={delay(6)} />
      </div>
    </div>
  );
}

/**
 * Maintenance: the site stays online while its upkeep runs, one task after
 * the other, each one ticked when done. Decorative, like the one above.
 */
function MaintenanceVisual({
  tasks,
  live,
}: {
  tasks: readonly string[];
  live: string;
}) {
  return (
    <div className="fx fx-care" aria-hidden="true">
      <div className="fx-panel">
        <p className="fx-status">
          <i />
          {live}
        </p>
        <ul>
          {tasks.map((task, index) => (
            <li key={task} style={delay(index)}>
              <span className="fx-name">{task}</span>
              <span className="fx-track">
                <i />
              </span>
              <span className="fx-check">
                <Check strokeWidth={3} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * AI integration: a message in free text on one side, the fields read out of
 * it on the other, each one ticked once filled. Decorative, like the others.
 */
function ExtractVisual({ fields }: { fields: readonly string[] }) {
  return (
    <div className="fx fx-pull" aria-hidden="true">
      <div className="fx-panel fx-split">
        <div className="fx-msg">
          <i />
          <i />
          <i />
          <i />
        </div>
        <ul>
          {fields.map((field, index) => (
            <li key={field} style={delay(index)}>
              <span className="fx-name">{field}</span>
              <span className="fx-track">
                <i />
              </span>
              <span className="fx-check">
                <Check strokeWidth={3} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The lines of the code sheet: width, indent, and whether it gets mended. */
const CODE_LINES: { width: string; indent: string; flaw?: number }[] = [
  { width: "46%", indent: "0%" },
  { width: "58%", indent: "8%", flaw: 0 },
  { width: "34%", indent: "8%" },
  { width: "50%", indent: "16%", flaw: 1 },
  { width: "40%", indent: "8%", flaw: 2 },
];

/**
 * Takeover of an AI-built app: the code is already there, a few lines of it
 * are mended one after the other, and the prototype becomes production.
 */
function TakeoverVisual({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  return (
    <div className="fx fx-fix" aria-hidden="true">
      <span className="fx-tag">
        <span className="fx-before">{before}</span>
        <span className="fx-after">{after}</span>
      </span>
      <ul className="fx-code">
        {CODE_LINES.map((line, index) => (
          <li
            key={index}
            style={
              {
                "--i": line.flaw ?? 0,
                "--w": line.width,
                "--in": line.indent,
              } as CSSProperties
            }
          >
            <i className={line.flaw === undefined ? "fx-ln" : "fx-ln fx-flaw"} />
            {line.flaw === undefined ? null : (
              <span className="fx-check">
                <Check strokeWidth={3} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The animation of a service that has no project to show, named by the
 * service itself. Used wherever the services are listed, so each one looks
 * the same everywhere.
 */
export function ServiceVisual({
  kind = "redesign",
  locale = defaultLocale,
}: {
  kind?: ServiceVisualKind;
  locale?: Locale;
}) {
  const t = getDictionary(locale);

  switch (kind) {
    case "extract":
      return <ExtractVisual fields={t.expertise.extract} />;
    case "takeover":
      return <TakeoverVisual {...t.expertise.takeover} />;
    case "upkeep":
      return (
        <MaintenanceVisual
          tasks={t.expertise.maintenance}
          live={t.home.demo.live}
        />
      );
    default:
      return <RedesignVisual {...t.expertise.redesign} />;
  }
}
