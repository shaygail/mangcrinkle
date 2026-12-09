import FaqEditor from "@/components/admin/FaqEditor";
import { fallbackFaq, type FaqPageContent } from "@/data/faq";
import { getDraftWebsite } from "@/lib/supabase/catalog";

export const dynamic = "force-dynamic";

export default async function AdminFaqPage({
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
  const row = await getDraftWebsite("faq");
  const draft = row?.draft_payload as Partial<FaqPageContent> | undefined;
  const faq: FaqPageContent = row
    ? {
        title: draft?.title?.trim() || fallbackFaq.title,
        intro: typeof draft?.intro === "string" ? draft.intro : fallbackFaq.intro,
        items: Array.isArray(draft?.items) ? draft.items : fallbackFaq.items,
      }
    : fallbackFaq;
  const notice = query.deleted
    ? "Question deleted."
    : query.error
      ? "Couldn’t delete that. Reload and try again."
      : query.published
        ? "FAQ published."
        : query.saved
          ? "Draft saved. The FAQ page stays the same until you publish."
          : undefined;

  return <FaqEditor notice={notice} revision={row?.revision ?? 0} faq={faq} />;
}
