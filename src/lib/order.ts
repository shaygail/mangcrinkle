import { getProductById } from "@/data/products";
import {
  formatPackSelectionsSummary,
  getItemUnitPrice,
  getMilkLabel,
  isDrink,
  isConfigurablePack,
  isPackSelectionsComplete,
  getPackSize,
  normalizeCartItem,
} from "@/lib/cart";
import {
  formatDeliveryAddress,
  isFulfillmentMethod,
  validateDeliveryAddress,
} from "@/lib/delivery";
import { isPaymentMethod } from "@/lib/payment";
import { preorderLineName } from "@/lib/preorder";
import {
  CartItem,
  DeliveryAddress,
  FulfillmentMethod,
  MilkType,
  OrderCustomer,
  OrderItemPayload,
  OrderLine,
  OrderRequest,
  OrderSummary,
  PaymentMethod,
  Product,
} from "@/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function generateOrderId(): string {
  // Short 4-digit reference for emails and pickup (e.g. MC-4829)
  const num = Math.floor(1000 + Math.random() * 9000);
  return `MC-${num}`;
}

export function validateOrderRequest(body: unknown):
  | { ok: true; data: OrderRequest }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }

  const raw = body as Record<string, unknown>;

  if (typeof raw.website === "string" && raw.website.trim()) {
    return { ok: false, error: "Invalid request." };
  }

  const customerRaw = raw.customer;
  if (!customerRaw || typeof customerRaw !== "object") {
    return { ok: false, error: "Customer details are required." };
  }

  const customerObj = customerRaw as Record<string, unknown>;
  const name = String(customerObj.name ?? "").trim();
  const email = String(customerObj.email ?? "").trim();
  const phone = String(customerObj.phone ?? "").trim();
  const notes = String(customerObj.notes ?? "").trim();

  if (!name || name.length < 2) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!phone || phone.length < 7) {
    return { ok: false, error: "Please enter a phone number." };
  }
  if (notes.length > 500) {
    return { ok: false, error: "Notes must be 500 characters or fewer." };
  }

  const itemsRaw = raw.items;
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }
  if (itemsRaw.length > 50) {
    return { ok: false, error: "Too many items in this order." };
  }

  let payment: PaymentMethod | undefined;
  if (raw.payment !== undefined && raw.payment !== null && raw.payment !== "") {
    if (!isPaymentMethod(raw.payment)) {
      return { ok: false, error: "Please choose how you want to pay." };
    }
    payment = raw.payment;
  }

  let fulfillment: FulfillmentMethod = "pickup";
  if (raw.fulfillment !== undefined && raw.fulfillment !== null && raw.fulfillment !== "") {
    if (!isFulfillmentMethod(raw.fulfillment)) {
      return { ok: false, error: "Please choose pickup or delivery." };
    }
    fulfillment = raw.fulfillment;
  }

  let deliveryAddress: DeliveryAddress | undefined;
  if (fulfillment === "delivery") {
    const checked = validateDeliveryAddress(raw.deliveryAddress);
    if (!checked.ok) return { ok: false, error: checked.error };
    deliveryAddress = checked.data;
  }

  const items: OrderItemPayload[] = [];
  for (const entry of itemsRaw) {
    if (!entry || typeof entry !== "object") {
      return { ok: false, error: "Invalid cart item." };
    }
    const item = entry as Record<string, unknown>;
    const productId = String(item.productId ?? "").trim();
    const quantity = Number(item.quantity);

    if (!productId) {
      return { ok: false, error: "Invalid cart item." };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { ok: false, error: "Invalid item quantity." };
    }

    const payload: OrderItemPayload = { productId, quantity };

    if (item.milk !== undefined) {
      const milk = String(item.milk) as MilkType;
      if (!["whole", "oat", "soy", "coconut", "almond"].includes(milk)) {
        return { ok: false, error: "Invalid milk selection." };
      }
      payload.milk = milk;
    }

    if (Array.isArray(item.packSelections)) {
      payload.packSelections = item.packSelections.map((id) => String(id));
    }

    if (item.preorderMonth !== undefined && item.preorderMonth !== null && item.preorderMonth !== "") {
      const month = String(item.preorderMonth);
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return { ok: false, error: "Invalid pre-order month." };
      }
      payload.preorderMonth = month;
    }

    items.push(payload);
  }

  const customer: OrderCustomer = { name, email, phone };
  if (notes) customer.notes = notes;

  return {
    ok: true,
    data: { customer, items, payment, fulfillment, deliveryAddress },
  };
}

