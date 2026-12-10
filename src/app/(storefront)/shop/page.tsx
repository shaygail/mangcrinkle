import { getShopPage } from "@/lib/content/public";
import ShopContent from "@/components/shop/ShopContent";
import { mergeShopSections } from "@/data/shop-page";
import { resolveShopFilter, shopFilters } from "@/data/products";
import { preorderView } from "@/lib/preorder";

type ShopPageProps = {
  searchParams?: Promise<{ category?: string }> | { category?: string };
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [shopPage, params] = await Promise.all([
    getShopPage(),
    Promise.resolve(searchParams ?? {}),
  ]);
  const hidden = new Set(shopPage.hiddenSectionIds ?? []);
  const sections = mergeShopSections(shopPage).filter((section) => !hidden.has(section.id));
  const filters = shopFilters.filter((filter) => filter.id === "all" || !hidden.has(filter.id));
  const requested = resolveShopFilter(params.category);
  const activeFilter = hidden.has(requested) ? "all" : requested;

  return (
    <ShopContent
      content={shopPage}
      sections={sections}
      filters={filters}
      activeFilter={activeFilter}
      preorder={preorderView(shopPage.preorder)}
    />
  );
}
