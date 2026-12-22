import { lab } from "@/content/experiments";
import ExperimentLog from "@/components/ExperimentLog";

export default function AiLab() {
  return (
    <>
      <section className="intro">
        <p className="lead">{lab.lead}</p>
      </section>
      <section>
        <h2>On the bench</h2>
        <ExperimentLog />
      </section>
    </>
  );
}
