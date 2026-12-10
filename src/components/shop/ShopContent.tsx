"use client";

import { useState } from "react";
import Link from "next/link";
import {
  shopFilters,
  getProductsForSection,
  ShopFilter,
  shopSections,
} from "@/data/products";
import { ShopPageContent } from "@/data/shop-page";
import ProductCard from "@/components/ProductCard";
import PackSection from "@/components/shop/PackSection";
import AddedToCartDialog from "@/components/AddedToCartDialog";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/context/ProductsContext";
import { sanitizeHref } from "@/lib/urls";
import { productsForPreorderMonth, type PreorderView } from "@/lib/preorder";
import type { Product } from "@/types";

type ShopSection = (typeof shopSections)[number];

interface ShopContentProps {
  content: ShopPageContent;
  sections: ShopSection[];
  filters?: { id: ShopFilter; label: string }[];
  activeFilter?: ShopFilter;
  preorder?: PreorderView;
}

export default function ShopContent({
  content,
  sections,
  filters = shopFilters,
  activeFilter = "all",
  preorder,
}: ShopContentProps) {
  const { products } = useProducts();
  const { openCart } = useCart();
  const [addedItem, setAddedItem] = useState<string | null>(null);

  const visibleSections =
    activeFilter === "all"
      ? sections
      : sections.filter((s) => s.filter === activeFilter);

  return (
    <div className="bg-mang-cream-light min-h-screen">
      {/* Shop header — Figma 32:177 */}
      <section className="px-6 sm:px-12 lg:px-20 pt-14 pb-8 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <p className="tracked-label text-mang-brown-mid">{content.subtitle}</p>
          <h1 className="menu-title-3d mt-4 text-6xl sm:text-7xl lg:text-8xl">
            {content.title}
          </h1>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
            {content.description}
          </p>
        </div>
      </section>

      <section className="sticky top-[4.5rem] z-30 border-y border-mang-brown/10 bg-mang-cream-light px-6 sm:px-12 lg:px-20">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-2 py-3">
          {preorder &&
          preorder.months.some(
            (month) => productsForPreorderMonth(products, month).length > 0
          ) ? (
            <a
              href="/shop#preorder"
              className="inline-flex min-h-11 items-center border border-mang-brown/15 px-3.5 text-xs font-medium uppercase tracking-[0.12em] text-mang-brown-mid hover:text-mang-brown"
            >
              Pre-order
            </a>
          ) : null}
          {filters.map((filter) => (
            <Link
              key={filter.id}
              href={
                filter.id === "all" ? "/shop" : `/shop?category=${filter.id}`
              }
              scroll={false}
              className={`inline-flex min-h-11 items-center px-3.5 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                activeFilter === filter.id
                  ? "bg-mang-brown text-mang-cream"
                  : "border border-mang-brown/15 text-mang-brown-mid hover:text-mang-brown"
              }`}
            >
              {filter.label}
            </Link>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-6 py-12 sm:px-12 sm:py-16 lg:px-20 lg:space-y-24">
        {activeFilter === "all" && preorder ? (
          <PreorderSections
            preorder={preorder}
            products={products}
            onAdded={(name) => setAddedItem(name)}
          />
        ) : null}
        {visibleSections.map((section) => {
          const sectionProducts = getProductsForSection(products, section.id);
          if (sectionProducts.length === 0) return null;

          return (
            <section key={section.id} id={section.id}>
              <div className="mb-8">
                <h2 className="menu-title-3d text-4xl sm:text-5xl">
                  {section.title}
                </h2>
                <p className="mt-3 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
                  {section.subtitle}
                </p>
              </div>

              {section.id === "better-by-the-box" || section.id === "party-pack" ? (
                <PackSection
                  packs={sectionProducts}
                  onAdded={(name) => setAddedItem(name)}
                />
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
                  {sectionProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAdded={(name) => setAddedItem(name)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {visibleSections.every(
          (section) =>
            getProductsForSection(products, section.id).length === 0
        ) && (
          <p className="py-10 text-sm text-mang-brown-mid">
            No products in this category yet.
          </p>
        )}
      </div>

      {/* How to order — Figma 34:478 */}
      <section className="border-t border-mang-brown/10 px-6 py-16 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-6xl">
        <p className="tracked-label text-mang-brown-mid">
          {content.howToOrderEyebrow}
        </p>
        <h2 className="menu-title-3d mt-4 text-4xl sm:text-5xl">
          {content.howToOrderTitle}
        </h2>
        <p className="mt-3 text-[15px] text-mang-brown-mid">
          {content.howToOrderBody}
        </p>
        <Link
          href={
            sanitizeHref(content.howToOrderLinkHref, "/pickup") === "/#order"
              ? "/pickup"
              : sanitizeHref(content.howToOrderLinkHref, "/pickup")
          }
          className="mt-6 inline-flex min-h-11 items-center text-[11px] font-medium uppercase tracking-[0.2em] text-mang-brown underline underline-offset-4"
        >
          {content.howToOrderLinkText}
        </Link>
        </div>
      </section>

      <AddedToCartDialog
        open={addedItem !== null}
        itemName={addedItem ?? ""}
        onClose={() => setAddedItem(null)}
        onViewCart={() => {
          setAddedItem(null);
          openCart();
        }}
      />
    </div>
  );
}

function PreorderSections({
  preorder,
  products,
  onAdded,
}: {
  preorder: PreorderView;
  products: Product[];
  onAdded: (name: string) => void;
}) {
  const months = preorder.months
    .map((month) => ({
      month,
      products: productsForPreorderMonth(products, month),
    }))
    .filter((entry) => entry.products.length > 0);
  if (months.length === 0) return null;

  return (
    <section id="preorder">
      <div className="mb-8">
        <h2 className="menu-title-3d text-4xl sm:text-5xl">{preorder.title}</h2>
        <p className="mt-3 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
          {preorder.intro}
        </p>
      </div>
      <div className="space-y-14">
        {months.map(({ month, products: monthProducts }) => (
          <div key={month.month} id={`preorder-${month.month}`}>
            <h3 className="menu-title-3d text-3xl sm:text-4xl">{month.label}</h3>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
              {month.note || `Pre-order for ${month.label}.`}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
              {monthProducts.map((product) => (
                <ProductCard
                  key={`${month.month}-${product.id}`}
                  product={product}
                  preorderMonth={month.month}
                  preorderLabel={month.label}
                  onAdded={onAdded}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
