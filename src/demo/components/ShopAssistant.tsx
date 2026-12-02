"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CornerUpRight, MessageCircle } from "lucide-react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentTabs } from "@/demo/components/AgentTabs";
import { simulatedDuration } from "@/demo/lib/agent";
import { AGENTS } from "@/demo/lib/agents";
import { DEMO_TODAY } from "@/demo/lib/company";
import { formatDay } from "@/demo/lib/dates";
import { formatEuro } from "@/demo/lib/money";
import {
  answer,
  criteriaLabels,
  HOME_PAGE,
  INTENT_LABELS,
  pagePath,
  QUESTIONS,
  type Answer,
  type Question,
  type ShopPage,
} from "@/demo/lib/shop/assistant";
import {
  CATALOGUE,
  search,
  type Product,
} from "@/demo/lib/shop/catalogue";
import { POLICY, SHOP } from "@/demo/lib/support/company";
import { findOrder } from "@/demo/lib/support/orders";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./ShopAssistant.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const now = () => new Date().toLocaleTimeString("fr-FR");

const STEPS = 4;

/** What the assistant is doing at each stage, and who does it. */
const STAGE_DOING = [
  "comprend la question…",
  "cherche dans la boutique…",
  "applique vos règles…",
  "rédige la réponse…",
];
const STAGE_WHO = ["IA", "Code", "Code", "IA"] as const;

/** One question and what became of it. */
type Turn = {
  question: Question;
  answer: Answer;
  /** How many steps are done; the answer shows when all are. */
  done: number;
  durations: number[];
  confirmed: boolean;
};

/** A lamp, drawn: there are no photos in the demo. */
function Art({ product }: { product: Product }) {
  return (
    <svg
      className={styles.art}
      viewBox="0 0 100 80"
      fill={product.tint}
      aria-hidden="true"
    >
      {product.kind === "poser" ? (
        <>
          <path d="M37 18h26l9 26H28z" />
          <rect x="48.5" y="44" width="3" height="20" />
          <rect x="38" y="64" width="24" height="4" rx="2" />
        </>
      ) : product.kind === "suspension" ? (
        <>
          <rect x="49.25" y="0" width="1.5" height="26" />
          <circle cx="50" cy="45" r="19" />
        </>
      ) : product.kind === "applique" ? (
        <>
          <rect x="22" y="26" width="6" height="28" rx="2" />
          <rect x="28" y="35" width="50" height="10" rx="5" />
        </>
      ) : (
        <>
          <path
            d="M32 70V26a20 20 0 0 1 40 0v4"
            fill="none"
            stroke={product.tint}
            strokeWidth="2.5"
          />
          <path d="M60 30h24l-4 13H64z" />
          <rect x="20" y="70" width="24" height="4" rx="2" />
        </>
      )}
    </svg>
  );
}

function Tile({ product, dim }: { product: Product; dim?: boolean }) {
  return (
    <li className={`${styles.tile} ${dim ? styles.dim : ""}`}>
      <Art product={product} />
      <span className={styles.tileName}>{product.name}</span>
      <span className={styles.tileMeta}>{product.material}</span>
      <span className={styles.tilePrice}>{formatEuro(product.price)}</span>
    </li>
  );
}

