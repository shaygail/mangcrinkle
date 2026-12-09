import ShopEditor from "@/components/admin/ShopEditor";
import { shopSections } from "@/data/products";
import { fallbackShopPage, type ShopPageContent } from "@/data/shop-page";
import { getDraftWebsite } from "@/lib/supabase/catalog";
import { hiddenSectionIds } from "@/lib/shop-visibility";

export const dynamic = "force-dynamic";

export default async function AdminShopPage({
  searchParams,
}: {
  searchParams?: Promise<{ saved?: string; published?: string }>;
}) {
  const query = (await Promise.resolve(searchParams ?? {})) as {
    saved?: string;
    published?: string;
  };
  const shopRow = await getDraftWebsite("shop_page");
  const shopPage = (shopRow?.draft_payload as ShopPageContent | undefined) ?? fallbackShopPage;
  const savedSections = new Map(
    (shopPage.sections ?? []).map((section) => [section.sectionKey, section])
  );
  const hidden = new Set(hiddenSectionIds(shopPage));
  const sections = shopSections.map((section) => {
    const saved = savedSections.get(section.id);
    return {
      sectionKey: section.id,
      title: saved?.title || section.title,
      subtitle: saved?.subtitle || section.subtitle,
      visible: !hidden.has(section.id),
    };
  });
  const notice = query.published
    ? "Shop published."
    : query.saved
      ? "Draft saved. The shop stays the same until you publish."
      : undefined;

  return (
    <ShopEditor
      notice={notice}
      revision={shopRow?.revision ?? 0}
      shopPage={{
        ...shopPage,
        sections,
      }}
    />
  );
}
