"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { coordinates, locations } from "@/content/locations";
import { sendStage, setStage, useStage, worldLabels } from "@/universe/store";
import MotionToggle from "./MotionToggle";

export default function MapView() {
  const hover = useStage((s) => s.hoverWorld);
  const status = useStage((s) => s.status);
  const built = useStage((s) => s.built);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = list.current?.querySelectorAll<HTMLElement>("[data-world]") ?? [];
    els.forEach((el) => worldLabels.set(el.dataset.world!, el));
    return () => worldLabels.clear();
  }, []);

  // Arrow keys turn the map, plus and minus zoom, so it does not need a mouse.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowLeft") sendStage("turn-left");
      else if (e.key === "ArrowRight") sendStage("turn-right");
      else if (e.key === "+" || e.key === "=") sendStage("zoom-in");
      else if (e.key === "-") sendStage("zoom-out");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <main id="content" className="map">
      <h1 className="map-title">Six worlds. Pick one.</h1>
      <ul className="map-labels" ref={list}>
        {locations.map((l) => (
          <li key={l.id} data-world={l.id} data-on={hover === l.id}>
            <Link
              href={`/${l.id}`}
              onPointerEnter={() => setStage({ hoverWorld: l.id })}
              onPointerLeave={() => setStage({ hoverWorld: null })}
              onFocus={() => setStage({ hoverWorld: l.id })}
              onBlur={() => setStage({ hoverWorld: null })}
            >
              <span className="map-name">{l.name}</span>
              <span className="map-cat">{l.category}</span>
              <span className="map-more">
                {l.blurb}
                <span className="mono">{coordinates(l)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="map-foot">
        <p className="mono" role="status">
          {status === "loading" ? `Drawing the map, ${built} of 6` : "Drag to turn, scroll or pinch to zoom"}
        </p>
        <div className="map-controls">
          <button type="button" onClick={() => sendStage("zoom-out")} aria-label="Zoom out">
            <span aria-hidden="true">−</span>
          </button>
          <button type="button" onClick={() => sendStage("zoom-in")} aria-label="Zoom in">
            <span aria-hidden="true">+</span>
          </button>
          <button type="button" className="mono" onClick={() => sendStage("reset")}>
            Reset
          </button>
          <MotionToggle />
        </div>
      </div>
    </main>
  );
}
