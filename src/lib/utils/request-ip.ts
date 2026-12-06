import "server-only";

import { headers } from "next/headers";

const FORWARDED_FOR_HEADER = "x-forwarded-for";
const MAX_IP_LENGTH = 64;

/**
 * The client address used to limit requests that have no user.
 *
 * This is only correct behind a trusted proxy of the host: the proxy is what
 * sets `x-forwarded-for`, and only its first value is the real client. A direct
 * request can send this header itself, so it must never be used for anything
 * other than rate limiting.
 */
export async function getClientIp(): Promise<string | null> {
  const headerList = await headers();
  const forwarded = headerList.get(FORWARDED_FOR_HEADER);
  const first = forwarded?.split(",")[0]?.trim();

  if (!first || first.length > MAX_IP_LENGTH) {
    return null;
  }

  return first;
}
