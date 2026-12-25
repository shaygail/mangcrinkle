"use client";

import { useActionState, type ReactNode } from "react";
import { saveShopAction, type EditorState } from "@/app/admin/content-actions";
import type { ShopPageContent, ShopSectionCopy } from "@/data/shop-page";
import type { PreorderView } from "@/lib/preorder";

const initial: EditorState = {};

export default function ShopEditor({
  shopPage,
  preorder,
  catalogue,
  revision = 0,
  notice,
}: {
  shopPage: Omit<ShopPageContent, "sections"> & {
    sections: (ShopSectionCopy & { visible: boolean })[];
  };
  preorder: PreorderView;
  catalogue: { id: string; name: string }[];
  revision?: number;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveShopAction, initial);

  return (
    <form action={action} className="mx-auto max-w-3xl space-y-6">
      <input type="hidden" name="revision" value={revision} />
      <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid/70">
            Menu &amp; shop · Shop layout
          </p>
        <h1 className="mt-2 font-display text-[44px] leading-none tracking-wide">
          Edit the shop
        </h1>
        <p className="mt-3 text-[15px] text-mang-brown-mid">
          The title at the top of the shop, and which categories customers can see. Hidden categories stay here until you show them again. Product names and photos are on the Products page.
        </p>
      </div>

      <Section title="Shop page">
        <Text label="Shop title" name="shopTitle" defaultValue={shopPage.title} />
        <Text label="Shop subtitle" name="shopSubtitle" defaultValue={shopPage.subtitle} />
        <Area label="Shop introduction" name="shopDescription" defaultValue={shopPage.description} />
      </Section>

      <Section title="Sections">
        {shopPage.sections
          .filter((section) => section.sectionKey !== "hot-drinks")
          .map((section) => (
            <div key={section.sectionKey} className="space-y-3 border border-mang-tan p-3">
              <input type="hidden" name="sectionKey" value={section.sectionKey} />
              <div className="flex items-center justify-between gap-3">
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown-mid">
                  {section.title || section.sectionKey}
                </p>
                <label className="flex items-center gap-2 text-[13px] font-bold text-mang-brown">
                  <input
                    type="checkbox"
                    name={`sectionVisible:${section.sectionKey}`}
                    defaultChecked={section.visible}
                  />
                  Show on the shop
                </label>
              </div>
              <Text label="Section title" name={`sectionTitle:${section.sectionKey}`} defaultValue={section.title} />
              <Area
                label="Section text"
                name={`sectionSubtitle:${section.sectionKey}`}
                defaultValue={section.subtitle}
              />
            </div>
          ))}
      </Section>

      <Section title="Pre-order">
        <p className="text-[14px] text-mang-brown-mid">
          This month and the months after it. Two months means this month and next month. A month appears on the shop once you tick at least one item. Older months drop off on their own. Publish the shop for it to go live.
        </p>
        <Text label="Heading" name="preorderTitle" defaultValue={preorder.title} />
        <Area label="Introduction" name="preorderIntro" defaultValue={preorder.intro} />
        <Text
          label="Months ahead"
          name="preorderMonthsAhead"
          defaultValue={String(preorder.monthsAhead)}
        />
        {preorder.months.map((month) => {
          const selected = new Set(month.productIds);
          return (
            <div key={month.month} className="space-y-3 border border-mang-tan p-3">
              <input type="hidden" name="preorderMonth" value={month.month} />
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown-mid">
                {month.label}
              </p>
              <Area
                label="Note for this month"
                name={`preorderNote:${month.month}`}
                defaultValue={month.note}
              />
              <fieldset className="space-y-2">
                <legend className="text-[11px] font-bold uppercase tracking-[0.16em]">
                  Items
                </legend>
                <div className="max-h-56 space-y-1.5 overflow-y-auto border border-mang-brown/15 p-3">
                  {catalogue.length === 0 ? (
                    <p className="text-[14px] text-mang-brown-mid">No items to choose yet.</p>
                  ) : (
                    catalogue.map((item) => (
                      <label key={`${month.month}-${item.id}`} className="flex items-center gap-2 text-[14px]">
                        <input
                          type="checkbox"
                          name={`preorderProduct:${month.month}`}
                          value={item.id}
                          defaultChecked={selected.has(item.id)}
                        />
                        {item.name}
                      </label>
                    ))
                  )}
                </div>
              </fieldset>
            </div>
          );
        })}
      </Section>

      {state.error ? (
        <p className="border border-mang-brown/20 bg-mang-tan/50 px-3 py-2 text-[14px]" role="alert">
          {state.error}
        </p>
      ) : null}
      {notice ? (
        <p className="border border-mang-brown/20 bg-white px-3 py-2 text-[14px]" role="status">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="intent"
          value="draft"
          disabled={pending}
          className="border border-mang-brown bg-mang-orange-bright px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save draft"}
        </button>
        <button
          type="submit"
          name="intent"
          value="publish"
          disabled={pending}
          className="border border-mang-brown px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] disabled:opacity-60"
        >
          Publish shop
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border border-mang-brown/20 bg-white p-5">
      <h2 className="font-display text-[28px] tracking-wide">{title}</h2>
      {children}
    </section>
  );
}

function Text({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
      />
    </label>
  );
}

function Area({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      <textarea
        name={name}
        rows={3}
        defaultValue={defaultValue}
        className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
      />
    </label>
  );
}
