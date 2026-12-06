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
  if (dayOffset !== 0) return [...windows];
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return windows.filter((label) => {
    const end = windowEndMinutes(label);
    return end === null || end > nowMinutes;
  });
}

export function firstOpenDay(
  windows: string[],
  now = new Date(),
  maxDay = 2
): number {
  for (let day = 0; day <= maxDay; day += 1) {
    if (openWindows(windows, day, now).length > 0) return day;
  }
  return 1;
}
