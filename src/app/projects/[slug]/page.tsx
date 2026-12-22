import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  caseStudySections,
  projectBySlug,
  projects,
  SHOW_PLACEHOLDERS,
  type SectionKey,
} from "@/content/projects";
import { parseSteps } from "@/lib/steps";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? { title: p.title, description: p.summary } : {};
}

/** What belongs in a section that has not been written yet. */
const wanted: Record<SectionKey, string> = {
  overview: "What the product is, who it is for, and when the work happened.",
  problem: "What was going wrong, and for whom.",
  goals: "What success meant, and what limited the work: time, team, technology.",
  role: "What I was responsible for, and who else was on the team.",
  research: "Who we spoke to, what we looked at, and what we learned.",
  process: "The steps from first sketch to handoff, with working files.",
  decisions: "Two or three choices that shaped the result, and the options that lost.",
  solution: "The final screens, with notes on the details that matter.",
  results: "What changed after launch. Only measured results go here.",
  lessons: "What I would do again, and what I would not.",
};

/** linked draws a line between items, for sections that describe a sequence. */
function SectionBody({ text, linked }: { text: string; linked: boolean }) {
  const { intro, steps } = parseSteps(text);
  if (steps.length === 0) return <p>{text}</p>;
  return (
    <>
      {intro && <p>{intro}</p>}
      <ol className={linked ? "steps steps-linked" : "steps"}>
        {steps.map((s, i) => (
          <li key={i}>
            {s.label && <strong>{s.label}</strong>}
            <span>{s.body}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const sections = caseStudySections.filter((s) => p.sections[s.key] || SHOW_PLACEHOLDERS);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <main id="content" className="page case">
      <p className="case-back">
        <Link href={p.kind === "mentored" ? "/academy" : "/workshop"}>
          <span aria-hidden="true">←</span> {p.kind === "mentored" ? "The Academy" : "The Workshop"}
        </Link>
        <Link href="/projects">All projects</Link>
      </p>

      <header className="case-head">
        <h1>{p.title}</h1>
        <p className="lead">{p.summary}</p>
        <dl className="case-meta">
          <div>
            <dt>Category</dt>
            <dd>{p.category}</dd>
          </div>
          {(p.role || SHOW_PLACEHOLDERS) && (
            <div>
              <dt>My role</dt>
              <dd>{p.role || <span className="pending-inline">Not written yet</span>}</dd>
            </div>
          )}
          {p.year && (
            <div>
              <dt>Year</dt>
              <dd>{p.year}</dd>
            </div>
          )}
          {p.tools.length > 0 && (
            <div>
              <dt>Tools</dt>
              <dd>{p.tools.join(", ")}</dd>
            </div>
          )}
        </dl>
        {p.links.length > 0 && (
          <p className="case-links">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            ))}
          </p>
        )}
      </header>

      {p.note && <p className="case-note">{p.note}</p>}

      {p.cover && (
        <figure className="case-cover">
          <Image
            src={p.cover.src}
            alt={p.cover.alt}
            width={1400}
            height={792}
            sizes="(min-width: 1400px) 1300px, 94vw"
            preload
          />
          <figcaption>{p.cover.caption}</figcaption>
        </figure>
      )}

      {p.stats.length > 0 && (
        <dl className="case-stats">
          {p.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="case-body">
        <nav aria-label="Sections" className="case-index">
          <ol>
            {sections.map((s) => (
              <li key={s.key} data-pending={!p.sections[s.key]}>
                <a href={`#${s.key}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="case-sections">
          {sections.map((s) => {
            const text = p.sections[s.key];
            return text ? (
              <section key={s.key} id={s.key} className={`case-section is-${s.key}`}>
                <h2>{s.title}</h2>
                <SectionBody text={text} linked={s.key === "process" || s.key === "research"} />
              </section>
            ) : (
              <section key={s.key} id={s.key} className="case-section pending">
                <h2>{s.title}</h2>
                <p>
                  <strong>Not written yet.</strong> {wanted[s.key]}
                </p>
              </section>
            );
          })}
        </div>
      </div>

      <footer className="case-next">
        <p>Next project</p>
        <Link href={`/projects/${next.slug}`}>
          <strong>{next.name}</strong>
          <span>{next.summary}</span>
        </Link>
      </footer>
    </main>
  );
}
