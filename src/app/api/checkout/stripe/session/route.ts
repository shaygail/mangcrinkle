import { NextResponse } from "next/server";
import { fulfillCheckoutSession } from "@/lib/stripe-checkout";

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id")?.trim() ?? "";
  if (!/^cs_(test|live)_/.test(sessionId)) {
    return NextResponse.json({ error: "Missing card payment." }, { status: 400 });
  }

  const result = await fulfillCheckoutSession(sessionId);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }
  if (!result.paid || !result.payload) {
    return NextResponse.json(
      { error: "This card payment is not complete yet." },
      { status: 409 }
    );
  }

  return NextResponse.json({
    success: true,
    orderId: result.payload.summary.orderId,
    ...result.payload.confirm,
  });
}
