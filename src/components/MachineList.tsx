"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { setStage, useStage } from "@/universe/store";

type Item = Pick<Project, "slug" | "name" | "summary" | "category" | "role" | "tools" | "year"> & {
  machine: string;
};

/** The list and the 3D machines share one open item, so either can drive the other. */
export default function MachineList({ items }: { items: Item[] }) {
  const open = useStage((s) => s.openHotspot);
  const hover = useStage((s) => s.hoverHotspot);
  const fromList = useRef(false);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (open && !fromList.current) {
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      list.current
        ?.querySelector(`[data-machine="${open}"]`)
        ?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
    }
    fromList.current = false;
  }, [open]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStage({ openHotspot: null });
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <ul className="machines" ref={list}>
      {items.map((p) => {
        const on = open === p.machine;
        return (
          <li key={p.slug} data-machine={p.machine} data-open={on} data-hover={hover === p.machine}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`machine-${p.machine}`}
                onClick={() => {
                  fromList.current = true;
                  setStage({ openHotspot: on ? null : p.machine });
                }}
                onPointerEnter={() => setStage({ hoverHotspot: p.machine })}
                onPointerLeave={() => setStage({ hoverHotspot: null })}
              >
                <span>{p.name}</span>
                <small>{p.category}</small>
              </button>
            </h3>
            <div id={`machine-${p.machine}`} className="machine-body" hidden={!on}>
              <p>{p.summary}</p>
              <dl>
                <div>
                  <dt>My role</dt>
                  <dd>{p.role || <span className="pending-inline">Not written yet</span>}</dd>
                </div>
                {p.tools.length > 0 && (
                  <div>
                    <dt>Tools</dt>
                    <dd>{p.tools.join(", ")}</dd>
                  </div>
                )}
                {p.year && (
                  <div>
                    <dt>Year</dt>
                    <dd>{p.year}</dd>
                  </div>
                )}
              </dl>
              <Link href={`/projects/${p.slug}`} className="btn btn-main">
                View case study<span className="sr"> of {p.name}</span>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
