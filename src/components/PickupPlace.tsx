import type { StoreOutlet } from "@/data/store-outlet";

export default function PickupPlace({ outlet }: { outlet: StoreOutlet }) {
  return (
    <div className="bg-white border border-mang-brown/15 p-4 space-y-1">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-mang-brown-mid">
        Pickup
      </p>
      <p className="font-bold text-mang-brown">{outlet.cartLabel || outlet.name}</p>
      <p className="text-sm text-mang-brown-mid">{outlet.hours}</p>
      {outlet.address && outlet.address !== outlet.cartLabel && outlet.address !== outlet.name ? (
        <p className="text-sm text-mang-brown">{outlet.address}</p>
      ) : null}
      {outlet.pickupNote ? (
        <p className="text-sm text-mang-brown-mid">{outlet.pickupNote}</p>
      ) : null}
    </div>
  );
}
