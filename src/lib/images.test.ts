import assert from "node:assert/strict";
import test from "node:test";
import type { Product } from "@/types";
import { flavourImage, PLACEHOLDERS, resolveProductImage, splitPackName } from "./images";

function item(overrides: Partial<Product> & Pick<Product, "id" | "name" | "category">): Product {
  return {
    description: "",
    price: 4,
    image: PLACEHOLDERS.cookie,
    ...overrides,
  };
}

test("shared drawings are replaced, and real photos stay", () => {
  const chocolate = item({
    id: "classic-chocolate",
    name: "Classic Chocolate",
    category: "crinkle-standard",
  });
  const ube = item({
    id: "ube",
    name: "Signature Ube",
    category: "crinkle-premium",
  });
  assert.notEqual(flavourImage(chocolate), flavourImage(ube));
  assert.equal(resolveProductImage(ube), "/images/figma/signature-ube.jpg");
  assert.equal(
    resolveProductImage({ ...chocolate, image: "https://cdn.example/choco.jpg" }),
    "https://cdn.example/choco.jpg"
  );
});

test("packs and drinks are not the same picture", () => {
  const six = item({
    id: "pack-6",
    name: "6 Pack",
    category: "crinkle-pack",
    image: PLACEHOLDERS.pack,
  });
  const twelve = item({
    id: "pack-12",
    name: "12 Pack",
    category: "crinkle-pack",
    packSize: 12,
    image: PLACEHOLDERS.pack,
  });
  const black = item({
    id: "long-black",
    name: "Long Black",
    category: "hot-drink",
    image: PLACEHOLDERS.drinkHot,
  });
  const calamansi = item({
    id: "iced-calamansi",
    name: "Iced Calamansi Drink",
    category: "iced-drink",
    image: PLACEHOLDERS.drinkIced,
  });
  assert.notEqual(flavourImage(six), flavourImage(twelve));
  assert.equal(flavourImage(six).includes("pack-6"), true);
  assert.equal(flavourImage(twelve).includes("pack-12"), true);
  const barangay = item({
    id: "for-the-whole-barangay",
    name: "For the Whole Barangay — 12 Pack",
    category: "crinkle-pack",
    packSize: 1,
    image: PLACEHOLDERS.pack,
  });
  assert.equal(flavourImage(barangay).includes("pack-12"), true);
  const namedTwelve = item({
    id: "3-pack",
    name: "Celebration — 12 Pack",
    category: "crinkle-pack",
    packSize: 12,
    image: PLACEHOLDERS.pack,
  });
  assert.equal(flavourImage(namedTwelve).includes("pack-12"), true);
  const tikim = item({
    id: "just-a-tikim-3-pack",
    name: "Just a Tikim — 3 Pack",
    category: "crinkle-pack",
    packSize: 1,
    image: PLACEHOLDERS.pack,
  });
  assert.equal(flavourImage(tikim).includes("pack-3"), true);
  assert.deepEqual(splitPackName(barangay.name), {
    title: "For the Whole Barangay",
    size: "12 Pack",
  });
  assert.notEqual(flavourImage(black), flavourImage(calamansi));
});
