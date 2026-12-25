import { findPromo, promoWaivesShipping } from "@/data/promo-codes";
import type { StorefrontCopy } from "@/data/storefront-copy";
import {
  getProducts,
  getPromoCodes,
  getShopPage,
  getStoreOutlet,
  getStorefrontCopy,
} from "@/lib/content/public";
import {
  deliveryEnabled,
  deliveryNeedsWindow,
  shippingFeeFor,
} from "@/lib/delivery";
import {
  buildOrderSummary,
  generateOrderId,
  validateOrderRequest,
} from "@/lib/order";
import { paymentFromNotes } from "@/lib/payment";
import { preorderView } from "@/lib/preorder";
import { bookableWindows } from "@/lib/shop-visibility";
import type { OrderSummary, PaymentMethod } from "@/types";

export type PreparedOrder = {
  summary: OrderSummary;
  copy: StorefrontCopy;
  payment: PaymentMethod;
};

export async function prepareOrder(
  body: unknown
): Promise<{ ok: true; data: PreparedOrder } | { ok: false; status: number; error: string }> {
  const validated = validateOrderRequest(body);
  if (!validated.ok) {
    return { ok: false, status: 400, error: validated.error };
  }

  const [products, outlet, copy, shop, promos] = await Promise.all([
    getProducts(),
    getStoreOutlet(),
    getStorefrontCopy(),
    getShopPage(),
    getPromoCodes(),
  ]);
  const openMonths = preorderView(shop.preorder);
  for (const item of validated.data.items) {
    if (!item.preorderMonth) continue;
    const month = openMonths.months.find((entry) => entry.month === item.preorderMonth);
    if (!month || !month.productIds.includes(item.productId)) {
      return { ok: false, status: 400, error: "That pre-order month is not open for this item." };
    }
  }

  const notes = validated.data.customer.notes ?? "";
  const openWindows = bookableWindows(outlet);
  const preorderOnly = validated.data.items.every((item) => item.preorderMonth);
  const fulfillment = validated.data.fulfillment ?? "pickup";
  if (outlet.ordersPaused) {
    return {
      ok: false,
      status: 409,
      error: outlet.ordersPausedNote || "Orders are paused right now. Please try again later.",
    };
  }
  if (fulfillment === "delivery" && !deliveryEnabled(outlet)) {
    return {
      ok: false,
      status: 409,
      error: "Delivery is not available right now. Please choose pickup.",
    };
  }
  const localDeliveryWindow =
    fulfillment === "delivery" &&
    validated.data.deliveryAddress != null &&
    deliveryNeedsWindow(outlet, validated.data.deliveryAddress);
  if (
    (fulfillment === "pickup" || localDeliveryWindow) &&
    !preorderOnly &&
    (openWindows.length === 0 || openWindows.every((window) => !notes.includes(window)))
  ) {
    return {
      ok: false,
      status: 409,
      error: localDeliveryWindow
        ? "That delivery window is closed. Go back and choose another time."
        : "That pickup time is closed. Go back and choose another window.",
    };
  }

  const payment =
    validated.data.payment ?? paymentFromNotes(notes) ?? "cash";

  const orderId = generateOrderId();
  const built = buildOrderSummary(products, validated.data, orderId, {
    shipping: 0,
  });
  if ("error" in built) {
    return { ok: false, status: 400, error: built.error };
  }
  const promoMatch = findPromo(
    promos,
    notes.match(/Promo:\s*([^\n·]+)/i)?.[1]?.trim() ?? ""
  );
  const shipping =
    fulfillment === "delivery"
      ? shippingFeeFor(outlet, built.subtotal, {
          waiveShipping: promoWaivesShipping(promoMatch),
        })
      : 0;
  const summary: OrderSummary =
    shipping === 0
      ? built
      : { ...built, shipping, total: built.subtotal + shipping };

  return { ok: true, data: { summary, copy, payment } };
}
