import Link from "next/link";
import { academy } from "@/content/academy";
import { mentoredProjects } from "@/content/projects";

export default function Academy() {
  return (
    <>
      <section className="intro">
        <p className="lead">{academy.lead}</p>
        {academy.story.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <p>
          <a href="https://mojtabaui.ir" target="_blank" rel="noopener noreferrer">
            Visit Melina Design School (in Persian)
          </a>
        </p>
      </section>

      <section>
        <ul className="figures">
          {academy.achievements.map((a) => (
            <li key={a.label}>
              <strong>{a.value}</strong>
              <span>{a.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Years of teaching</h2>
        <ol className="track track-lit">
          {academy.timeline.map((e) => (
            <li key={e.title}>
              <p className="mono">{e.year}</p>
              <h3>{e.title}</h3>
              <p>{e.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Programmes and workshops</h2>
        <dl className="skills">
          {academy.programmes.map((p) => (
            <div key={p.name}>
              <dt>{p.slug ? <Link href={`/projects/${p.slug}`}>{p.name}</Link> : p.name}</dt>
              <dd>{p.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>What students leave with</h2>
        <ul className="notes">
          {academy.practices.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Student projects I mentored</h2>
        <ul className="plain-list">
          {mentoredProjects.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>{p.name}</Link>
              <span>{p.summary}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
