const BADGE_COUNT_LIMIT = 99;

const countFormatter = new Intl.NumberFormat("fa-IR");

/** Small pill label: every count above the limit collapses into "99+". */
export function formatBadgeCount(count: number): string {
  return count > BADGE_COUNT_LIMIT
    ? `${countFormatter.format(BADGE_COUNT_LIMIT)}+`
    : countFormatter.format(count);
}

/** Spoken label: the overflow is spelled out instead of reading a plus sign. */
export function formatBadgeLabel(count: number): string {
  const amount =
    count > BADGE_COUNT_LIMIT
      ? `بیش از ${countFormatter.format(BADGE_COUNT_LIMIT)}`
      : countFormatter.format(count);

  return `${amount} مقاله در انتظار بررسی`;
}
