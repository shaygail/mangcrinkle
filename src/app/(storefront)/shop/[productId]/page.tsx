import ProductDetailClient from "@/components/ProductDetailClient";

type ProductPageProps = {
  params: Promise<{ productId: string }> | { productId: string };
  searchParams?: Promise<{ preorder?: string }> | { preorder?: string };
};

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const [resolved, query] = await Promise.all([
    Promise.resolve(params),
    Promise.resolve(searchParams ?? {}),
  ]);
  const preorderMonth =
    query.preorder && /^\d{4}-\d{2}$/.test(query.preorder) ? query.preorder : undefined;
  return <ProductDetailClient productId={resolved.productId} preorderMonth={preorderMonth} />;
}
