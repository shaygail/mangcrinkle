import assert from "node:assert/strict";
import test from "node:test";
import { fallbackStoreOutlet } from "@/data/store-outlet";
import {
  deliveryNeedsWindow,
  isLocalDeliveryArea,
  shippingFeeFor,
  validateDeliveryAddress,
} from "./delivery";

test("shipping uses the CMS flat fee", () => {
  assert.equal(shippingFeeFor({ ...fallbackStoreOutlet, deliveryFee: 15 }, 20), 15);
});

test("shipping is free at or above the CMS threshold", () => {
  assert.equal(
    shippingFeeFor(
      { ...fallbackStoreOutlet, deliveryFee: 12, deliveryFreeMin: 100 },
      100
    ),
    0
  );
  assert.equal(
    shippingFeeFor(
      { ...fallbackStoreOutlet, deliveryFee: 12, deliveryFreeMin: 100 },
      99
    ),
    12
  );
});

test("a free-delivery promo waives shipping under the threshold", () => {
  assert.equal(
    shippingFeeFor(
      { ...fallbackStoreOutlet, deliveryFee: 12, deliveryFreeMin: 100 },
      40,
      { waiveShipping: true }
    ),
    0
  );
});

test("NZ postcodes must be four digits", () => {
  const bad = validateDeliveryAddress({
    line1: "12 Cookie Lane",
    suburb: "Ponsonby",
    city: "Auckland",
    postcode: "101",
  });
  assert.equal(bad.ok, false);

  const good = validateDeliveryAddress({
    line1: "12 Cookie Lane",
    suburb: "Ponsonby",
    city: "Auckland",
    postcode: "1011",
  });
  assert.equal(good.ok, true);
});

test("Auckland-area addresses count as local for delivery windows", () => {
  assert.equal(
    isLocalDeliveryArea(fallbackStoreOutlet, {
      line1: "12 Cookie Lane",
      suburb: "Ponsonby",
      city: "Auckland",
      postcode: "1011",
    }),
    true
  );
  assert.equal(
    isLocalDeliveryArea(fallbackStoreOutlet, {
      line1: "1 Beach Rd",
      suburb: "Central",
      city: "Wellington",
      postcode: "6011",
    }),
    false
  );
  assert.equal(
    deliveryNeedsWindow(fallbackStoreOutlet, {
      line1: "12 Cookie Lane",
      suburb: "Ponsonby",
      city: "Auckland",
      postcode: "1011",
    }),
    true
  );
});
