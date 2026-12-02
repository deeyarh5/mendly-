# Mendly

Mendly explains native QoreChain Diana testnet transactions in plain English. Paste a hash to see the observed status, on-chain evidence, and what to do next. You can download an unsigned JSON diagnostic report.

[Open Mendly](https://mendly-diana.omowumiolujoka.chatgpt.site) and choose **Try a real testnet example** to see a live lookup. No wallet is needed for lookup.

## Run locally

Use Node.js 20 or newer.

```sh
cd apps/web
npm ci
npm run dev
```

Run `npm run build` from `apps/web` for a production build. See [web setup and implementation notes](apps/web/README.md) for the official scaffold command and configuration.

## Testnet evidence

The public example uses Diana transaction `F642F59F2A2FEDA2B3A61A3CF49F8B5F792D65985027997004FEBB22A6F42152` from the official QoreChain documentation. The chain reported block `8972405`, execution code `0`, and a verified hybrid-signature event. This example was broadcast independently of Mendly. Mendly's own QoreX demo transaction awaits a funded Diana wallet and its owner's approval.

## Credits and licence

Built with the official QoreChain starter, QoreChain SDK, QoreX types, React and Vite. See [MIT licence](LICENSE).
