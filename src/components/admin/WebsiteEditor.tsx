"use client";

import { useActionState, type ReactNode } from "react";
import { deleteWebsiteItemAction, saveWebsiteAction, type EditorState } from "@/app/admin/content-actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import type { HomepageContent, OrderStep } from "@/data/homepage";
import type { PromoCode } from "@/data/promo-codes";
import { DEFAULT_PICKUP_WINDOWS, type StoreOutlet } from "@/data/store-outlet";
import type { StorefrontCopy } from "@/data/storefront-copy";

const initial: EditorState = {};

export default function WebsiteEditor({
  homepage,
  outlet,
  copy,
  orderSteps,
  promoCodes: savedPromos,
  revision = 0,
  notice,
}: {
  homepage: HomepageContent;
  outlet: StoreOutlet;
  copy: StorefrontCopy;
  orderSteps: OrderStep[];
  promoCodes: PromoCode[];
  revision?: number;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveWebsiteAction, initial);
  const pickupWindows =
    outlet.pickupWindows.length > 0 ? outlet.pickupWindows : [...DEFAULT_PICKUP_WINDOWS];
  const blocked = new Set(outlet.blockedWindows ?? []);

  return (
    <>
    <form action={action} className="mx-auto max-w-3xl space-y-6">
      <input type="hidden" name="revision" value={revision} />
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid/70">
          Website
        </p>
        <h1 className="mt-2 font-display text-[44px] leading-none tracking-wide">
          Edit the homepage
        </h1>
        <p className="mt-3 text-[15px] text-mang-brown-mid">
          Homepage, pickup, quotes, and cart. Products and shop headings have their own pages.
        </p>
      </div>

      <Section title="Announcement">
        <p className="text-[14px] text-mang-brown-mid">
          This is the brown bar across the top of every page. Leave it blank to hide the bar. Publish the homepage for it to go live.
        </p>
        <Area label="Announcement" name="announcementText" defaultValue={homepage.announcementText} />
      </Section>

      <Section title="Homepage">
        <Text label="Headline" name="heroTitle" defaultValue={homepage.heroTitle} />
        <Text label="Subheadline" name="heroSubtitle" defaultValue={homepage.heroSubtitle} />
        <Area label="Hero description" name="heroDescription" defaultValue={homepage.heroDescription} />
        <Text label="Hero button" name="heroButtonText" defaultValue={homepage.heroButtonText} />
        <Text label="Fan favourites heading" name="bestSellersTitle" defaultValue={homepage.bestSellersTitle} />
        <Photo
          label="Hero photo"
          name="heroImage"
          fileName="heroPhoto"
          current={homepage.heroImage}
          hint="The full-screen photo behind the logo. JPG, PNG, or WebP. 5 MB max. Leave the file empty to keep the current picture. Publish the homepage for it to go live."
        />
      </Section>

      <Section title="Story & closing banner">
        <Text label="Story title" name="storyTitle" defaultValue={homepage.storyTitle} />
        <Area label="Story" name="storyBody" defaultValue={homepage.storyBody} />
        <Text label="Banner title" name="ctaTitle" defaultValue={homepage.ctaTitle} />
        <Area label="Banner text" name="ctaBody" defaultValue={homepage.ctaBody} />
        <Photo
          label="Banner photo"
          name="ctaBackgroundImage"
          fileName="ctaPhoto"
          current={homepage.ctaBackgroundImage}
          hint="The photo behind the closing banner. JPG, PNG, or WebP. 5 MB max. Leave the file empty to keep the current picture."
        />
        <Text label="Footer line" name="footerTagline" defaultValue={homepage.footerTagline} />
        <Area label="Search description" name="siteDescription" defaultValue={homepage.siteDescription} />
      </Section>

      <Section title="Socials">
        <p className="text-[14px] text-mang-brown-mid">
          Instagram, Facebook, and TikTok in the footer. Leave one blank to hide it. Publish the homepage for it to go live.
        </p>
        <Text label="Instagram" name="instagramUrl" defaultValue={socialHref(homepage, "Instagram")} />
        <Text label="Facebook" name="facebookUrl" defaultValue={socialHref(homepage, "Facebook")} />
        <Text label="TikTok" name="tiktokUrl" defaultValue={socialHref(homepage, "TikTok")} />
      </Section>

      <Section title="Pickup">
        <Text label="Pickup name" name="outletName" defaultValue={outlet.name} />
        <Text label="Hours" name="outletHours" defaultValue={outlet.hours} />
        <Area label="Address" name="outletAddress" defaultValue={outlet.address} />
        <Area label="Pickup note" name="pickupNote" defaultValue={outlet.pickupNote} />
        <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
          <input type="checkbox" name="ordersPaused" defaultChecked={outlet.ordersPaused === true} />
          Pause all orders
        </label>
        <Area
          label="Message while orders are paused"
          name="ordersPausedNote"
          defaultValue={outlet.ordersPausedNote ?? ""}
        />
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Closed pickup times</p>
          <p className="text-[14px] text-mang-brown-mid">
            Tick a window to stop customers choosing it. Publish the homepage for the change to go live.
          </p>
          {pickupWindows.map((window) => (
            <label key={window} className="flex items-center gap-2 text-[14px] text-mang-brown">
              <input
                type="checkbox"
                name="blockedWindow"
                value={window}
                defaultChecked={blocked.has(window)}
              />
              {window}
            </label>
          ))}
        </div>
      </Section>

      <Section title="NZ delivery">
        <p className="text-[14px] text-mang-brown-mid">
          Customers can choose delivery anywhere in New Zealand. For local areas (usually Auckland),
          you can still ask them to pick a drop-off window. Publish the homepage for changes to go
          live.
        </p>
        <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
          <input
            type="checkbox"
            name="deliveryEnabled"
            defaultChecked={outlet.deliveryEnabled !== false}
          />
          Offer NZ delivery
        </label>
        <Text
          label="Delivery label"
          name="deliveryLabel"
          defaultValue={outlet.deliveryLabel ?? "NZ delivery"}
        />
        <Text
          label="Flat shipping fee (NZD)"
          name="deliveryFee"
          defaultValue={String(outlet.deliveryFee ?? 12)}
        />
        <Text
          label="Free shipping from (NZD, 0 = never)"
          name="deliveryFreeMin"
          defaultValue={String(outlet.deliveryFreeMin ?? 100)}
        />
        <Area
          label="Delivery note"
          name="deliveryNote"
          defaultValue={
            outlet.deliveryNote ?? "We deliver nationwide across New Zealand."
          }
        />
        <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
          <input
            type="checkbox"
            name="deliveryLocalWindows"
            defaultChecked={outlet.deliveryLocalWindows !== false}
          />
          Ask for a time window on local deliveries
        </label>
        <Area
          label="Local areas (comma-separated names or postcode prefixes)"
          name="deliveryLocalAreas"
          defaultValue={
            outlet.deliveryLocalAreas ??
            "Auckland, North Shore, Waitakere, Manukau, Papakura, Hibiscus Coast, Rodney, Franklin, Albany, Takapuna, Henderson, Botany, Howick, Orewa, 06, 09, 10, 20, 21"
          }
          rows={4}
        />
        <Area
          label="Local delivery window note"
          name="deliveryLocalNote"
          defaultValue={
            outlet.deliveryLocalNote ?? "Auckland-area deliveries need a drop-off window."
          }
        />
      </Section>

      <Section title="Promo codes">
        <p className="text-[14px] text-mang-brown-mid">
          Codes customers can enter on the cart. Free delivery waives shipping even under the
          threshold above. Note codes are recorded on the order for you to honour manually.
          Publish the homepage for changes to go live.
        </p>
        {savedPromos.map((promo, index) => (
          <div key={`${promo.code}-${index}`} className="space-y-3 border border-mang-tan p-3">
            <Text label="Code" name={`promoCode:${index}`} defaultValue={promo.code} />
            <label className="block space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em]">Effect</span>
              <select
                name={`promoEffect:${index}`}
                defaultValue={promo.effect}
                className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
              >
                <option value="free_delivery">Free delivery</option>
                <option value="note">Note only (no automatic discount)</option>
              </select>
            </label>
            <Area
              label="Message when applied"
              name={`promoMessage:${index}`}
              defaultValue={promo.message}
            />
            <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
              <input
                type="checkbox"
                name={`promoEnabled:${index}`}
                defaultChecked={promo.enabled !== false}
              />
              Enabled
            </label>
            <ConfirmSubmit
              form={`delete-promo-${index}`}
              message={`Delete promo ${promo.code}?`}
              className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown"
            >
              Delete promo
            </ConfirmSubmit>
          </div>
        ))}
        <div className="space-y-3 border border-dashed border-mang-tan p-3">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown-mid">
            Add another promo
          </p>
          <Text label="Code" name={`promoCode:${savedPromos.length}`} defaultValue="" />
          <label className="block space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em]">Effect</span>
            <select
              name={`promoEffect:${savedPromos.length}`}
              defaultValue="free_delivery"
              className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
            >
              <option value="free_delivery">Free delivery</option>
              <option value="note">Note only (no automatic discount)</option>
            </select>
          </label>
          <Area
            label="Message when applied"
            name={`promoMessage:${savedPromos.length}`}
            defaultValue=""
          />
          <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
            <input
              type="checkbox"
              name={`promoEnabled:${savedPromos.length}`}
              defaultChecked
            />
            Enabled
          </label>
        </div>
      </Section>

      <Section title="How to order">
        {orderSteps.map((step, index) => (
          <div key={step.id} className="space-y-3 border border-mang-tan p-3">
            <Text label={`Step ${step.stepNumber} title`} name={`stepTitle:${index}`} defaultValue={step.title} />
            <Area label="Step text" name={`stepDescription:${index}`} defaultValue={step.description} />
            <ConfirmSubmit
              form={`delete-step-${index}`}
              message={`Delete step ${step.stepNumber}?`}
              className="text-[12px] font-bold uppercase tracking-[0.14em] text-mang-brown"
            >
              Delete step
            </ConfirmSubmit>
          </div>
        ))}
      </Section>

      <Section title="Google reviews">
        <p className="text-[14px] text-mang-brown-mid">
          Paste the Google link for your reviews. What Crinkle Fans Say uses this link, and does not show written quotes. Leave it blank to hide the section. Publish the homepage for it to go live.
        </p>
        <Text
          label="Google review link"
          name="googleReviewUrl"
          defaultValue={
            !homepage.googleReviewUrl || homepage.googleReviewUrl.trim() === "#"
              ? ""
              : homepage.googleReviewUrl
          }
        />
      </Section>

      <Section title="Cart & confirmation">
        <Text label="Cart heading" name="cartTitle" defaultValue={copy.cartTitle} />
        <Area label="Empty cart message" name="cartEmptyBody" defaultValue={copy.cartEmptyBody} />
        <Text label="Confirmation heading" name="confirmationTitle" defaultValue={copy.confirmationTitle} />
        <Area label="Confirmation message" name="confirmationBody" defaultValue={copy.confirmationBody} />
        <Area label="What to do next" name="confirmationNext" defaultValue={copy.confirmationNext} />
        <Text label="Confirmation button" name="confirmationCta" defaultValue={copy.confirmationCta} />
      </Section>

      <Section title="Bank transfer">
        <p className="text-[14px] text-mang-brown-mid">
          Shown on the confirmation page and added to the customer email when they choose bank transfer. Leave the account blank to hide it. Publish the homepage for it to go live.
        </p>
        <Text label="Account name" name="bankAccountName" defaultValue={copy.bankAccountName} />
        <Text label="Bank" name="bankName" defaultValue={copy.bankName} />
        <Text label="Account number" name="bankAccountNumber" defaultValue={copy.bankAccountNumber} />
        <Area label="Payment note" name="bankPaymentNote" defaultValue={copy.bankPaymentNote} />
      </Section>

      <Section title="Customer email">
        <p className="text-[14px] text-mang-brown-mid">
          This is the email the customer receives. Use {"{name}"}, {"{orderId}"}, and {"{total}"} where you want their name, order number, and total. The order list is added underneath. Bank details are added when they pay by transfer.
        </p>
        <Text label="Subject" name="customerEmailSubject" defaultValue={copy.customerEmailSubject} />
        <Area label="Message" name="customerEmailBody" defaultValue={copy.customerEmailBody} rows={8} />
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
          Publish homepage
        </button>
      </div>
    </form>
    {orderSteps.map((step, index) => (
      <form id={`delete-step-${index}`} key={`delete-step-${step.id}`} action={deleteWebsiteItemAction}>
        <input type="hidden" name="kind" value="step" />
        <input type="hidden" name="index" value={index} />
      </form>
    ))}
    {savedPromos.map((promo, index) => (
      <form
        id={`delete-promo-${index}`}
        key={`delete-promo-${promo.code}-${index}`}
        action={deleteWebsiteItemAction}
      >
        <input type="hidden" name="kind" value="promo" />
        <input type="hidden" name="index" value={index} />
      </form>
    ))}
    </>
  );
}

