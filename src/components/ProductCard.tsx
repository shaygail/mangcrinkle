"use client";

import { useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { isDrink, isPack } from "@/lib/cart";
import { resolveProductImage, splitPackName } from "@/lib/images";
import { shopProductNote } from "@/data/products";
import ProductImage from "@/components/ProductImage";
import Button from "@/components/Button";
import { useCartOptional } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  onAdded?: (name: string) => void;
  /** Compact 2-col mobile card (homepage Fan Favourites) */
  compact?: boolean;
  /** Full-width shop mobile card (Figma 32:167) */
  shopMobile?: boolean;
  /** YYYY-MM when this card is inside a monthly pre-order. */
  preorderMonth?: string;
  preorderLabel?: string;
}

export default function ProductCard({
  product,
  onAdded,
  compact = false,
  shopMobile = false,
  preorderMonth,
  preorderLabel,
}: ProductCardProps) {
  const cart = useCartOptional();
  const [added, setAdded] = useState(false);
  const resolvedImage = resolveProductImage(product);
  const temporaryDrink = resolvedImage.includes("/placeholders/iced-");
  const soldOut = product.available === false;
  const note = shopProductNote(product);
  const eventOnly = isDrink(product);
  const buildable = isPack(product);
  const packName = buildable ? splitPackName(product.name) : null;
  const packDrawing = resolvedImage.includes("/images/flavours/pack-");
  const preorderQuery = preorderMonth ? `?preorder=${encodeURIComponent(preorderMonth)}` : "";
  const productHref = buildable
    ? `/shop/build/${product.id}${preorderQuery}`
    : `/shop/${product.id}${preorderQuery}`;

  const addSingle = () => {
    if (!cart) return;
    cart.addItem(product, 1, { openCart: false, preorderMonth });
    setAdded(true);
    onAdded?.(product.name);
  };

  return (
    <article className="group flex h-full flex-col">
      <Link
        href={productHref}
        className={`relative block w-full shrink-0 overflow-hidden bg-mang-cream ${
          temporaryDrink
            ? "h-[280px]"
            : compact
              ? "aspect-[4/5]"
              : "aspect-[4/3]"
        }`}
      >
        <ProductImage
          src={resolvedImage}
          alt={product.name}
          fallback={resolvedImage}
          fill
          className={
            temporaryDrink || packDrawing
              ? "object-contain"
              : "object-cover group-hover:scale-105 transition-transform duration-300"
          }
          sizes={
            compact
              ? "(max-width: 1024px) 50vw, 410px"
              : shopMobile
                ? "100vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          }
        />
        {product.badge && (
          <span className="absolute top-3 left-3 z-[1] bg-mang-cream-light/95 px-2.5 py-1 text-xs font-medium uppercase tracking-[0.14em] text-mang-brown">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2 pt-4">
        {shopMobile ? (
          <div className="flex flex-col gap-1">
            {packName ? (
              <PackHeading
                href={productHref}
                title={packName.title}
                size={packName.size}
                price={product.price}
                titleClassName="text-[22px]"
                from
              />
            ) : (
            <div className="flex items-start justify-between gap-3">
              <Link
                href={productHref}
                className="min-w-0 hover:opacity-80"
              >
                <h3 className="menu-product-title text-[22px] text-mang-brown tracking-wide uppercase leading-tight">
                  {product.name}
                </h3>
              </Link>
              <p className="font-bold text-base text-mang-brown shrink-0 pt-1">
                ${product.price.toFixed(2)}
              </p>
            </div>
            )}
            <p className="text-xs text-mang-brown-mid leading-4 line-clamp-2">
              {product.description}
            </p>
            {preorderLabel ? (
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-mang-brown">
                Pre-order · {preorderLabel}
              </p>
            ) : null}
            {note ? (
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-mang-brown">
                {note}
              </p>
            ) : null}
          </div>
        ) : (
          <>
            {packName ? (
              <PackHeading
                href={productHref}
                title={packName.title}
                size={packName.size}
                price={product.price}
                from
                titleClassName={compact ? "text-base" : "text-lg sm:text-xl lg:text-2xl"}
              />
            ) : (
            <div
              className={
                compact
                  ? "flex flex-col gap-0.5"
                  : "flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2"
              }
            >
              <Link
                href={productHref}
                className="min-w-0 hover:opacity-80"
              >
                <h3
                  className={`menu-product-title text-mang-brown tracking-wide uppercase leading-snug line-clamp-2 ${
                    compact ? "text-base" : "text-lg sm:text-xl lg:text-2xl"
                  }`}
                >
                  {product.name}
                </h3>
              </Link>
              <p
                className={`font-semibold text-mang-brown-mid shrink-0 ${
                  compact
                    ? "text-xs"
                    : "font-bold text-mang-brown text-base sm:text-lg"
                }`}
              >
                ${product.price.toFixed(2)}
              </p>
            </div>
            )}

            {!compact && (
              <p className="menu-body-text text-xs sm:text-[13px] text-mang-brown-mid flex-1 line-clamp-2 sm:line-clamp-3">
                {product.description}
              </p>
            )}
            {preorderLabel ? (
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-mang-brown">
                Pre-order · {preorderLabel}
              </p>
            ) : null}
            {note ? (
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-mang-brown">
                {note}
              </p>
            ) : null}
          </>
        )}

        {soldOut ? (
          <span className="mt-auto inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.14em] text-mang-brown-mid">
            Sold out
          </span>
        ) : eventOnly ? null : buildable ? (
          <Button
            href={productHref}
            variant="yellow"
            pop
            fullWidth
            className={`mt-auto relative z-[1] min-h-11 text-xs ${
              compact ? "" : "sm:text-sm"
            }`}
          >
            Build
          </Button>
        ) : cart ? (
          <Button
            type="button"
            variant="yellow"
            pop
            fullWidth
            className={`mt-auto relative z-[1] min-h-11 text-xs ${
              compact ? "" : "sm:text-sm"
            }`}
            onClick={addSingle}
          >
            {added ? "Added" : "Add"}
          </Button>
        ) : (
          <Button
            href={productHref}
            variant="yellow"
            pop
            fullWidth
            className={`mt-auto relative z-[1] min-h-11 text-xs ${
              compact ? "" : "sm:text-sm"
            }`}
          >
            Add
          </Button>
        )}
      </div>
    </article>
  );
}

function PackHeading({
  href,
  title,
  size,
  price,
  from = false,
  titleClassName,
}: {
  href: string;
  title: string;
  size: string | null;
  price: number;
  from?: boolean;
  titleClassName: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Link href={href} className="hover:opacity-80">
        <h3
          className={`menu-product-title text-mang-brown uppercase tracking-wide leading-none ${titleClassName}`}
        >
          {title}
        </h3>
      </Link>
      <div className="flex items-baseline justify-between gap-3">
        {size ? (
          <p className="menu-product-title text-base leading-none text-mang-brown sm:text-lg">
            {size}
          </p>
        ) : (
          <span />
        )}
        <p className="shrink-0 text-base font-bold text-mang-brown sm:text-lg">
          {from ? "from " : ""}${price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}
