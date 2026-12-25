export interface StoreOutlet {
  name: string;
  cartLabel: string;
  hours: string;
  address: string;
  pickupNote: string;
  pickupWindows: string[];
  /** Window labels customers cannot choose. */
  blockedWindows?: string[];
  /** Closes every pickup window. */
  ordersPaused?: boolean;
  ordersPausedNote?: string;
  /** Offer nationwide NZ courier delivery alongside pickup. */
  deliveryEnabled?: boolean;
  /** Flat NZD shipping fee. Editable in the admin CMS. */
  deliveryFee?: number;
  /** Subtotal (NZD) at which shipping becomes free. 0 = never free. */
  deliveryFreeMin?: number;
  /** Shown on cart/checkout when delivery is selected. */
  deliveryNote?: string;
  /** Short label, e.g. "NZ delivery". */
  deliveryLabel?: string;
  /**
   * When true, delivery addresses that match deliveryLocalAreas must pick a
   * time window (same list as pickup). Editable in the admin CMS.
   */
  deliveryLocalWindows?: boolean;
  /**
   * Comma-separated place names or postcode prefixes that count as local
   * (e.g. Auckland). Matched against suburb, city, and postcode.
   */
  deliveryLocalAreas?: string;
  /** Note shown when a local delivery window is required. */
  deliveryLocalNote?: string;
}

export const DEFAULT_PICKUP_WINDOWS = [
  "10:00 - 10:30 AM",
  "11:00 - 11:30 AM",
  "12:00 - 12:30 PM",
  "1:30 - 2:00 PM",
  "3:30 - 4:00 PM",
  "5:00 - 5:30 PM",
  "6:30 - 7:00 PM",
] as const;

export const fallbackStoreOutlet: StoreOutlet = {
  name: "Auckland",
  cartLabel: "Auckland",
  hours: "Open 10:00 AM – 8:00 PM Daily",
  address: "Auckland",
  pickupNote: "Arrive during this window for fresh & warm cookies.",
  pickupWindows: [...DEFAULT_PICKUP_WINDOWS],
  deliveryEnabled: true,
  deliveryFee: 12,
  deliveryFreeMin: 100,
  deliveryNote:
    "We deliver nationwide across New Zealand. Free shipping on orders $100 and above.",
  deliveryLabel: "NZ delivery",
  deliveryLocalWindows: true,
  deliveryLocalAreas:
    "Auckland, North Shore, Waitakere, Manukau, Papakura, Hibiscus Coast, Rodney, Franklin, Albany, Takapuna, Henderson, Botany, Howick, Orewa, 06, 09, 10, 20, 21",
  deliveryLocalNote: "Auckland-area deliveries need a drop-off window.",
};

/** Pickup is in Auckland. Never show a saved Manila Town Kitchen name. */
export function publicOutlet(outlet: StoreOutlet): StoreOutlet {
  const mentionsManila = /manila/i.test(
    `${outlet.name} ${outlet.cartLabel} ${outlet.address}`
  );
  if (!mentionsManila && outlet.name.trim()) return outlet;
  return {
    ...outlet,
    name: "Auckland",
    cartLabel: "Auckland",
    address: /manila/i.test(outlet.address) ? "Auckland" : outlet.address || "Auckland",
  };
}
