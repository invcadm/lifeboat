"use client";

import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { useState } from "react";
import { getSolanaProvider } from "@/lib/solana-window";

const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
);

type StampState =
  | { kind: "idle" }
  | { kind: "working"; step: string }
  | {
      kind: "done";
      signature: string;
      digest: string;
      memo: string;
      canonicalJson: string;
    }
  | { kind: "error"; message: string };

export function StampButton({ mint }: { mint: string }) {
  const [state, setState] = useState<StampState>({ kind: "idle" });

  async function stamp() {
    const provider = getSolanaProvider();
    if (!provider?.signAndSendTransaction) {
      setState({
        kind: "error",
        message: "No Solana wallet found. Install Phantom to stamp a receipt.",
      });
      return;
    }

    try {
      setState({ kind: "working", step: "Connecting…" });
      const resp = await provider.connect();
      const owner = new PublicKey(resp.publicKey.toString());

      setState({ kind: "working", step: "Hashing…" });
      const [receiptRes, prepRes] = await Promise.all([
        fetch(`/api/receipt/${encodeURIComponent(mint)}`),
        fetch("/api/memo/prepare", { cache: "no-store" }),
      ]);
      if (!receiptRes.ok) throw new Error("Could not build the receipt");
      if (!prepRes.ok) throw new Error("Could not reach Solana RPC");

      const receipt = (await receiptRes.json()) as {
        memo: string;
        digest: string;
        canonicalJson: string;
      };
      const prep = (await prepRes.json()) as { blockhash: string };

      const tx = new Transaction().add(
        new TransactionInstruction({
          keys: [{ pubkey: owner, isSigner: true, isWritable: true }],
          programId: MEMO_PROGRAM_ID,
          data: new TextEncoder().encode(receipt.memo) as unknown as Buffer,
        }),
      );
      tx.feePayer = owner;
      tx.recentBlockhash = prep.blockhash;

      setState({ kind: "working", step: "Signing…" });
      const { signature } = await provider.signAndSendTransaction(tx);

      setState({
        kind: "done",
        signature,
        digest: receipt.digest,
        memo: receipt.memo,
        canonicalJson: receipt.canonicalJson,
      });
    } catch (err) {
      setState({
        kind: "error",
        message: err instanceof Error ? err.message : "Stamping failed",
      });
    }
  }

  function downloadSnapshot() {
    if (state.kind !== "done") return;
    const blob = new Blob([state.canonicalJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifeboat-${mint.slice(0, 6)}-${state.digest.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const busy = state.kind === "working";

  return (
    <div>
      <button
        type="button"
        onClick={stamp}
        disabled={busy}
        className="group inline-flex h-10 items-center gap-3 rounded-full border border-ink pl-4 pr-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-500 hover:bg-ink hover:text-paper disabled:opacity-60"
      >
        {busy ? state.step : "Stamp onchain"}
        <span className="flex size-7 items-center justify-center rounded-full bg-ink/5 transition-all duration-500 group-hover:bg-paper/15">
          {busy ? "…" : "⛓"}
        </span>
      </button>

      {state.kind === "error" ? (
        <p className="mt-2 max-w-md font-mono text-[10px] tracking-[0.06em] text-ink">
          {state.message}
        </p>
      ) : null}

      {state.kind === "done" ? (
        <div className="mt-3 max-w-xl border border-ink bg-card px-4 py-3">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
            Receipt stamped
          </p>
          <p className="mt-1 break-all font-mono text-[11px]">
            sha256 {state.digest}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em]">
            <a
              href={`https://solscan.io/tx/${state.signature}`}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Solscan ↗
            </a>
            <a
              href={`/api/memo/verify/${state.signature}`}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Verify API ↗
            </a>
            <button
              type="button"
              onClick={downloadSnapshot}
              className="uppercase underline decoration-line underline-offset-4 hover:decoration-ink"
            >
              Snapshot ↓
            </button>
          </div>
          <p className="mt-2 break-all font-mono text-[9px] text-muted">
            {state.memo}
          </p>
        </div>
      ) : null}
    </div>
  );
}
