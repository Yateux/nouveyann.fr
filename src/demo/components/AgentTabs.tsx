"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { DemoBadge } from "@/demo/components/DemoBadge";
import {
  AGENT_LIST,
  SURFACE_LABELS,
  type AgentId,
} from "@/demo/lib/agents";
import { agentsPath } from "@/i18n/config";
import styles from "./AgentTabs.module.css";

/** From one demo to the next: three agents, three places an agent can live. */
export function AgentTabs({ current }: { current: AgentId }) {
  const row = useRef<HTMLElement>(null);

  // On a phone the row scrolls sideways: open it on the agent of the page.
  useEffect(() => {
    const element = row.current;
    const tab = element?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!element || !tab || element.scrollWidth <= element.clientWidth) return;
    element.scrollLeft =
      tab.getBoundingClientRect().left -
      element.getBoundingClientRect().left +
      element.scrollLeft -
      20;
  }, [current]);

  return (
    <>
      <nav
        ref={row}
        aria-label="Les agents de la démo"
        className={styles.agents}
      >
      {AGENT_LIST.map((agent) => (
        <Link
          key={agent.id}
          href={`${agentsPath}/${agent.slug}`}
          aria-current={agent.id === current ? "page" : undefined}
          className={styles.agentTab}
          // Changing agent keeps the reader where the demo is.
          scroll={false}
        >
          <span className={styles.agentSurface}>
            {SURFACE_LABELS[agent.surface]}
          </span>
          <span className={styles.agentName}>{agent.name}</span>
          <span className={styles.agentFor}>
            {agent.company.name} · {agent.company.activity.toLowerCase()}
          </span>
        </Link>
      ))}
      </nav>
      <DemoBadge />
    </>
  );
}
