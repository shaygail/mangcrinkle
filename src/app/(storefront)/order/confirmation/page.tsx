import type { Metadata } from "next";
import ConfirmationPageClient from "@/components/cart/ConfirmationPageClient";
import { getStorefrontCopy, getStoreOutlet } from "@/lib/content/public";

export const metadata: Metadata = {
  title: "Order Confirmed | Mang Crinkle",
  description: "Your Mang Crinkle order is confirmed for pickup.",
};

export default async function OrderConfirmationPage({
  searchParams,
}: {
  searchParams?: Promise<{ session_id?: string }>;
}) {
  const query = (await Promise.resolve(searchParams ?? {})) as {
    session_id?: string;
  };
  const [copy, outlet] = await Promise.all([
    getStorefrontCopy(),
    getStoreOutlet(),
  ]);
  return (
    <ConfirmationPageClient
      copy={copy}
      outlet={outlet}
      sessionId={query.session_id}
    />
  );
}
