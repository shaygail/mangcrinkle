"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { useCart } from "@/context/CartContext";
import {
  loadOrderConfirm,
  saveOrderConfirm,
  type OrderConfirmSession,
} from "@/lib/order-session";
import type { StorefrontCopy } from "@/data/storefront-copy";
import type { StoreOutlet } from "@/data/store-outlet";
import { bankDetailLines, hasBankDetails } from "@/lib/customer-email";

export default function ConfirmationPageClient({
  copy,
  outlet,
  sessionId,
}: {
  copy: StorefrontCopy;
  outlet: StoreOutlet;
  sessionId?: string;
}) {
  const router = useRouter();
  const { clearCart } = useCart();
  const [order, setOrder] = useState<OrderConfirmSession | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCardOrder(id: string) {
      try {
        const res = await fetch(
          `/api/checkout/stripe/session?session_id=${encodeURIComponent(id)}`
        );
        const data = (await res.json()) as OrderConfirmSession & {
          success?: boolean;
          error?: string;
        };
        if (!res.ok || !data.success || !data.orderId) {
          if (!cancelled) {
            setError(data.error ?? "This card payment is not complete yet.");
            setReady(true);
          }
          return;
        }
        const confirmed: OrderConfirmSession = {
          orderId: data.orderId,
          lines: data.lines,
          subtotal: data.subtotal,
          shipping: data.shipping,
          pickup: data.pickup,
          payment: data.payment,
          fulfillment: data.fulfillment,
        };
        saveOrderConfirm(confirmed);
        clearCart();
        if (!cancelled) {
          setOrder(confirmed);
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setError("Could not confirm this card payment. Please check your email.");
          setReady(true);
        }
      }
    }

    if (sessionId) {
      void loadCardOrder(sessionId);
      return () => {
        cancelled = true;
      };
    }

    const session = loadOrderConfirm();
    if (!session) {
      router.replace("/shop");
      return;
    }
    setOrder(session);
    setReady(true);
  }, [clearCart, router, sessionId]);

  if (!ready) {
    return (
      <div className="bg-mang-cream-light min-h-[50vh] flex items-center justify-center">
        <p className="text-sm text-mang-brown-mid">Loading confirmation…</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-mang-cream-light min-h-[50vh] flex items-center justify-center px-6">
        <p className="max-w-md text-center text-sm text-mang-brown">
          {error ?? "Loading confirmation…"}
        </p>
      </div>
    );
  }

  const payingByTransfer = /bank transfer/i.test(order.payment);
  const bankLines = bankDetailLines(copy);
  const showBank = payingByTransfer && hasBankDetails(copy);

  return (
    <div className="bg-mang-cream-light">
      <div className="max-w-2xl mx-auto px-5 sm:px-8 lg:px-20 pt-10 lg:pt-14 pb-16 lg:pb-20 space-y-8">
        <div className="text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-mang-brown-mid">
            Order received
          </p>
          <h1 className="menu-title-3d text-5xl sm:text-6xl mt-3 mb-4">
            {copy.confirmationTitle}
          </h1>
          <p className="text-base text-mang-brown max-w-md mx-auto">
            {copy.confirmationBody}
          </p>
          {copy.confirmationNext ? (
            <p className="mt-3 text-sm text-mang-brown-mid max-w-md mx-auto">
              {copy.confirmationNext}
            </p>
          ) : null}
        </div>

        {showBank ? (
          <div className="bg-white border border-mang-brown/10 p-5 sm:p-6 space-y-3">
            <p className="menu-title-3d text-2xl">Please pay by bank transfer</p>
            <dl className="space-y-2">
              {bankLines.map((line) => (
                <div key={line.label} className="flex justify-between gap-4 text-sm">
                  <dt className="text-mang-brown-mid">{line.label}</dt>
                  <dd className="font-bold text-mang-brown text-right">{line.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 text-sm">
                <dt className="text-mang-brown-mid">Reference</dt>
                <dd className="font-bold text-mang-brown text-right">{order.orderId}</dd>
              </div>
            </dl>
            {copy.bankPaymentNote ? (
              <p className="text-sm text-mang-brown-mid border-t border-dashed border-mang-brown/30 pt-3">
                {copy.bankPaymentNote}
              </p>
            ) : null}
          </div>
        ) : null}

        {payingByTransfer && !showBank ? (
          <p className="text-sm text-center text-mang-brown-mid">
            You chose bank transfer. We will send the account details separately.
          </p>
        ) : null}

        <div className="bg-mang-cream border border-mang-brown/10 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="menu-title-3d text-2xl">Order #{order.orderId}</p>
            <span className="bg-mang-orange-bright border border-mang-brown text-[11px] font-extrabold px-3 py-1 rounded-full uppercase">
              Ready Soon
            </span>
          </div>
          <div className="border-t border-dashed border-mang-brown/30 pt-4 space-y-4">
            <div className="flex gap-3">
              <span className="text-xl" aria-hidden>
                📍
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase text-mang-brown-mid">
                  {order.fulfillment === "delivery" ? "Delivery" : "Pickup Location"}
                </p>
                {order.fulfillment === "delivery" ? (
                  <p className="font-bold text-mang-brown text-sm">
                    {outlet.deliveryLabel?.trim() || "NZ delivery"}
                  </p>
                ) : (
                  <>
                    <p className="font-bold text-mang-brown text-sm">
                      {outlet.name}
                    </p>
                    <p className="text-xs text-mang-brown-mid">{outlet.hours}</p>
                    {outlet.address ? (
                      <p className="text-xs text-mang-brown-mid">{outlet.address}</p>
                    ) : null}
                  </>
                )}
              </div>
            </div>
            {order.fulfillment === "delivery" &&
            (!order.pickup.trim() || /^delivery$/i.test(order.pickup.trim())) ? (
              outlet.deliveryNote ? (
                <p className="text-xs italic text-mang-brown-mid pl-8">
                  {outlet.deliveryNote}
                </p>
              ) : null
            ) : (
              <div className="flex gap-3">
                <span className="text-xl" aria-hidden>
                  ⏰
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-mang-brown-mid">
                    {order.pickup.startsWith("Pre-order")
                      ? "Pre-order"
                      : order.fulfillment === "delivery"
                        ? "Delivery window"
                        : "Selected Schedule Window"}
                  </p>
                  <p className="font-bold text-mang-brown text-sm">
                    {order.pickup}
                  </p>
                  <p className="text-xs italic text-mang-brown-mid">
                    {order.fulfillment === "delivery"
                      ? outlet.deliveryLocalNote ||
                        outlet.deliveryNote ||
                        outlet.pickupNote
                      : outlet.pickupNote}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-mang-brown/10 p-5 sm:p-6 space-y-3">
          <p className="menu-title-3d text-xl">Your Box Details</p>
          {order.lines.map((line) => (
            <div
              key={`${line.name}-${line.qty}`}
              className="flex justify-between gap-3 text-sm text-mang-brown"
            >
              <span>
                {line.name} (Qty: {line.qty})
              </span>
              <span className="font-bold shrink-0">
                ${line.total.toFixed(2)}
              </span>
            </div>
          ))}
          {typeof order.shipping === "number" && order.fulfillment === "delivery" ? (
            <div className="flex justify-between gap-3 text-sm text-mang-brown">
              <span>{outlet.deliveryLabel?.trim() || "NZ delivery"}</span>
              <span className="font-bold shrink-0">
                {order.shipping > 0 ? `$${order.shipping.toFixed(2)}` : "Free"}
              </span>
            </div>
          ) : null}
          <div className="border-t border-dashed border-mang-brown/30 pt-3 flex justify-between items-end">
            <span className="menu-title-3d text-lg">Total</span>
            <div className="text-right">
              <p className="font-extrabold text-xl text-mang-brown">
                ${order.subtotal.toFixed(2)}
              </p>
              {order.payment && (
                <p className="text-[11px] font-bold uppercase text-mang-brown-mid opacity-80">
                  {order.payment}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Button href="/shop" variant="yellow" pop fullWidth>
            {copy.confirmationCta}
          </Button>
          <Link
            href="/shop"
            className="block w-full text-center text-sm font-bold text-mang-brown underline"
          >
            Keep browsing
          </Link>
        </div>
      </div>
    </div>
  );
}
