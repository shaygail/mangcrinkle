"use client";

import { useEffect, useState } from "react";
import {
  addLocalDays,
  calendarDayOffset,
  lastBookableOffset,
  startOfLocalDay,
} from "@/lib/pickup";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

function weeks(cells: { date: Date; inMonth: boolean }[]) {
  const rows: { date: Date; inMonth: boolean }[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    rows.push(cells.slice(index, index + 7));
  }
  return rows;
}

function monthCells(view: Date) {
  const year = view.getFullYear();
  const month = view.getMonth();
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - lead);
  const cells: { date: Date; inMonth: boolean }[] = [];
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    cells.push({ date, inMonth: date.getMonth() === month });
  }
  while (cells.length > 28 && cells.slice(-7).every((cell) => !cell.inMonth)) {
    cells.splice(-7, 7);
  }
  return cells;
}

export default function PickupCalendar({
  dayOffset,
  isDayOpen,
  onChange,
}: {
  dayOffset: number;
  isDayOpen: (dayOffset: number) => boolean;
  onChange: (dayOffset: number) => void;
}) {
  const today = startOfLocalDay(new Date());
  const lastOffset = lastBookableOffset(today);
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const lastDate = addLocalDays(today, lastOffset);
  const lastMonth = new Date(lastDate.getFullYear(), lastDate.getMonth(), 1);
  const [view, setView] = useState(() => {
    const selected = addLocalDays(today, dayOffset);
    return new Date(selected.getFullYear(), selected.getMonth(), 1);
  });

  useEffect(() => {
    const selected = addLocalDays(new Date(), dayOffset);
    const month = new Date(selected.getFullYear(), selected.getMonth(), 1);
    setView((current) =>
      current.getFullYear() === month.getFullYear() && current.getMonth() === month.getMonth()
        ? current
        : month
    );
  }, [dayOffset]);

  const viewTime = view.getTime();
  const canPrev = viewTime > firstMonth.getTime();
  const canNext = viewTime < lastMonth.getTime();
  const monthLabel = view.toLocaleDateString("en-NZ", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-lg border-[1.5px] border-mang-brown bg-white p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
          className="flex size-9 items-center justify-center text-mang-brown disabled:text-mang-brown/30"
        >
          <Chevron direction="left" />
        </button>
        <p className="text-sm font-bold text-mang-brown">{monthLabel}</p>
        <button
          type="button"
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
          className="flex size-9 items-center justify-center text-mang-brown disabled:text-mang-brown/30"
        >
          <Chevron direction="right" />
        </button>
      </div>
      <div role="grid" aria-label="Pickup date">
        <div role="row" className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              role="columnheader"
              className="pb-1 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-mang-brown-mid"
            >
              {day}
            </div>
          ))}
        </div>
        {weeks(monthCells(view)).map((week) => (
          <div
            key={week[0].date.toDateString()}
            role="row"
            className="grid grid-cols-7 gap-1"
          >
            {week.map(({ date, inMonth }) => {
              const offset = calendarDayOffset(date, today);
              const open = offset >= 0 && offset <= lastOffset && isDayOpen(offset);
              const selected = offset === dayOffset;
              const isToday = offset === 0;
              const label = date.toLocaleDateString("en-NZ", {
                weekday: "long",
                day: "numeric",
                month: "long",
              });
              return (
                <button
                  key={date.toDateString()}
                  type="button"
                  role="gridcell"
                  disabled={!open}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={isToday ? `Today, ${label}` : label}
                  onClick={() => onChange(offset)}
                  className={`mx-auto flex size-9 items-center justify-center rounded-full text-sm tabular-nums ${
                    selected
                      ? "bg-mang-brown font-bold text-mang-cream"
                      : open
                        ? `font-bold hover:bg-mang-tan ${
                            inMonth ? "text-mang-brown" : "text-mang-brown-mid"
                          } ${isToday ? "ring-1 ring-mang-brown" : ""}`
                        : "text-mang-brown/35"
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden fill="none">
      <path
        d={direction === "left" ? "M10 3 L5 8 L10 13" : "M6 3 L11 8 L6 13"}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
