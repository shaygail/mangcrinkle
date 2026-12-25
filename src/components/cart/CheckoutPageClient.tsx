"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import CheckoutForm, {
  type CheckoutSuccessMeta,
} from "@/components/CheckoutForm";
import {
  loadPickupSession,
  saveOrderConfirm,
} from "@/lib/order-session";
import type { PromoCode } from "@/data/promo-codes";
import { confirmPickupLabel, type StorefrontCopy } from "@/data/storefront-copy";
import type { StoreOutlet } from "@/data/store-outlet";
import { isPreorderOnly, preorderScheduleLabel } from "@/lib/preorder";
import { bookableWindows } from "@/lib/shop-visibility";

export default function CheckoutPageClient({
  copy,
  outlet,
  promos = [],
  cardEnabled = false,
}: {
  copy: StorefrontCopy;
  outlet: StoreOutlet;
  promos?: PromoCode[];
  cardEnabled?: boolean;
}) {
  const router = useRouter();
  const { items, hydrated } = useCart();
  const orderPlaced = useRef(false);
  const [pickupSummary, setPickupSummary] = useState("");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [sessionReady, setSessionReady] = useState(false);
  const windows = useMemo(() => bookableWindows(outlet), [outlet]);
  const preorderOnly = isPreorderOnly(items);
  const deliveryChosen =
    outlet.deliveryEnabled !== false && fulfillment === "delivery";
  const closed = outlet.ordersPaused
    ? outlet.ordersPausedNote || "Orders are paused right now. Check back soon."
    : !preorderOnly && !deliveryChosen && windows.length === 0
      ? "No pickup times are open right now."
      : "";

  useEffect(() => {
    if (!hydrated || orderPlaced.current) return;
    if (items.length === 0) {
      router.replace("/cart");
      return;
    }
    if (preorderOnly) {
      setPickupSummary(preorderScheduleLabel(items.map((item) => item.preorderMonth)));
      setFulfillment("pickup");
      setSessionReady(true);
      return;
    }
    const session = loadPickupSession(windows);
    const nextFulfillment =
      outlet.deliveryEnabled !== false && session.fulfillment === "delivery"
        ? "delivery"
        : "pickup";
    setFulfillment(nextFulfillment);
    setPickupSummary(
      nextFulfillment === "delivery"
        ? outlet.deliveryLabel?.trim() || "NZ delivery"
        : session.summary
    );
    setSessionReady(true);
  }, [hydrated, items, outlet.deliveryEnabled, outlet.deliveryLabel, preorderOnly, router, windows]);

  const handleSuccess = (orderId: string, meta: CheckoutSuccessMeta) => {
    orderPlaced.current = true;
    saveOrderConfirm({ orderId, ...meta });
    router.replace("/order/confirmation");
  };

  if (hydrated && items.length > 0 && sessionReady && closed) {
    return (
      <div className="bg-mang-cream-light min-h-[50vh] flex items-center justify-center px-6">
        <p className="max-w-md text-center text-sm text-mang-brown">{closed}</p>
      </div>
    );
  }

  if (!hydrated || items.length === 0 || !sessionReady || !pickupSummary) {
    return (
      <div className="bg-mang-cream-light min-h-[50vh] flex items-center justify-center">
        <p className="text-sm text-mang-brown-mid">Loading checkout…</p>
      </div>
    );
  }

  return (
    <div className="bg-mang-cream-light">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 lg:px-20 pt-8 lg:pt-10 pb-16 lg:pb-20">
        <div className="mb-6 lg:mb-8">
          <h1 className="menu-title-3d text-4xl lg:text-[42px] leading-none">
            {confirmPickupLabel(copy.checkoutTitle)}
          </h1>
          <p className="text-sm italic text-mang-brown-mid mt-1">
            Confirm your details — we&apos;ll email when your order is locked in
          </p>
        </div>

        <CheckoutForm
          onBack={() => router.push("/cart")}
          pickupSummary={pickupSummary}
          scheduleKind={preorderOnly ? "preorder" : "pickup"}
          fulfillment={fulfillment}
          onSuccess={handleSuccess}
          submitLabel={copy.checkoutSubmitCta}
          outletName={outlet.name}
          outlet={outlet}
          promos={promos}
          cardEnabled={cardEnabled}
        />
      </div>
    </div>
  );
}
