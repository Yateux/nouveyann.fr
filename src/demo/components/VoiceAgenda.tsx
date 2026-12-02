"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Mic, Quote, Volume2 } from "lucide-react";
import { AgentLog } from "@/demo/components/AgentLog";
import { AgentTabs } from "@/demo/components/AgentTabs";
import { Trace, type TraceStep } from "@/demo/components/Trace";
import { simulatedDuration } from "@/demo/lib/agent";
import {
  apply,
  COMMANDS,
  dayName,
  formatTime,
  propose,
  VOICE_INTENT_LABELS,
  type Command,
  type Proposal,
} from "@/demo/lib/agenda/assistant";
import {
  APPOINTMENTS,
  HOURS,
  PRACTICE,
  WEEK,
  type Appointment,
} from "@/demo/lib/agenda/data";
import { AGENTS } from "@/demo/lib/agents";
import type { LogEntry } from "@/demo/lib/workspace";
import styles from "./VoiceAgenda.module.css";
import ui from "./ui.module.css";

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const now = () => new Date().toLocaleTimeString("fr-FR");

const STEPS = 4;
const SLOTS = (HOURS.close - HOURS.open) / HOURS.step;
const rowOf = (minutes: number) => (minutes - HOURS.open) / HOURS.step + 1;

const dayNumber = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

type Shown = Appointment & { state?: "changed" | "ghost" | "doomed" };

/** One spoken request and where it stands. */
type Exchange = {
  command: Command;
  proposal: Proposal;
  listening: boolean;
  done: number;
  durations: number[];
  /** What was finally done, once the user has answered. */
  outcome: { text: string; quiet?: boolean } | null;
};

/** The week of the practice, with what the voice just changed or proposes. */
function Week({ shown, focus }: { shown: Shown[]; focus: string | null }) {
  return (
    <div
      className={styles.scroll}
      tabIndex={0}
      role="region"
      aria-label="Agenda de la semaine"
    >
      <div className={styles.week}>
        <span />
        {WEEK.map((day) => (
          <h3
            key={day}
            className={styles.dayHead}
            data-focus={day === focus ? "" : undefined}
          >
            {dayName(day)}
            <span>{dayNumber.format(new Date(`${day}T00:00:00Z`))}</span>
          </h3>
        ))}

        <div className={styles.hours} aria-hidden="true">
          {Array.from({ length: SLOTS }, (_, index) => (
            <span key={index} className={styles.hour}>
              {index % 2 === 0
                ? formatTime(HOURS.open + index * HOURS.step)
                : ""}
            </span>
          ))}
        </div>

        {WEEK.map((day) => (
          <ol
            key={day}
            className={styles.day}
            data-focus={day === focus ? "" : undefined}
            aria-label={dayName(day)}
          >
            <li
              className={styles.lunch}
              aria-hidden="true"
              style={{
                gridRow: `${rowOf(HOURS.lunchStart)} / ${rowOf(HOURS.lunchEnd)}`,
              }}
            />
            {shown
              .filter((appointment) => appointment.day === day)
              .map((appointment) => (
                <li
                  key={`${appointment.id}-${appointment.state ?? ""}`}
                  className={styles.appt}
                  data-state={appointment.state}
                  style={{
                    gridRow: `${rowOf(appointment.start)} / span ${appointment.duration / HOURS.step}`,
                  }}
                >
                  <b>
                    {appointment.state === "ghost" ? (
                      <span className={ui.srOnly}>Proposé : </span>
                    ) : appointment.state === "doomed" ? (
                      <span className={ui.srOnly}>À annuler : </span>
                    ) : appointment.state === "changed" ? (
                      <span className={ui.srOnly}>Modifié : </span>
                    ) : null}
                    {formatTime(appointment.start)} · {appointment.who}
                  </b>
                  {appointment.duration > HOURS.step ? (
                    <span>{appointment.what}</span>
                  ) : null}
                </li>
              ))}
          </ol>
        ))}
      </div>
    </div>
  );
}

