import ShopEditor from "@/components/admin/ShopEditor";
import { fallbackProducts, shopSections } from "@/data/products";
import { fallbackShopPage, type ShopPageContent } from "@/data/shop-page";
import { isDrink } from "@/lib/cart";
import { preorderView } from "@/lib/preorder";
import { getAdminProducts, getDraftWebsite } from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/clients";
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
  const [shopRow, catalogue] = await Promise.all([
    getDraftWebsite("shop_page"),
    isSupabaseConfigured()
      ? getAdminProducts().catch(() => fallbackProducts)
      : Promise.resolve(fallbackProducts),
  ]);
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
      preorder={preorderView(shopPage.preorder)}
      catalogue={catalogue
        .filter((product) => !isDrink(product))
        .map((product) => ({ id: product.id, name: product.name }))
        .sort((a, b) => a.name.localeCompare(b.name))}
      shopPage={{
        ...shopPage,
        sections,
      }}
    />
  );
}
