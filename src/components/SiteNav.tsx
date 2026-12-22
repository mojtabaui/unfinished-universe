"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { locations } from "@/content/locations";
import { profile } from "@/content/profile";

export default function SiteNav() {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const [openOn, setOpenOn] = useState<string | null>(null);
  // Tied to the path, so following a link closes the menu.
  const open = openOn === pathname;
  const root = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", away);
    };
  }, [open]);

  const current = (href: string) => (pathname === href ? ("page" as const) : undefined);

  return (
    <header className="site-nav" ref={root}>
      <Link href="/" className="nav-name">
        {profile.name}
      </Link>
      <nav aria-label="Main">
        <Link href="/projects" aria-current={pathname.startsWith("/projects") ? "page" : undefined}>
          Projects
        </Link>
        <a href={profile.resume} download className="nav-wide">
          Résumé
        </a>
        <Link href="/next-frontier" className="nav-wide" aria-current={current("/next-frontier")}>
          Contact
        </Link>
        <button
          ref={button}
          type="button"
          aria-expanded={open}
          aria-controls="world-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? "Close" : "Worlds"}
        </button>
      </nav>
      <div id="world-menu" className="world-menu" hidden={!open}>
        <ol>
          {locations.map((l) => (
            <li key={l.id}>
              <Link href={`/${l.id}`} aria-current={current(`/${l.id}`)}>
                <span className="mono">{l.no}</span>
                <span>{l.name}</span>
                <small>{l.category}</small>
              </Link>
            </li>
          ))}
        </ol>
        <p>
          <Link href="/map" aria-current={current("/map")}>
            See the whole map
          </Link>
          <a href={profile.resume} download className="nav-narrow">
            Download résumé
          </a>
        </p>
      </div>
    </header>
  );
}