function socialHref(homepage: HomepageContent, label: string) {
  const href =
    homepage.footerSocialLinks?.find((link) => link.label.toLowerCase() === label.toLowerCase())
      ?.href ?? "";
  const trimmed = href.trim();
  return !trimmed || trimmed === "#" ? "" : trimmed;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border border-mang-brown/20 bg-white p-5">
      <h2 className="font-display text-[28px] tracking-wide">{title}</h2>
      {children}
    </section>
  );
}

function Photo({
  label,
  name,
  fileName,
  current,
  hint,
}: {
  label: string;
  name: string;
  fileName: string;
  current: string;
  hint: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      {current ? (
        <img
          src={current}
          alt=""
          className="h-40 w-full border border-mang-brown/20 bg-mang-cream object-cover"
        />
      ) : (
        <p className="text-[14px] text-mang-brown-mid">No photo yet.</p>
      )}
      <input type="hidden" name={name} value={current} />
      <input
        type="file"
        name={fileName}
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="block w-full text-[14px] file:mr-3 file:border file:border-mang-brown file:bg-mang-orange-bright file:px-3 file:py-2 file:text-[11px] file:font-extrabold file:uppercase file:tracking-[0.14em] file:text-mang-brown"
      />
      <span className="block text-[12px] text-mang-brown-mid">{hint}</span>
    </label>
  );
}

function Text({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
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
  rows = 3,
}: {
  label: string;
  name: string;
  defaultValue: string;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="w-full border border-mang-brown/25 px-3 py-2.5 text-[15px]"
      />
    </label>
  );
}
