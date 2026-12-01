import ProductManager from "@/components/admin/ProductManager";
import { getAdminProducts } from "@/lib/supabase/catalog";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams?: Promise<{ deleted?: string; error?: string; published?: string }>;
}) {
  const query = (await Promise.resolve(searchParams ?? {})) as {
    deleted?: string;
    error?: string;
    published?: string;
  };
  const products = await getAdminProducts();
  const notice = query.published
    ? "The shop is updated. Items marked “On the website” are live."
    : query.deleted
      ? "Deleted. That item is off the shop."
      : query.error === "publish"
        ? "Couldn’t finish publishing. Reload and try Show all on the website again."
        : query.error
          ? "Couldn’t delete that item. Reload and try again."
          : undefined;
  return <ProductManager products={products} notice={notice} />;
}
