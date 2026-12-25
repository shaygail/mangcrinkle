import type { CheckoutSuccessMeta } from "@/components/CheckoutForm";
import { DEFAULT_PICKUP_WINDOWS } from "@/data/store-outlet";
import { firstOpenDay, lastBookableOffset, openWindows } from "@/lib/pickup";
import type { FulfillmentMethod } from "@/types";

/** @deprecated Prefer Store Outlet CMS pickupWindows; kept as offline default */
export const PICKUP_TIMES = DEFAULT_PICKUP_WINDOWS;

export type PickupSession = {
  dayOffset: number;
  time: string;
  summary: string;
  promo: string;
  fulfillment?: FulfillmentMethod;
};

export type OrderConfirmSession = CheckoutSuccessMeta & {
  orderId: string;
};

const PICKUP_KEY = "mang-crinkle-pickup";
const ORDER_KEY = "mang-crinkle-order-confirm";

export function formatPickupDate(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  if (offsetDays === 0) {
    return `Today, ${d.toLocaleDateString("en-NZ", { month: "short", day: "numeric" })}`;
  }
  if (offsetDays === 1) {
    return `Tomorrow, ${d.toLocaleDateString("en-NZ", { month: "short", day: "numeric" })}`;
  }
  return d.toLocaleDateString("en-NZ", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function buildPickupSummary(dayOffset: number, time: string) {
  return `${formatPickupDate(dayOffset)} @ ${time}`;
}

export function normalizePickupSession(
  session: PickupSession,
  windows: string[] = [...DEFAULT_PICKUP_WINDOWS],
  now = new Date()
): PickupSession {
  const lastDay = lastBookableOffset(now);
  let dayOffset = Number.isFinite(session.dayOffset) ? Math.round(session.dayOffset) : 0;
  if (dayOffset < 0 || dayOffset > lastDay) dayOffset = firstOpenDay(windows, now);
  let open = openWindows(windows, dayOffset, now);
  if (open.length === 0) {
    dayOffset = firstOpenDay(windows, now);
    open = openWindows(windows, dayOffset, now);
  }
  const time = open.includes(session.time) ? session.time : (open[0] ?? "");
  const fulfillment =
    session.fulfillment === "delivery" ? "delivery" : "pickup";
  return {
    ...session,
    dayOffset,
    time,
    summary: time ? buildPickupSummary(dayOffset, time) : "",
    fulfillment,
  };
}

export function defaultPickupSession(
  windows: string[] = [...DEFAULT_PICKUP_WINDOWS],
  now = new Date()
): PickupSession {
  return normalizePickupSession(
    { dayOffset: 0, time: "", summary: "", promo: "", fulfillment: "pickup" },
    windows,
    now
  );
}

export function savePickupSession(session: PickupSession) {
  try {
    sessionStorage.setItem(PICKUP_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function loadPickupSession(
  windows: string[] = [...DEFAULT_PICKUP_WINDOWS]
): PickupSession {
  const defaults = defaultPickupSession(windows);
  try {
    const raw = sessionStorage.getItem(PICKUP_KEY);
    if (!raw) return defaults;
    return normalizePickupSession(
      { ...defaults, ...(JSON.parse(raw) as PickupSession) },
      windows
    );
  } catch {
    return defaults;
  }
}

export function saveOrderConfirm(session: OrderConfirmSession) {
  try {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function loadOrderConfirm(): OrderConfirmSession | null {
  try {
    const raw = sessionStorage.getItem(ORDER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OrderConfirmSession;
  } catch {
    return null;
  }
}
