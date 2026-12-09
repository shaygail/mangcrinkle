import { shopSectionIdFor } from "@/data/products";
import type { ShopPageContent } from "@/data/shop-page";
import type { StoreOutlet } from "@/data/store-outlet";
import type { Product } from "@/types";

/** Drinks stay off the shop until an admin publishes them as visible. */
export const DEFAULT_HIDDEN_SECTION_IDS = ["sip-happens"];

export function hiddenSectionIds(
  shop: Pick<ShopPageContent, "hiddenSectionIds"> | null | undefined
): string[] {
  return Array.isArray(shop?.hiddenSectionIds)
    ? shop.hiddenSectionIds.filter((id) => typeof id === "string")
    : DEFAULT_HIDDEN_SECTION_IDS;
}

export function hiddenProductIds(
  shop: Pick<ShopPageContent, "hiddenProductIds"> | null | undefined
): string[] {
  return Array.isArray(shop?.hiddenProductIds)
    ? shop.hiddenProductIds.filter((id) => typeof id === "string")
    : [];
}

export function visibleProducts(
  products: Product[],
  shop: Pick<ShopPageContent, "hiddenSectionIds" | "hiddenProductIds"> | null | undefined
): Product[] {
  const hiddenIds = new Set(hiddenProductIds(shop));
  const hiddenSections = new Set(hiddenSectionIds(shop));
  return products.filter(
    (product) => !hiddenIds.has(product.id) && !hiddenSections.has(shopSectionIdFor(product))
  );
}

/** Pickup windows customers can still choose. A pause closes every window. */
export function bookableWindows(outlet: StoreOutlet): string[] {
  if (outlet.ordersPaused) return [];
  const blocked = new Set(outlet.blockedWindows ?? []);
  return outlet.pickupWindows.filter((window) => !blocked.has(window));
}
