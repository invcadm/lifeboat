import { WalletPanel } from "@/components/wallet-panel";

export const metadata = { title: "Wallet exit check" };

export default function WalletPage() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-10 lg:px-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
        Personal view
      </p>
      <h1 className="mt-3 max-w-3xl text-5xl font-semibold tracking-[-0.05em] sm:text-6xl">
        Your bags, ranked by
        <span className="serif italic"> what can actually leave.</span>
      </h1>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
        Market price says what your portfolio is worth. This says what you would
        get if you tried to sell it.
      </p>
      <div className="mt-10">
        <WalletPanel />
      </div>
    </div>
  );
}
