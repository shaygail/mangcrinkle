import type { Product } from "@/types";
import { isDrink } from "@/lib/cart";

export const DEFAULT_PREORDER_MONTHS = 2;
const MIN_PREORDER_MONTHS = 1;
const MAX_PREORDER_MONTHS = 6;

export interface PreorderMonthContent {
  /** Calendar month, YYYY-MM. */
  month: string;
  note: string;
  productIds: string[];
}

export interface PreorderContent {
  title: string;
  intro: string;
  monthsAhead: number;
  months: PreorderMonthContent[];
}

export interface PreorderMonthView {
  month: string;
  label: string;
  note: string;
  productIds: string[];
}

export interface PreorderView {
  title: string;
  intro: string;
  monthsAhead: number;
  months: PreorderMonthView[];
}

export const fallbackPreorder: PreorderContent = {
  title: "Pre-order",
  intro: "Order for this month and next month. Each month has its own box.",
  monthsAhead: DEFAULT_PREORDER_MONTHS,
  months: [],
};

export function clampPreorderMonths(value: number) {
  if (!Number.isFinite(value)) return DEFAULT_PREORDER_MONTHS;
  return Math.min(MAX_PREORDER_MONTHS, Math.max(MIN_PREORDER_MONTHS, Math.round(value)));
}

function aucklandYearMonth(now: Date) {
  const parts = new Intl.DateTimeFormat("en-NZ", {
    timeZone: "Pacific/Auckland",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  return { year, month };
}

function shiftMonth(year: number, month: number, add: number) {
  const index = year * 12 + (month - 1) + add;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function preorderMonthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function preorderMonthLabel(month: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return "";
  const year = Number(match[1]);
  const monthIndex = Number(match[2]);
  if (monthIndex < 1 || monthIndex > 12) return "";
  return new Intl.DateTimeFormat("en-NZ", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex - 1, 1)));
}

/** This month, then the months after it. Two months means this month and next month. */
export function upcomingPreorderMonths(now = new Date(), monthsAhead = DEFAULT_PREORDER_MONTHS) {
  const count = clampPreorderMonths(monthsAhead);
  const { year, month } = aucklandYearMonth(now);
  return Array.from({ length: count }, (_, index) => {
    const next = shiftMonth(year, month, index);
    const key = preorderMonthKey(next.year, next.month);
    return { month: key, label: preorderMonthLabel(key) };
  });
}

export function preorderView(
  content: Partial<PreorderContent> | null | undefined,
  now = new Date()
): PreorderView {
  const monthsAhead = clampPreorderMonths(content?.monthsAhead ?? DEFAULT_PREORDER_MONTHS);
  const saved = new Map(
    (content?.months ?? [])
      .filter((month) => month && typeof month.month === "string")
      .map((month) => [month.month, month])
  );
  return {
    title: content?.title?.trim() || fallbackPreorder.title,
    intro: content?.intro?.trim() || fallbackPreorder.intro,
    monthsAhead,
    months: upcomingPreorderMonths(now, monthsAhead).map((slot) => {
      const stored = saved.get(slot.month);
      const productIds = Array.isArray(stored?.productIds)
        ? stored.productIds.filter((id): id is string => typeof id === "string" && id.trim() !== "")
        : [];
      return {
        month: slot.month,
        label: slot.label,
        note: typeof stored?.note === "string" ? stored.note.trim() : "",
        productIds,
      };
    }),
  };
}

export function preorderLineName(name: string, month?: string) {
  const label = month ? preorderMonthLabel(month) : "";
  return label ? `${name} — ${label}` : name;
}

export function productsForPreorderMonth(products: Product[], month: PreorderMonthView) {
  const wanted = new Set(month.productIds);
  return products.filter(
    (product) => wanted.has(product.id) && !isDrink(product) && product.available !== false
  );
}

export function isPreorderOnly(items: { preorderMonth?: string }[]) {
  return items.length > 0 && items.every((item) => Boolean(item.preorderMonth));
}

/** Customer-facing label for a cart that is only monthly pre-orders. */
export function preorderScheduleLabel(months: (string | undefined)[]) {
  const labels = [...new Set(months.filter((month): month is string => Boolean(month)))]
    .map((month) => preorderMonthLabel(month))
    .filter(Boolean);
  return labels.length > 0 ? `Pre-order · ${labels.join(", ")}` : "Pre-order";
}
