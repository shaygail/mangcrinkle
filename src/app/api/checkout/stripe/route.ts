import { NextResponse } from "next/server";
import { isEmailConfigured } from "@/lib/email";
import { prepareOrder } from "@/lib/place-order";
import { dollarsToCents } from "@/lib/supabase/menu";
import { getStripe, siteOrigin } from "@/lib/stripe";
import {
  confirmFromSummary,
  isCardCheckoutConfigured,
  savePendingCheckout,
} from "@/lib/stripe-checkout";

export async function POST(request: Request) {
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "Order email is not configured yet. Please contact us directly." },
      { status: 503 }
    );
  }
  if (!isCardCheckoutConfigured()) {
    return NextResponse.json(
      { error: "Card payments are not configured yet. Please choose another way to pay." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const prepared = await prepareOrder(body);
  if (!prepared.ok) {
    return NextResponse.json({ error: prepared.error }, { status: prepared.status });
  }
  if (prepared.data.payment !== "card") {
    return NextResponse.json(
      { error: "Choose card to pay with Stripe." },
      { status: 400 }
    );
  }

  const { summary, copy } = prepared.data;
  const origin = siteOrigin(request);
  const stripe = getStripe();

  const devDetail = (error: unknown, fallback: string) => {
    const detail =
      error instanceof Error && error.message.trim() ? error.message.trim() : null;
    if (process.env.NODE_ENV === "development" && detail) {
      return `${fallback}: ${detail}`;
    }
    return fallback;
  };

  let session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      currency: "nzd",
      customer_email: summary.customer.email,
      client_reference_id: summary.orderId,
      allowed_payment_method_types: ["card"],
      line_items: [
        ...summary.lines.map((line) => ({
          quantity: line.quantity,
          price_data: {
            currency: "nzd",
            unit_amount: dollarsToCents(line.unitPrice),
            product_data: {
              name: line.name,
              description: [line.milk ? `Milk: ${line.milk}` : null, line.packSummary]
                .filter(Boolean)
                .join(" · ") || undefined,
            },
          },
        })),
        ...(summary.shipping > 0
          ? [
              {
                quantity: 1,
                price_data: {
                  currency: "nzd",
                  unit_amount: dollarsToCents(summary.shipping),
                  product_data: {
                    name: "NZ delivery",
                  },
                },
              },
            ]
          : []),
      ],
      metadata: {
        order_id: summary.orderId,
      },
      success_url: `${origin}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
    });
  } catch (error) {
    console.error("Stripe session create failed:", error);
    return NextResponse.json(
      { error: devDetail(error, "Could not start card payment") },
      { status: 502 }
    );
  }

  if (!session.url) {
    return NextResponse.json(
      { error: "Could not start card payment. Please try again." },
      { status: 502 }
    );
  }

  try {
    await savePendingCheckout(session.id, {
      summary,
      copy,
      confirm: confirmFromSummary(summary),
    });
  } catch (error) {
    console.error("Saving Stripe checkout failed:", error);
    return NextResponse.json(
      {
        error: devDetail(
          error,
          "Card session created but saving the order failed. Check SUPABASE_SERVICE_ROLE_KEY and the stripe_checkouts table."
        ),
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    url: session.url,
    orderId: summary.orderId,
  });
}
