import assert from "node:assert/strict";
import test from "node:test";
import { fallbackStorefrontCopy, storefrontCopy } from "@/data/storefront-copy";
import { formatCustomerEmail, hasBankDetails } from "./customer-email";
import type { OrderSummary } from "@/types";

const order: OrderSummary = {
  orderId: "MC-1042",
  customer: {
    name: "Aroha",
    email: "aroha@example.com",
    phone: "021000000",
    notes: "Pickup: Tomorrow @ 10:00am · Bank transfer",
  },
  lines: [{ name: "Ube", quantity: 2, unitPrice: 5, lineTotal: 10 }],
  subtotal: 10,
  shipping: 0,
  total: 10,
  fulfillment: "pickup",
  createdAt: "2026-12-10T00:00:00.000Z",
};

test("a cleared bank account stays hidden", () => {
  const copy = storefrontCopy({ bankAccountName: "", bankAccountNumber: "" });
  assert.equal(hasBankDetails(copy), false);
  assert.equal(formatCustomerEmail(order, copy).includes("Please pay by bank transfer"), false);
});

test("bank details and the customer message go in the email", () => {
  const copy = storefrontCopy({
    bankAccountName: "Mang Crinkle",
    bankName: "ANZ",
    bankAccountNumber: "01-1234-5678901-00",
    bankPaymentNote: "Use your order number as the payment reference.",
    customerEmailSubject: "Thanks {name}",
    customerEmailBody: "Thank you, {name}. Order {orderId} is {total}.",
  });
  const email = formatCustomerEmail(order, copy);
  assert.match(email, /Thank you, Aroha\. Order MC-1042 is \$10\.00\./);
  assert.match(email, /2 × Ube — \$10\.00/);
  assert.match(email, /Pickup: Tomorrow @ 10:00am/);
  assert.match(email, /Account name: Mang Crinkle/);
  assert.match(email, /Bank: ANZ/);
  assert.match(email, /Account number: 01-1234-5678901-00/);
  assert.match(email, /Reference: MC-1042/);
});

test("card payments say the order is already paid", () => {
  const copy = storefrontCopy({
    bankAccountName: "Mang Crinkle",
    bankAccountNumber: "01-1234-5678901-00",
  });
  const cardOrder: OrderSummary = {
    ...order,
    customer: { ...order.customer, notes: "Pickup: Tomorrow @ 10:00am · Card" },
  };
  const email = formatCustomerEmail(cardOrder, copy);
  assert.match(email, /Paid by card/);
  assert.equal(email.includes("01-1234-5678901-00"), false);
});

test("paying on pickup leaves the bank account out of the email", () => {
  const copy = storefrontCopy({
    bankAccountName: "Mang Crinkle",
    bankAccountNumber: "01-1234-5678901-00",
  });
  const pickupOrder: OrderSummary = {
    ...order,
    customer: { ...order.customer, notes: "Pickup: Tomorrow @ 10:00am · Upon pickup" },
  };
  const email = formatCustomerEmail(pickupOrder, copy);
  assert.equal(email.includes("01-1234-5678901-00"), false);
  assert.match(email, /Thank you, Aroha/);
});

test("the old confirmation heading is replaced with thank you", () => {
  const copy = storefrontCopy({
    confirmationTitle: "Order is Confirmed!",
    confirmationBody:
      "Your fresh batch of soft-centred crinkle magic is officially locked in.",
  });
  assert.equal(copy.confirmationTitle, fallbackStorefrontCopy.confirmationTitle);
  assert.equal(copy.confirmationBody, fallbackStorefrontCopy.confirmationBody);
});

test("local delivery emails include the drop-off window", () => {
  const copy = storefrontCopy({});
  const deliveryOrder: OrderSummary = {
    ...order,
    fulfillment: "delivery",
    shipping: 12,
    total: 22,
    deliveryAddress: {
      line1: "12 Cookie Lane",
      suburb: "Ponsonby",
      city: "Auckland",
      postcode: "1011",
    },
    customer: {
      ...order.customer,
      notes: "Delivery: Tomorrow @ 2:00pm · Upon pickup",
    },
  };
  const email = formatCustomerEmail(deliveryOrder, copy);
  assert.match(email, /Fulfillment: Delivery/);
  assert.match(email, /Delivery window: Tomorrow @ 2:00pm/);
  assert.match(email, /Deliver to: 12 Cookie Lane, Ponsonby, Auckland, 1011/);
});
