import assert from "node:assert/strict";
import test from "node:test";
import {
  isPreorderOnly,
  preorderLineName,
  preorderScheduleLabel,
  preorderView,
  upcomingPreorderMonths,
} from "./preorder";

const december = new Date("2026-12-10T00:00:00+13:00");

test("pre-order opens this month and next month", () => {
  assert.deepEqual(
    upcomingPreorderMonths(december, 2).map((month) => month.month),
    ["2026-12", "2027-01"]
  );
  assert.equal(upcomingPreorderMonths(december, 2)[0]?.label, "December 2026");
  assert.equal(upcomingPreorderMonths(december, 2)[1]?.label, "January 2027");
});

test("saved notes stay on the matching month", () => {
  const view = preorderView(
    {
      title: "Monthly boxes",
      intro: "Pick a month.",
      monthsAhead: 2,
      months: [
        { month: "2026-12", note: "Ube only", productIds: ["ube"] },
        { month: "2026-11", note: "Too late", productIds: ["chocolate"] },
      ],
    },
    december
  );
  assert.equal(view.title, "Monthly boxes");
  assert.equal(view.months[0]?.note, "Ube only");
  assert.deepEqual(view.months[0]?.productIds, ["ube"]);
  assert.equal(view.months[1]?.note, "");
  assert.equal(
    view.months.some((month) => month.month === "2026-11"),
    false
  );
});

test("a pre-order-only box names the months instead of a pickup window", () => {
  assert.equal(isPreorderOnly([{ preorderMonth: "2027-01" }, { preorderMonth: "2027-02" }]), true);
  assert.equal(isPreorderOnly([{ preorderMonth: "2027-01" }, {}]), false);
  assert.equal(
    preorderScheduleLabel(["2027-01", "2027-01", "2027-02"]),
    "Pre-order · January 2027, February 2027"
  );
});

test("a pre-order line keeps the month on the name", () => {
  assert.equal(preorderLineName("Signature Ube", "2027-02"), "Signature Ube — February 2027");
  assert.equal(preorderLineName("Signature Ube"), "Signature Ube");
});
