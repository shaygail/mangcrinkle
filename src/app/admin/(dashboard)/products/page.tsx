import ProductManager from "@/components/admin/ProductManager";
import { getAdminProducts, getDraftWebsite } from "@/lib/supabase/catalog";
import type { ShopPageContent } from "@/data/shop-page";
import { hiddenProductIds, hiddenSectionIds } from "@/lib/shop-visibility";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ deleted?: string; error?: string; published?: string; visibility?: string }>;
}) {
  const query = (await Promise.resolve(searchParams ?? {})) as {
    deleted?: string;
    error?: string;
    published?: string;
    visibility?: string;
  };
  const [products, shopRow] = await Promise.all([
    getAdminProducts(),
    getDraftWebsite("shop_page"),
  ]);
  const shop = shopRow?.draft_payload as ShopPageContent | undefined;
  const notice = query.visibility
    ? "The shop is updated."
    : query.published
    ? "The shop is updated. Items marked “On the website” are live."
    : query.deleted
      ? "Deleted. That item is off the shop."
      : query.error === "publish"
        ? "Couldn’t finish publishing. Reload and try Show all on the website again."
        : query.error === "visibility"
          ? "Couldn’t update that item. Reload and try again."
        : query.error
          ? "Couldn’t delete that item. Reload and try again."
          : undefined;
  return (
    <ProductManager
      products={products}
      hiddenProductIds={hiddenProductIds(shop)}
      hiddenSectionIds={hiddenSectionIds(shop)}
      notice={notice}
    />
  );
}
