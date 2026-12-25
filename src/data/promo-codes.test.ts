import assert from "node:assert/strict";
import test from "node:test";
import {
  fallbackPromoCodes,
  findPromo,
  normalizePromoCode,
  promoCodes,
  promoWaivesShipping,
} from "./promo-codes";

test("FREEDELIVERY is a free-delivery promo by default", () => {
  const promo = findPromo(fallbackPromoCodes, "freedelivery");
  assert.ok(promo);
  assert.equal(promo.code, "FREEDELIVERY");
  assert.equal(promoWaivesShipping(promo), true);
});

test("promo codes normalize spacing and case", () => {
  assert.equal(normalizePromoCode(" free delivery "), "FREEDELIVERY");
  assert.equal(findPromo(fallbackPromoCodes, "  FreeDelivery  ")?.code, "FREEDELIVERY");
});

test("admin can replace the default list", () => {
  const custom = promoCodes([
    {
      code: "WINTERSHIP",
      effect: "free_delivery",
      message: "Winter free delivery",
      enabled: true,
    },
  ]);
  assert.equal(custom.length, 1);
  assert.equal(findPromo(custom, "FREEDELIVERY"), null);
  assert.equal(findPromo(custom, "WINTERSHIP")?.effect, "free_delivery");
});

test("disabled promos do not match", () => {
  const list = promoCodes([
    {
      code: "FREEDELIVERY",
      effect: "free_delivery",
      message: "Off",
      enabled: false,
    },
  ]);
  assert.equal(findPromo(list, "FREEDELIVERY"), null);
});
