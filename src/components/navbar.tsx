"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/start-here", label: "Start Here" },
  { href: "/research-areas", label: "Research Areas" },
  { href: "/pathways", label: "Pathways" },
  { href: "/open-questions", label: "Open Questions" },
  { href: "/events", label: "Events" },
  { href: "/field-map", label: "Field Map" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/20 backdrop-blur-md">
      <nav className="grid h-16 grid-cols-2 items-center">
        <div />

        {/* Desktop nav — lives in the right half so the leftmost link sits
            flush with the 50% viewport line where the hero animation begins. */}
        <ul className="hidden items-center gap-6 pl-8 pr-6 lg:flex lg:gap-8 lg:pl-8 lg:pr-12">
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`text-sm text-[#0c7dfb] transition-opacity hover:opacity-70 ${
                  pathname === href ? "font-semibold" : ""
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile toggle */}
        <button
          className="justify-self-end pr-6 text-[#0c7dfb] lg:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            viewBox="0 0 24 24"
          >
            {menuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 9h16.5m-16.5 6.75h16.5"
              />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <ul className="border-t border-border bg-white px-6 py-4 lg:hidden">
          {links.map(({ href, label }) => (
            <li key={href} className="py-2">
              <Link
                href={href}
                onClick={() => setMenuOpen(false)}
                className={`text-sm transition-colors hover:text-accent ${
                  pathname === href
                    ? "text-foreground font-medium"
                    : "text-muted"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
