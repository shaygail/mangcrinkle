import assert from "node:assert/strict";
import test from "node:test";
import { fallbackProducts, isOgBoxFlavour } from "@/data/products";
import {
  NON_OG_UPGRADE,
  calculatePackUnitPrice,
  getCrinkleUpgradeFee,
} from "./cart";

const catalogue = fallbackProducts;

test("OG favourites do not add a pack upgrade", () => {
  assert.equal(isOgBoxFlavour(catalogue.find((p) => p.id === "classic-chocolate")!), true);
  assert.equal(isOgBoxFlavour(catalogue.find((p) => p.id === "ube")!), true);
  assert.equal(getCrinkleUpgradeFee(catalogue, "classic-chocolate"), 0);
  assert.equal(getCrinkleUpgradeFee(catalogue, "ube"), 0);
  assert.equal(getCrinkleUpgradeFee(catalogue, "coconut-pandan"), 0);
  assert.equal(getCrinkleUpgradeFee(catalogue, "chocolate-butternut"), 0);
});

test("crunch flavours add $1 in a pack", () => {
  assert.equal(isOgBoxFlavour(catalogue.find((p) => p.id === "chocolate-pistachio")!), false);
  assert.equal(getCrinkleUpgradeFee(catalogue, "chocolate-pistachio"), NON_OG_UPGRADE);
  assert.equal(getCrinkleUpgradeFee(catalogue, "ube-matcha"), NON_OG_UPGRADE);
  assert.equal(getCrinkleUpgradeFee(catalogue, "red-velvet"), NON_OG_UPGRADE);
  assert.equal(getCrinkleUpgradeFee(catalogue, "chocolate-mint"), NON_OG_UPGRADE);
});

test("pack price stacks $1 per non-OG pick", () => {
  const pack = catalogue.find((product) => product.id === "pack-6");
  assert.ok(pack);
  const allOg = Array.from({ length: 6 }, () => "classic-chocolate");
  assert.equal(calculatePackUnitPrice(catalogue, pack, allOg), pack.price);

  const withCrunch = [
    "classic-chocolate",
    "ube",
    "coconut-pandan",
    "chocolate-butternut",
    "chocolate-pistachio",
    "ube-matcha",
  ];
  assert.equal(
    calculatePackUnitPrice(catalogue, pack, withCrunch),
    pack.price + NON_OG_UPGRADE * 2
  );
});
