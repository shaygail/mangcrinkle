import {
  fallbackHomepage,
  fallbackOrderSteps,
  fallbackTestimonials,
} from "@/data/homepage";
import { fallbackFaq, type FaqPageContent } from "@/data/faq";
import { fallbackProducts } from "@/data/products";
import { fallbackShopPage } from "@/data/shop-page";
import { fallbackStorefrontCopy } from "@/data/storefront-copy";
import { fallbackStoreOutlet, publicOutlet } from "@/data/store-outlet";
import {
  getPublishedCopy,
  getPublishedFaq,
  getPublishedHomepage,
  getPublishedOrderSteps,
  getPublishedOutlet,
  getPublishedProducts,
  getPublishedShopPage,
  getPublishedTestimonials,
} from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/clients";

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
  if (!isSupabaseConfigured()) return fallbackProducts;
  return getPublishedProducts();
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
  return fillFromFallback(await getPublishedHomepage(), fallbackHomepage);
}

export async function getShopPage() {
  if (!isSupabaseConfigured()) return fallbackShopPage;
  return fillFromFallback(await getPublishedShopPage(), fallbackShopPage);
}

export async function getStorefrontCopy() {
  if (!isSupabaseConfigured()) return fallbackStorefrontCopy;
  return fillFromFallback(await getPublishedCopy(), fallbackStorefrontCopy);
}

export async function getStoreOutlet() {
  if (!isSupabaseConfigured()) return publicOutlet(fallbackStoreOutlet);
  return publicOutlet(
    fillFromFallback(await getPublishedOutlet(), fallbackStoreOutlet)
  );
}

export async function getTestimonials() {
  if (!isSupabaseConfigured()) return fallbackTestimonials;
  const published = await getPublishedTestimonials();
  return published && published.length > 0 ? published : fallbackTestimonials;
}

export async function getOrderSteps() {
  if (!isSupabaseConfigured()) return fallbackOrderSteps;
  const published = await getPublishedOrderSteps();
  return published && published.length > 0 ? published : fallbackOrderSteps;
}
