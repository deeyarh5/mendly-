# Mendly

Mendly explains native QoreChain Diana testnet transactions in plain English. Paste a hash to see the observed status, on-chain evidence, and what to do next. You can download an unsigned JSON diagnostic report.

[Open Mendly](https://mendly-alpha.vercel.app/) and choose **Try a real testnet example** to see a live lookup. No wallet is needed for lookup.

## Run locally

Use Node.js 20 or newer.

```sh
cd apps/web
npm ci
npm run dev
```

Run `npm run build` from `apps/web` for a production build. See [web setup and implementation notes](apps/web/README.md) for the official scaffold command and configuration.

## Verify Mendly’s testnet demo

1. Open [Mendly](https://mendly-alpha.vercel.app/) and paste the hash below.
2. Select **Check transaction**. The result should say **Transaction succeeded**.
3. Expand **Technical details** and look for **Hybrid signature → Verified by Diana (on-chain event)**.
4. Select **Download report** to save an unsigned snapshot of the evidence and guidance.

| Evidence | Value |
| --- | --- |
| Network | QoreChain Diana testnet (`qorechain-diana`) |
| Transaction hash | `576CD3619BC6033BE05735C2DED545F438A4357972CEA48ACEBBB71312F14721` |
| Testnet address | `qor1qhmwpq68zmtzudd72l8e68vhp4cwjvda8cqs0n` |
| Block | `11135056` |
| Execution code | `0` |
| Transaction | QoreX-approved self-transfer of 1 uqor, with memo `Mendly Diana testnet demo` |
| Hybrid signature | The transaction contains a hybrid signature extension, and Diana emitted `pqc_hybrid_verify` with status `verified`. |

[Read the original transaction response from Diana](https://api-testnet.qore.host/cosmos/tx/v1beta1/txs/576CD3619BC6033BE05735C2DED545F438A4357972CEA48ACEBBB71312F14721).

The homepage's **Try a real testnet example** button loads a separate transaction from the official QoreChain documentation. Use the hash above to reproduce Mendly's own demo.

## Credits and licence

Built with the official QoreChain starter, QoreChain SDK, QoreX types, React and Vite. See [MIT licence](LICENSE).
