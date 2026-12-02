# Mendly development rules

- Preserve the official QoreChain scaffold under `apps/web`. Verify APIs against official docs and installed versions. Keep credentials and local environment files private.
- Work in order: starter, real QoreX connection and faucet, confirmed hybrid-signed Diana transaction, lookup investigation, interface, diagnostics, reports, deployment and submission. Verify each milestone before claiming it. Record files, checks, evidence, blockers and the next action in `PROGRESS.md`.
- Focus on QoreChain Diana native transactions. Keep public lookup usable without a wallet. Use the approved palette and lowercase mendly wordmark. The approved logo asset is pending.
- Validate hashes and network responses. Distinguish confirmed success, confirmed failure, evidence of pending, not found, invalid input, unavailable network and incomplete or unexpected data. Missing data alone proves neither failure nor pending. Explain only what the evidence supports.
- Keep signing in QoreX and require user approval. Never request, collect, store or expose wallet secrets. Never use real funds. Save only public testnet evidence and keep environment files out of Git.
- Report the time, network, source and observed transaction facts. Mark signature claims as verified only after successful cryptographic verification. Do not offer recovery or reversal.
