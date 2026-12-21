const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  // Every date shown in the dashboard is a Tehran date, whatever time zone
  // the server runs in.
  timeZone: "Asia/Tehran",
});

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "—";

  return dateFormatter.format(date);
}

// Day and month of the Solar Hijri calendar, always read in Tehran.
const persianDayMonthFormatter = new Intl.DateTimeFormat("fa-IR", {
  calendar: "persian",
  day: "numeric",
  month: "long",
  timeZone: "Asia/Tehran",
});

/** Tehran day and Solar Hijri month in Persian digits, e.g. «۲۴ آذر». */
export function formatPersianDayMonth(date: Date): string {
  if (Number.isNaN(date.getTime())) return "—";

  return persianDayMonthFormatter.format(date);
}
