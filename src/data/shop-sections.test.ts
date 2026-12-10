import assert from "node:assert/strict";
import test from "node:test";
import {
  EVENT_DRINK_NOTE,
  shopProductNote,
  shopSectionIdFor,
  shopSections,
} from "./products";
import type { Product } from "@/types";

function item(overrides: Pick<Product, "name" | "category"> & Partial<Product>): Product {
  return {
    id: overrides.id ?? overrides.name,
    description: "",
    price: 4,
    image: "",
    ...overrides,
  };
}

test("live catalogue names land in the shop categories", () => {
  const placed = [
    ["Butter Believe It — Choco Butternut", "crinkle-standard", "og-favourites"],
    ["The OG — Classic Chocolate", "crinkle-standard", "og-favourites"],
    ["UBE Mine — Classic UBE Crinkle", "crinkle-standard", "og-favourites"],
    ["Buko Bliss — Pandan Crinkle", "crinkle-standard", "og-favourites"],
    ["Matcha Made in Heaven — Ube Matcha Crunch", "crinkle-premium", "crunch-with-benefits"],
    ["Going Nuts — Pistachio Crunch", "crinkle-premium", "crunch-with-benefits"],
    ["Mint To Be — Mint Choco Crunch", "crinkle-standard", "crunch-with-benefits"],
    ["Red-y or Not — Red Velvet Crunch", "crinkle-signature", "crunch-with-benefits"],
    ["Just a Tikim — 3 Pack", "crinkle-pack", "better-by-the-box"],
    ["Craving Satisfied — 6 Pack", "crinkle-pack", "better-by-the-box"],
    ["For the Whole Barangay — 12 Pack", "crinkle-pack", "better-by-the-box"],
    ["Craver's 12-Pack Party Box", "crinkle-pack", "party-pack"],
    ["Party Box", "party-pack", "party-pack"],
    ["The little Salu-Salo Classic — 24 pcs", "party-pack", "party-pack"],
    ["The little Salu-Salo Crunch — 24 pcs", "party-pack", "party-pack"],
    ["The little Salu-Salo Mini — 24 pcs", "party-pack", "party-pack"],
    ["Crunch Addict — 6 Pack", "crinkle-pack", "better-by-the-box"],
    ["Crunch Curious — 3 Pack", "crinkle-pack", "better-by-the-box"],
    ["Chocolate Comfort — Champorado Lava", "lava", "love-at-first-ooze"],
    ["Ube In Love — Ube Lava", "lava", "love-at-first-ooze"],
    ["Mango Summer Fling — Mango Lava", "lava", "here-for-a-good-time"],
    ["Ube Matcha", "iced-drink", "sip-happens"],
    ["Long Black", "hot-drink", "sip-happens"],
  ] as const;

  for (const [name, category, section] of placed) {
    assert.equal(shopSectionIdFor(item({ name, category })), section, name);
  }
});

test("limited and crunch lines still sort when the type is broad", () => {
  assert.equal(
    shopSectionIdFor(
      item({
        name: "Pistachio",
        category: "crinkle-standard",
        lineSlug: "crunch-creation",
      })
    ),
    "crunch-with-benefits"
  );
  assert.equal(
    shopSectionIdFor(
      item({
        name: "Choco Butternut",
        category: "crinkle-premium",
        lineSlug: "crinkle-classic",
      })
    ),
    "og-favourites"
  );
  assert.equal(
    shopSectionIdFor(
      item({ name: "Holiday Crinkle", category: "limited", badge: "Limited" })
    ),
    "here-for-a-good-time"
  );
});

test("the event rule is the section line, not a note on every drink", () => {
  const drink = item({ name: "Ube Latte", category: "iced-drink" });
  assert.equal(shopProductNote(drink), undefined);
  assert.equal(
    shopSections.find((section) => section.id === "sip-happens")?.subtitle,
    EVENT_DRINK_NOTE
  );
  assert.equal(
    shopProductNote(item({ name: "Classic Chocolate", category: "crinkle-standard" })),
    undefined
  );
});
