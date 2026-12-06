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
  confirmationCta: string;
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
  confirmationTitle: "Order is Confirmed!",
  confirmationBody:
    "Your fresh batch of soft-centred crinkle magic is officially locked in. Swing by during your window for the perfect warm cookie experience.",
  confirmationCta: "← Back to Crinkle Shop",
};

/** Old card-checkout labels stay wrong even if a saved draft still has them. */
export function confirmPickupLabel(label: string) {
  const trimmed = label.replace(/^🔒\s*/, "").trim();
  if (!trimmed || /secure checkout/i.test(trimmed)) return "Confirm pickup";
  return trimmed;
}
