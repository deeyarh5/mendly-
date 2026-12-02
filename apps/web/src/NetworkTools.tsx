import { useMemo, useState } from "react";

import { createClient, getLatestBlock, type QoreChainClient } from "@qorechain/sdk";

const REST_URL = import.meta.env.VITE_QORE_REST_URL;

interface Balance {
  denom: string;
  amount: string;
}

export function NetworkTools(): JSX.Element {
  // One client for the app's lifetime.
  const client: QoreChainClient = useMemo(
    () =>
      createClient({
        network: "testnet",
        ...(REST_URL ? { endpoints: { rest: REST_URL } } : {}),
      }),
    [],
  );

  const [address, setAddress] = useState("");
  const [balances, setBalances] = useState<Balance[] | null>(null);
  const [latestBlock, setLatestBlock] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadBalance(): Promise<void> {
    setError(null);
    setBalances(null);
    if (!address.trim()) {
      setError("Enter an address first.");
      return;
    }
    setLoading(true);
    try {
      const res = await client.rest.getAllBalances(address.trim());
      setBalances(res.balances as Balance[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  async function loadLatestBlock(): Promise<void> {
    setError(null);
    setLatestBlock(null);
    setLoading(true);
    try {
      const response = await getLatestBlock(client.rest);
      const header = response.block?.header;
      if (header?.chain_id !== client.network.chainId ||
          typeof header?.height !== "string" || !/^[1-9][0-9]*$/.test(header.height)) {
        throw new Error("The testnet returned incomplete or unexpected block data.");
      }
      setLatestBlock(header.height);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="network-tools">
      <section style={{ marginTop: "1.5rem" }}>
        <h2>Native balance</h2>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="qor1…"
            style={{ flex: 1, minWidth: 0, padding: "0.5rem" }}
            aria-label="QoreChain address"
          />
          <button onClick={loadBalance} disabled={loading}>
            Get balance
          </button>
        </div>
        {balances && (
          <ul>
            {balances.length === 0 && <li>(no balances)</li>}
            {balances.map((b) => (
              <li key={b.denom}>
                {b.amount} {b.denom}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ marginTop: "1.5rem" }}>
        <h2>Diana testnet</h2>
        <button onClick={loadLatestBlock} disabled={loading}>
          Read latest block
        </button>
        {latestBlock && <p role="status">Latest block: {latestBlock}</p>}
      </section>

      {error && (
        <p style={{ color: "#b00020", marginTop: "1rem" }} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
