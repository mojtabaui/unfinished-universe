import Link from "next/link";

export default function NotFound() {
  return (
    <main id="content" className="page lost">
      <h1>This part of the universe has not been built.</h1>
      <p className="lead">The address does not lead anywhere yet.</p>
      <p className="arrival-actions">
        <Link href="/map" className="btn btn-main">
          Go to the map
        </Link>
        <Link href="/projects" className="btn btn-quiet">
          See the projects
        </Link>
      </p>
    </main>
  );
}
