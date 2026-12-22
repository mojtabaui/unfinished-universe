import { garden } from "@/content/garden";
import MemoryNotes from "@/components/MemoryNotes";

export default function MemoryGarden() {
  return (
    <>
      <section className="intro">
        <p className="lead">
          {garden.lead} {garden.hint}
        </p>
      </section>
      <MemoryNotes />
    </>
  );
}
