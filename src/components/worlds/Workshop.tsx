import Link from "next/link";
import { drawerProjects, machineProjects } from "@/content/projects";
import MachineList from "@/components/MachineList";

export default function Workshop() {
  return (
    <>
      <section className="intro">
        <p className="lead">
          Nine machines stand on this floor, and each one is a project. Click a machine, or open it from the list.
        </p>
      </section>
      <section>
        <h2>On the floor</h2>
        <MachineList
          items={machineProjects.map(({ slug, machine, name, summary, category, role, tools, year }) => ({
            slug,
            machine: machine!,
            name,
            summary,
            category,
            role,
            tools,
            year,
          }))}
        />
      </section>
      <section>
        <h2>In the drawer</h2>
        <ul className="plain-list">
          {drawerProjects.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>{p.name}</Link>
              <span>{p.summary}</span>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/projects">See every project on one page</Link>
        </p>
      </section>
    </>
  );
}
