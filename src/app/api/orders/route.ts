import { NextResponse } from "next/server";
import { sendOrderEmails, isEmailConfigured } from "@/lib/email";
import { prepareOrder } from "@/lib/place-order";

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

  const prepared = await prepareOrder(body);
  if (!prepared.ok) {
    return NextResponse.json({ error: prepared.error }, { status: prepared.status });
  }

  if (prepared.data.payment === "card") {
    return NextResponse.json(
      { error: "Pay for card orders on the Stripe checkout page." },
      { status: 400 }
    );
  }

  const sent = await sendOrderEmails(prepared.data.summary, prepared.data.copy);
  if (!sent.ok) {
    return NextResponse.json({ error: sent.error }, { status: 502 });
  }

  return NextResponse.json({
    success: true,
    orderId: prepared.data.summary.orderId,
    subtotal: prepared.data.summary.subtotal,
  });
}
