"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { getBestSellers } from "@/data/products";
import { resolveProductImage } from "@/lib/images";
import {
  buildPickupSummary,
  defaultPickupSession,
  loadPickupSession,
  savePickupSession,
} from "@/lib/order-session";
import { deliveryEnabled, shippingFeeFor } from "@/lib/delivery";
import { firstOpenDay, hasOpenPickupDay, openWindows } from "@/lib/pickup";
import PickupCalendar from "@/components/cart/PickupCalendar";
import { bookableWindows } from "@/lib/shop-visibility";
import { isPreorderOnly, preorderMonthLabel, preorderScheduleLabel } from "@/lib/preorder";
import {
  findPromo,
  normalizePromoCode,
  promoWaivesShipping,
  type PromoCode,
} from "@/data/promo-codes";
import { confirmPickupLabel } from "@/data/storefront-copy";
import PickupPlace from "@/components/PickupPlace";
import {
  formatPackSelectionsSummary,
  getItemUnitPrice,
  isDrink,
  isPack,
  milkOptions,
} from "@/lib/cart";
import { MilkType, type FulfillmentMethod } from "@/types";
import ProductImage from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import Button from "@/components/Button";
import { PackFlavourPicker } from "@/components/shop/PackFlavourPicker";
import type { StorefrontCopy } from "@/data/storefront-copy";
import type { StoreOutlet } from "@/data/store-outlet";

