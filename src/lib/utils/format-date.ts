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

// Date and short time together, always in Tehran, for rows that show a moment.
const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Tehran",
});

/** Tehran date and time in Persian digits, e.g. «۱۳ آذر ۱۴۰۵، ۱۳:۳۰». */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return "—";

  return dateTimeFormatter.format(date);
}

// Short Tehran clock time for compact labels, e.g. «۱۳:۳۰».
const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Tehran",
});

/** Tehran time in Persian digits, e.g. «۱۳:۳۰». */
export function formatTehranTime(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;

  if (Number.isNaN(date.getTime())) return "—";

  return timeFormatter.format(date);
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

// Full Tehran date: weekday, Solar Hijri day, month and year.
const persianFullDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  calendar: "persian",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Tehran",
});

/** Full Solar Hijri date in Persian digits, e.g. «چهارشنبه، ۲ دی ۱۴۰۵». */
export function formatPersianFullDate(date: Date): string {
  if (Number.isNaN(date.getTime())) return "—";

  const parts = Object.fromEntries(
    persianFullDateFormatter
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );

  return `${parts.weekday}، ${parts.day} ${parts.month} ${parts.year}`;
}
