"use client";

import { getBestSellers } from "@/data/products";
import { useProducts } from "@/context/ProductsContext";
import ProductCard from "@/components/ProductCard";
import Button from "@/components/Button";
import AddedToCartDialog from "@/components/AddedToCartDialog";
import { useCart } from "@/context/CartContext";
import { useState } from "react";

interface BestSellersProps {
  title?: string;
  eyebrow?: string;
  subtitle?: string;
}

export default function BestSellers({
  title = "Fan Favourites",
  subtitle = "Freshly baked, fudgy, and ready to order — browse our most-loved crinkles, packs, and drinks.",
}: BestSellersProps) {
  const { products } = useProducts();
  const { openCart } = useCart();
  const [addedItem, setAddedItem] = useState<string | null>(null);
  const bestSellers = getBestSellers(products);

  if (bestSellers.length === 0) return null;

  const shown = bestSellers.slice(0, 6);

  return (
    <section className="bg-mang-cream-light px-6 sm:px-12 lg:px-20 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl sm:mb-16">
          <h2 className="menu-title-3d text-5xl sm:text-6xl lg:text-7xl">
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-mang-brown-mid">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14">
          {shown.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compact
              onAdded={(name) => setAddedItem(name)}
            />
          ))}
        </div>

        <div className="mt-14 flex sm:mt-16">
          <Button href="/shop" variant="outline-dark" pop>
            Explore the Full Shop
          </Button>
        </div>
      </div>

      <AddedToCartDialog
        open={addedItem !== null}
        itemName={addedItem ?? ""}
        onClose={() => setAddedItem(null)}
        onViewCart={() => {
          setAddedItem(null);
          openCart();
        }}
      />
    </section>
  );
}