export function buildOrderSummary(
  products: Product[],
  request: OrderRequest,
  orderId: string,
  options?: { shipping?: number }
): OrderSummary | { error: string } {
  const lines: OrderLine[] = [];

  for (const payload of request.items) {
    const product = getProductById(products, payload.productId);
    if (!product) {
      return { error: `Unknown product: ${payload.productId}` };
    }
    if (product.available === false) {
      return { error: `${product.name} is sold out.` };
    }

    let cartItem: CartItem;
    try {
      cartItem = normalizeCartItem({
        product,
        quantity: payload.quantity,
        milk: isDrink(product) ? (payload.milk ?? "whole") : undefined,
        packSelections: isConfigurablePack(product)
          ? payload.packSelections
          : undefined,
      });
    } catch {
      return { error: `Invalid configuration for ${product.name}.` };
    }

    if (
      isConfigurablePack(product) &&
      (!cartItem.packSelections ||
        !isPackSelectionsComplete(
          products,
          cartItem.packSelections,
          getPackSize(product)
        ))
    ) {
      return { error: `Incomplete pack selection for ${product.name}.` };
    }

    const unitPrice = getItemUnitPrice(products, cartItem);
    const line: OrderLine = {
      name: preorderLineName(product.name, payload.preorderMonth),
      quantity: payload.quantity,
      unitPrice,
      lineTotal: unitPrice * payload.quantity,
    };

    if (cartItem.milk) {
      line.milk = getMilkLabel(cartItem.milk);
    }
    if (cartItem.packSelections?.length) {
      line.packSummary = formatPackSelectionsSummary(
        products,
        cartItem.packSelections
      );
    }

    lines.push(line);
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const fulfillment = request.fulfillment ?? "pickup";
  const shipping =
    fulfillment === "delivery"
      ? Math.max(0, options?.shipping ?? 0)
      : 0;

  return {
    orderId,
    customer: request.customer,
    lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
    fulfillment,
    deliveryAddress: request.deliveryAddress,
    createdAt: new Date().toISOString(),
  };
}

export function formatOrderEmailText(order: OrderSummary): string {
  const lines = order.lines
    .map((line) => {
      const parts = [
        `${line.quantity}× ${line.name} — $${line.lineTotal.toFixed(2)}`,
        line.milk ? `   Milk: ${line.milk}` : null,
        line.packSummary ? `   Crinkles: ${line.packSummary}` : null,
      ].filter(Boolean);
      return parts.join("\n");
    })
    .join("\n\n");

  const notes = order.customer.notes
    ? `\nNotes:\n${order.customer.notes}\n`
    : "";

  const shippingLine =
    order.shipping > 0
      ? `Shipping: $${order.shipping.toFixed(2)}`
      : order.fulfillment === "delivery"
        ? "Shipping: Free"
        : null;
  const addressLine =
    order.fulfillment === "delivery" && order.deliveryAddress
      ? `Deliver to: ${formatDeliveryAddress(order.deliveryAddress)}`
      : null;

  return [
    `New Mang Crinkle order — ${order.orderId}`,
    "",
    `Name:  ${order.customer.name}`,
    `Email: ${order.customer.email}`,
    `Phone: ${order.customer.phone}`,
    addressLine,
    notes,
    "Items:",
    lines,
    "",
    `Subtotal: $${order.subtotal.toFixed(2)}`,
    shippingLine,
    `Total: $${order.total.toFixed(2)}`,
    "",
    `Placed: ${new Date(order.createdAt).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}`,
  ]
    .filter((line) => line != null)
    .join("\n");
}

export function formatOrderEmailHtml(order: OrderSummary): string {
  const itemRows = order.lines
    .map((line) => {
      const extras = [
        line.milk ? `<div style="color:#666;font-size:13px;">Milk: ${escapeHtml(line.milk)}</div>` : "",
        line.packSummary
          ? `<div style="color:#666;font-size:13px;">Crinkles: ${escapeHtml(line.packSummary)}</div>`
          : "",
      ]
        .filter(Boolean)
        .join("");

      return `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee;">${escapeHtml(line.name)}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:center;">${line.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">$${line.lineTotal.toFixed(2)}</td>
      </tr>
      ${extras ? `<tr><td colspan="3" style="padding:0 0 8px 0;border-bottom:1px solid #eee;">${extras}</td></tr>` : ""}`;
    })
    .join("");

  const notes = order.customer.notes
    ? `<p style="margin:16px 0;"><strong>Notes:</strong><br>${escapeHtml(order.customer.notes)}</p>`
    : "";
  const address =
    order.fulfillment === "delivery" && order.deliveryAddress
      ? `<p><strong>Deliver to:</strong><br>${escapeHtml(formatDeliveryAddress(order.deliveryAddress))}</p>`
      : "";
  const shippingRow =
    order.fulfillment === "delivery"
      ? `<p style="text-align:right;margin:0;">Shipping: ${
          order.shipping > 0 ? `$${order.shipping.toFixed(2)}` : "Free"
        }</p>`
      : "";

  return `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;color:#3d2418;max-width:560px;margin:0 auto;padding:24px;">
  <h1 style="color:#3d2418;margin:0 0 8px;">New order — ${escapeHtml(order.orderId)}</h1>
  <p style="color:#666;margin:0 0 24px;">Mang Crinkle</p>
  <p><strong>Name:</strong> ${escapeHtml(order.customer.name)}<br>
  <strong>Email:</strong> ${escapeHtml(order.customer.email)}<br>
  <strong>Phone:</strong> ${escapeHtml(order.customer.phone)}</p>
  ${address}
  ${notes}
  <table style="width:100%;border-collapse:collapse;margin:16px 0;">
    <thead>
      <tr style="border-bottom:2px solid #3d2418;">
        <th style="text-align:left;padding:8px 0;">Item</th>
        <th style="text-align:center;padding:8px 0;">Qty</th>
        <th style="text-align:right;padding:8px 0;">Total</th>
      </tr>
    </thead>
    <tbody>${itemRows}</tbody>
  </table>
  <p style="text-align:right;margin:0;">Subtotal: $${order.subtotal.toFixed(2)}</p>
  ${shippingRow}
  <p style="font-size:18px;font-weight:bold;text-align:right;">Total: $${order.total.toFixed(2)}</p>
  <p style="color:#666;font-size:13px;">Placed ${new Date(order.createdAt).toLocaleString("en-NZ", { timeZone: "Pacific/Auckland" })}</p>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
