export type PaymentMethod = "bank" | "cash" | "card";

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return value === "bank" || value === "cash" || value === "card";
}

export function paymentLabel(method: PaymentMethod): string {
  if (method === "bank") return "Bank transfer";
  if (method === "card") return "Card";
  return "Upon pickup";
}

export function paymentFromNotes(notes?: string): PaymentMethod | null {
  const text = notes ?? "";
  if (/bank transfer/i.test(text)) return "bank";
  if (/(^|·\s*)card\b/i.test(text) || /paid by card/i.test(text)) return "card";
  if (/upon pickup/i.test(text)) return "cash";
  return null;
}

export function isCardPayment(notes?: string) {
  return paymentFromNotes(notes) === "card";
}
