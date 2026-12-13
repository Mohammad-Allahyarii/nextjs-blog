import { toPersianDigits } from "@/src/lib/utils/digits.utils";

/** Public meta lines write numbers in Persian digits, so this label matches them. */
export function formatReadingTime(minutes: number): string {
  return `${toPersianDigits(String(minutes))} دقیقه مطالعه`;
}
