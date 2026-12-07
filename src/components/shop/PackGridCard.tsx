"use client";

import { Product } from "@/types";
import { resolveProductImage, splitPackName } from "@/lib/images";
import Button from "@/components/Button";
import ProductImage from "@/components/ProductImage";

interface PackGridCardProps {
  pack: Product;
  isActive: boolean;
  onChoose: () => void;
}

export default function PackGridCard({
  pack,
  isActive,
  onChoose,
}: PackGridCardProps) {
  const resolvedImage = resolveProductImage(pack);
  const packName = splitPackName(pack.name);
  const packDrawing = resolvedImage.includes("/images/flavours/pack-");

  return (
    <article
      className={`group flex h-full flex-col ${
        isActive ? "outline outline-2 outline-offset-4 outline-mang-orange" : ""
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-mang-cream">
        <ProductImage
          src={resolvedImage}
          alt={pack.name}
          fallback={resolvedImage}
          fill
          className={
            packDrawing
              ? "object-contain"
              : "object-cover group-hover:scale-105 transition-transform duration-300"
          }
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {pack.badge && (
          <span className="absolute top-3 left-3 z-[1] bg-mang-cream-light/95 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.14em] text-mang-brown">
            {pack.badge}
          </span>
        )}
      </div>

      <div className="relative z-[1] flex min-w-0 flex-1 flex-col gap-3 pt-4">
        <div className="flex flex-col gap-1">
          <h3 className="menu-product-title text-lg sm:text-xl lg:text-2xl text-mang-brown uppercase tracking-wide leading-none">
            {packName.title}
          </h3>
          <div className="flex items-baseline justify-between gap-3">
            {packName.size ? (
              <p className="menu-product-title text-base leading-none text-mang-brown sm:text-lg">
                {packName.size}
              </p>
            ) : (
              <span />
            )}
            <p className="shrink-0 text-base font-bold text-mang-brown sm:text-lg">
              from ${pack.price.toFixed(2)}
            </p>
          </div>
        </div>
        <p className="text-mang-brown-mid text-xs sm:text-[13px] leading-relaxed flex-1 line-clamp-3">
          {pack.description}
        </p>
        <Button
          type="button"
          variant="yellow"
          pop
          fullWidth
          className="min-h-11 text-xs sm:text-sm mt-auto"
          onClick={onChoose}
        >
          Build
        </Button>
      </div>
    </article>
  );
}
