"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { getItemUnitPrice, isDrink, isPack } from "@/lib/cart";
import {
  deliveryEnabled,
  deliveryNeedsWindow,
  shippingFeeFor,
} from "@/lib/delivery";
import {
  buildPickupSummary,
  loadPickupSession,
} from "@/lib/order-session";
import { firstOpenDay, hasOpenPickupDay, openWindows } from "@/lib/pickup";
import { preorderLineName } from "@/lib/preorder";
import { bookableWindows } from "@/lib/shop-visibility";
import { useProducts } from "@/context/ProductsContext";
import {
  DeliveryAddress,
  FulfillmentMethod,
  OrderItemPayload,
} from "@/types";
import Button from "@/components/Button";
import PickupCalendar from "@/components/cart/PickupCalendar";
import PickupPlace from "@/components/PickupPlace";
import {
  findPromo,
  promoWaivesShipping,
  type PromoCode,
} from "@/data/promo-codes";
import type { StoreOutlet } from "@/data/store-outlet";
import { paymentLabel, type PaymentMethod } from "@/lib/payment";

export type CheckoutSuccessMeta = {
  lines: { name: string; qty: number; total: number }[];
  subtotal: number;
  shipping?: number;
  pickup: string;
  payment: string;
  fulfillment?: FulfillmentMethod;
};

interface CheckoutFormProps {
  onBack: () => void;
  onSuccess: (orderId: string, meta: CheckoutSuccessMeta) => void;
  pickupSummary: string;
  scheduleKind?: "pickup" | "preorder";
  fulfillment?: FulfillmentMethod;
  submitLabel?: string;
  outletName?: string;
  outlet?: StoreOutlet;
  promos?: PromoCode[];
  cardEnabled?: boolean;
}

