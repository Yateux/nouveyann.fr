"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, CornerUpRight, MessageCircle } from "lucide-react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentTabs } from "@/demo/components/AgentTabs";
import { Trace, type TraceStep } from "@/demo/components/Trace";
import { simulatedDuration } from "@/demo/lib/agent";
import { AGENTS } from "@/demo/lib/agents";
import { DEMO_TODAY } from "@/demo/lib/company";
import { formatDay } from "@/demo/lib/dates";
import { formatEuro } from "@/demo/lib/money";
import {
  answer,
  HOME_PAGE,
  INTENT_LABELS,
  pagePath,
  QUESTIONS,
  type Answer,
  type Question,
  type ShopPage,
} from "@/demo/lib/shop/assistant";
import { PRODUCT } from "@/demo/lib/shop/catalogue";
import { POLICY, SHOP } from "@/demo/lib/support/company";
import { findOrder } from "@/demo/lib/support/orders";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./ShopAssistant.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const now = () => new Date().toLocaleTimeString("fr-FR");

const STEPS = 4;

/** One question and what became of it. */
type Turn = {
  question: Question;
  answer: Answer;
  /** How many steps are done; the answer shows when all are. */
  done: number;
  durations: number[];
  confirmed: boolean;
};

const GLOBE: Record<string, string> = {
  "Verre fumé": "#5d5852",
  "Verre ambré": "#c98a3c",
};

