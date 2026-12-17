import { notFound } from "next/navigation";
import ProductEditor from "@/components/admin/ProductEditor";
import { assortedThreePack, getBoxBuilderFlavours, packFlavourChoices } from "@/data/products";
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
  const flavours = packFlavourChoices(catalogue, product.id);
  const limitFlavours = product.boxFlavoursLimited ?? assortedThreePack(product);
  const selectedFlavourIds =
    product.boxFlavoursLimited === true
      ? (product.boxFlavourIds ?? [])
      : getBoxBuilderFlavours(
          catalogue,
          product.boxFlavoursLimited === false ? { ...product, boxFlavoursLimited: false } : product
        ).map((item) => item.id);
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
      limitFlavours={limitFlavours}
    />
  );
}
