import { fallbackStoreOutlet, type StoreOutlet } from "@/data/store-outlet";
import type { DeliveryAddress, FulfillmentMethod } from "@/types";

export function isFulfillmentMethod(value: unknown): value is FulfillmentMethod {
  return value === "pickup" || value === "delivery";
}

export function deliveryEnabled(outlet: StoreOutlet): boolean {
  return outlet.deliveryEnabled === true;
}

/** Admin-editable match list for “local” delivery (usually Auckland). */
export function deliveryLocalAreaTerms(outlet: StoreOutlet): string[] {
  const raw =
    typeof outlet.deliveryLocalAreas === "string" && outlet.deliveryLocalAreas.trim()
      ? outlet.deliveryLocalAreas
      : fallbackStoreOutlet.deliveryLocalAreas ?? "";
  return raw
    .split(",")
    .map((term) => term.trim())
    .filter(Boolean);
}

export function isLocalDeliveryArea(
  outlet: StoreOutlet,
  address: Pick<DeliveryAddress, "suburb" | "city" | "postcode" | "line1">
): boolean {
  const haystack = [address.line1, address.suburb, address.city, address.postcode]
    .map((part) => part?.trim().toLowerCase() ?? "")
    .filter(Boolean)
    .join(" ");
  const postcode = address.postcode?.replace(/\D/g, "") ?? "";
  if (!haystack && !postcode) return false;

  return deliveryLocalAreaTerms(outlet).some((term) => {
    const needle = term.toLowerCase();
    if (/^\d{2}$/.test(needle)) {
      return postcode.startsWith(needle);
    }
    return haystack.includes(needle);
  });
}

/** Local (e.g. Auckland) deliveries can require the same time windows as pickup. */
export function deliveryNeedsWindow(
  outlet: StoreOutlet,
  address: Pick<DeliveryAddress, "suburb" | "city" | "postcode" | "line1">
): boolean {
  if (!deliveryEnabled(outlet)) return false;
  if (outlet.deliveryLocalWindows === false) return false;
  return isLocalDeliveryArea(outlet, address);
}

/** NZD fee for a delivery order. Free when subtotal meets the CMS threshold or a free-delivery promo applies. */
export function shippingFeeFor(
  outlet: StoreOutlet,
  subtotal: number,
  options?: { waiveShipping?: boolean }
): number {
  if (!deliveryEnabled(outlet)) return 0;
  if (options?.waiveShipping) return 0;
  const fee =
    typeof outlet.deliveryFee === "number" && Number.isFinite(outlet.deliveryFee)
      ? Math.max(0, outlet.deliveryFee)
      : 12;
  const freeMin = outlet.deliveryFreeMin;
  if (
    typeof freeMin === "number" &&
    Number.isFinite(freeMin) &&
    freeMin > 0 &&
    subtotal >= freeMin
  ) {
    return 0;
  }
  return fee;
}

export function formatDeliveryAddress(address: DeliveryAddress): string {
  return [
    address.line1,
    address.line2,
    address.suburb,
    address.city,
    address.postcode,
    "New Zealand",
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}

export function validateDeliveryAddress(
  raw: unknown
): { ok: true; data: DeliveryAddress } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Please enter your delivery address." };
  }
  const obj = raw as Record<string, unknown>;
  const line1 = String(obj.line1 ?? "").trim();
  const line2 = String(obj.line2 ?? "").trim();
  const suburb = String(obj.suburb ?? "").trim();
  const city = String(obj.city ?? "").trim();
  const postcode = String(obj.postcode ?? "").trim().replace(/\s+/g, "");

  if (line1.length < 3) {
    return { ok: false, error: "Please enter your street address." };
  }
  if (suburb.length < 2) {
    return { ok: false, error: "Please enter your suburb." };
  }
  if (city.length < 2) {
    return { ok: false, error: "Please enter your city or town." };
  }
  if (!/^\d{4}$/.test(postcode)) {
    return { ok: false, error: "Please enter a valid NZ postcode (4 digits)." };
  }

  const data: DeliveryAddress = { line1, suburb, city, postcode };
  if (line2) data.line2 = line2;
  return { ok: true, data };
}
