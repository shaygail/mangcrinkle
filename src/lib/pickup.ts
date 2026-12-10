/** End of a window label such as "3:30 - 4:00 PM", in minutes from midnight. */
export function windowEndMinutes(label: string): number | null {
  const match = label.match(/-\s*(\d{1,2}):(\d{2})\s*(AM|PM)\s*$/i);
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hour !== 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

/** Windows whose end is still ahead. Later days keep the full list. */
export function openWindows(
  windows: string[],
  dayOffset: number,
  now = new Date()
): string[] {
  if (dayOffset < 0) return [];
  if (dayOffset !== 0) return [...windows];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return windows.filter((label) => {
    const end = windowEndMinutes(label);
    return end === null || end > nowMinutes;
  });
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addLocalDays(date: Date, days: number): Date {
  const next = startOfLocalDay(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Whole local days from today to this date. Today is 0. */
export function calendarDayOffset(date: Date, now = new Date()): number {
  const start = startOfLocalDay(now).getTime();
  const target = startOfLocalDay(date).getTime();
  return Math.round((target - start) / 86_400_000);
}

/** Last day a customer can book: the final day of next month. */
export function lastBookableOffset(now = new Date()): number {
  const start = startOfLocalDay(now);
  const end = new Date(start.getFullYear(), start.getMonth() + 2, 0);
  return calendarDayOffset(end, start);
}

export function firstOpenDay(
  windows: string[],
  now = new Date(),
  maxDay = lastBookableOffset(now)
): number {
  for (let day = 0; day <= maxDay; day += 1) {
    if (openWindows(windows, day, now).length > 0) return day;
  }
  return 1;
}

export function hasOpenPickupDay(
  windows: string[],
  now = new Date()
): boolean {
  const last = lastBookableOffset(now);
  for (let day = 0; day <= last; day += 1) {
    if (openWindows(windows, day, now).length > 0) return true;
  }
  return false;
}
