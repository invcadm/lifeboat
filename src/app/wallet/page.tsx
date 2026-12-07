import { WalletPanel } from "@/components/wallet-panel";

export const metadata = { title: "Wallet exit check" };

export default function WalletPage() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-5 py-12 lg:px-8 lg:py-16">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
        Personal
      </p>
      <h1 className="mt-4 max-w-2xl text-5xl font-semibold tracking-[-0.045em] sm:text-6xl">
        Your bags, by
        <span className="serif italic"> what can leave.</span>
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
        Price says what you hold. This says what you would get.
      </p>
      <div className="mt-10">
        <WalletPanel />
      </div>
    </div>
  );
}