export default function CartPageClient({
  copy,
  outlet,
  promos,
}: {
  copy: StorefrontCopy;
  outlet: StoreOutlet;
  promos: PromoCode[];
}) {
  const router = useRouter();
  const { products } = useProducts();
  const {
    items,
    removeItem,
    updateQuantity,
    updateMilk,
    updatePackSelections,
    subtotal,
    itemCount,
    hydrated,
  } = useCart();

  const pickupWindows = useMemo(() => bookableWindows(outlet), [outlet]);
  const initialPickup = defaultPickupSession(pickupWindows);
  const [expandedPackLine, setExpandedPackLine] = useState<string | null>(null);
  const [pickupDay, setPickupDay] = useState(initialPickup.dayOffset);
  const [pickupTime, setPickupTime] = useState(initialPickup.time);
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(
    initialPickup.fulfillment === "delivery" ? "delivery" : "pickup"
  );
  const [promo, setPromo] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const offerDelivery = deliveryEnabled(outlet);

  const suggestions = useMemo(
    () => getBestSellers(products).slice(0, 3),
    [products]
  );

  useEffect(() => {
    const session = loadPickupSession(pickupWindows);
    setPickupDay(session.dayOffset);
    setPickupTime(session.time);
    setFulfillment(
      offerDelivery && session.fulfillment === "delivery" ? "delivery" : "pickup"
    );
    setPromo(session.promo);
    setAppliedPromo(findPromo(promos, session.promo));
    setReady(true);
  }, [offerDelivery, pickupWindows, promos]);

  useEffect(() => {
    if (!ready) return;
    const open = openWindows(pickupWindows, pickupDay);
    if (open.length === 0) {
      const nextDay = firstOpenDay(pickupWindows);
      if (nextDay !== pickupDay) setPickupDay(nextDay);
      return;
    }
    if (!open.includes(pickupTime)) setPickupTime(open[0] ?? "");
  }, [ready, pickupDay, pickupTime, pickupWindows]);

  useEffect(() => {
    if (!ready) return;
    savePickupSession({
      dayOffset: pickupDay,
      time: pickupTime,
      summary: buildPickupSummary(pickupDay, pickupTime),
      promo,
      fulfillment: offerDelivery ? fulfillment : "pickup",
    });
  }, [fulfillment, offerDelivery, pickupDay, pickupTime, promo, ready]);

  const activeExpandedPackLine =
    expandedPackLine && items.some((item) => item.lineId === expandedPackLine)
      ? expandedPackLine
      : null;

  const timesForDay = openWindows(pickupWindows, pickupDay);
  const scheduleOpen = hasOpenPickupDay(pickupWindows);
  const preorderOnly = isPreorderOnly(items);
  const preorderSummary = preorderScheduleLabel(items.map((item) => item.preorderMonth));

  const shipping =
    offerDelivery && fulfillment === "delivery"
      ? shippingFeeFor(outlet, subtotal, {
          waiveShipping: promoWaivesShipping(appliedPromo),
        })
      : 0;
  const estimatedTotal = subtotal + shipping;
  const freeFrom =
    typeof outlet.deliveryFreeMin === "number" && outlet.deliveryFreeMin > 0
      ? outlet.deliveryFreeMin
      : 0;

  const chosenFulfillment = offerDelivery ? fulfillment : "pickup";
  const needsPickupWindow = chosenFulfillment === "pickup" && !preorderOnly;

  const goCheckout = () => {
    if (needsPickupWindow && !timesForDay.includes(pickupTime)) return;
    savePickupSession({
      dayOffset: pickupDay,
      time: pickupTime,
      summary: preorderOnly
        ? preorderSummary
        : chosenFulfillment === "delivery"
          ? outlet.deliveryLabel?.trim() || "NZ delivery"
          : buildPickupSummary(pickupDay, pickupTime),
      promo,
      fulfillment: chosenFulfillment,
    });
    router.push("/checkout");
  };

  if (!hydrated) {
    return (
      <div className="bg-mang-cream-light min-h-[50vh] flex items-center justify-center">
        <p className="text-sm text-mang-brown-mid">Loading your box…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-mang-cream-light">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-20 py-12 lg:py-16 space-y-12">
          <div className="max-w-3xl">
            <h1 className="menu-title-3d text-5xl sm:text-6xl mb-4">
              {copy.cartEmptyTitle}
            </h1>
            <p className="mb-8 max-w-md text-sm leading-6 text-mang-brown-mid">
              {copy.cartEmptyBody}
            </p>
            <Button href="/shop" variant="yellow" pop className="min-w-[280px]">
              {copy.cartEmptyCta}
            </Button>
          </div>

          {suggestions.length > 0 && (
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-mang-brown-mid text-center mb-1">
                Craved Favourites
              </p>
              <h2 className="menu-title-3d text-3xl text-center mb-6">
                Popular Additions
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
                {suggestions.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-mang-cream-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-20 pt-8 lg:pt-10 pb-16 lg:pb-20">
        <div className="mb-6 lg:mb-8">
          <h1 className="menu-title-3d text-4xl lg:text-[42px] leading-none">
            {copy.cartTitle}
          </h1>
          <p className="text-sm italic text-mang-brown-mid mt-1">
            Review your sweet assorted crinkles &amp; configure pickup windows
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-8 items-start">
          {/* Left: items */}
          <div className="flex-1 w-full min-w-0 space-y-4 lg:space-y-6">
            <ul className="space-y-4">
              {items.map((item) => {
                const unitPrice = getItemUnitPrice(products, item);
                const drink = isDrink(item.product);
                const pack = isPack(item.product);
                const packExpanded = activeExpandedPackLine === item.lineId;
                const lineTotal = unitPrice * item.quantity;

                return (
                  <li
                    key={item.lineId}
                    className="bg-white border border-mang-brown/10 p-4 "
                  >
                    <div className="flex gap-4 items-start sm:items-center">
                      <div className="relative size-[80px] sm:size-[100px] shrink-0 rounded-[10px] overflow-hidden border-[1.5px] border-mang-brown bg-mang-tan">
                        <ProductImage
                          src={resolveProductImage(item.product)}
                          alt={item.product.name}
                          fallback={resolveProductImage(item.product)}
                          fill
                          className="object-cover"
                          sizes="100px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {item.product.badge && (
                              <span className="inline-block mb-1 bg-mang-orange-bright border border-mang-brown text-xs font-extrabold uppercase px-1.5 py-0.5 rounded">
                                {item.product.badge}
                              </span>
                            )}
                            <h2 className="menu-product-title text-xl sm:text-2xl uppercase tracking-wide leading-tight">
                              {item.product.name}
                            </h2>
                            {item.preorderMonth ? (
                              <p className="mt-1 text-[12px] font-bold uppercase tracking-wide text-mang-brown-mid">
                                Pre-order · {preorderMonthLabel(item.preorderMonth)}
                              </p>
                            ) : null}
                          </div>
                          <p className="font-extrabold text-mang-brown shrink-0">
                            ${lineTotal.toFixed(2)}
                          </p>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-3">
                          <p className="text-[13px] text-mang-brown-mid">
                            Unit Price: ${unitPrice.toFixed(2)} each
                          </p>
                          <div className="inline-flex items-center gap-3 self-start rounded-full border-[1.5px] border-mang-brown bg-mang-cream-light px-3 py-1.5 text-sm font-extrabold">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.lineId, item.quantity - 1)
                              }
                              className="min-h-8 min-w-8 text-mang-brown-mid"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="min-w-4 text-center text-mang-brown">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.lineId, item.quantity + 1)
                              }
                              className="min-h-8 min-w-8 text-mang-brown-mid"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {pack && item.packSelections && (
                          <div className="mt-3">
                            <p className="text-xs text-mang-brown/80 mb-2">
                              {formatPackSelectionsSummary(
                                products,
                                item.packSelections
                              )}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPackLine(
                                  packExpanded ? null : item.lineId
                                )
                              }
                              className="text-xs font-bold underline text-mang-brown"
                            >
                              {packExpanded ? "Hide flavours" : "Edit flavours"}
                            </button>
                            {packExpanded && (
                              <div className="mt-3 p-3 bg-mang-tan/60 rounded-xl border border-mang-brown/15">
                                <PackFlavourPicker
                                  pack={item.product}
                                  selections={item.packSelections}
                                  onChange={(selections) =>
                                    updatePackSelections(
                                      item.lineId,
                                      selections
                                    )
                                  }
                                  namePrefix={`cart-page-${item.lineId}`}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {drink && (
                          <div className="mt-3 max-w-xs">
                            <label
                              htmlFor={`milk-page-${item.lineId}`}
                              className="text-xs font-bold uppercase tracking-wider text-mang-brown-mid block mb-1"
                            >
                              Milk
                            </label>
                            <select
                              id={`milk-page-${item.lineId}`}
                              value={item.milk ?? "whole"}
                              onChange={(e) =>
                                updateMilk(
                                  item.lineId,
                                  e.target.value as MilkType
                                )
                              }
                              className="w-full min-h-11 text-sm bg-mang-cream-light border border-mang-brown/25 rounded-lg px-3 py-2"
                            >
                              {milkOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => removeItem(item.lineId)}
                          className="mt-2 text-sm text-mang-brown-mid hover:text-mang-brown underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={promo}
                onChange={(e) => {
                  setPromo(e.target.value);
                  setAppliedPromo(null);
                  setPromoError(null);
                }}
                placeholder="Promo code"
                className="flex-1 min-h-12 border-2 border-mang-brown bg-white px-4 text-sm text-mang-brown placeholder:text-mang-brown-mid focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const match = findPromo(promos, promo);
                  if (!match) {
                    setAppliedPromo(null);
                    setPromoError(
                      normalizePromoCode(promo)
                        ? "That promo code isn’t valid."
                        : "Enter a promo code."
                    );
                    return;
                  }
                  setPromo(match.code);
                  setAppliedPromo(match);
                  setPromoError(null);
                }}
                className="shrink-0 min-h-12 px-6 border-2 border-mang-brown bg-mang-tan text-[13px] font-extrabold uppercase text-mang-brown"
              >
                Apply Promo
              </button>
            </div>
            {appliedPromo ? (
              <p className="text-xs font-bold text-mang-brown">
                {appliedPromo.message}
              </p>
            ) : null}
            {promoError ? (
              <p className="text-xs font-bold text-mang-brown-mid" role="alert">
                {promoError}
              </p>
            ) : null}
          </div>

          {/* Right: sidebar */}
          <aside className="w-full lg:w-[400px] shrink-0 space-y-6 lg:sticky lg:top-28">
            <div className="bg-mang-cream border border-mang-brown/10 p-5 space-y-4 ">
              <p className="menu-title-3d text-2xl flex items-center gap-2">
                <span aria-hidden>📍</span>{" "}
                {preorderOnly
                  ? "Pre-order"
                  : offerDelivery
                    ? "Pickup or delivery"
                    : "Select Pickup Schedule"}
              </p>
              {offerDelivery && !preorderOnly ? (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "pickup" as const, label: "Pickup" },
                      {
                        id: "delivery" as const,
                        label: outlet.deliveryLabel?.trim() || "NZ delivery",
                      },
                    ] as const
                  ).map((opt) => {
                    const selected = fulfillment === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFulfillment(opt.id)}
                        className={`min-h-11 rounded-xl px-3 text-sm font-bold transition-colors ${
                          selected
                            ? "border-[3px] border-mang-brown bg-white text-mang-brown"
                            : "border-[1.5px] border-mang-brown bg-mang-cream-light text-mang-brown-mid"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
              {fulfillment === "delivery" && outlet.deliveryNote ? (
                <p className="text-sm text-mang-brown-mid">{outlet.deliveryNote}</p>
              ) : null}
              {preorderOnly ? (
                <p className="text-sm text-mang-brown">{preorderSummary}</p>
              ) : null}
              {fulfillment === "pickup" || preorderOnly ? (
                <PickupPlace outlet={outlet} />
              ) : null}
              {outlet.ordersPaused ? (
                <p className="text-sm text-mang-brown">
                  {outlet.ordersPausedNote || "Orders are paused right now. Check back soon."}
                </p>
              ) : fulfillment === "delivery" && !preorderOnly ? null : preorderOnly ? null : !scheduleOpen ? (
                <p className="text-sm text-mang-brown">
                  No pickup times are open right now.
                </p>
              ) : (
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wide text-mang-brown-mid">
                  Pickup window
                </p>
                <PickupCalendar
                  dayOffset={pickupDay}
                  isDayOpen={(day) => openWindows(pickupWindows, day).length > 0}
                  onChange={(day) => {
                    const open = openWindows(pickupWindows, day);
                    setPickupDay(day);
                    if (!open.includes(pickupTime)) setPickupTime(open[0] ?? "");
                  }}
                />
                <select
                  aria-label="Pickup time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="min-h-11 w-full rounded-lg border-[1.5px] border-mang-brown bg-white px-3 text-sm font-bold text-mang-brown"
                >
                  {timesForDay.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              )}
            </div>

            <div className="bg-mang-cream border border-mang-brown/10 p-6 space-y-3.5 ">
              <p className="menu-title-3d text-[28px] leading-none">
                Order Summary
              </p>
              <div className="flex justify-between text-sm">
                <span className="text-mang-brown-mid">
                  Subtotal ({itemCount} items)
                </span>
                <span className="font-bold text-mang-brown">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              {fulfillment === "delivery" ? (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-mang-brown-mid">
                      {outlet.deliveryLabel?.trim() || "NZ delivery"}
                    </span>
                    <span className="font-bold text-mang-brown">
                      {shipping > 0 ? `$${shipping.toFixed(2)}` : "Free"}
                    </span>
                  </div>
                  {shipping > 0 && freeFrom > 0 ? (
                    <p className="text-xs text-mang-brown-mid">
                      Free delivery from ${freeFrom.toFixed(0)}, or with a free-delivery
                      promo.
                    </p>
                  ) : null}
                </>
              ) : null}
              <div className="border-t border-dashed border-mang-brown/30 pt-3 flex justify-between items-center">
                <span className="menu-title-3d text-[26px]">
                  Estimated Total
                </span>
                <span className="font-extrabold text-2xl text-mang-brown">
                  ${estimatedTotal.toFixed(2)}
                </span>
              </div>
              <Button
                variant="yellow"
                pop
                fullWidth
                onClick={goCheckout}
                disabled={
                  outlet.ordersPaused ||
                  (needsPickupWindow && !timesForDay.includes(pickupTime))
                }
              >
                {confirmPickupLabel(copy.cartCheckoutCta)}
              </Button>
              <Link
                href="/shop"
                className="block text-center text-sm text-mang-brown-mid hover:text-mang-brown underline"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
