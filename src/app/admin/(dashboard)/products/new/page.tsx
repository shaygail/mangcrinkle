import ProductEditor from "@/components/admin/ProductEditor";
import { fallbackProducts, canChooseForPack } from "@/data/products";
import { getAdminProducts } from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/clients";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const catalogue = isSupabaseConfigured()
    ? await getAdminProducts().catch(() => fallbackProducts)
    : fallbackProducts;
  const flavours = catalogue
    .filter((item) => canChooseForPack(item))
    .map((item) => ({ id: item.id, name: item.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return <ProductEditor flavours={flavours} />;
}
