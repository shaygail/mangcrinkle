import BoxBuilderClient from "@/components/shop/BoxBuilderClient";
import { preorderMonthLabel } from "@/lib/preorder";

type BoxBuilderPageProps = {
  params: Promise<{ packId: string }> | { packId: string };
  searchParams?: Promise<{ preorder?: string }> | { preorder?: string };
};

function preorderFromQuery(value: string | undefined) {
  return value && /^\d{4}-\d{2}$/.test(value) ? value : undefined;
}

export default async function BoxBuilderPage({ params, searchParams }: BoxBuilderPageProps) {
  const [resolved, query] = await Promise.all([
    Promise.resolve(params),
    Promise.resolve(searchParams ?? {}),
  ]);
  const preorderMonth = preorderFromQuery(query.preorder);
  return (
    <BoxBuilderClient
      packId={resolved.packId}
      preorderMonth={preorderMonth}
      preorderLabel={preorderMonth ? preorderMonthLabel(preorderMonth) : undefined}
    />
  );
}
