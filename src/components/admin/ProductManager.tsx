"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  deleteProductAction,
  publishAllProductsAction,
  setProductVisibilityAction,
} from "@/app/admin/content-actions";
import { shopSectionIdFor, shopSections } from "@/data/products";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import type { Product } from "@/types";

const categoryLabels: Record<Product["category"], string> = {
  "crinkle-standard": "The OG Favourites",
  "crinkle-premium": "Crunch With Benefits",
  "crinkle-signature": "Crunch With Benefits",
  "crinkle-pack": "Better by the Box",
  "party-pack": "Party Pack",
  lava: "Love at First Ooze",
  limited: "Here for a Good Time",
  "hot-drink": "Sip Happens",
  "iced-drink": "Sip Happens",
};

export default function ProductManager({
  products,
  hiddenProductIds = [],
  hiddenSectionIds = [],
  notice,
  embedded = false,
}: {
  products: Product[];
  hiddenProductIds?: string[];
  hiddenSectionIds?: string[];
  notice?: string;
  embedded?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.description.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-mang-brown-mid/70">
            Menu &amp; shop · Products
          </p>
          {embedded ? (
            <h2 className="mt-2 font-display text-[36px] leading-none tracking-wide text-mang-brown">
              Products
            </h2>
          ) : (
            <h1 className="mt-2 font-display text-[44px] leading-none tracking-wide text-mang-brown">
              Products & packs
            </h1>
          )}
          <p className="mt-3 max-w-xl text-[15px] text-mang-brown-mid">
            The shop only lists items marked “On the website”. Drafts stay here until you save them to the website.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <form action={publishAllProductsAction}>
            <ConfirmSubmit
              message="Put every saved product on the live shop? Customers will see the current versions."
              className="inline-flex border border-mang-brown bg-mang-orange-bright px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] text-mang-brown"
            >
              Show all on the website
            </ConfirmSubmit>
          </form>
          <Link
            href="/admin/products/new"
            className="inline-flex border border-mang-brown px-4 py-3 text-[12px] font-extrabold uppercase tracking-[0.16em] text-mang-brown"
          >
            Add product
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the shop"
          className="w-full border border-mang-brown/25 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-mang-brown sm:max-w-sm"
        />
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="border border-mang-brown/25 bg-white px-3 py-2.5 text-[15px]"
        >
          <option value="all">All types ({products.length})</option>
          {Object.entries(categoryLabels).map(([id, label]) => (
            <option key={id} value={id}>
              {id === "crinkle-signature"
                ? "Crunch With Benefits — signature"
                : id === "hot-drink"
                  ? "Sip Happens — hot"
                  : label}
            </option>
          ))}
        </select>
      </div>

      {notice ? (
        <p className="border border-mang-brown/20 bg-white px-3 py-2 text-[14px]" role="status">
          {notice}
        </p>
      ) : null}

      <ul className="divide-y divide-mang-tan border border-mang-brown/20 bg-white">
        {visible.map((product) => {
          const available = product.available !== false;
          const hiddenProduct = hiddenProductIds.includes(product.id);
          const hiddenSection = shopSections.find(
            (section) => section.id === shopSectionIdFor(product) && hiddenSectionIds.includes(section.id)
          );
          return (
            <li key={product.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
              {product.image ? (
                <img
                  src={product.image}
                  alt=""
                  className="size-14 shrink-0 border border-mang-brown/20 object-cover"
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="font-bold text-mang-brown">{product.name}</p>
                <p className="mt-1 text-[13px] text-mang-brown-mid">
                  {categoryLabels[product.category]} · ${product.price.toFixed(2)}
                  {product.status === "published" ? " · On the website" : " · Not on the website"}
                  {hiddenProduct ? " · Hidden" : ""}
                  {hiddenSection ? ` · ${hiddenSection.title} is hidden` : ""}
                  {available ? "" : " · Sold out"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <form action={setProductVisibilityAction}>
                  <input type="hidden" name="sku" value={product.id} />
                  <input type="hidden" name="hidden" value={hiddenProduct ? "0" : "1"} />
                  <button
                    type="submit"
                    className="border border-mang-brown/40 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-mang-brown"
                  >
                    {hiddenProduct ? "Show on shop" : "Hide from shop"}
                  </button>
                </form>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="border border-mang-brown bg-mang-orange-bright px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-mang-brown"
                >
                  Edit
                </Link>
                <form action={deleteProductAction}>
                  <input type="hidden" name="sku" value={product.id} />
                  <input type="hidden" name="dbId" value={product.dbId ?? ""} />
                  <ConfirmSubmit
                    message={`Delete ${product.name}? It will leave the shop and this list.`}
                    className="border border-mang-brown/40 px-3 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-mang-brown"
                  >
                    Delete
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          );
        })}
        {visible.length === 0 ? (
          <li className="px-4 py-8 text-center text-[14px] text-mang-brown-mid">
            Nothing matches that search.
          </li>
        ) : null}
      </ul>
    </div>
  );
}