/** A diary driven by voice: say it, see what the agent found, confirm. */
export function VoiceAgenda() {
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [changed, setChanged] = useState<string[]>([]);
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [used, setUsed] = useState<string[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  const generation = useRef(0);

  useEffect(
    () => () => {
      generation.current++;
    },
    [],
  );

  const agent = AGENTS.agenda;
  const ready = exchange !== null && exchange.done >= STEPS;
  const busy = exchange !== null && !ready;
  const pending = ready && exchange.outcome === null;
  const proposal = ready ? exchange.proposal : null;

  const record = (
    command: Command,
    entry: Omit<LogEntry, "id" | "agent" | "subject" | "time">,
  ) =>
    setLog((entries) => [
      ...entries,
      {
        ...entry,
        id: entries.length + 1,
        time: now(),
        agent: agent.name,
        subject: command.text,
      },
    ]);

  async function say(command: Command) {
    const mine = generation.current;
    const result = propose(command.heard, appointments);
    setUsed((ids) => [...ids, command.id]);
    setChanged([]);
    setExchange({
      command,
      proposal: result,
      listening: true,
      done: 0,
      durations: [],
      outcome: null,
    });

    await wait(1300);
    if (generation.current !== mine) return;
    setExchange((current) => current && { ...current, listening: false });

    const labels = [
      { label: "Transcription", detail: undefined },
      {
        label: "Compréhension",
        detail: `${VOICE_INTENT_LABELS[command.heard.intent].toLowerCase()}, confiance ${Math.round(command.heard.confidence * 100)} %`,
      },
      { label: "Recherche dans l’agenda", detail: result.found },
      { label: "Proposition", detail: undefined },
    ];

    for (let index = 0; index < STEPS; index++) {
      const duration = simulatedDuration(command.id, index);
      await wait(duration);
      if (generation.current !== mine) return;
      setExchange(
        (current) =>
          current && {
            ...current,
            done: index + 1,
            durations: [...current.durations, duration],
            // Reading the diary changes nothing: there is nothing to confirm.
            outcome:
              index === STEPS - 1 &&
              (result.kind === "read" || result.kind === "none")
                ? { text: "Lecture seule : rien n’a été modifié.", quiet: true }
                : current.outcome,
          },
      );
      record(command, { ...labels[index]!, duration });
    }
  }

  function accept(choice?: Appointment) {
    if (!exchange) return;
    const result = apply(appointments, exchange.proposal, choice);
    setAppointments(result.appointments);
    setChanged(result.changed);
    const text =
      exchange.proposal.kind === "cancel"
        ? `${exchange.proposal.list.length} rendez-vous annulés, ${exchange.proposal.list.length} SMS préparés pour les patients (simulé).`
        : exchange.proposal.kind === "move"
          ? `${exchange.proposal.to.who} est déplacé à ${dayName(exchange.proposal.to.day)}, ${formatTime(exchange.proposal.to.start)} (simulé).`
          : choice
            ? `${choice.who} est noté ${dayName(choice.day)} à ${formatTime(choice.start)} (simulé).`
            : "";
    setExchange({ ...exchange, outcome: { text } });
    record(exchange.command, {
      label: `Confirmé à l’écran : ${text}`,
      duration: null,
    });
  }

  function decline() {
    if (!exchange) return;
    setExchange({
      ...exchange,
      outcome: { text: "Rien n’a été modifié.", quiet: true },
    });
    record(exchange.command, {
      label: "Refusé à l’écran : rien n’a été modifié",
      duration: null,
    });
  }

  function reset() {
    generation.current++;
    setAppointments(APPOINTMENTS);
    setChanged([]);
    setExchange(null);
    setUsed([]);
    setLog([]);
  }

  // What the diary shows: what is written, plus what is only proposed.
  const doomed =
    pending && proposal?.kind === "cancel"
      ? new Set(proposal.list.map((a) => a.id))
      : new Set<string>();
  const shown: Shown[] = [
    ...appointments.map((appointment) => ({
      ...appointment,
      state: doomed.has(appointment.id)
        ? ("doomed" as const)
        : changed.includes(appointment.id)
          ? ("changed" as const)
          : pending &&
              proposal?.kind === "move" &&
              proposal.from.id === appointment.id
            ? ("doomed" as const)
            : undefined,
    })),
    ...(pending && proposal?.kind === "slots"
      ? proposal.options.map((option) => ({
          ...option,
          state: "ghost" as const,
        }))
      : []),
    ...(pending && proposal?.kind === "move"
      ? [{ ...proposal.to, id: "ghost-move", state: "ghost" as const }]
      : []),
  ];
  const focus = proposal?.kind === "read" ? proposal.day : null;

  const heard = exchange?.command.heard;
  const steps: TraceStep[] = [
    {
      label: "Transcription",
      who: "IA",
      explain: "La voix devient du texte. Rien n’est encore compris.",
      detail: exchange ? `« ${exchange.command.text} »` : undefined,
    },
    {
      label: "Compréhension",
      who: "IA",
      explain:
        "Le modèle range la phrase en champs : quoi faire, pour qui, quel jour, quelle durée.",
      detail: heard ? (
        <>
          {VOICE_INTENT_LABELS[heard.intent]}
          {heard.who ? ` · ${heard.who}` : ""} ·{" "}
          {heard.days.length > 1
            ? `du ${dayName(heard.days[0]!)} au ${dayName(heard.days[heard.days.length - 1]!)}`
            : dayName(heard.days[0]!)}
          {heard.toDay ? ` → ${dayName(heard.toDay)}` : ""}
          {heard.duration ? ` · ${heard.duration} min` : ""} · confiance{" "}
          {Math.round(heard.confidence * 100)} %
        </>
      ) : undefined,
    },
    {
      label: "Recherche dans l’agenda",
      who: "Code",
      explain:
        "Le code lit votre agenda et calcule : créneaux libres, horaires, pause de midi. Le modèle ne choisit aucune heure.",
      detail: exchange?.proposal.found,
    },
    {
      label: "Proposition",
      who: "IA",
      explain:
        "L’agent répond à voix haute et propose. Il n’écrit dans l’agenda qu’après votre accord.",
      detail: ready ? "Réponse lue à voix haute, proposition affichée." : undefined,
    },
  ];

  return (
    <div>
      <AgentTabs current={agent.id} />

      <div className={styles.stage}>
        <section className={styles.voice} aria-labelledby="voice-title">
          <div className={styles.mic}>
            <span
              className={styles.micButton}
              data-on={exchange?.listening ? "" : undefined}
              aria-hidden="true"
            >
              <Mic />
            </span>
            <div>
              <h2 id="voice-title" className={styles.micTitle}>
                Assistant du cabinet
              </h2>
              {exchange?.listening ? (
                <>
                  <p className={styles.micState}>Écoute…</p>
                  <span className={styles.wave} aria-hidden="true">
                    {Array.from({ length: 14 }, (_, index) => (
                      <i key={index} />
                    ))}
                  </span>
                </>
              ) : (
                <p className={styles.micState}>
                  Le micro est simulé : choisissez une phrase à dire.
                </p>
              )}
            </div>
          </div>

          <div className={styles.say}>
            <p className={styles.sayLabel}>Dites par exemple</p>
            {COMMANDS.map((command) => (
              <button
                key={command.id}
                type="button"
                className={styles.phrase}
                disabled={busy || pending || used.includes(command.id)}
                onClick={() => say(command)}
              >
                <Quote aria-hidden="true" />
                {command.text}
              </button>
            ))}
          </div>

          <p className={ui.srOnly} role="status" aria-live="polite">
            {exchange?.listening
              ? "L’agent écoute."
              : ready
                ? exchange.proposal.say
                : ""}
          </p>

          {exchange && !exchange.listening ? (
            <div className={styles.exchange}>
              <p className={styles.heard}>« {exchange.command.text} »</p>

              {ready && proposal ? (
                <div className={styles.reply}>
                  <Volume2 aria-hidden="true" />
                  <div>
                    <p>{proposal.say}</p>

                    {pending && proposal.kind === "slots" ? (
                      <div className={styles.choices}>
                        {proposal.options.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            className={styles.choice}
                            onClick={() => accept(option)}
                          >
                            {dayName(option.day)} à {formatTime(option.start)}
                          </button>
                        ))}
                        <button
                          type="button"
                          className={styles.choice}
                          onClick={decline}
                        >
                          Aucun
                        </button>
                      </div>
                    ) : null}

                    {pending &&
                    (proposal.kind === "move" || proposal.kind === "cancel") ? (
                      <div className={styles.choices}>
                        <button
                          type="button"
                          className={`${styles.choice} ${styles.choiceSolid}`}
                          onClick={() => accept()}
                        >
                          {proposal.kind === "cancel"
                            ? `Annuler ces ${proposal.list.length} rendez-vous`
                            : "Confirmer le déplacement"}
                        </button>
                        <button
                          type="button"
                          className={styles.choice}
                          onClick={decline}
                        >
                          Ne rien changer
                        </button>
                      </div>
                    ) : null}

                    {exchange.outcome ? (
                      <p
                        className={`${styles.outcome} ${exchange.outcome.quiet ? styles.outcomeQuiet : ""}`}
                      >
                        {exchange.outcome.quiet ? null : (
                          <Check aria-hidden="true" />
                        )}
                        {exchange.outcome.text}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
              <p className={styles.sayLabel}>Sous le capot</p>
              <Trace
                steps={steps}
                done={exchange.done}
                running={busy}
                durations={exchange.durations}
              />
            </div>
          ) : null}

          <button type="button" className={styles.reset} onClick={reset}>
            Réinitialiser la démo
          </button>
        </section>

        <section className={styles.diary} aria-labelledby="diary-title">
          <div className={styles.diaryHead}>
            <h2 id="diary-title" className={styles.diaryName}>
              {PRACTICE.name} ({PRACTICE.fictional})
            </h2>
            <p className={styles.diaryWeek}>
              {PRACTICE.activity} · semaine du 11 au 15 janvier 2027
            </p>
          </div>
          <Week shown={shown} focus={focus} />
          <p className={styles.legend}>
            <span>
              <i aria-hidden="true" />
              Rendez-vous
            </span>
            <span>
              <i aria-hidden="true" data-state="ghost" />
              Proposé, pas encore écrit
            </span>
            <span>
              <i aria-hidden="true" data-state="changed" />
              Modifié à l’instant
            </span>
          </p>
        </section>
      </div>

      <div className={styles.log}>
        <AgentLog entries={log} />
      </div>
    </div>
  );
}
