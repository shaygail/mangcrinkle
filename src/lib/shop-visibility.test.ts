import assert from "node:assert/strict";
import test from "node:test";
import { fallbackStoreOutlet } from "@/data/store-outlet";
import type { Product } from "@/types";
import { bookableWindows, visibleProducts } from "./shop-visibility";

function product(id: string, category: Product["category"]): Product {
  return {
    id,
    name: id,
    description: "",
    price: 1,
    category,
    image: "",
  };
}

test("sip happens is hidden until the shop says otherwise", () => {
  const products = [
    product("classic-chocolate", "crinkle-standard"),
    product("long-black", "hot-drink"),
  ];
  const visible = visibleProducts(products, {});
  assert.deepEqual(visible.map((item) => item.id), ["classic-chocolate"]);
});

test("an empty hidden list shows drinks again", () => {
  const products = [product("long-black", "hot-drink")];
  const visible = visibleProducts(products, { hiddenSectionIds: [], hiddenProductIds: [] });
  assert.equal(visible.length, 1);
});

test("a hidden product stays off even in an open category", () => {
  const products = [product("classic-chocolate", "crinkle-standard")];
  const visible = visibleProducts(products, {
    hiddenSectionIds: [],
    hiddenProductIds: ["classic-chocolate"],
  });
  assert.equal(visible.length, 0);
});

test("a blocked window and a pause both close ordering", () => {
  const outlet = {
    ...fallbackStoreOutlet,
    blockedWindows: ["12:00 - 12:30 PM"],
  };
  assert.equal(bookableWindows(outlet).includes("12:00 - 12:30 PM"), false);
  assert.equal(bookableWindows(outlet).includes("10:00 - 10:30 AM"), true);
  assert.deepEqual(bookableWindows({ ...outlet, ordersPaused: true }), []);
});
