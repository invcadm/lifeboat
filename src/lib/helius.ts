import { asObject } from "./json";

function rpcErrorMessage(error: unknown): string {
  if (typeof error === "string" && error) return error;
  if (error && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return "Solana RPC error";
}

export async function solanaRpc<T>(method: string, params: unknown[]): Promise<T> {
  const url = process.env.HELIUS_RPC_URL;
  if (!url) throw new Error("HELIUS_RPC_URL is not configured");

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (err) {
    const name =
      err && typeof err === "object" ? (err as { name?: string }).name : undefined;
    if (name === "TimeoutError" || name === "AbortError") {
      throw new Error(`Solana RPC ${method} timed out`);
    }
    throw err;
  }
  if (!res.ok) throw new Error(`Solana RPC HTTP ${res.status}`);

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new Error(`Solana RPC ${method}: response was not valid JSON`);
  }

  const body = asObject(json);
  if (body.error !== undefined) throw new Error(rpcErrorMessage(body.error));
  if (body.result === undefined) {
    throw new Error(`Solana RPC ${method}: empty result`);
  }
  return body.result as T;
}
