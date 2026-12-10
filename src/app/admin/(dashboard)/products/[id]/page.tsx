import { notFound } from "next/navigation";
import ProductEditor from "@/components/admin/ProductEditor";
import { canChooseForPack, getBoxBuilderFlavours } from "@/data/products";
import { getAdminProducts } from "@/lib/supabase/catalog";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ saved?: string; published?: string }>;
}) {
  const { id } = await params;
  const query = (await Promise.resolve(searchParams ?? {})) as {
    saved?: string;
    published?: string;
  };
  const catalogue = await getAdminProducts();
  const product = catalogue.find((item) => item.id === id);
  if (!product) notFound();
  const flavours = catalogue
    .filter((item) => item.id !== product.id && canChooseForPack(item))
    .map((item) => ({ id: item.id, name: item.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const selectedFlavourIds =
    product.boxFlavourIds ?? getBoxBuilderFlavours(catalogue, product).map((item) => item.id);
  const notice = query.published
    ? "Saved to the website. The live shop now shows this version."
    : query.saved
      ? "Draft saved. The live shop stays the same until you save it to the website."
      : undefined;
  return (
    <ProductEditor
      product={product}
      notice={notice}
      flavours={flavours}
      selectedFlavourIds={selectedFlavourIds}
    />
  );
}
