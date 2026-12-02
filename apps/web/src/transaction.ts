export const chainId = "qorechain-diana";
export const network = "QoreChain Diana testnet";
export const exampleHash = "576CD3619BC6033BE05735C2DED545F438A4357972CEA48ACEBBB71312F14721";

export function normalizeHash(input: string): string | null {
  const hash = input.trim().replace(/^0x/i, "");
  return /^[a-f\d]{64}$/i.test(hash) ? hash.toUpperCase() : null;
}

export interface NativeTransfer {
  recipient: string;
  amountUqor: string;
}

export interface IntentComparison {
  expected: NativeTransfer;
  recipientMatches: boolean;
  amountMatches: boolean;
}

export function formatQor(amountUqor: string): string {
  const digits = amountUqor.padStart(7, "0");
  const fraction = digits.slice(-6).replace(/0+$/, "");
  return `${digits.slice(0, -6)}${fraction ? "." + fraction : ""} QOR`;
}
