import DeliveryEditor from "@/components/admin/DeliveryEditor";
import { promoCodes, type PromoCode } from "@/data/promo-codes";
import { fallbackStoreOutlet } from "@/data/store-outlet";
import { getDraftWebsite } from "@/lib/supabase/catalog";
import type { StoreOutlet } from "@/data/store-outlet";

export const dynamic = "force-dynamic";

export default async function AdminDeliveryPage({
  searchParams,
}: {
  searchParams?: Promise<{ saved?: string; published?: string; deleted?: string; error?: string }>;
}) {
  const query = (await Promise.resolve(searchParams ?? {})) as {
    saved?: string;
    published?: string;
    deleted?: string;
    error?: string;
  };
  const [outletRow, promosRow] = await Promise.all([
    getDraftWebsite("store_outlet"),
    getDraftWebsite("promo_codes"),
  ]);

  const notice = query.deleted
    ? "Deleted."
    : query.error
      ? "Couldn’t delete that. Reload and try again."
      : query.published
        ? "Delivery settings published."
        : query.saved
          ? "Draft saved. The shop stays the same until you publish."
          : undefined;

  return (
    <DeliveryEditor
      notice={notice}
      revision={outletRow?.revision ?? 0}
      outlet={
        (outletRow?.draft_payload as unknown as StoreOutlet | undefined) ??
        fallbackStoreOutlet
      }
      promoCodes={
        promosRow?.draft_payload == null
          ? promoCodes(null)
          : promoCodes(promosRow.draft_payload as unknown as PromoCode[])
      }
    />
  );
}
