import { NextResponse } from "next/server";
import { sendOrderEmails, isEmailConfigured } from "@/lib/email";
import {
  buildOrderSummary,
  generateOrderId,
  validateOrderRequest,
} from "@/lib/order";
import { getProducts, getShopPage, getStoreOutlet, getStorefrontCopy } from "@/lib/content/public";
import { preorderView } from "@/lib/preorder";
import { bookableWindows } from "@/lib/shop-visibility";

export async function POST(request: Request) {
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "Order email is not configured yet. Please contact us directly." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const validated = validateOrderRequest(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const [products, outlet, copy, shop] = await Promise.all([
    getProducts(),
    getStoreOutlet(),
    getStorefrontCopy(),
    getShopPage(),
  ]);
  const openMonths = preorderView(shop.preorder);
  for (const item of validated.data.items) {
    if (!item.preorderMonth) continue;
    const month = openMonths.months.find((entry) => entry.month === item.preorderMonth);
    if (!month || !month.productIds.includes(item.productId)) {
      return NextResponse.json(
        { error: "That pre-order month is not open for this item." },
        { status: 400 }
      );
    }
  }
  const notes = validated.data.customer.notes ?? "";
  const openWindows = bookableWindows(outlet);
  const preorderOnly = validated.data.items.every((item) => item.preorderMonth);
  if (outlet.ordersPaused) {
    return NextResponse.json(
      {
        error:
          outlet.ordersPausedNote || "Orders are paused right now. Please try again later.",
      },
      { status: 409 }
    );
  }
  if (
    !preorderOnly &&
    (openWindows.length === 0 || openWindows.every((window) => !notes.includes(window)))
  ) {
    return NextResponse.json(
      { error: "That pickup time is closed. Go back and choose another window." },
      { status: 409 }
    );
  }

  const orderId = generateOrderId();
  const summary = buildOrderSummary(products, validated.data, orderId);

  if ("error" in summary) {
    return NextResponse.json({ error: summary.error }, { status: 400 });
  }

  const sent = await sendOrderEmails(summary, copy);
  if (!sent.ok) {
    return NextResponse.json({ error: sent.error }, { status: 502 });
  }

  return NextResponse.json({
    success: true,
    orderId: summary.orderId,
    subtotal: summary.subtotal,
  });
}
