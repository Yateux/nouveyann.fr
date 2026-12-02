import type { CSSProperties } from "react";
import { Check, FileText, Mail, ReceiptText, Sparkles } from "lucide-react";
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

/** The wires of the flow, in a 100 × 50 box: three in, one out. */
const WIRES = [
  "M37 11 C45 11 41 25 46 25",
  "M37 25 L46 25",
  "M37 39 C45 39 41 25 46 25",
  "M60 25 L69 25",
];

const INPUT_ICONS = [Mail, FileText, ReceiptText];

/**
 * AI integration: mails, documents and quotes come in, run through one node
 * and land in the customer's tools, ticked. Decorative, like the others.
 */
function FlowVisual({
  inputs,
  output,
}: {
  inputs: readonly string[];
  output: string;
}) {
  return (
    <div className="fx fx-flow" aria-hidden="true">
      <svg
        className="fx-wires"
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
      >
        {WIRES.map((path) => (
          <path key={path} className="fx-wire" d={path} />
        ))}
        {WIRES.map((path, index) => (
          <path
            key={path}
            className="fx-pulse"
            d={path}
            pathLength={100}
            // The three inputs leave one after the other; the output goes
            // once they have all arrived.
            style={delay(index === 3 ? 4 : index)}
          />
        ))}
      </svg>

      {inputs.map((input, index) => {
        const Icon = INPUT_ICONS[index] ?? FileText;
        return (
          <span
            key={input}
            className="fx-chip fx-in"
            style={{ "--y": `${22 + index * 28}%` } as CSSProperties}
          >
            <Icon />
            {input}
          </span>
        );
      })}

      <span className="fx-hub">
        <Sparkles />
      </span>

      <span
        className="fx-chip fx-out"
        style={{ "--y": "50%" } as CSSProperties}
      >
        {output}
        <span className="fx-check">
          <Check strokeWidth={3} />
        </span>
      </span>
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
    case "flow":
      return <FlowVisual {...t.expertise.flow} />;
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
