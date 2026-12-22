import { contact, frontier, profile } from "@/content/profile";

export default function NextFrontier() {
  return (
    <>
      <section className="intro">
        <p className="lead">{frontier.lead}</p>
        {frontier.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section>
        <dl className="beliefs">
          {frontier.questions.map((q) => (
            <div key={q.no}>
              <dt>{q.title}</dt>
              <dd>{q.body}</dd>
            </div>
          ))}
        </dl>
        <p>{frontier.status}</p>
      </section>

      <section>
        <h2>Open to</h2>
        <ul className="notes">
          {frontier.openTo.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>

      <section className="signal">
        <h2>Send a signal</h2>
        <ul>
          {contact.links.map((l) => (
            <li key={l.label}>
              <a
                href={l.href}
                {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span>{l.label}</span>
                <strong>{l.value}</strong>
              </a>
            </li>
          ))}
        </ul>
        <a href={profile.resume} download className="btn btn-quiet">
          Download my résumé (PDF)
        </a>
      </section>
    </>
  );
}
