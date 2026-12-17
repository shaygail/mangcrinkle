import ProductEditor from "@/components/admin/ProductEditor";
import { fallbackProducts, packFlavourChoices } from "@/data/products";
import { getAdminProducts } from "@/lib/supabase/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/clients";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const catalogue = isSupabaseConfigured()
    ? await getAdminProducts().catch(() => fallbackProducts)
    : fallbackProducts;
  return <ProductEditor flavours={packFlavourChoices(catalogue)} />;
}
