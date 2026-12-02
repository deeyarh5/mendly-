import { createClient, getTx, isValidBech32, QoreHttpError } from "@qorechain/sdk";

import { formatQor, network, normalizeHash, type IntentComparison, type NativeTransfer } from "./transaction";

const rest = import.meta.env.VITE_QORE_REST_URL;
const client = createClient({ network: "testnet", ...(rest ? { endpoints: { rest } } : {}) });

const outcomes = {
  success: ["Transaction succeeded", "Diana recorded this transaction in a block and reported a successful result.", "If your wallet still shows an old status, refresh it and compare the transaction hash."],
  failed: ["Transaction failed", "Diana recorded this transaction in a block, but execution returned an error. Mendly could not determine the exact cause from the available evidence.", "Review the execution code in Technical details and check your wallet before deciding whether to retry."],
  missing: ["Transaction not found", "Diana did not return a record for this hash. Its outcome is unknown.", "Check that you copied the full native transaction hash and selected Diana. If you just submitted it, check again shortly."],
  unavailable: ["Network unavailable", "Mendly could not reach the Diana transaction service.", "Try checking again later. Use your wallet or the explorer to check status before resubmitting."],
  incomplete: ["Incomplete transaction data", "The service did not return the block height and execution code needed to determine an outcome.", "Try the lookup again later or compare the hash in your wallet."],
  unexpected: ["Unexpected network response", "Diana returned a response Mendly could not verify against the requested hash.", "Check the hash in your wallet and try again later."],
} as const;

type Status = keyof typeof outcomes;
type Detail = [string, string];

export interface Diagnostic {
  hash: string;
  status: Status;
  title: string;
  explanation: string;
  guidance: string;
  observedAt: string;
  source: string;
  details: Detail[];
  activity?: string;
  nativeTransfer?: NativeTransfer;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

export async function diagnose(hash: string): Promise<Diagnostic> {
  const path = `/cosmos/tx/v1beta1/txs/${hash}`;
  const source = new URL(`${client.network.endpoints.rest.replace(/\/$/, "")}${path}`, location.origin).href;
  function result(status: Status, details: Detail[] = []): Diagnostic {
    const [title, explanation, guidance] = outcomes[status];
    return { hash, status, title, explanation, guidance, observedAt: new Date().toISOString(), source, details };
  }

  try {
    const response = record(await getTx(client.rest, hash));
    const tx = record(response.tx_response);
    if (typeof tx.txhash === "string" && normalizeHash(tx.txhash) !== hash) return result("unexpected");
    if (typeof tx.txhash !== "string" || typeof tx.height !== "string" || !/^[1-9]\d*$/.test(tx.height) ||
        typeof tx.code !== "number" || !Number.isSafeInteger(tx.code) || tx.code < 0) return result("incomplete");

    const details: Detail[] = [["Block height", tx.height], ["Execution code", String(tx.code)]];
    if (typeof tx.timestamp === "string" && Number.isFinite(Date.parse(tx.timestamp))) details.push(["Block time (UTC)", new Date(tx.timestamp).toISOString()]);
    if (typeof tx.gas_used === "string" && /^\d+$/.test(tx.gas_used)) details.push(["Gas used", tx.gas_used]);
    if (tx.code !== 0 && typeof tx.codespace === "string" && tx.codespace) details.push(["Execution module", tx.codespace.slice(0, 100)]);

    const body = record(record(response.tx).body);
    const messageList = list(body.messages);
    const message = record(messageList[0]);
    let activity: string | undefined;
    let nativeTransfer: NativeTransfer | undefined;
    if (messageList.length === 1 && message["@type"] === "/cosmos.bank.v1beta1.MsgSend") {
      const nativeAddress = /^qor1[023456789acdefghjklmnpqrstuvwxyz]{38}$/;
      for (const [label, value] of [["Sender", message.from_address], ["Recipient", message.to_address]] as const) {
        if (typeof value === "string" && nativeAddress.test(value)) details.push([label, value]);
      }
      const amounts = list(message.amount);
      const coin = record(amounts[0]);
      details.push(["Transaction type", "Token transfer"]);
      if (tx.code === 0) {
        activity = "This transaction transferred tokens between QoreChain addresses.";
        if (amounts.length === 1 && coin.denom === "uqor" && typeof coin.amount === "string" && /^\d{1,78}$/.test(coin.amount)) {
          const amountUqor = BigInt(coin.amount).toString();
          const amount = formatQor(amountUqor);
          if (amountUqor !== "0" && typeof message.to_address === "string" &&
              nativeAddress.test(message.to_address) && isValidBech32(message.to_address, "qor")) {
            nativeTransfer = { recipient: message.to_address, amountUqor };
          }
          details.push(["Transferred amount", amount]);
          activity = `This transaction transferred ${amount} on Diana.`;
        }
      }
    }
    const fee = list(record(record(record(response.tx).auth_info).fee).amount)
      .map(record)
      .filter((coin) => coin.denom === "uqor" && typeof coin.amount === "string" && /^\d{1,78}$/.test(coin.amount));
    if (fee.length === 1) details.push(["Recorded transaction fee", `${fee[0].amount} uqor`]);

    const layers = [...list(body.extension_options), ...list(body.non_critical_extension_options)]
      .filter((item) => record(item)["@type"] === "/qorechain.pqc.v1.PQCHybridSignature");
    const chainVerified = list(tx.events).some((item) => {
      const event = record(item);
      return event.type === "pqc_hybrid_verify" && list(event.attributes).some((attribute) => {
        const field = record(attribute);
        return field.key === "status" && field.value === "verified";
      });
    });

    if (tx.code === 0 && layers.length === 1 && chainVerified &&
        typeof record(layers[0]).pqc_signature === "string" &&
        /^[A-Za-z0-9+/]{6170}==$/.test(String(record(layers[0]).pqc_signature))) {
      details.push(["Hybrid signature", "Verified by Diana (on-chain event)"]);
    }
    return { ...result(tx.code === 0 ? "success" : "failed", details), activity, nativeTransfer };
  } catch (error) {
    if (error instanceof QoreHttpError && error.status === 404) {
      try {
        const body = record(JSON.parse(error.body ?? ""));
        if (body.code === 5 && typeof body.message === "string" &&
            body.message.toUpperCase() === `TX NOT FOUND: ${hash}`) return result("missing");
      } catch {
        return result("unexpected");
      }
      return result("unexpected");
    }
    if (error instanceof SyntaxError) return result("unexpected");
    if (error instanceof QoreHttpError && error.status < 500 && error.status !== 429) return result("unexpected");
    return result("unavailable");
  }
}

export function exportReport(report: Diagnostic, comparison: IntentComparison | null): void {
  const contents = {
    transactionHash: report.hash,
    generatedAt: new Date().toISOString(),
    observedAt: report.observedAt,
    observedStatus: report.title,
    network,
    dataSource: report.source,
    verifiedDetails: Object.fromEntries(report.details),
    explanation: report.explanation,
    activity: report.activity,
    nextStep: report.guidance,
    reportSignature: "Unsigned",
    ...(comparison && report.nativeTransfer ? { intentComparison: { ...comparison, observed: report.nativeTransfer } } : {}),
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(contents, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `mendly-${report.hash.slice(0, 12)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
