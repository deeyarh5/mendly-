<p align="center"><img src="apps/web/public/mendly-mark.svg" width="92" alt="Mendly logo"></p>

# Mendly

**A transaction troubleshooter for QoreChain Diana.** Check a hash, understand the result, and see whether the confirmed transfer matched what you meant to send.

[Open Mendly](https://mendly-alpha.vercel.app/) · [Verify the demo transaction](#verify-the-qorex-demo) · [Run locally](#run-locally)

## What Mendly does

- **Explain the outcome.** Read the live Diana record and translate confirmed success, execution failure, and lookup errors into plain English with a next step.
- **Compare intent with the chain.** For a confirmed, single native QOR transfer, compare the recipient and amount you entered with the actual transfer. A successful transfer can still differ from what you intended.
- **Save evidence.** Download an unsigned JSON report with the observed outcome, chain details, guidance, and any comparison you ran. The comparison inputs are processed locally in the browser.
- **Connect QoreX when you need it.** Public lookup works without a wallet. The optional QoreX demo prepares a Diana self-transfer for the wallet owner to review and approve.

![Mendly showing a successful Diana transaction with a different recipient and amount than the user expected](docs/transfer-comparison.png)

## How it works

```mermaid
flowchart TD
    User["Paste a transaction hash"] --> Lookup["Mendly validates the hash"]
    Lookup -->|Valid hash| Diana["QoreChain SDK queries Diana REST"]
    Lookup -->|Invalid hash| InputError["Show input guidance"]
    Diana --> Result["Explain the observed outcome and show the evidence"]
    Result -->|Confirmed single native QOR transfer| Compare["Compare intended recipient and amount in the browser"]
    Result --> Report["Download an unsigned JSON report"]
    Compare -->|Include comparison| Report
    Wallet["Optional QoreX-approved testnet demo"] -->|Transaction hash| Lookup
```

QoreX handles signing for the optional demo. Public lookups and transfer comparisons run without a wallet connection.

## Try the comparison

1. Open the live app and select **Try a real testnet example**.
2. Under **Did it go where I meant?**, enter `qor1qhmwpq68zmtzudd72l8e68vhp4cwjvda8cqs0n` as the intended recipient and `0.000001` as the intended amount in QOR.
3. Select **Compare with Diana**. Both fields match. Change the expected amount to `0.000002` and compare again. The transaction still succeeded, and the comparison now explains the amount mismatch.
4. Select **Download report** to save both the expected and observed values.

## Verify the QoreX demo

| Evidence | Value |
| --- | --- |
| Network | QoreChain Diana testnet (`qorechain-diana`) |
| Transaction hash | `576CD3619BC6033BE05735C2DED545F438A4357972CEA48ACEBBB71312F14721` |
| Sender and recipient | `qor1qhmwpq68zmtzudd72l8e68vhp4cwjvda8cqs0n` |
| Amount | 1 uqor (0.000001 QOR) |
| Block and execution code | `11135056` and `0` |
| Hybrid verification | Diana emitted `pqc_hybrid_verify` with status `verified`. |

Select **Try a real testnet example**, expand **Technical details**, and look for **Hybrid signature → Verified by Diana (on-chain event)**. [Original Diana response](https://api-testnet.qore.host/cosmos/tx/v1beta1/txs/576CD3619BC6033BE05735C2DED545F438A4357972CEA48ACEBBB71312F14721)

## Run locally

Use Node.js 20 or newer.

```sh
cd apps/web
npm ci
npm run dev
npm run build
```

Vite serves the app on port 5173 by default. The Vercel project builds from `apps/web` with output in `dist`. [Scaffold and configuration details](apps/web/README.md)

| Source | Responsibility |
| --- | --- |
| `apps/web/src/diagnostic.ts` | QoreChain SDK lookup, response validation, explanations, and report export |
| `apps/web/src/TransferComparison.tsx` | Local recipient and amount comparison using exact integer micro-QOR values |
| `apps/web/src/Wallet.tsx` | Optional QoreX connection and wallet-approved testnet demo |

## Scope and credits

Mendly supports native Diana transaction lookup. A missing hash leaves the outcome unknown. The comparison is available when the chain confirms exactly one native QOR send with a valid recipient and amount. Exported reports are unsigned. The hybrid verification label reports Diana’s verdict for the transaction.

Built with the official QoreChain starter, QoreChain SDK, QoreX types, React, TypeScript, and Vite. [MIT licence](LICENSE)
