import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Product design work by Mojtaba Yazdanpanah: fintech, enterprise dashboards, e-commerce, platforms, education and mentored research.",
};

function Entry({ p, lead = false }: { p: Project; lead?: boolean }) {
  return (
    <li className={p.cover ? "entry has-cover" : "entry"}>
      <Link href={`/projects/${p.slug}`}>
        {p.cover && (
          <Image
            src={p.cover.src}
            alt=""
            width={1400}
            height={792}
            sizes="(min-width: 960px) 50vw, 100vw"
            preload={lead}
          />
        )}
        <span className="entry-text">
          <strong>{p.name}</strong>
          <span>{p.summary}</span>
          <small>
            {p.category}
            {p.year && `, ${p.year}`}
          </small>
        </span>
      </Link>
    </li>
  );
}

const flagship = projects.filter((p) => p.kind === "flagship");
const client = projects.filter((p) => p.kind === "client");
const mentored = projects.filter((p) => p.kind === "mentored");

export default function ProjectsPage() {
  return (
    <main id="content" className="page projects">
      <header className="page-head">
        <h1>Projects</h1>
        <p className="lead">
          Everything I can show, without the scenery. The same work also stands as machines in{" "}
          <Link href="/workshop">the Workshop</Link>.
        </p>
      </header>

      <section>
        <h2>Current and self-started</h2>
        <ul className="entries entries-text">
          {flagship.map((p) => (
            <Entry key={p.slug} p={p} />
          ))}
        </ul>
      </section>

      <section>
        <h2>Client work</h2>
        <ul className="entries entries-cover">
          {client.map((p, i) => (
            <Entry key={p.slug} p={p} lead={i === 0} />
          ))}
        </ul>
      </section>

      <section>
        <h2>Student projects I mentored</h2>
        <ul className="entries entries-text">
          {mentored.map((p) => (
            <Entry key={p.slug} p={{ ...p, cover: undefined }} />
          ))}
        </ul>
      </section>
    </main>
  );
}
