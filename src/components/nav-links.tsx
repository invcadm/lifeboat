"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Exit board" },
  { href: "/wallet", label: "Wallet" },
  { href: "/methodology", label: "Methodology" },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] sm:gap-6">
      {links.map((link) => {
        const active =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`relative py-1 transition-colors duration-300 ${
              active ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {link.label}
            <span
              className={`absolute -bottom-0.5 left-0 h-px bg-ink transition-all duration-500 ${
                active ? "w-full" : "w-0"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}
