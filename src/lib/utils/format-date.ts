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
