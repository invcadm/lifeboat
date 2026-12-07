"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Exit board" },
  { href: "/wallet", label: "Wallet" },
  { href: "/methodology", label: "Methodology" },
];

/** Link row only; the owning element supplies the nav landmark. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <div className="flex items-center gap-1">
      {links.map((link) => {
        const active =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-300 ${
              active
                ? "bg-ink text-paper"
                : "text-muted hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
