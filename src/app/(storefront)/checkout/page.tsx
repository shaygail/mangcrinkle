import type { Metadata } from "next";
import CheckoutPageClient from "@/components/cart/CheckoutPageClient";
import {
  getPromoCodes,
  getStorefrontCopy,
  getStoreOutlet,
} from "@/lib/content/public";
import { isStripeConfigured } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Checkout | Mang Crinkle",
  description: "Confirm your details and place your Mang Crinkle order.",
};

export default async function CheckoutPage() {
  const [copy, outlet, promos] = await Promise.all([
    getStorefrontCopy(),
    getStoreOutlet(),
    getPromoCodes(),
  ]);
  // Show the card option whenever Stripe keys are present. Completing a
  // payment still needs the Supabase service/secret key on the API route.
  return (
    <CheckoutPageClient
      copy={copy}
      outlet={outlet}
      promos={promos}
      cardEnabled={
        isStripeConfigured() || process.env.NODE_ENV === "development"
      }
    />
  );
}
