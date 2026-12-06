import type { Metadata } from "next";
import Button from "@/components/Button";
import PickupPlace from "@/components/PickupPlace";
import { EVENT_DRINK_NOTE } from "@/data/products";
import { getStoreOutlet } from "@/lib/content/public";

export const metadata: Metadata = {
  title: "Pickup | Mang Crinkle",
  description: "Where and when to collect a Mang Crinkle order.",
};

export default async function PickupPage() {
  const outlet = await getStoreOutlet();

  return (
    <div className="bg-mang-cream-light">
      <div className="mx-auto max-w-3xl px-6 sm:px-12 lg:px-20 py-14 sm:py-20 space-y-8">
        <div>
          <h1 className="menu-title-3d text-5xl sm:text-6xl">Pickup</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
            Pickup is in Auckland. Choose a window that is still open when
            you review your box.
          </p>
        </div>
        <PickupPlace outlet={outlet} />
        <p className="max-w-xl text-[15px] leading-7 text-mang-brown">
          {EVENT_DRINK_NOTE}
        </p>
        <Button href="/shop" variant="yellow" pop>
          Shop crinkles
        </Button>
      </div>
    </div>
  );
}
