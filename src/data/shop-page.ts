import { shopSections as structuralShopSections } from "@/data/products";
import { fallbackPreorder, type PreorderContent } from "@/lib/preorder";

export interface ShopSectionCopy {
  sectionKey: string;
  title: string;
  subtitle: string;
}

export interface ShopPageContent {
  title: string;
  subtitle: string;
  description: string;
  sections: ShopSectionCopy[];
  howToOrderEyebrow: string;
  howToOrderTitle: string;
  howToOrderBody: string;
  howToOrderLinkText: string;
  howToOrderLinkHref: string;
  /** Shop section ids kept off the public shop. Missing means Sip Happens stays hidden. */
  hiddenSectionIds?: string[];
  /** Product ids kept off the public shop. */
  hiddenProductIds?: string[];
  /** Monthly pre-order copy. The open months are the next few after today. */
  preorder?: PreorderContent;
}

/**
 * Designed shop page copy used until a Supabase shop page is published.
 */
export const fallbackShopPage: ShopPageContent = {
  title: "The Crinkle Shop",
  subtitle: "Filipino Sweet Magic",
  description:
    "Baked fresh. Fudgy, pillow-soft cookies dusted with snowy sweetness.",
  sections: structuralShopSections.map((section) => ({
    sectionKey: section.id,
    title: section.title,
    subtitle: section.subtitle,
  })),
  howToOrderEyebrow: "Simple Steps",
  howToOrderTitle: "How To Order",
  howToOrderBody: "Fresh crinkles, your way — ready in minutes.",
  howToOrderLinkText: "See pickup steps →",
  howToOrderLinkHref: "/pickup",
  preorder: fallbackPreorder,
};

/** Merge CMS section copy onto structural shop sections (categories / filters stay in code). */
export function mergeShopSections(copy: ShopPageContent) {
  const byKey = new Map(
    copy.sections.map((section) => [section.sectionKey, section])
  );

  return structuralShopSections.map((section) => {
    const override = byKey.get(section.id);
    return {
      ...section,
      title: override?.title ?? section.title,
      subtitle: override?.subtitle ?? section.subtitle,
    };
  });
}
