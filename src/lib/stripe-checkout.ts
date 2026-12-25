import type { StorefrontCopy } from "@/data/storefront-copy";
import { sendOrderEmails } from "@/lib/email";
import { dollarsToCents } from "@/lib/supabase/menu";
import {
  createServiceClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/clients";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { OrderSummary } from "@/types";

export type StripeCheckoutPayload = {
  summary: OrderSummary;
  copy: StorefrontCopy;
  confirm: {
    lines: { name: string; qty: number; total: number }[];
    subtotal: number;
    shipping?: number;
    pickup: string;
    payment: string;
    fulfillment?: OrderSummary["fulfillment"];
  };
};

type CheckoutRow = {
  stripe_session_id: string;
  order_id: string;
  status: "pending" | "fulfilling" | "fulfilled";
  payload: StripeCheckoutPayload;
};

export function isCardCheckoutConfigured(): boolean {
  return isStripeConfigured() && isServiceRoleConfigured();
}

function pickupFromNotes(notes?: string) {
  return notes?.match(/(?:Pickup|Pre-order):\s*([^·\n]+)/)?.[1]?.trim() ?? "";
}

export function confirmFromSummary(summary: OrderSummary): StripeCheckoutPayload["confirm"] {
  const schedule =
    summary.customer.notes?.match(/(?:Delivery|Pickup|Pre-order):\s*([^·\n]+)/)?.[1]?.trim() ||
    pickupFromNotes(summary.customer.notes) ||
    summary.customer.notes ||
    "";
  return {
    lines: summary.lines.map((line) => ({
      name: line.name,
      qty: line.quantity,
      total: line.lineTotal,
    })),
    subtotal: summary.total ?? summary.subtotal,
    shipping: summary.shipping,
    pickup: schedule,
    payment: "Card",
    fulfillment: summary.fulfillment,
  };
}

export async function savePendingCheckout(
  sessionId: string,
  payload: StripeCheckoutPayload
) {
  const supabase = createServiceClient();
  const { error } = await supabase.from("stripe_checkouts").insert({
    stripe_session_id: sessionId,
    order_id: payload.summary.orderId,
    status: "pending",
    amount_cents: dollarsToCents(payload.summary.total ?? payload.summary.subtotal),
    currency: "NZD",
    customer_email: payload.summary.customer.email,
    payload,
  });
  if (error) {
    throw new Error(error.message);
  }
}

async function readCheckout(sessionId: string): Promise<CheckoutRow | null> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("stripe_checkouts")
    .select("stripe_session_id, order_id, status, payload")
    .eq("stripe_session_id", sessionId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as CheckoutRow | null) ?? null;
}

async function claimCheckout(sessionId: string): Promise<CheckoutRow | null> {
  const supabase = createServiceClient();
  const staleBefore = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("stripe_checkouts")
    .update({ status: "fulfilling", updated_at: new Date().toISOString() })
    .eq("stripe_session_id", sessionId)
    .in("status", ["pending"])
    .select("stripe_session_id, order_id, status, payload")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data) return data as CheckoutRow;

  const { data: stale, error: staleError } = await supabase
    .from("stripe_checkouts")
    .update({ status: "fulfilling", updated_at: new Date().toISOString() })
    .eq("stripe_session_id", sessionId)
    .eq("status", "fulfilling")
    .lt("updated_at", staleBefore)
    .select("stripe_session_id, order_id, status, payload")
    .maybeSingle();
  if (staleError) throw new Error(staleError.message);
  return (stale as CheckoutRow | null) ?? null;
}

async function markFulfilled(sessionId: string) {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("stripe_checkouts")
    .update({
      status: "fulfilled",
      fulfilled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("stripe_session_id", sessionId);
  if (error) throw new Error(error.message);
}

async function releaseCheckout(sessionId: string) {
  const supabase = createServiceClient();
  await supabase
    .from("stripe_checkouts")
    .update({ status: "pending", updated_at: new Date().toISOString() })
    .eq("stripe_session_id", sessionId)
    .eq("status", "fulfilling");
}

export async function fulfillCheckoutSession(sessionId: string): Promise<
  | { ok: true; paid: boolean; payload: StripeCheckoutPayload | null }
  | { ok: false; error: string }
> {
  if (!isCardCheckoutConfigured()) {
    return { ok: false, error: "Card payments are not configured yet." };
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status === "unpaid") {
    const pending = await readCheckout(sessionId);
    return { ok: true, paid: false, payload: pending?.payload ?? null };
  }

  const existing = await readCheckout(sessionId);
  if (!existing) {
    return { ok: false, error: "That card payment could not be matched to an order." };
  }
  if (existing.status === "fulfilled") {
    return { ok: true, paid: true, payload: existing.payload };
  }

  const claimed = await claimCheckout(sessionId);
  if (!claimed) {
    const latest = await readCheckout(sessionId);
    if (latest?.status === "fulfilled") {
      return { ok: true, paid: true, payload: latest.payload };
    }
    return { ok: true, paid: true, payload: latest?.payload ?? existing.payload };
  }

  const sent = await sendOrderEmails(claimed.payload.summary, claimed.payload.copy);
  if (!sent.ok) {
    await releaseCheckout(sessionId);
    return { ok: false, error: sent.error };
  }

  await markFulfilled(sessionId);
  return { ok: true, paid: true, payload: claimed.payload };
}
