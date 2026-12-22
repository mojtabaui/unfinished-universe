import Link from "next/link";
import ArrivalScroll from "@/components/ArrivalScroll";
import MotionToggle from "@/components/MotionToggle";

export default function ArrivalPage() {
  return (
    <main id="content" className="arrival">
      <ArrivalScroll />
      <div className="arrival-copy">
        <p className="mono arrival-eyebrow">A LITTLE WORLD BY MOJTABA YAZDANPANAH</p>
        <h1>
          THE <span className="unfinished">
            UNFINI<i>SHED</i>
          </span>{" "}
          UNIVERSE
        </h1>
        <p className="arrival-lead">Somewhere between curiosity and creation.</p>
        <p className="arrival-sub">Nothing here is ever really finished.</p>
        <div className="arrival-actions">
          <Link href="/map" className="btn btn-main">
            ENTER THE UNIVERSE <span aria-hidden="true">→</span>
          </Link>
          <Link href="/projects" className="btn btn-quiet">
            VIEW SELECTED PROJECTS
          </Link>
        </div>
      </div>
      <div className="arrival-foot">
        <p className="mono">Scroll or swipe up to enter</p>
        <MotionToggle />
      </div>
    </main>
  );
}
