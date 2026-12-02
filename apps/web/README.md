# Mendly web starter

This Vite, React and TypeScript app was generated with the [official QoreChain starter](https://docs.qorechain.io/sdk/reference/cli/).

From the project root, the scaffold command was:

```sh
npx --yes create-qorechain-dapp@0.14.0 apps/web --template fullstack-web --network testnet --package-manager npm --yes --no-install
```

From `apps/web`, run `npm ci`, `npm run dev` and `npm run build`. Node.js 20 or newer is required by the starter. The default development port is 5173.

## Check a transaction

Paste a native Diana transaction hash and choose **Check transaction**. For a live sample, choose **Try a real testnet example**. This uses transaction `F642F59F2A2FEDA2B3A61A3CF49F8B5F792D65985027997004FEBB22A6F42152` from the [official QoreChain MCP documentation](https://docs.qorechain.io/developer-tools/mcp/). It is a public example from QoreChain. Open **Technical details** to see the returned evidence, or **Download report** for an unsigned JSON snapshot.

Mendly uses `getTx(client.rest, hash)` with the SDK's Diana REST preset. It reports confirmation only when the response includes a matching hash, positive block height and execution code. A matching Diana not-found response leaves the outcome unknown. The hybrid verification label is based on the chain event and signature extension, as described in the [Hybrid Inspector tutorial](https://docs.qorechain.io/build-before-qday/workshop-1/apps/hybrid-inspector/).

## QoreX demo

Open **QoreX wallet**, connect a dedicated QoreX account on Diana and fund it with the [testnet faucet](https://dashboard.qorechain.io/faucet). **Send testnet demo** prepares a 1 uqor self-transfer on Diana. Approve it in QoreX and record the hash and the on-chain evidence Mendly returns. The public sample is independent of this step. [Official QoreX integration guide](https://docs.qorechain.io/qorex/dapp-integration/)

The footer also contains the Phase 1 network tools for block and balance reads. See `.env.example` for optional endpoint overrides. Vite's `/lcd` proxy is available in development and in Vite preview. Static hosting should use the public SDK REST preset or provide its own proxy.

For a Cloud runtime that uses an outbound proxy, run this from `apps/web` on Node 24:

```sh
NODE_USE_ENV_PROXY=1 VITE_QORE_REST_URL=/lcd QORE_REST_PROXY_TARGET=https://api-testnet.qore.host npm run dev -- --host 0.0.0.0 --port 3000 --strictPort
```
