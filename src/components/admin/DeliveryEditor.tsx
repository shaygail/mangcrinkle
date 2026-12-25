"use client";

import { useActionState, type ReactNode } from "react";
import {
  deleteWebsiteItemAction,
  saveDeliveryAction,
  type EditorState,
} from "@/app/admin/content-actions";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import type { PromoCode } from "@/data/promo-codes";
import { DEFAULT_PICKUP_WINDOWS, type StoreOutlet } from "@/data/store-outlet";

const initial: EditorState = {};

export default function DeliveryEditor({
  outlet,
  promoCodes: savedPromos,
  revision = 0,
  notice,
}: {
  outlet: StoreOutlet;
  promoCodes: PromoCode[];
  revision?: number;
  notice?: string;
}) {
  const [state, action, pending] = useActionState(saveDeliveryAction, initial);
  const pickupWindows =
    outlet.pickupWindows.length > 0 ? outlet.pickupWindows : [...DEFAULT_PICKUP_WINDOWS];
  const blocked = new Set(outlet.blockedWindows ?? []);

  return (
    <>
      <form action={action} className="mx-auto max-w-3xl space-y-6">
        <input type="hidden" name="revision" value={revision} />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid/70">
            Orders &amp; delivery · Delivery &amp; promos
          </p>
          <h1 className="mt-2 font-display text-[44px] leading-none tracking-wide">
            Pickup, delivery, and codes
          </h1>
          <p className="mt-3 text-[15px] text-mang-brown-mid">
            Manage pickup windows, NZ shipping, Auckland time windows, and promo codes.
            Publish when you want the shop to use these settings.
          </p>
        </div>

        <Section title="Pickup">
          <Text label="Pickup name" name="outletName" defaultValue={outlet.name} />
          <Text label="Hours" name="outletHours" defaultValue={outlet.hours} />
          <Area label="Address" name="outletAddress" defaultValue={outlet.address} />
          <Area label="Pickup note" name="pickupNote" defaultValue={outlet.pickupNote} />
          <label className="flex items-center gap-2 text-[14px] font-bold text-mang-brown">
            <input
              type="checkbox"
              name="ordersPaused"
              defaultChecked={outlet.ordersPaused === true}
            />
            Pause all orders
          </label>
          <Area
            label="Message while orders are paused"
            name="ordersPausedNote"
            defaultValue={outlet.ordersPausedNote ?? ""}
          />
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]">
              Closed pickup times
            </p>
            <p className="text-[14px] text-mang-brown-mid">
              Tick a window to stop customers choosing it. Publish for the change to go live.
            </p>
            {pickupWindows.map((window) => (
              <label
                key={window}
                className="flex items-center gap-2 text-[14px] text-mang-brown"
              >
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
            Customers can choose delivery anywhere in New Zealand. For local areas (usually
            Auckland), you can still ask them to pick a drop-off window.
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
              outlet.deliveryNote ??
              "We deliver nationwide across New Zealand. Free shipping on orders $100 and above."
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
              outlet.deliveryLocalNote ??
              "Auckland-area deliveries need a drop-off window."
            }
          />
        </Section>

        <Section title="Promo codes">
          <p className="text-[14px] text-mang-brown-mid">
            Codes customers enter on the cart. Free delivery waives shipping under the threshold.
            Note codes are recorded on the order for you to honour manually.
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

        {state.error ? (
          <p
            className="border border-mang-brown/20 bg-mang-tan/50 px-3 py-2 text-[14px]"
            role="alert"
          >
            {state.error}
          </p>
        ) : null}
        {notice ? (
          <p
            className="border border-mang-brown/20 bg-white px-3 py-2 text-[14px]"
            role="status"
          >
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
            Publish delivery settings
          </button>
        </div>
      </form>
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
