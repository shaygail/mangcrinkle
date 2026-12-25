import { fallbackHomepage, fallbackOrderSteps } from "@/data/homepage";
import { fallbackFaq, type FaqPageContent } from "@/data/faq";
import { fallbackProducts, withPartyPacks } from "@/data/products";
import { fallbackPromoCodes, promoCodes } from "@/data/promo-codes";
import { fallbackShopPage } from "@/data/shop-page";
import { fallbackStorefrontCopy, storefrontCopy } from "@/data/storefront-copy";
import { fallbackStoreOutlet, publicOutlet } from "@/data/store-outlet";
import {
  getPublishedCopy,
  getPublishedFaq,
  getPublishedHomepage,
  getPublishedOrderSteps,
  getPublishedOutlet,
  getPublishedProducts,
  getPublishedPromoCodes,
  getPublishedShopPage,
  getPublishedTestimonials,
} from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/clients";
import { hiddenProductIds, hiddenSectionIds, visibleProducts } from "@/lib/shop-visibility";

/** Published CMS rows can be blank. Keep the live copy until a field is actually filled in. */
function fillFromFallback<T extends object>(value: T | null, fallback: T): T {
  if (!value) return fallback;
  const filled = { ...fallback };
  for (const key of Object.keys(fallback) as (keyof T)[]) {
    const current = value[key];
    if (typeof current === "string") {
      if (current.trim()) filled[key] = current as T[keyof T];
    } else if (Array.isArray(current)) {
      if (current.length > 0) filled[key] = current as T[keyof T];
    } else if (current != null) {
      filled[key] = current as T[keyof T];
    }
  }
  return filled;
}

export async function getProducts() {
  const [products, shop] = await Promise.all([
    isSupabaseConfigured() ? getPublishedProducts() : Promise.resolve(fallbackProducts),
    getShopPage(),
  ]);
  return visibleProducts(withPartyPacks(products), shop);
}

export async function getFaq(): Promise<FaqPageContent> {
  if (!isSupabaseConfigured()) return fallbackFaq;
  const published = await getPublishedFaq();
  if (!published?.title?.trim()) return fallbackFaq;
  const items = Array.isArray(published.items) ? published.items : [];
  return {
    title: published.title.trim(),
    intro: published.intro?.trim() ?? "",
    items: items
      .map((item) => ({
        question: item?.question?.trim() ?? "",
        answer: item?.answer?.trim() ?? "",
      }))
      .filter((item) => item.question && item.answer),
  };
}

export async function getHomepage() {
  if (!isSupabaseConfigured()) return fallbackHomepage;
  const published = await getPublishedHomepage();
  const filled = fillFromFallback(published, fallbackHomepage);
  if (published && typeof published.announcementText === "string") {
    filled.announcementText = published.announcementText;
  }
  return filled;
}

export async function getShopPage() {
  const published = isSupabaseConfigured() ? await getPublishedShopPage() : null;
  const filled =
    published == null ? fallbackShopPage : fillFromFallback(published, fallbackShopPage);
  return {
    ...filled,
    hiddenSectionIds: hiddenSectionIds(published),
    hiddenProductIds: hiddenProductIds(published),
  };
}

export async function getStorefrontCopy() {
  if (!isSupabaseConfigured()) return fallbackStorefrontCopy;
  return storefrontCopy(await getPublishedCopy());
}

export async function getStoreOutlet() {
  const published = isSupabaseConfigured() ? await getPublishedOutlet() : null;
  const filled =
    published == null ? fallbackStoreOutlet : fillFromFallback(published, fallbackStoreOutlet);
  return publicOutlet({
    ...filled,
    blockedWindows: Array.isArray(published?.blockedWindows)
      ? published.blockedWindows.filter((window) => typeof window === "string")
      : [],
    ordersPaused: published?.ordersPaused === true,
    ordersPausedNote:
      typeof published?.ordersPausedNote === "string" ? published.ordersPausedNote : "",
    deliveryEnabled:
      published?.deliveryEnabled === true
        ? true
        : published?.deliveryEnabled === false
          ? false
          : filled.deliveryEnabled,
    deliveryFee:
      typeof published?.deliveryFee === "number" && Number.isFinite(published.deliveryFee)
        ? published.deliveryFee
        : filled.deliveryFee,
    deliveryFreeMin:
      typeof published?.deliveryFreeMin === "number" &&
      Number.isFinite(published.deliveryFreeMin)
        ? published.deliveryFreeMin
        : filled.deliveryFreeMin,
    deliveryNote:
      typeof published?.deliveryNote === "string" && published.deliveryNote.trim()
        ? published.deliveryNote
        : filled.deliveryNote,
    deliveryLabel:
      typeof published?.deliveryLabel === "string" && published.deliveryLabel.trim()
        ? published.deliveryLabel
        : filled.deliveryLabel,
    deliveryLocalWindows:
      published?.deliveryLocalWindows === true
        ? true
        : published?.deliveryLocalWindows === false
          ? false
          : filled.deliveryLocalWindows,
    deliveryLocalAreas:
      typeof published?.deliveryLocalAreas === "string" && published.deliveryLocalAreas.trim()
        ? published.deliveryLocalAreas
        : filled.deliveryLocalAreas,
    deliveryLocalNote:
      typeof published?.deliveryLocalNote === "string" && published.deliveryLocalNote.trim()
        ? published.deliveryLocalNote
        : filled.deliveryLocalNote,
  });
}

export async function getTestimonials() {
  if (!isSupabaseConfigured()) return [];
  const published = await getPublishedTestimonials();
  if (!published || published.length === 0) return [];
  return published.filter((item) => item.quote?.trim() && item.author?.trim());
}

export async function getOrderSteps() {
  if (!isSupabaseConfigured()) return fallbackOrderSteps;
  const published = await getPublishedOrderSteps();
  return published && published.length > 0 ? published : fallbackOrderSteps;
}

export async function getPromoCodes() {
  if (!isSupabaseConfigured()) return fallbackPromoCodes;
  const published = await getPublishedPromoCodes();
  if (published == null) return fallbackPromoCodes;
  return promoCodes(published);
}
