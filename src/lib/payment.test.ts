import assert from "node:assert/strict";
import test from "node:test";
import { isCardPayment, paymentFromNotes, paymentLabel } from "./payment";

test("payment labels stay readable on checkout and confirmation", () => {
  assert.equal(paymentLabel("card"), "Card");
  assert.equal(paymentLabel("bank"), "Bank transfer");
  assert.equal(paymentLabel("cash"), "Upon pickup");
});

test("card payments can be read back from the order notes", () => {
  assert.equal(paymentFromNotes("Pickup: Tomorrow @ 10:00am · Card"), "card");
  assert.equal(isCardPayment("Pickup: Tomorrow @ 10:00am · Card"), true);
  assert.equal(isCardPayment("Pickup: Tomorrow @ 10:00am · Bank transfer"), false);
});
