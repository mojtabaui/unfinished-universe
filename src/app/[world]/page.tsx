import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { coordinates, locationById, locations, type LocationId } from "@/content/locations";
import MotionToggle from "@/components/MotionToggle";
import Observatory from "@/components/worlds/Observatory";
import Workshop from "@/components/worlds/Workshop";
import Academy from "@/components/worlds/Academy";
import AiLab from "@/components/worlds/AiLab";
import MemoryGarden from "@/components/worlds/MemoryGarden";
import NextFrontier from "@/components/worlds/NextFrontier";

const pages: Record<LocationId, () => React.ReactNode> = {
  observatory: Observatory,
  workshop: Workshop,
  academy: Academy,
  "ai-lab": AiLab,
  "memory-garden": MemoryGarden,
  "next-frontier": NextFrontier,
};

type Props = { params: Promise<{ world: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locations.map((l) => ({ world: l.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = locationById((await params).world);
  return l ? { title: `${l.category}: ${l.name}`, description: l.blurb } : {};
}

export default async function WorldPage({ params }: Props) {
  const l = locationById((await params).world);
  if (!l) notFound();
  const Body = pages[l.id];
  const next = locations[(locations.indexOf(l) + 1) % locations.length];

  return (
    <main id="content" className={`world world-${l.id}`}>
      <div className="world-tools">
        <Link href="/map" className="back">
          <span aria-hidden="true">←</span> Back to the map
        </Link>
        <MotionToggle />
      </div>
      <article className="panel">
        <header className="panel-head">
          <p className="mono">{coordinates(l)}</p>
          <h1>{l.name}</h1>
          <p className="panel-cat">{l.category}</p>
        </header>
        <Body />
        <footer className="panel-next">
          <p>Next world</p>
          <Link href={`/${next.id}`}>
            <strong>{next.name}</strong>
            <span>{next.blurb}</span>
          </Link>
        </footer>
      </article>
    </main>
  );
}
