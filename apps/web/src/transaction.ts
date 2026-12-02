export const chainId = "qorechain-diana";
export const network = "QoreChain Diana testnet";
export const exampleHash = "F642F59F2A2FEDA2B3A61A3CF49F8B5F792D65985027997004FEBB22A6F42152";

export function normalizeHash(input: string): string | null {
  const hash = input.trim().replace(/^0x/i, "");
  return /^[a-f\d]{64}$/i.test(hash) ? hash.toUpperCase() : null;
}
