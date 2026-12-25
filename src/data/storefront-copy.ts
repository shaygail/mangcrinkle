export interface StorefrontCopy {
  cartTitle: string;
  cartEmptyTitle: string;
  cartEmptyBody: string;
  cartEmptyCta: string;
  cartCheckoutCta: string;
  checkoutTitle: string;
  checkoutSubmitCta: string;
  confirmationTitle: string;
  confirmationBody: string;
  confirmationNext: string;
  confirmationCta: string;
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankPaymentNote: string;
  customerEmailSubject: string;
  customerEmailBody: string;
}

export const fallbackStorefrontCopy: StorefrontCopy = {
  cartTitle: "Your Sweet Box",
  cartEmptyTitle: "Your Box is Empty!",
  cartEmptyBody:
    "Nothing in the box yet. Add a single, or build a pack, then choose a pickup window.",
  cartEmptyCta: "Shop crinkles",
  cartCheckoutCta: "Confirm pickup",
  checkoutTitle: "Confirm pickup",
  checkoutSubmitCta: "Place Order",
  confirmationTitle: "Thank you",
  confirmationBody: "Your order has been received.",
  confirmationNext:
    "Please keep your order number. If you are paying on pickup, please pay when you collect your order. Card payments are taken when you place the order.",
  confirmationCta: "Back to the shop",
  bankAccountName: "",
  bankName: "",
  bankAccountNumber: "",
  bankPaymentNote: "Use your order number as the payment reference.",
  customerEmailSubject: "Your Mang Crinkle order {orderId}",
  customerEmailBody:
    "Thank you, {name}. Your order has been received.\n\nPlease keep this email. Your order number is {orderId} and your total is {total}.\n\nIf you are paying on pickup, please pay when you collect your order.\n\nSee you soon!\n— Mang Crinkle",
};

const LEGACY_CONFIRMATION_TITLE = "Order is Confirmed!";
const LEGACY_CONFIRMATION_BODY = "Your fresh batch of soft-centred";
const LEGACY_CONFIRMATION_CTA = "← Back to Crinkle Shop";
const BANK_FIELDS = ["bankAccountName", "bankName", "bankAccountNumber", "bankPaymentNote"] as const;

/** Merge saved copy with the current defaults, and keep a cleared bank field cleared. */
export function storefrontCopy(
  value: Partial<StorefrontCopy> | null | undefined
): StorefrontCopy {
  const source = value ?? {};
  const copy: StorefrontCopy = { ...fallbackStorefrontCopy };
  for (const key of Object.keys(fallbackStorefrontCopy) as (keyof StorefrontCopy)[]) {
    const current = source[key];
    if (typeof current === "string" && current.trim()) copy[key] = current;
  }
  for (const key of BANK_FIELDS) {
    if (typeof source[key] === "string") copy[key] = source[key];
  }
  if (copy.confirmationTitle === LEGACY_CONFIRMATION_TITLE) {
    copy.confirmationTitle = fallbackStorefrontCopy.confirmationTitle;
  }
  if (copy.confirmationBody.startsWith(LEGACY_CONFIRMATION_BODY)) {
    copy.confirmationBody = fallbackStorefrontCopy.confirmationBody;
  }
  if (copy.confirmationCta === LEGACY_CONFIRMATION_CTA) {
    copy.confirmationCta = fallbackStorefrontCopy.confirmationCta;
  }
  return copy;
}

/** Old card-checkout labels stay wrong even if a saved draft still has them. */
export function confirmPickupLabel(label: string) {
  const trimmed = label.replace(/^🔒\s*/, "").trim();
  if (!trimmed || /secure checkout/i.test(trimmed)) return "Confirm pickup";
  return trimmed;
}
