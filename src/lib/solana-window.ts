import type { Transaction } from "@solana/web3.js";

export interface SolanaWalletProvider {
  connect(): Promise<{ publicKey: { toString(): string } }>;
  disconnect?(): Promise<void>;
  publicKey?: { toString(): string } | null;
  signAndSendTransaction?(tx: Transaction): Promise<{ signature: string }>;
}

declare global {
  interface Window {
    phantom?: { solana?: SolanaWalletProvider };
    solana?: SolanaWalletProvider;
  }
}

export function getSolanaProvider(): SolanaWalletProvider | undefined {
  if (typeof window === "undefined") return undefined;
  return window.phantom?.solana ?? window.solana;
}
