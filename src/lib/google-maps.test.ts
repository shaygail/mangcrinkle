import assert from "node:assert/strict";
import test from "node:test";
import { deliveryAddressFromComponents } from "./google-maps";

test("Google Places components fill NZ delivery fields", () => {
  const address = deliveryAddressFromComponents([
    { long_name: "12", short_name: "12", types: ["street_number"] },
    { long_name: "Cookie Lane", short_name: "Cookie Lane", types: ["route"] },
    {
      long_name: "Ponsonby",
      short_name: "Ponsonby",
      types: ["sublocality_level_1", "sublocality"],
    },
    { long_name: "Auckland", short_name: "Auckland", types: ["locality"] },
    {
      long_name: "Auckland",
      short_name: "Auckland",
      types: ["administrative_area_level_1"],
    },
    { long_name: "1011", short_name: "1011", types: ["postal_code"] },
    { long_name: "New Zealand", short_name: "NZ", types: ["country"] },
  ]);

  assert.equal(address.line1, "12 Cookie Lane");
  assert.equal(address.suburb, "Ponsonby");
  assert.equal(address.city, "Auckland");
  assert.equal(address.postcode, "1011");
});
