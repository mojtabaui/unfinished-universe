"use client";

import { setStage, useStage } from "@/universe/store";

export default function MotionToggle() {
  const paused = useStage((s) => s.paused);
  const status = useStage((s) => s.status);
  if (status === "unavailable") return null;
  return (
    <button type="button" className="motion-toggle mono" onClick={() => setStage({ paused: !paused })}>
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
