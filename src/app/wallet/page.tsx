import { WalletPanel } from "@/components/wallet-panel";

export const metadata = { title: "Wallet exit check" };

export default function WalletPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Personal view
      </p>
      <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.035em]">
        Your bags, ranked by what can actually leave.
      </h1>
      <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
        Market price says what your portfolio is worth. This says what you would
        get if you tried to sell it.
      </p>
      <div className="mt-8">
        <WalletPanel />
      </div>
    </div>
  );
}
