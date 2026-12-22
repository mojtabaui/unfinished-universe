"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** On the arrival screen, scrolling down or swiping up enters the map. */
export default function ArrivalScroll() {
  const router = useRouter();

  useEffect(() => {
    let gone = false;
    let startY: number | null = null;
    const atEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    const enter = () => {
      if (gone) return;
      gone = true;
      router.push("/map");
    };
    const wheel = (e: WheelEvent) => {
      if (e.deltaY > 24 && atEnd()) enter();
    };
    const down = (e: TouchEvent) => {
      startY = atEnd() ? e.touches[0].clientY : null;
    };
    const up = (e: TouchEvent) => {
      if (startY !== null && startY - e.changedTouches[0].clientY > 70) enter();
    };
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", down, { passive: true });
    window.addEventListener("touchend", up, { passive: true });
    router.prefetch("/map");
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchend", up);
    };
  }, [router]);

  return null;
}
