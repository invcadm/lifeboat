import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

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
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
            <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
              <Link
                href="/"
                className="flex items-center gap-2.5 font-mono text-sm font-semibold tracking-[0.18em]"
              >
                <span className="inline-block size-2 rounded-full bg-signal" />
                LIFEBOAT
              </Link>
              <nav className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                <Link href="/" className="transition-colors hover:text-ink">
                  Exit board
                </Link>
                <Link href="/wallet" className="transition-colors hover:text-ink">
                  Wallet
                </Link>
                <Link
                  href="/methodology"
                  className="transition-colors hover:text-ink"
                >
                  Methodology
                </Link>
                <a
                  href="https://www.coingecko.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hidden transition-colors hover:text-ink sm:inline"
                >
                  Data by CoinGecko
                </a>
              </nav>
            </div>
          </header>

          <main className="flex-1">{children}</main>

          <footer className="border-t border-line">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 font-mono text-[11px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>Lifeboat · Long Tail hackathon</p>
              <p>
                Data by CoinGecko · Built on Solana
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
