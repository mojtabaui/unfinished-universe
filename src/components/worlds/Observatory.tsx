import { profile } from "@/content/profile";

export default function Observatory() {
  return (
    <>
      <section className="intro">
        <h2>{profile.name}</h2>
        <p className="role">{profile.role}</p>
        {profile.intro.map((p) => (
          <p key={p} className="lead">
            {p}
          </p>
        ))}
        <a href={profile.resume} download className="btn btn-main">
          Download my résumé (PDF)
        </a>
      </section>

      <section>
        <h2>The story so far</h2>
        {profile.journey.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>

      <section>
        <h2>How I work</h2>
        <dl className="beliefs">
          {profile.philosophy.map((b) => (
            <div key={b.title}>
              <dt>{b.title}</dt>
              <dd>{b.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>What I can do</h2>
        <dl className="skills">
          {profile.skills.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Experience</h2>
        <ol className="track">
          {profile.timeline.map((e) => (
            <li key={e.org + e.period}>
              <p className="mono">{e.period}</p>
              <h3>
                {e.role}, {e.org}
              </h3>
              <p>{e.note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Education</h2>
        <ol className="track">
          {profile.education.map((e) => (
            <li key={e.degree}>
              <p className="mono">{e.period}</p>
              <h3>{e.degree}</h3>
              <p>
                {e.org}. {e.note}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
