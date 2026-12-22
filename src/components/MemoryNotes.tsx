"use client";

import { memories, memoryById } from "@/content/garden";
import { setStage, useStage } from "@/universe/store";

export default function MemoryNotes() {
  const open = useStage((s) => s.openHotspot);
  const hover = useStage((s) => s.hoverHotspot);
  const shown = memoryById(open ?? hover ?? "") ?? memories[0];

  return (
    <section className="memory">
      <div className="memory-note" aria-live="polite">
        <p className="mono">{shown.object}</p>
        <h2>{shown.title}</h2>
        <p>{shown.note}</p>
      </div>
      <ul className="memory-index" aria-label="Things in the garden">
        {memories.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              aria-pressed={open === m.id}
              onClick={() => setStage({ openHotspot: open === m.id ? null : m.id })}
              onPointerEnter={() => setStage({ hoverHotspot: m.id })}
              onPointerLeave={() => setStage({ hoverHotspot: null })}
            >
              {m.object}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