/** The page of the shop the visitor is on. Drawn, like the rest of the shop. */
function ShopPageView({ page }: { page: ShopPage }) {
  if (page.kind === "accueil") {
    return (
      <div className={styles.content} key="accueil">
        <p className={styles.crumb}>Accueil › Luminaires</p>
        <h3 className={styles.pageTitle}>Luminaires</h3>
        <ul className={styles.grid}>
          {CATALOGUE.map((product) => (
            <Tile key={product.id} product={product} />
          ))}
        </ul>
      </div>
    );
  }

  if (page.kind === "recherche") {
    const { matches, near } = search(page.criteria);
    return (
      <div className={styles.content} key="recherche">
        <p className={styles.crumb}>Luminaires › Recherche</p>
        <h3 className={styles.pageTitle}>Votre sélection</h3>
        <ul className={styles.filters} aria-label="Filtres appliqués">
          {criteriaLabels(page.criteria).map((label) => (
            <li key={label} className={styles.filter}>
              {label}
            </li>
          ))}
        </ul>
        <ul className={styles.grid}>
          {matches.map((product) => (
            <Tile key={product.id} product={product} />
          ))}
        </ul>
        {near.length > 0 ? (
          <>
            <h4 className={styles.subTitle}>Au-dessus de votre budget</h4>
            <ul className={styles.grid}>
              {near.map((product) => (
                <Tile key={product.id} product={product} dim />
              ))}
            </ul>
          </>
        ) : null}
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

type Stage = {
  name: string;
  who: "IA" | "Code";
  explain: string;
  result?: React.ReactNode;
};

/** The four stages behind an answer, with what each produced for a turn. */
function stagesOf(turn: Turn | undefined): Stage[] {
  const understanding = turn?.question.understanding;
  return [
    {
      name: "Comprendre",
      who: "IA",
      explain:
        "Le modèle dit ce que veut le visiteur et relève ce qui compte : un numéro de commande, un budget, une matière.",
      result: understanding ? (
        <>
          {INTENT_LABELS[understanding.intent]}
          {understanding.orderNumber
            ? ` · commande ${understanding.orderNumber}`
            : understanding.criteria
              ? ` · ${criteriaLabels(understanding.criteria).join(", ").toLowerCase()}`
              : ""}{" "}
          · confiance {Math.round(understanding.confidence * 100)} %
        </>
      ) : undefined,
    },
    {
      name: "Chercher",
      who: "Code",
      explain:
        "Le code interroge votre boutique : commandes, catalogue, stocks. Le modèle n’y a pas accès directement.",
      result: turn?.answer.found,
    },
    {
      name: "Appliquer vos règles",
      who: "Code",
      explain:
        "Délais de retour, seuils, budget : vos règles, écrites une fois et appliquées à chaque fois.",
      result: turn?.answer.rule,
    },
    {
      name: "Répondre",
      who: "IA",
      explain:
        "La réponse est rédigée à partir de ces seuls éléments. Avant d’agir sur une commande, l’assistant demande.",
      result: turn
        ? turn.answer.escalated
          ? "Réponse envoyée, dossier transmis à un humain."
          : turn.answer.confirm
            ? "Réponse envoyée, confirmation demandée avant d’agir."
            : "Réponse envoyée, avec le lien vers la bonne page."
        : undefined,
    },
  ];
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
    if (window.matchMedia("(max-width: 899px)").matches) {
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

  const stages = stagesOf(last);

  return (
    <div>
      <AgentTabs current={agent.id} />

      <p className={styles.caption}>
        <span className={styles.captionRank} aria-hidden="true">
          1
        </span>
        Ce que voit votre client
        <span className={styles.captionHint}>
          Le site de la boutique, avec l’assistant ouvert
        </span>
      </p>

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

        <div className={styles.viewport}>
          <div
            ref={pageRef}
            className={styles.page}
            tabIndex={-1}
            aria-label={`Site de ${SHOP.name}, ${SHOP.fictional}`}
          >
            <div className={styles.shopBar}>
              <p className={styles.shopName}>
                {SHOP.name} <span className={ui.hint}>({SHOP.fictional})</span>
              </p>
              <p className={styles.shopNav} aria-hidden="true">
                <span>Luminaires</span>
                <span>Mon compte</span>
                <span>Panier</span>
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
                <p className={styles.widgetSub}>
                  <i aria-hidden="true" />
                  En ligne, répond tout de suite
                </p>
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
                Bonjour ! Une commande à suivre, un retour, un produit à
                trouver ? Je vous aide.
              </div>

              {turns.map((turn) => {
                const ready = turn.done >= STEPS;
                const { link, confirm: action, products } = turn.answer;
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
                          {products && products.length > 0 ? (
                            <span className={styles.picks}>
                              {products.map((product) => (
                                <span key={product.id} className={styles.pick}>
                                  <Art product={product} />
                                  <span>
                                    <span className={styles.tileName}>
                                      {product.name}
                                    </span>
                                    <br />
                                    <span className={styles.tileMeta}>
                                      {product.material} ·{" "}
                                      {formatEuro(product.price)}
                                    </span>
                                  </span>
                                </span>
                              ))}
                            </span>
                          ) : null}
                          {turn.answer.escalated ? (
                            <span className={styles.handoff}>
                              <CornerUpRight aria-hidden="true" />
                              Transmis à {SHOP.signature}
                            </span>
                          ) : null}
                          <details className={styles.how}>
                            <summary>Comment il a trouvé</summary>
                            <ol>
                              {stagesOf(turn).map((stage) => (
                                <li key={stage.name}>
                                  <span className={styles.howHead}>
                                    {stage.name}
                                    <span
                                      className={`${styles.who} ${stage.who === "IA" ? styles.whoAi : ""}`}
                                    >
                                      {stage.who}
                                    </span>
                                  </span>
                                  {stage.result}
                                </li>
                              ))}
                            </ol>
                          </details>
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
                        <span className={styles.working}>
                          <span className={styles.typing} aria-hidden="true">
                            <i />
                            <i />
                            <i />
                          </span>
                          <span
                            className={`${styles.who} ${STAGE_WHO[turn.done] === "IA" ? styles.whoAi : ""}`}
                          >
                            {STAGE_WHO[turn.done]}
                          </span>
                          {STAGE_DOING[turn.done]}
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

            <div className={styles.composer}>
              <div
                className={styles.quick}
                role="group"
                aria-label="Questions à poser"
              >
                {QUESTIONS.map((question) => (
                  <button
                    key={question.id}
                    type="button"
                    className={styles.quickBtn}
                    disabled={busy || asked.has(question.id)}
                    onClick={() => ask(question)}
                  >
                    {question.short}
                  </button>
                ))}
              </div>
              <p className={styles.input} aria-hidden="true">
                Choisissez une question ci-dessus
              </p>
            </div>
          </section>
        </div>
      </div>

      <section className={styles.behind} aria-labelledby="behind-title">
        <h2 id="behind-title" className={styles.caption}>
          <span className={styles.captionRank} aria-hidden="true">
            2
          </span>
          Ce qui se passe derrière
        </h2>
        <p className={styles.behindText}>
          {last
            ? "Votre client ne voit que la réponse. Voici les quatre étapes qui l’ont produite, et qui fait quoi : l’IA comprend et rédige, le code cherche et décide."
            : "Posez une question dans l’assistant : les quatre étapes de sa réponse s’affichent ici, avec qui fait quoi."}
        </p>

        <ol className={styles.pipeline}>
          {stages.map((stage, index) => {
            const done = last !== undefined && index < last.done;
            const running = busy && last !== undefined && index === last.done;
            return (
              <li
                key={stage.name}
                className={styles.stage}
                data-state={done ? "done" : running ? "running" : "pending"}
              >
                <div className={styles.stageHead}>
                  <span className={styles.stageRank} aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3 className={styles.stageName}>{stage.name}</h3>
                  <span
                    className={`${styles.who} ${stage.who === "IA" ? styles.whoAi : ""}`}
                  >
                    <span className={ui.srOnly}>Fait par : </span>
                    {stage.who}
                  </span>
                </div>
                <p className={styles.stageExplain}>{stage.explain}</p>
                {done && stage.result ? (
                  <p className={styles.stageResult}>{stage.result}</p>
                ) : running ? (
                  <p className={styles.stageWait}>
                    <span className={styles.spinner} aria-hidden="true" />
                    En cours…
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>

        <button type="button" className={styles.reset} onClick={reset}>
          Réinitialiser la démo
        </button>
      </section>

      <div className={styles.log}>
        <AgentLog entries={log} />
      </div>
    </div>
  );
}
