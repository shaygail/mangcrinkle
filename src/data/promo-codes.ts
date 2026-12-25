export type PromoEffect = "free_delivery" | "note";

export type PromoCode = {
  code: string;
  effect: PromoEffect;
  message: string;
  /** When false, the code is hidden from checkout. Missing = enabled. */
  enabled?: boolean;
};

export const fallbackPromoCodes: PromoCode[] = [
  {
    code: "FREEDELIVERY",
    effect: "free_delivery",
    message: "Free NZ delivery applied to this order.",
    enabled: true,
  },
  {
    code: "CRINKLELOVE20",
    effect: "note",
    message:
      "Promo noted — we'll confirm any discount when arranging your order.",
    enabled: true,
  },
];

export function normalizePromoCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function promoCodes(
  value: PromoCode[] | null | undefined
): PromoCode[] {
  if (value == null || !Array.isArray(value)) return fallbackPromoCodes;
  return value
    .map((entry) => {
      const code = normalizePromoCode(String(entry?.code ?? ""));
      const effect: PromoEffect =
        entry?.effect === "free_delivery" ? "free_delivery" : "note";
      const message = String(entry?.message ?? "").trim();
      if (!code) return null;
      return {
        code,
        effect,
        message:
          message ||
          (effect === "free_delivery"
            ? "Free NZ delivery applied to this order."
            : "Promo noted — we'll confirm any discount when arranging your order."),
        enabled: entry?.enabled !== false,
      } satisfies PromoCode;
    })
    .filter((entry): entry is PromoCode => entry != null);
}

export function findPromo(
  codes: PromoCode[],
  rawCode: string
): PromoCode | null {
  const needle = normalizePromoCode(rawCode);
  if (!needle) return null;
  return (
    codes.find(
      (promo) => promo.enabled !== false && promo.code === needle
    ) ?? null
  );
}

export function promoWaivesShipping(promo: PromoCode | null | undefined): boolean {
  return promo?.effect === "free_delivery";
}
