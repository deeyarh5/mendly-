import { isValidBech32 } from "@qorechain/sdk";
import { useState, type FormEvent } from "react";

import { formatQor, type IntentComparison, type NativeTransfer } from "./transaction";

function parseAmount(input: string): string | null {
  const match = /^(\d{1,72})(?:\.(\d{1,6}))?$/.exec(input.trim());
  if (!match) return null;
  const micro = BigInt(match[1] + (match[2] ?? "").padEnd(6, "0"));
  return micro > 0n ? micro.toString() : null;
}

export function TransferComparison({ transfer, comparison, onCompare }: {
  transfer: NativeTransfer;
  comparison: IntentComparison | null;
  onCompare: (result: IntentComparison | null) => void;
}): JSX.Element {
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState({ recipient: false, amount: false });

  function compare(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const inputAddress = recipient.trim();
    const address = inputAddress.toLowerCase();
    const amountUqor = parseAmount(amount);
    const validRecipient = (inputAddress === address || inputAddress === address.toUpperCase()) &&
      /^qor1[023456789acdefghjklmnpqrstuvwxyz]{38}$/.test(address) && isValidBech32(address, "qor");
    setErrors({ recipient: !validRecipient, amount: amountUqor === null });
    if (!validRecipient || amountUqor === null) {
      onCompare(null);
      return;
    }
    onCompare({
      expected: { recipient: address, amountUqor },
      recipientMatches: address === transfer.recipient,
      amountMatches: amountUqor === transfer.amountUqor,
    });
  }

  const matches = comparison?.recipientMatches && comparison.amountMatches;

  return (
    <section className="intent-check" aria-labelledby="intent-title">
      <h3 id="intent-title">Did it go where I meant?</h3>
      <p>Compare what you meant to send with the confirmed transfer. Your entries stay in this browser unless you download and share the report.</p>
      <form onSubmit={compare} noValidate>
        <label htmlFor="intent-recipient">Intended recipient</label>
        <input id="intent-recipient" autoComplete="off" autoCapitalize="none" spellCheck={false}
          placeholder="qor1…" maxLength={64} value={recipient} aria-invalid={errors.recipient}
          onChange={(event) => { setRecipient(event.target.value); onCompare(null); setErrors({ ...errors, recipient: false }); }} />
        {errors.recipient && <p className="error" role="alert">Enter a valid Diana address beginning with qor1.</p>}
        <label htmlFor="intent-amount">Intended amount (QOR)</label>
        <input id="intent-amount" inputMode="decimal" placeholder="0.000001" maxLength={79}
          value={amount} aria-invalid={errors.amount}
          onChange={(event) => { setAmount(event.target.value); onCompare(null); setErrors({ ...errors, amount: false }); }} />
        {errors.amount && <p className="error" role="alert">Enter a positive QOR amount with up to six decimal places.</p>}
        <button className="secondary" type="submit">Compare with Diana</button>
      </form>
      {comparison && (
        <div className={`intent-result ${matches ? "intent-match" : "intent-mismatch"}`} role="status">
          <strong>{matches ? "✓ Matches what you entered" : "⚠ Differs from what you entered"}</strong>
          <dl>
            <dt>Recipient · {comparison.recipientMatches ? "Matches" : "Different"}</dt>
            <dd>Expected <code>{comparison.expected.recipient}</code></dd>
            <dd>On chain <code>{transfer.recipient}</code></dd>
            <dt>Amount · {comparison.amountMatches ? "Matches" : "Different"}</dt>
            <dd>Expected {formatQor(comparison.expected.amountUqor)}</dd>
            <dd>On chain {formatQor(transfer.amountUqor)}</dd>
          </dl>
          {!matches && <p>Diana confirmed the transfer above. Double-check the recorded recipient and amount before sending again.</p>}
        </div>
      )}
    </section>
  );
}
