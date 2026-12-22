"use client";

import { useState } from "react";
import { experiments, type ExperimentStatus } from "@/content/experiments";

const all: ExperimentStatus[] = ["Experimenting", "In Progress", "Completed"];
// Only offer a filter that has something behind it.
const statuses = all.filter((s) => experiments.some((e) => e.status === s));

export default function ExperimentLog() {
  const [filter, setFilter] = useState<ExperimentStatus | null>(null);
  const shown = experiments.filter((e) => !filter || e.status === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter experiments by status">
        <button type="button" aria-pressed={!filter} onClick={() => setFilter(null)}>
          All {experiments.length}
        </button>
        {statuses.map((s) => (
          <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s} {experiments.filter((e) => e.status === s).length}
          </button>
        ))}
      </div>
      <ul className="experiments">
        {shown.map((e) => (
          <li key={e.title}>
            <p className="mono">{e.category}</p>
            <h3>{e.title}</h3>
            <p>{e.body}</p>
            <p className="exp-meta">
              <span className="status" data-status={e.status}>
                {e.status}
              </span>
              <span>{e.tools.join(", ")}</span>
              {e.link && (
                <a href={e.link.href} target="_blank" rel="noopener noreferrer">
                  {e.link.label}
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
