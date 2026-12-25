import WebsiteEditor from "@/components/admin/WebsiteEditor";
import { fallbackHomepage, fallbackOrderSteps } from "@/data/homepage";
import { promoCodes, type PromoCode } from "@/data/promo-codes";
import { storefrontCopy, type StorefrontCopy } from "@/data/storefront-copy";
import { fallbackStoreOutlet } from "@/data/store-outlet";
import { getDraftWebsite } from "@/lib/supabase/catalog";
import type { HomepageContent, OrderStep } from "@/data/homepage";
import type { StoreOutlet } from "@/data/store-outlet";

export const dynamic = "force-dynamic";

export default async function AdminWebsitePage({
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
  const [homepageRow, outletRow, copyRow, stepsRow, promosRow] = await Promise.all([
    getDraftWebsite("homepage"),
    getDraftWebsite("store_outlet"),
    getDraftWebsite("storefront_copy"),
    getDraftWebsite("order_steps"),
    getDraftWebsite("promo_codes"),
  ]);

  const notice = query.deleted
    ? "Deleted."
    : query.error
      ? "Couldn’t delete that. Reload and try again."
      : query.published
        ? "Homepage published."
        : query.saved
          ? "Draft saved. The website stays the same until you publish."
          : undefined;

  return (
    <WebsiteEditor
      notice={notice}
      revision={homepageRow?.revision ?? 0}
      homepage={(homepageRow?.draft_payload as HomepageContent | undefined) ?? fallbackHomepage}
      outlet={(outletRow?.draft_payload as StoreOutlet | undefined) ?? fallbackStoreOutlet}
      copy={storefrontCopy(copyRow?.draft_payload as Partial<StorefrontCopy> | undefined)}
      orderSteps={(stepsRow?.draft_payload as OrderStep[] | undefined) ?? fallbackOrderSteps}
      promoCodes={promoCodes(promosRow?.draft_payload as PromoCode[] | undefined)}
    />
  );
}
