import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Wallet } from "./Wallet";
import { exampleHash, network, normalizeHash, type IntentComparison } from "./transaction";
import type { Diagnostic } from "./diagnostic";
import "./app.css";

const TransferComparison = lazy(async () => ({ default: (await import("./TransferComparison")).TransferComparison }));
const NetworkTools = lazy(async () => ({ default: (await import("./NetworkTools")).NetworkTools }));

const steps = [
  { icon: "#", title: "Paste a hash", body: "Copy the transaction hash from your wallet or the QoreChain explorer." },
  { icon: "◎", title: "Understand the outcome", body: "Read the status and what the available on-chain data tells you." },
  { icon: "→", title: "Know what to do next", body: "Find practical next steps and keep a diagnostic report for your records." },
];

export function App(): JSX.Element {
  const [hash, setHash] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [report, setReport] = useState<Diagnostic | null>(null);
  const [comparison, setComparison] = useState<IntentComparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [walletHash, setWalletHash] = useState<string | null>(null);
  const activeLookup = useRef(false);
  const reportPane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ((report || loadError) && window.matchMedia("(max-width: 700px)").matches) {
      reportPane.current?.scrollIntoView({ block: "start" });
    }
  }, [report, loadError]);

  const networkPanel = useRef<HTMLDetailsElement>(null);
  const [networkOpen, setNetworkOpen] = useState(false);

  async function runLookup(input: string): Promise<void> {
    if (activeLookup.current) return;
    const normalized = normalizeHash(input);
    setInvalid(!normalized);
    setReport(null);
    setComparison(null);
    setLoadError(false);
    if (!normalized) return;
    setHash(normalized);
    activeLookup.current = true;
    setLoading(true);
    try {
      const { diagnose } = await import("./diagnostic");
      setReport(await diagnose(normalized));
    } catch {
      setLoadError(true);
    } finally {
      activeLookup.current = false;
      setLoading(false);
    }
  }

  function checkHash(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    void runLookup(hash);
  }

  return (
    <>
      <header className="site-header page-width">
        <a className="wordmark" href="#" aria-label="Mendly home"><img src="/mendly-mark.svg" alt="" />mendly</a>
        <nav aria-label="Main navigation">
          <a className="nav-help" href="#how-it-works">How it works</a>
          <a className="nav-network" href="#network" onClick={() => { if (networkPanel.current) networkPanel.current.open = true; }}><span className="network-dot" /> Diana testnet</a>
        </nav>
      </header>

      <main className="page-width">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-art" aria-hidden="true"><img src="/mendly-mark.svg" alt="" /></div>
          <div className="hero-content">
            <p className="eyebrow"><span className="hero-line" /> QORECHAIN TRANSACTION CHECKER</p>
            <h1 id="hero-title">What happened to<br /><em>your transaction?</em></h1>
            <p className="hero-copy">Check the outcome on QoreChain Diana and get a clear next step.</p>
          </div>
        </section>

        <div className="workspace-grid">
        <section id="checker" className="checker" aria-labelledby="checker-title">
          <div className="checker-copy">
            <h2 id="checker-title">Check a transaction</h2>
            <p>Paste the hash from your wallet or the explorer.</p>

          </div>
          <form onSubmit={checkHash} noValidate>
            <label htmlFor="tx-hash">Transaction hash</label>
            <div className="form-row">
              <div className="input-wrap">
                <span aria-hidden="true">#</span>
                <input
                  id="tx-hash"
                  value={hash}
                  onChange={(event) => { setHash(event.target.value); setInvalid(false); setReport(null); setComparison(null); setLoadError(false); }}
                  placeholder="Paste your transaction hash"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  readOnly={loading}
                  aria-invalid={invalid}
                  aria-describedby="hash-feedback"
                />
              </div>
              <button className="primary" type="submit" disabled={loading}>{loading ? "Checking Diana…" : "Check transaction"} <span aria-hidden="true">→</span></button>
            </div>
            <p id="hash-feedback" className={invalid ? "field-help error" : "field-help"} aria-live="polite">
              {invalid ? "Enter a hash with 64 hexadecimal characters." :
                "Use a native QoreChain Diana transaction hash."}
            </p>
          </form>
          <button className="text-button" type="button" onClick={() => void runLookup(exampleHash)} disabled={loading}>Try a real testnet example</button>
        </section>

        <div className="report-pane" ref={reportPane}>
        {!loading && !loadError && !report && !invalid && (
          <section className="result result-empty" aria-labelledby="empty-title">
            <span className="empty-icon" aria-hidden="true">≡</span>
            <h2 id="empty-title">Transaction report</h2>
            <p>Check a hash to see the outcome, on-chain details, and a downloadable report.</p>
          </section>
        )}
        {!loading && invalid && (
          <section className="result result-empty" aria-labelledby="invalid-title">
            <h2 id="invalid-title">Check the hash format</h2>
            <p>Copy the full transaction hash from your wallet or the explorer and try again.</p>
          </section>
        )}
        {loading && <p className="result" role="status">Checking the transaction on Diana…</p>}
        {loadError && <p className="result error" role="alert">Mendly could not start the lookup. Refresh the page and try again.</p>}
        {report && (
          <section className={`result result-${report.status}`} aria-labelledby="result-title">
            <div className="result-head">
              <div role="status">
                <p className="result-label"><span aria-hidden="true">{report.status === "success" ? "✓" : "!"}</span> {network}</p>
                <h2 id="result-title">{report.title}</h2>
                <p>{report.explanation}</p>
                {report.activity && <p className="activity">{report.activity}</p>}
              </div>
              <button className="secondary" type="button" onClick={async () => (await import("./diagnostic")).exportReport(report, comparison)}>Download report</button>
            </div>
            <div className="next-step"><strong>What to do next</strong><p>{report.guidance}</p></div>
            {report.nativeTransfer && (
              <Suspense fallback={<p role="status">Loading transfer comparison…</p>}>
                <TransferComparison transfer={report.nativeTransfer} comparison={comparison} onCompare={setComparison} />
              </Suspense>
            )}
            <details>
              <summary>Technical details</summary>
              <dl>
                <dt>Transaction hash</dt><dd><code>{report.hash}</code></dd>
                <dt>Observed at (UTC)</dt><dd>{report.observedAt}</dd>
                <dt>Data source</dt><dd><a href={report.source} target="_blank" rel="noreferrer">Diana transaction response</a></dd>
                {report.details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
            </details>
            {report.hash === exampleHash && <p className="field-help">This is Mendly’s verified QoreX demo transaction.</p>}
          </section>
        )}

        </div>
        </div>

        <Wallet disabled={loading} onBroadcast={(txHash) => {
          if (activeLookup.current) {
            setWalletHash(txHash);
          } else {
            void runLookup(txHash);
          }
        }} />
        {walletHash && (
          <div className="result" role="status">
            <p>QoreX returned a demo hash. Check it when the current lookup finishes.</p>
            <button className="secondary" type="button" disabled={loading} onClick={() => { void runLookup(walletHash); setWalletHash(null); }}>Check demo transaction</button>
          </div>
        )}

        <section id="how-it-works" className="how" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <div className="steps">
            {steps.map((step) => (
              <article key={step.title}>
                <span className="step-icon" aria-hidden="true">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer page-width">
        <details id="network" ref={networkPanel} onToggle={(event) => setNetworkOpen(event.currentTarget.open)}>
          <summary>QoreChain Diana testnet</summary>
          {networkOpen && <Suspense fallback={<p role="status">Loading network tools…</p>}><NetworkTools /></Suspense>}
        </details>
        <a className="wordmark" href="#" aria-label="Mendly home"><img src="/mendly-mark.svg" alt="" />mendly</a>
      </footer>
    </>
  );
}