export default function CheckoutForm({
  onBack,
  onSuccess,
  pickupSummary,
  scheduleKind = "pickup",
  fulfillment: fulfillmentProp = "pickup",
  submitLabel = "Place Order",
  outletName = "Auckland",
  outlet,
  promos = [],
  cardEnabled = false,
}: CheckoutFormProps) {
  const { products } = useProducts();
  const { items, subtotal, clearCart } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const pickupWindows = useMemo(
    () => (outlet ? bookableWindows(outlet) : []),
    [outlet]
  );
  const [deliveryDay, setDeliveryDay] = useState(0);
  const [deliveryTime, setDeliveryTime] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);

  const fulfillment: FulfillmentMethod =
    outlet && deliveryEnabled(outlet) && fulfillmentProp === "delivery"
      ? "delivery"
      : "pickup";
  const shipping =
    fulfillment === "delivery" && outlet
      ? shippingFeeFor(outlet, subtotal, {
          waiveShipping: promoWaivesShipping(appliedPromo),
        })
      : 0;
  const total = subtotal + shipping;
  const selectedPaymentLabel = paymentLabel(payment);

  useEffect(() => {
    const session = loadPickupSession(pickupWindows);
    setAppliedPromo(findPromo(promos, session.promo));
  }, [pickupWindows, promos]);
  const draftDeliveryAddress = {
    line1: line1.trim(),
    suburb: suburb.trim(),
    city: city.trim(),
    postcode: postcode.trim(),
  };
  const needsLocalWindow =
    fulfillment === "delivery" &&
    outlet != null &&
    Boolean(draftDeliveryAddress.suburb && draftDeliveryAddress.city && draftDeliveryAddress.postcode) &&
    deliveryNeedsWindow(outlet, draftDeliveryAddress);
  const deliveryTimes = openWindows(pickupWindows, deliveryDay);
  const deliveryScheduleOpen = hasOpenPickupDay(pickupWindows);

  useEffect(() => {
    if (!needsLocalWindow || pickupWindows.length === 0) return;
    const session = loadPickupSession(pickupWindows);
    setDeliveryDay(session.dayOffset);
    setDeliveryTime(session.time);
  }, [needsLocalWindow, pickupWindows]);

  useEffect(() => {
    if (!needsLocalWindow) return;
    const open = openWindows(pickupWindows, deliveryDay);
    if (open.length === 0) {
      const nextDay = firstOpenDay(pickupWindows);
      if (nextDay !== deliveryDay) setDeliveryDay(nextDay);
      return;
    }
    if (!open.includes(deliveryTime)) setDeliveryTime(open[0] ?? "");
  }, [deliveryDay, deliveryTime, needsLocalWindow, pickupWindows]);

  const scheduleHeading = useMemo(() => {
    if (scheduleKind === "preorder") return "2. Pre-order";
    if (fulfillment === "delivery") return "3. Delivery window";
    return "2. Pickup Schedule";
  }, [fulfillment, scheduleKind]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const deliveryAddress: DeliveryAddress | undefined =
      fulfillment === "delivery"
        ? {
            line1: line1.trim(),
            ...(line2.trim() ? { line2: line2.trim() } : {}),
            suburb: suburb.trim(),
            city: city.trim(),
            postcode: postcode.trim(),
          }
        : undefined;

    const localWindowRequired =
      fulfillment === "delivery" &&
      outlet != null &&
      deliveryAddress != null &&
      deliveryNeedsWindow(outlet, deliveryAddress);

    if (localWindowRequired && !deliveryTimes.includes(deliveryTime)) {
      setError("Please choose a delivery window for Auckland-area orders.");
      setSubmitting(false);
      return;
    }

    const localSummary = localWindowRequired
      ? buildPickupSummary(deliveryDay, deliveryTime)
      : "";
    const schedulePrefix =
      scheduleKind === "preorder"
        ? pickupSummary
        : fulfillment === "delivery"
          ? localWindowRequired
            ? `Delivery: ${localSummary}`
            : "Delivery"
          : `Pickup: ${pickupSummary}`;
    const scheduleNote = `${schedulePrefix} · ${selectedPaymentLabel}`;
    const promoNote = appliedPromo ? `Promo: ${appliedPromo.code}` : "";
    const combinedNotes = [scheduleNote, promoNote, notes.trim()]
      .filter(Boolean)
      .join("\n");

    const lines = items.map((item) => ({
      name: preorderLineName(item.product.name, item.preorderMonth),
      qty: item.quantity,
      total: getItemUnitPrice(products, item) * item.quantity,
    }));

    const payload = {
      customer: {
        name,
        email,
        phone,
        notes: combinedNotes || undefined,
      },
      payment,
      fulfillment,
      deliveryAddress,
      website,
      items: items.map(
        (item): OrderItemPayload => ({
          productId: item.product.id,
          quantity: item.quantity,
          ...(isDrink(item.product) && item.milk ? { milk: item.milk } : {}),
          ...(isPack(item.product) && item.packSelections
            ? { packSelections: item.packSelections }
            : {}),
          ...(item.preorderMonth ? { preorderMonth: item.preorderMonth } : {}),
        })
      ),
    };

    try {
      if (payment === "card") {
        const res = await fetch("/api/checkout/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as {
          success?: boolean;
          url?: string;
          error?: string;
        };
        if (!res.ok || !data.success || !data.url) {
          setError(data.error ?? "Something went wrong. Please try again.");
          return;
        }
        window.location.assign(data.url);
        return;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        success?: boolean;
        orderId?: string;
        error?: string;
      };

      if (!res.ok || !data.success || !data.orderId) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      onSuccess(data.orderId, {
        lines,
        subtotal: total,
        shipping,
        pickup:
          fulfillment === "delivery"
            ? localWindowRequired
              ? localSummary
              : "Delivery"
            : pickupSummary,
        payment: selectedPaymentLabel,
        fulfillment,
      });
      clearCart();
    } catch {
      setError("Could not reach the server. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  const fieldClass =
    "w-full min-h-11 bg-white border-[1.5px] border-mang-brown rounded-lg px-4 py-3 text-sm text-mang-brown focus:outline-none focus:ring-2 focus:ring-mang-orange/40";
  const labelClass =
    "block text-[12px] font-extrabold uppercase tracking-wide text-mang-brown-mid mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <section className="space-y-3">
        <h3 className="menu-title-3d text-xl">1. Contact Information</h3>
        <div className="bg-mang-cream border border-mang-brown/10 p-4 sm:p-5 space-y-4 ">
          <div>
            <label htmlFor="checkout-name" className={labelClass}>
              Full Name *
            </label>
            <input
              id="checkout-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="checkout-email" className={labelClass}>
              Email Address *
            </label>
            <input
              id="checkout-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="checkout-phone" className={labelClass + " mb-0"}>
                Mobile Number *
              </label>
              {phone.trim().length >= 8 && (
                <span className="text-[10px] font-bold text-mang-brown">
                  ✓ Valid for SMS notifications
                </span>
              )}
            </div>
            <input
              id="checkout-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="checkout-notes" className={labelClass}>
              Extra Notes{" "}
              <span className="font-normal normal-case">(optional)</span>
            </label>
            <textarea
              id="checkout-notes"
              rows={2}
              maxLength={500}
              placeholder="Dietary notes, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={fieldClass + " resize-none"}
            />
          </div>
        </div>
      </section>

      {fulfillment === "delivery" ? (
        <section className="space-y-3">
          <h3 className="menu-title-3d text-xl">2. Delivery address (NZ)</h3>
          <div className="bg-mang-cream border border-mang-brown/10 p-4 sm:p-5 space-y-4 ">
            {outlet?.deliveryNote ? (
              <p className="text-sm text-mang-brown-mid">{outlet.deliveryNote}</p>
            ) : null}
            <div>
              <label htmlFor="checkout-line1" className={labelClass}>
                Street address *
              </label>
              <input
                id="checkout-line1"
                type="text"
                required
                autoComplete="address-line1"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="checkout-line2" className={labelClass}>
                Apartment / unit{" "}
                <span className="font-normal normal-case">(optional)</span>
              </label>
              <input
                id="checkout-line2"
                type="text"
                autoComplete="address-line2"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className={fieldClass}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-suburb" className={labelClass}>
                  Suburb *
                </label>
                <input
                  id="checkout-suburb"
                  type="text"
                  required
                  autoComplete="address-level3"
                  value={suburb}
                  onChange={(e) => setSuburb(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="checkout-city" className={labelClass}>
                  City / town *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  autoComplete="address-level2"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
            <div className="max-w-[10rem]">
              <label htmlFor="checkout-postcode" className={labelClass}>
                Postcode *
              </label>
              <input
                id="checkout-postcode"
                type="text"
                required
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="\d{4}"
                maxLength={4}
                value={postcode}
                onChange={(e) => setPostcode(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className={fieldClass}
              />
            </div>
            <p className="text-xs text-mang-brown-mid">New Zealand only.</p>
          </div>
        </section>
      ) : null}

      {needsLocalWindow ? (
        <section className="space-y-3">
          <h3 className="menu-title-3d text-xl">{scheduleHeading}</h3>
          <div className="space-y-3">
            {outlet?.deliveryLocalNote ? (
              <p className="text-sm text-mang-brown-mid">{outlet.deliveryLocalNote}</p>
            ) : null}
            {!deliveryScheduleOpen ? (
              <p className="text-sm text-mang-brown">
                No delivery windows are open right now. Please choose pickup, or try again later.
              </p>
            ) : (
              <div className="space-y-2.5">
                <PickupCalendar
                  dayOffset={deliveryDay}
                  isDayOpen={(day) => openWindows(pickupWindows, day).length > 0}
                  onChange={(day) => {
                    const open = openWindows(pickupWindows, day);
                    setDeliveryDay(day);
                    if (!open.includes(deliveryTime)) setDeliveryTime(open[0] ?? "");
                  }}
                />
                <select
                  aria-label="Delivery time"
                  required
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="min-h-11 w-full rounded-lg border-[1.5px] border-mang-brown bg-white px-3 text-sm font-bold text-mang-brown"
                >
                  {deliveryTimes.map((time) => (
                    <option key={time} value={time}>
                      {time}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>
      ) : null}

      {fulfillment === "pickup" || scheduleKind === "preorder" ? (
        <section className="space-y-3">
          <h3 className="menu-title-3d text-xl">{scheduleHeading}</h3>
          <div className="space-y-3">
            {fulfillment === "pickup" ? (
              outlet ? (
                <PickupPlace outlet={outlet} />
              ) : (
                <p className="font-bold text-sm text-mang-brown">{outletName}</p>
              )
            ) : null}
            <p className="text-sm text-mang-brown">
              {scheduleKind === "preorder"
                ? pickupSummary
                : `Window: ${pickupSummary}`}
            </p>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h3 className="menu-title-3d text-xl">
          {fulfillment === "delivery" ? (needsLocalWindow ? "4. Payment Preference" : "3. Payment Preference") : "3. Payment Preference"}
        </h3>
        <p className="text-xs text-mang-brown-mid -mt-1">
          {cardEnabled
            ? "Pay by card now, by bank transfer, or when you pick up."
            : "Pay by bank transfer, or when you pick up."}
        </p>
        <div className="space-y-2">
          {(
            [
              ...(cardEnabled
                ? [
                    {
                      id: "card" as const,
                      title: "Card",
                      desc: "Pay now on the secure Stripe page.",
                      icon: "💳",
                    },
                  ]
                : []),
              {
                id: "bank" as const,
                title: "Bank transfer",
                desc: "Account details show on the next page and in your email.",
                icon: "🏦",
              },
              {
                id: "cash" as const,
                title: "Upon pickup",
                desc:
                  fulfillment === "delivery"
                    ? "Pay when your order is handed over."
                    : "Pay when you collect your order.",
                icon: "💵",
              },
            ]
          ).map((opt) => {
            const selected = payment === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPayment(opt.id)}
                className={`w-full flex items-center justify-between gap-3 p-4 rounded-xl text-left transition-colors ${
                  selected
                    ? "bg-mang-cream border-[3px] border-mang-brown "
                    : "bg-mang-cream-light border-[1.5px] border-mang-brown"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      selected
                        ? "border-mang-brown bg-mang-brown"
                        : "border-mang-brown"
                    }`}
                    aria-hidden
                  >
                    {selected && (
                      <span className="size-1.5 rounded-full bg-mang-cream" />
                    )}
                  </span>
                  <span>
                    <span className="block font-bold text-sm text-mang-brown">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-mang-brown-mid">
                      {opt.desc}
                    </span>
                  </span>
                </span>
                <span className="text-xl shrink-0" aria-hidden>
                  {opt.icon}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-mang-cream border border-mang-brown/10 p-5 space-y-3 ">
        <h3 className="menu-title-3d text-xl">
          {fulfillment === "delivery" ? (needsLocalWindow ? "5. Order Summary" : "4. Order Summary") : "4. Order Summary"}
        </h3>
        <ul className="space-y-1.5 text-sm text-mang-brown">
          {items.map((item) => (
            <li
              key={item.lineId}
              className="flex justify-between gap-3"
            >
              <span>
                {preorderLineName(item.product.name, item.preorderMonth)} (Qty: {item.quantity})
              </span>
              <span className="font-bold shrink-0">
                $
                {(
                  getItemUnitPrice(products, item) * item.quantity
                ).toFixed(2)}
              </span>
            </li>
          ))}
          {fulfillment === "delivery" ? (
            <li className="flex justify-between gap-3">
              <span>{outlet?.deliveryLabel?.trim() || "NZ delivery"}</span>
              <span className="font-bold shrink-0">
                {shipping > 0 ? `$${shipping.toFixed(2)}` : "Free"}
              </span>
            </li>
          ) : null}
        </ul>
        <div className="border-t border-dashed border-mang-brown/30 pt-3 flex justify-between items-center">
          <span className="menu-title-3d text-lg">
            {payment === "card"
              ? "Total"
              : fulfillment === "delivery"
                ? "Order total"
                : "Due at pickup"}
          </span>
          <span className="font-extrabold text-xl text-mang-brown">
            ${total.toFixed(2)}
          </span>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="yellow"
          pop
          fullWidth
          disabled={submitting || (needsLocalWindow && !deliveryScheduleOpen)}
        >
          {submitting
            ? payment === "card"
              ? "Opening card payment…"
              : "Sending order…"
            : payment === "card"
              ? `Pay by card • $${total.toFixed(2)}`
              : `${submitLabel} • $${total.toFixed(2)}`}
        </Button>
      </section>

      <button
        type="button"
        onClick={onBack}
        disabled={submitting}
        className="w-full min-h-11 text-center text-sm text-mang-brown-mid hover:text-mang-brown underline disabled:opacity-50 py-3"
      >
        Back to box
      </button>
    </form>
  );
}
