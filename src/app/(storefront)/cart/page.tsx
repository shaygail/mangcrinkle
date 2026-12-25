import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";
import {
  getPromoCodes,
  getStorefrontCopy,
  getStoreOutlet,
} from "@/lib/content/public";

export const metadata: Metadata = {
  title: "Your Sweet Box | Mang Crinkle",
  description: "Review your crinkles and choose a pickup window.",
};

export default async function CartPage() {
  const [copy, outlet, promos] = await Promise.all([
    getStorefrontCopy(),
    getStoreOutlet(),
    getPromoCodes(),
  ]);
  return <CartPageClient copy={copy} outlet={outlet} promos={promos} />;
}