/** The page of the shop the visitor is on. Drawn, like the rest of the shop. */
function ShopPageView({ page }: { page: ShopPage }) {
  if (page.kind === "produit") {
    return (
      <div className={styles.content} key={`produit-${page.variant}`}>
        <p className={styles.crumb}>Luminaires › Suspensions</p>
        <div className={styles.product}>
          <div
            className={styles.lamp}
            style={{ "--globe": GLOBE[page.variant] } as CSSProperties}
            role="img"
            aria-label={`${PRODUCT.name}, ${page.variant.toLowerCase()}`}
          />
          <div>
            <h3 className={styles.pageTitle}>{PRODUCT.name}</h3>
            <p className={styles.price}>{formatEuro(PRODUCT.price)}</p>
            <ul className={styles.variants} aria-label="Finitions">
              {PRODUCT.variants.map((variant) => (
                <li
                  key={variant}
                  className={styles.variant}
                  data-on={variant === page.variant ? "" : undefined}
                >
                  {variant}
                  {variant === page.variant ? (
                    <span className={ui.srOnly}> (affichée)</span>
                  ) : null}
                </li>
              ))}
            </ul>
            <ul className={styles.list}>
              {[...PRODUCT.specs, ...PRODUCT.promises].map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const order = findOrder(page.order);
  if (!order) return null;

  if (page.kind === "suivi") {
    const late = !order.deliveredOn && order.promisedOn < DEMO_TODAY;
    return (
      <div className={styles.content} key={`suivi-${order.number}`}>
        <p className={styles.crumb}>Mon compte › Mes commandes</p>
        <h3 className={styles.pageTitle}>Commande {order.number}</h3>
        <ol className={styles.track}>
          <li className={styles.trackStep} data-state="done">
            <span className={styles.trackDot} aria-hidden="true" />
            <span>
              <span className={styles.trackWhat}>Commande passée</span>
              <br />
              <span className={styles.trackWhen}>
                {formatDay(order.placedOn)}
              </span>
            </span>
          </li>
          <li className={styles.trackStep} data-state="done">
            <span className={styles.trackDot} aria-hidden="true" />
            <span>
              <span className={styles.trackWhat}>
                Expédiée par {order.carrier}
              </span>
              <br />
              <span className={styles.trackWhen}>
                {formatDay(order.shippedOn)} · suivi {order.tracking}
              </span>
            </span>
          </li>
          <li
            className={styles.trackStep}
            data-state={order.deliveredOn ? "done" : late ? "late" : "pending"}
          >
            <span className={styles.trackDot} aria-hidden="true" />
            <span>
              <span className={styles.trackWhat}>
                {order.deliveredOn
                  ? "Livrée"
                  : late
                    ? "Livraison en retard"
                    : "Livraison prévue"}
              </span>
              <br />
              <span className={styles.trackWhen}>
                {order.deliveredOn
                  ? formatDay(order.deliveredOn)
                  : `Annoncée au plus tard le ${formatDay(order.promisedOn)}`}
              </span>
            </span>
          </li>
        </ol>
      </div>
    );
  }

  if (page.kind === "retour") {
    return (
      <div className={styles.content} key={`retour-${order.number}`}>
        <p className={styles.crumb}>Mon compte › Mes retours</p>
        <h3 className={styles.pageTitle}>Retour de la commande {order.number}</h3>
        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>Article</dt>
            <dd>{order.items[0]!.label}</dd>
          </div>
          <div className={styles.fact}>
            <dt>Étiquette</dt>
            <dd>RET-{order.number} · prépayée (simulée)</dd>
          </div>
          <div className={styles.fact}>
            <dt>À faire</dt>
            <dd>
              Coller l’étiquette sur le colis, dans son emballage d’origine, et
              le déposer en point relais.
            </dd>
          </div>
          <div className={styles.fact}>
            <dt>Remboursement</dt>
            <dd>{formatEuro(order.total)}, dès réception du colis.</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <div className={styles.content} key={`demande-${order.number}`}>
      <p className={styles.crumb}>Mon compte › Mes demandes</p>
      <h3 className={styles.pageTitle}>Votre demande est entre de bonnes mains</h3>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>Commande</dt>
          <dd>
            {order.number}, {order.items[0]!.label}
          </dd>
        </div>
        <div className={styles.fact}>
          <dt>Motif</dt>
          <dd>Produit reçu endommagé, remboursement demandé</dd>
        </div>
        <div className={styles.fact}>
          <dt>Suivie par</dt>
          <dd>
            {SHOP.signature}, {SHOP.team.toLowerCase()}
          </dd>
        </div>
        <div className={styles.fact}>
          <dt>Réponse</dt>
          <dd>Sous {POLICY.humanAnswerHours} heures ouvrées, par mail</dd>
        </div>
      </dl>
    </div>
  );
}

/** The shop's site with its assistant: ask, watch it work, follow its link. */
export function ShopAssistant() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [page, setPage] = useState<ShopPage>(HOME_PAGE);
  const [log, setLog] = useState<LogEntry[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const generation = useRef(0);

  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );

  // The thread follows the conversation, as any chat does, without ever
  // moving the page itself.
  useEffect(() => {
    const element = thread.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [turns]);

  const agent = AGENTS.boutique;
  const last = turns[turns.length - 1];
  const busy = last !== undefined && last.done < STEPS;
  const asked = new Set(turns.map((turn) => turn.question.id));

  const record = (question: Question, entry: Omit<LogEntry, "id" | "agent" | "subject" | "time">) =>
    setLog((entries) => [
      ...entries,
      {
        ...entry,
        id: entries.length + 1,
        time: now(),
        agent: agent.name,
        subject: question.text,
      },
    ]);

  async function ask(question: Question) {
    const mine = generation.current;
    const result = answer(question.understanding, DEMO_TODAY);
    setTurns((all) => [
      ...all,
      { question, answer: result, done: 0, durations: [], confirmed: false },
    ]);

    const labels = [
      {
        label: "Compréhension",
        detail: `${INTENT_LABELS[question.understanding.intent].toLowerCase()}, confiance ${Math.round(question.understanding.confidence * 100)} %`,
      },
      { label: "Recherche dans la base", detail: result.found },
      { label: "Règle appliquée", detail: result.rule },
      {
        label: result.escalated
          ? "Réponse, et passage à un humain"
          : "Réponse",
        detail: undefined,
      },
    ];

    for (let index = 0; index < STEPS; index++) {
      const duration = simulatedDuration(question.id, index);
      await wait(duration);
      if (generation.current !== mine) return;
      setTurns((all) =>
        all.map((turn) =>
          turn.question.id === question.id
            ? {
                ...turn,
                done: index + 1,
                durations: [...turn.durations, duration],
              }
            : turn,
        ),
      );
      record(question, { ...labels[index]!, duration });
    }
  }

  function open(target: ShopPage) {
    setPage(target);
    // On a phone the page sits above the chat: bring it back into view.
    if (window.matchMedia("(max-width: 759px)").matches) {
      requestAnimationFrame(() => pageRef.current?.focus());
    }
  }

  function confirm(turn: Turn) {
    setTurns((all) =>
      all.map((item) =>
        item.question.id === turn.question.id
          ? { ...item, confirmed: true }
          : item,
      ),
    );
    record(turn.question, {
      label: `Confirmé par le visiteur : ${turn.answer.confirm!.label.toLowerCase()} (simulé)`,
      duration: null,
    });
  }

  function reset() {
    generation.current++;
    setTurns([]);
    setPage(HOME_PAGE);
    setLog([]);
  }

  const understanding = last?.question.understanding;
  const steps: TraceStep[] = [
    {
      label: "Compréhension",
      who: "IA",
      explain:
        "Le modèle dit ce que veut le visiteur et relève le numéro de commande. C’est tout ce qu’on lui demande.",
      detail: understanding ? (
        <>
          {INTENT_LABELS[understanding.intent]}
          {understanding.orderNumber
            ? ` · commande ${understanding.orderNumber}`
            : understanding.topic
              ? ` · ${understanding.topic}`
              : ""}{" "}
          · confiance {Math.round(understanding.confidence * 100)} %
        </>
      ) : undefined,
    },
    {
      label: "Recherche dans la base",
      who: "Code",
      explain:
        "Le code interroge vos données : commandes, catalogue. Le modèle n’y a pas accès directement.",
      detail: last?.answer.found,
    },
    {
      label: "Règle appliquée",
      who: "Code",
      explain:
        "Délais, seuils, conditions : vos règles, écrites une fois et appliquées à chaque fois.",
      detail: last?.answer.rule,
    },
    {
      label: "Réponse",
      who: "IA",
      explain:
        "La réponse est rédigée à partir de ces seuls éléments. Avant d’agir sur une commande, l’assistant demande.",
      detail: last
        ? last.answer.escalated
          ? "Réponse envoyée, dossier transmis à un humain."
          : last.answer.confirm
            ? "Réponse envoyée, confirmation demandée avant d’agir."
            : "Réponse envoyée, avec le lien vers la bonne page."
        : undefined,
    },
  ];

  return (
    <div>
      <AgentTabs current={agent.id} />

      <div className={styles.stage}>
        <div className={styles.browser}>
          <div className={styles.chrome}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <p className={styles.address}>
              <span className={ui.srOnly}>Adresse de la page : </span>
              atelier-lumen.example<b>{pagePath(page)}</b>
            </p>
          </div>

          <div className={styles.site}>
            <div
              ref={pageRef}
              className={styles.page}
              tabIndex={-1}
              aria-label={`Site de ${SHOP.name}, ${SHOP.fictional}`}
            >
              <div className={styles.shopBar}>
                <p className={styles.shopName}>
                  {SHOP.name}{" "}
                  <span className={ui.hint}>({SHOP.fictional})</span>
                </p>
                <p className={styles.shopNav} aria-hidden="true">
                  <span>Luminaires</span>
                  <span>Mon compte</span>
                </p>
              </div>
              <ShopPageView page={page} />
            </div>

            <section className={styles.widget} aria-labelledby="widget-title">
              <div className={styles.widgetHead}>
                <span className={styles.widgetMark} aria-hidden="true">
                  <MessageCircle />
                </span>
                <div>
                  <h2 id="widget-title" className={styles.widgetName}>
                    Assistant {SHOP.name}
                  </h2>
                  <p className={styles.widgetSub}>Répond tout de suite</p>
                </div>
              </div>

              <div
                ref={thread}
                className={styles.messages}
                aria-live="polite"
                tabIndex={0}
                role="log"
                aria-label="Conversation"
              >
                <div className={`${styles.bubble} ${styles.fromAgent}`}>
                  Bonjour, je peux vous aider pour une commande, un retour ou
                  une question sur un produit.
                </div>

                {turns.map((turn) => {
                  const ready = turn.done >= STEPS;
                  const { link, confirm: action } = turn.answer;
                  return (
                    <div key={turn.question.id} style={{ display: "contents" }}>
                      <div className={`${styles.bubble} ${styles.fromVisitor}`}>
                        <span className={styles.bubbleWho}>
                          {turn.question.who}
                        </span>
                        {turn.question.text}
                      </div>

                      <div className={`${styles.bubble} ${styles.fromAgent}`}>
                        {ready ? (
                          <>
                            {turn.answer.text}
                            {turn.answer.escalated ? (
                              <span className={styles.handoff}>
                                <CornerUpRight aria-hidden="true" />
                                Transmis à {SHOP.signature}
                              </span>
                            ) : null}
                            {link || (action && !turn.confirmed) ? (
                              <span className={styles.bubbleActions}>
                                {action && !turn.confirmed ? (
                                  <button
                                    type="button"
                                    className={`${styles.bubbleBtn} ${styles.bubbleBtnSolid}`}
                                    onClick={() => confirm(turn)}
                                  >
                                    {action.label}
                                  </button>
                                ) : null}
                                {link ? (
                                  <button
                                    type="button"
                                    className={styles.bubbleBtn}
                                    onClick={() => open(link.page)}
                                  >
                                    {link.label}
                                    <ArrowRight aria-hidden="true" />
                                  </button>
                                ) : null}
                              </span>
                            ) : null}
                          </>
                        ) : (
                          <span className={styles.typing}>
                            <span className={ui.srOnly}>
                              L’assistant cherche…
                            </span>
                            <i />
                            <i />
                            <i />
                          </span>
                        )}
                      </div>

                      {action && turn.confirmed ? (
                        <div className={`${styles.bubble} ${styles.fromAgent}`}>
                          {action.done}
                          <span className={styles.bubbleActions}>
                            <button
                              type="button"
                              className={styles.bubbleBtn}
                              onClick={() => open(action.link.page)}
                            >
                              {action.link.label}
                              <ArrowRight aria-hidden="true" />
                            </button>
                          </span>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className={styles.ask}>
                <p className={styles.askLabel}>
                  Posez une de ces questions
                </p>
                {QUESTIONS.map((question) => (
                  <button
                    key={question.id}
                    type="button"
                    className={styles.question}
                    disabled={busy || asked.has(question.id)}
                    onClick={() => ask(question)}
                  >
                    <span className={styles.questionWho}>{question.who}</span>
                    {question.text}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>

        <aside className={styles.hood} aria-labelledby="hood-title">
          <h2 id="hood-title" className={styles.hoodTitle}>
            Sous le capot
          </h2>
          <p className={styles.hoodText}>
            {last
              ? "Ce qui s’est passé entre la question et la réponse."
              : "Posez une question : chaque étape s’éclaire ici, avec qui la fait."}
          </p>
          <Trace
            steps={steps}
            done={last?.done ?? 0}
            running={busy}
            durations={last?.durations ?? []}
          />
          <button type="button" className={styles.reset} onClick={reset}>
            Réinitialiser la démo
          </button>
        </aside>
      </div>

      <div className={styles.log}>
        <AgentLog entries={log} />
      </div>
    </div>
  );
}
