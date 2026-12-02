import { useEffect, useState } from "react";
import { getQorexNative } from "@qorechain/qorex-types";
import { chainId, normalizeHash } from "./transaction";

export function Wallet({ onBroadcast, disabled }: { onBroadcast: (hash: string) => void; disabled: boolean }): JSX.Element {
  const [address, setAddress] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    function clearAccount(): void {
      setAddress("");
    }
    window.addEventListener("qorex_keystorechange", clearAccount);
    return () => window.removeEventListener("qorex_keystorechange", clearAccount);
  }, []);

  async function connect(): Promise<void> {
    setNotice("");
    const provider = getQorexNative();
    if (!provider) {
      setNotice("Open Mendly in a browser with QoreX installed, or in the QoreX in-app browser.");
      return;
    }
    setBusy(true);
    try {
      await provider.enable(chainId);
      const key = await provider.getKey(chainId);
      if (!/^qor1[023456789acdefghjklmnpqrstuvwxyz]{38}$/.test(key.bech32Address)) throw new Error();
      setAddress(key.bech32Address);
    } catch {
      setNotice("Connection did not complete. Select Diana testnet in QoreX, unlock the wallet, and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function sendDemo(): Promise<void> {
    const provider = getQorexNative();
    if (!provider || typeof provider.signAndBroadcast !== "function" || !address) return;
    setBusy(true);
    setNotice("");
    try {
      const { bank, qorechainRegistry } = await import("@qorechain/sdk");
      if ((await provider.getKey(chainId)).bech32Address !== address) {
        setAddress("");
        setNotice("The active wallet account changed. Connect again.");
        return;
      }
      const message = bank.send({ fromAddress: address, toAddress: address, amount: [{ amount: "1", denom: "uqor" }] });
      const response = await provider.signAndBroadcast({
        chainId,
        messages: [{ typeUrl: message.typeUrl, value: Array.from(qorechainRegistry().encode(message)) }],
        memo: "Mendly Diana testnet demo",
      });
      const hash = typeof response.txHash === "string" ? normalizeHash(response.txHash) : null;
      if (hash) onBroadcast(hash);
      else setNotice("QoreX did not return a transaction hash. Check wallet activity before retrying.");
    } catch {
      setNotice("QoreX did not return a transaction hash. Check wallet activity and your Diana test QOR balance before retrying.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="wallet" id="wallet">
      <summary>QoreX wallet <span>Optional</span></summary>
      <div className="wallet-body">
        {address ? (
          <>
            <p><strong>Diana address</strong><br /><code>{address}</code></p>
            <p>Send 1 uqor to this same address on Diana. QoreX shows the testnet fee and asks for approval.</p>
            <div className="wallet-actions">
              <button type="button" className="secondary" disabled={busy || disabled} onClick={sendDemo}>{busy ? "Waiting for QoreX…" : "Send testnet demo"}</button>
              <button type="button" className="secondary" disabled={busy} onClick={() => { setAddress(""); setNotice(""); }}>Disconnect</button>
            </div>
            <p>Need test QOR? <a href="https://dashboard.qorechain.io/faucet" target="_blank" rel="noreferrer">Open the Diana faucet</a>.</p>
          </>
        ) : (
          <>
            <p>Connect to run a wallet-approved hybrid-signing demo on Diana. Hash lookup is available to everyone.</p>
            <button type="button" className="secondary" disabled={busy} onClick={connect}>{busy ? "Waiting for QoreX…" : "Connect QoreX"}</button>
          </>
        )}
        {notice && <p role="status">{notice} <a href="https://docs.qorechain.io/qorex/browser-extension/" target="_blank" rel="noreferrer">QoreX setup</a></p>}
      </div>
    </details>
  );
}
