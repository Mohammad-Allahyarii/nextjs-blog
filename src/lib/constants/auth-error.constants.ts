// Persian sign-in messages shared by the /auth page and the OTP form. This
// module is also bundled for the browser, so it must stay dependency free.

export const BANNED_SIGN_IN_MESSAGE = "حساب شما مسدود شده است.";
export const GENERIC_SIGN_IN_MESSAGE = "ورود انجام نشد. لطفاً دوباره تلاش کنید.";
export const INVALID_OTP_MESSAGE =
  "کد وارد شده نامعتبر است یا منقضی شده است.";

/** The code the admin plugin throws when a banned account gets a session. */
export const BANNED_USER_ERROR_CODE = "BANNED_USER";

// Only a plain code ever reaches a message lookup: a query parameter is never
// rendered as it arrived.
const ERROR_CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * The message for an error code from the URL. An unknown code still gets the
 * generic message; an invalid value gets none.
 */
export function getAuthErrorMessage(code: unknown): string | null {
  const value = Array.isArray(code) ? code[0] : code;
  if (typeof value !== "string" || !ERROR_CODE_PATTERN.test(value)) return null;

  return value === BANNED_USER_ERROR_CODE
    ? BANNED_SIGN_IN_MESSAGE
    : GENERIC_SIGN_IN_MESSAGE;
}

/** The message for a failed OTP verification, keyed by the same codes. */
export function getOtpErrorMessage(code: unknown): string {
  return code === BANNED_USER_ERROR_CODE
    ? BANNED_SIGN_IN_MESSAGE
    : INVALID_OTP_MESSAGE;
}
