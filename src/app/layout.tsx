import type { Metadata } from "next";
import Link from "next/link";
import {
  IBM_Plex_Mono,
  Instrument_Sans,
  Instrument_Serif,
} from "next/font/google";
import { CommandPalette } from "@/components/command-palette";
import { FooterBoat } from "@/components/footer-boat";
import { IntroSketch } from "@/components/intro-sketch";
import { NavLinks } from "@/components/nav-links";
import { ScrollProgress } from "@/components/scroll-progress";
import "./globals.css";

const ui = Instrument_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
});

const data = IBM_Plex_Mono({
  variable: "--font-data",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const editorial = Instrument_Serif({
  variable: "--font-editorial",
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
    "How much USD can leave a Solana token before the price craters. Exit capacity across every pool.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${ui.variable} ${data.variable} ${editorial.variable}`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-paper"
        >
          Skip to content
        </a>

        <ScrollProgress />
        <IntroSketch />

        <div className="flex min-h-dvh flex-col">
          <header className="pointer-events-none sticky top-0 z-40 px-4 pt-4 sm:px-6">
            <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-2">
              <Link
                href="/"
                className="nav-pill pointer-events-auto group flex h-11 items-center gap-3 px-4"
              >
                <span className="relative flex size-2.5 items-center justify-center">
                  <span className="absolute inset-0 rounded-[3px] bg-ink transition-transform duration-500 group-hover:rotate-45" />
                  <span className="relative size-1 rounded-[1px] bg-paper" />
                </span>
                <span className="font-mono text-[11px] font-medium tracking-[0.22em]">
                  LIFEBOAT
                </span>
              </Link>

              <nav
                aria-label="Main"
                className="nav-pill pointer-events-auto hidden h-11 items-center px-1.5 lg:flex"
              >
                <NavLinks />
              </nav>

              <div className="nav-pill pointer-events-auto flex h-11 items-center gap-1 pl-1 pr-1.5">
                <CommandPalette />
                <Link
                  href="/wallet"
                  className="flex h-8 items-center rounded-full bg-ink px-3.5 font-mono text-[10px] uppercase tracking-[0.1em] text-paper transition-transform duration-300 active:scale-[0.97]"
                >
                  Wallet
                </Link>
              </div>
            </div>

            <nav
              aria-label="Sections"
              className="nav-pill pointer-events-auto mx-auto mt-2 flex h-9 w-max items-center px-2 lg:hidden"
            >
              <NavLinks />
            </nav>
          </header>

          <main id="main" className="flex-1">
            {children}
          </main>

          <footer className="mt-24">
            <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-8">
              <FooterBoat />
              <div className="flex flex-col justify-between gap-8 py-10 md:flex-row md:items-end">
                <div>
                  <p className="serif text-2xl leading-[1.1] tracking-[-0.01em] sm:text-3xl">
                    Market cap is a rumor.
                  </p>
                  <p className="serif text-2xl italic leading-[1.1] tracking-[-0.01em] sm:text-3xl">
                    Exit capacity is the truth.
                  </p>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Data by CoinGecko · Built on Solana
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
