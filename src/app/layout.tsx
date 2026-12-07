import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { LiveClock } from "@/components/live-clock";
import { NavLinks } from "@/components/nav-links";
import { ScrollProgress } from "@/components/scroll-progress";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Lifeboat — exit capacity, not market cap",
    template: "%s · Lifeboat",
  },
  description:
    "How much USD can actually leave a Solana token before the price craters. Exit capacity across every pool, a personal wallet view and a share card.",
};

const footerLinks = [
  { href: "/", label: "Exit board" },
  { href: "/wallet", label: "Wallet" },
  { href: "/methodology", label: "Methodology" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable}`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-paper"
        >
          Skip to content
        </a>

        <div className="flex min-h-dvh flex-col">
          <header className="sticky top-0 z-40 border-b border-ink bg-paper/90 backdrop-blur-md">
            <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between px-5 lg:px-8">
              <Link href="/" className="group flex items-center gap-3">
                <span className="relative flex size-3 items-center justify-center">
                  <span className="absolute inset-0 bg-ink transition-transform duration-500 group-hover:rotate-45" />
                  <span className="relative size-1 bg-paper" />
                </span>
                <span className="font-mono text-[13px] font-semibold tracking-[0.24em]">
                  LIFEBOAT
                </span>
              </Link>

              <div className="flex items-center gap-4 sm:gap-6">
                <NavLinks />
                <span className="hidden items-center gap-2 border-l border-line pl-4 md:flex">
                  <span className="size-1.5 rounded-full bg-ink blink" />
                  <LiveClock className="text-muted" />
                </span>
              </div>
            </div>
            <ScrollProgress />
          </header>

          <main id="main" className="flex-1">
            {children}
          </main>

          <footer className="border-t border-ink bg-ink text-paper">
            <div className="mx-auto w-full max-w-[1400px] px-5 lg:px-8">
              <div className="grid gap-10 py-12 md:grid-cols-[1.2fr_1fr] md:items-start">
                <div>
                  <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.22em]">
                    <span className="size-2 bg-paper" />
                    LIFEBOAT
                  </div>
                  <p className="serif mt-6 text-3xl leading-[1.05] tracking-[-0.02em] sm:text-4xl">
                    Market cap is a rumor.
                    <br />
                    <span className="italic">Exit capacity is the truth.</span>
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    {footerLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="rounded-full border border-paper/25 px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-paper/70 transition-colors duration-500 hover:border-paper hover:text-paper"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-3 font-mono text-[9px] uppercase tracking-[0.16em] text-paper/45 md:justify-items-end md:text-right">
                  <span className="text-paper/80">Data by CoinGecko</span>
                  <span>Built on Solana</span>
                  <span>Estimates, not quotes</span>
                  <span>Not financial advice</span>
                  <span>Long Tail 2026</span>
                  <span>
                    <LiveClock />
                  </span>
                </div>
              </div>

              <div className="relative overflow-hidden border-t border-paper/20">
                <p
                  aria-hidden
                  className="translate-y-[14%] select-none whitespace-nowrap font-mono text-[clamp(4rem,15.5vw,15rem)] leading-[0.72] font-semibold tracking-[-0.07em]"
                >
                  LIFEBOAT
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
