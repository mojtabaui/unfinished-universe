"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { locationById, type LocationId } from "@/content/locations";
import { projectByMachine } from "@/content/projects";
import { memoryById } from "@/content/garden";
import { setStage, useStage } from "@/universe/store";
import type { StageMode, UniverseEngine } from "@/universe/engine";

/** The universe is only drawn on routes that show it. */
function modeOf(pathname: string): StageMode | null {
  if (pathname === "/") return { kind: "arrival" };
  if (pathname === "/map") return { kind: "map" };
  const l = locationById(pathname.slice(1));
  return l ? { kind: "world", id: l.id } : null;
}

export default function Stage() {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const engine = useRef<UniverseEngine | null>(null);
  const pending = useRef(false);
  // Invalidates a start-up that was still loading when the stage unmounted.
  const run = useRef(0);
  const mode = modeOf(pathname);
  const latest = useRef(mode);

  const status = useStage((s) => s.status);
  const hoverHotspot = useStage((s) => s.hoverHotspot);

  useEffect(() => {
    latest.current = mode;
    const html = document.documentElement;
    html.dataset.view = mode?.kind ?? "page";

    if (engine.current) {
      if (mode) engine.current.setMode(mode);
      engine.current.setActive(Boolean(mode));
      return;
    }
    if (!mode || pending.current) return;
    pending.current = true;
    const mine = ++run.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) setStage({ paused: true });
    setStage({ status: "loading" });

    void (async () => {
      try {
        const { UniverseEngine } = await import("@/universe/engine");
        if (!canvas.current || mine !== run.current) return;
        const small = window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
        const e = new UniverseEngine(canvas.current, {
          mode: latest.current ?? { kind: "map" },
          quality: small ? "low" : "high",
          reduced,
        });
        e.onPickWorld = (id: LocationId) => router.push(`/${id}`);
        e.hotspotLabel = label.current;
        engine.current = e;
        if (latest.current) e.setMode(latest.current);
        e.setActive(Boolean(latest.current));
      } catch (err) {
        console.warn("The 3D universe could not start; showing the plain version.", err);
        setStage({ status: "unavailable" });
      }
    })();
    // `mode` is derived from the pathname.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, router]);

  useEffect(() => {
    document.documentElement.dataset.stage = status;
  }, [status]);

  useEffect(
    () => () => {
      run.current++;
      engine.current?.dispose();
      engine.current = null;
      pending.current = false;
      setStage({ status: "idle", built: 0 });
    },
    [],
  );

  const project = hoverHotspot ? projectByMachine(hoverHotspot) : undefined;
  const memory = hoverHotspot ? memoryById(hoverHotspot) : undefined;

  return (
    <div className="stage" hidden={!mode || status === "unavailable"}>
      <canvas ref={canvas} aria-hidden="true" />
      <div ref={label} className="spot-label" data-on={Boolean(project || memory)} aria-hidden="true">
        <strong>{project?.name ?? memory?.title}</strong>
        <span>{project?.category ?? memory?.object}</span>
      </div>
    </div>
  );
}
