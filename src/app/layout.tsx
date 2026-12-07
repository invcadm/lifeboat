import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { CommandPalette } from "@/components/command-palette";
import { FooterBoat } from "@/components/footer-boat";
import { IntroSketch } from "@/components/intro-sketch";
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
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-paper"
        >
          Skip to content
        </a>

        <ScrollProgress />
        <IntroSketch />

        <div className="flex min-h-dvh flex-col">
          {/* Detached pill nav: three islands, not one glued bar. */}
          <header className="pointer-events-none sticky top-0 z-40 px-4 pt-3 sm:px-6 sm:pt-4">
            <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-2">
              <Link
                href="/"
                className="nav-pill pointer-events-auto group flex h-12 items-center gap-3 px-4"
              >
                <span className="relative flex size-3 items-center justify-center">
                  <span className="absolute inset-0 bg-ink transition-transform duration-500 group-hover:rotate-45" />
                  <span className="relative size-1 bg-paper" />
                </span>
                <span className="font-mono text-[12px] font-semibold tracking-[0.22em]">
                  LIFEBOAT
                </span>
              </Link>

              <nav
                aria-label="Main"
                className="nav-pill pointer-events-auto hidden h-12 items-center px-1.5 md:flex"
              >
                <NavLinks />
              </nav>

              <div className="nav-pill pointer-events-auto flex h-12 items-center gap-1 px-1.5">
                <CommandPalette />
                <Link
                  href="/wallet"
                  className="flex h-9 items-center rounded-full bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-transform duration-300 active:scale-[0.97]"
                >
                  Wallet
                </Link>
              </div>
            </div>

            <nav
              aria-label="Mobile"
              className="nav-pill pointer-events-auto mx-auto mt-2 flex h-10 w-max items-center px-3 md:hidden"
            >
              <NavLinks />
            </nav>
          </header>

          <main id="main" className="flex-1">
            {children}
          </main>

          <footer className="mt-20">
            <div className="mx-auto w-full max-w-[1400px] px-5 lg:px-8">
              <FooterBoat />
              <div className="flex flex-col justify-between gap-6 py-10 md:flex-row md:items-end">
                <div>
                  <p className="serif text-3xl leading-none tracking-[-0.02em]">
                    Market cap is a rumor.
                  </p>
                  <p className="serif text-3xl italic leading-none tracking-[-0.02em]">
                    Exit capacity is the truth.
                  </p>
                </div>
                <div className="flex flex-col items-start gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted md:items-end">
                  <span>Lifeboat · Long Tail hackathon</span>
                  <span>Data by CoinGecko · Built on Solana</span>
                  <span>Estimates, not quotes · Not financial advice</span>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
