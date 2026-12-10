import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_PICKUP_WINDOWS } from "@/data/store-outlet";
import {
  calendarDayOffset,
  firstOpenDay,
  lastBookableOffset,
  openWindows,
  windowEndMinutes,
} from "./pickup";

const windows = [...DEFAULT_PICKUP_WINDOWS];

test("window end reads the second time and the meridiem", () => {
  assert.equal(windowEndMinutes("10:00 - 10:30 AM"), 10 * 60 + 30);
  assert.equal(windowEndMinutes("12:00 - 12:30 PM"), 12 * 60 + 30);
  assert.equal(windowEndMinutes("3:30 - 4:00 PM"), 16 * 60);
  assert.equal(windowEndMinutes("6:30 - 7:00 PM"), 19 * 60);
});

test("a closed afternoon drops earlier windows, including 3:30–4:00", () => {
  const afternoon = new Date(2026, 11, 6, 16, 30);
  const open = openWindows(windows, 0, afternoon);
  assert.equal(open.includes("3:30 - 4:00 PM"), false);
  assert.equal(open.includes("10:00 - 10:30 AM"), false);
  assert.deepEqual(open, ["5:00 - 5:30 PM", "6:30 - 7:00 PM"]);
});

test("at night today has no windows, so the next day is first", () => {
  const night = new Date(2026, 11, 6, 22, 0);
  assert.deepEqual(openWindows(windows, 0, night), []);
  assert.equal(firstOpenDay(windows, night), 1);
  assert.equal(openWindows(windows, 1, night).length, windows.length);
});

test("the calendar runs through the last day of next month", () => {
  const december = new Date(2026, 11, 11, 12, 0);
  assert.equal(lastBookableOffset(december), calendarDayOffset(new Date(2027, 0, 31), december));
  assert.equal(calendarDayOffset(new Date(2027, 1, 1), december) > lastBookableOffset(december), true);
  assert.deepEqual(openWindows(windows, -1, december), []);
});
