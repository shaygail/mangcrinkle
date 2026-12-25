import type { StorefrontCopy } from "@/data/storefront-copy";
import { fallbackStorefrontCopy } from "@/data/storefront-copy";
import type { OrderSummary } from "@/types";

export function bankDetailLines(copy: StorefrontCopy) {
  return (
    [
      ["Account name", copy.bankAccountName],
      ["Bank", copy.bankName],
      ["Account number", copy.bankAccountNumber],
    ] as const
  )
    .map(([label, value]) => ({ label, value: value.trim() }))
    .filter((line) => line.value);
}

export function hasBankDetails(copy: StorefrontCopy) {
  return bankDetailLines(copy).length > 0;
}

export function isBankTransfer(notes?: string) {
  return /bank transfer/i.test(notes ?? "");
}

export function isCardPayment(notes?: string) {
  return /(?:^|·\s*)card\b/i.test(notes ?? "") || /paid by card/i.test(notes ?? "");
}

export function fillCustomerEmail(template: string, order: OrderSummary) {
  const total = `$${order.subtotal.toFixed(2)}`;
  return template
    .replaceAll("{name}", order.customer.name)
    .replaceAll("{orderId}", order.orderId)
    .replaceAll("{total}", total);
}

export function customerEmailSubject(copy: StorefrontCopy, order: OrderSummary) {
  const template =
    copy.customerEmailSubject.trim() || fallbackStorefrontCopy.customerEmailSubject;
  return fillCustomerEmail(template, order);
}

function pickupFromNotes(notes?: string) {
  return notes?.match(/Pickup:\s*([^·\n]+)/)?.[1]?.trim() ?? "";
}

/** The plain-text email the customer receives after placing an order. */
export function formatCustomerEmail(order: OrderSummary, copy: StorefrontCopy) {
  const message = fillCustomerEmail(
    copy.customerEmailBody.trim() || fallbackStorefrontCopy.customerEmailBody,
    order
  );
  const parts = [message.trim(), "", "Your order"];
  for (const line of order.lines) {
    parts.push(`${line.quantity} × ${line.name} — $${line.lineTotal.toFixed(2)}`);
  }
  parts.push(`Total: $${order.subtotal.toFixed(2)}`);
  const pickup = pickupFromNotes(order.customer.notes);
  if (pickup) parts.push(`Pickup: ${pickup}`);
  if (isCardPayment(order.customer.notes)) {
    parts.push("Paid by card.");
  }

  if (isBankTransfer(order.customer.notes)) {
    const details = bankDetailLines(copy);
    if (details.length > 0) {
      parts.push("", "Please pay by bank transfer");
      for (const line of details) parts.push(`${line.label}: ${line.value}`);
      const note = copy.bankPaymentNote.trim();
      if (note) parts.push(note);
      parts.push(`Reference: ${order.orderId}`);
    }
  }

  return parts.join("\n");
}
