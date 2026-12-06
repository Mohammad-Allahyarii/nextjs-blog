import { describe, expect, it } from "vitest";

import {
  BANNED_SIGN_IN_MESSAGE,
  GENERIC_SIGN_IN_MESSAGE,
  INVALID_OTP_MESSAGE,
  getAuthErrorMessage,
  getOtpErrorMessage,
} from "@/src/lib/constants/auth-error.constants";

describe("getAuthErrorMessage", () => {
  it("maps the banned code to the ban message", () => {
    expect(getAuthErrorMessage("BANNED_USER")).toBe(BANNED_SIGN_IN_MESSAGE);
  });

  it("maps every other valid code to the generic message", () => {
    expect(getAuthErrorMessage("invalid_code")).toBe(GENERIC_SIGN_IN_MESSAGE);
    expect(getAuthErrorMessage("ACCOUNT_NOT_FOUND")).toBe(
      GENERIC_SIGN_IN_MESSAGE,
    );
    expect(getAuthErrorMessage("session_expired")).toBe(GENERIC_SIGN_IN_MESSAGE);
  });

  it("reads only the first value of a repeated parameter", () => {
    expect(getAuthErrorMessage(["BANNED_USER", "invalid_code"])).toBe(
      BANNED_SIGN_IN_MESSAGE,
    );
  });

  it("returns nothing for a missing or malformed code", () => {
    const malformed: unknown[] = [
      undefined,
      null,
      42,
      "",
      "BANNED USER",
      "a".repeat(65),
      "<script>alert(1)</script>",
    ];

    for (const code of malformed) {
      expect(getAuthErrorMessage(code)).toBeNull();
    }
  });
});

describe("getOtpErrorMessage", () => {
  it("gives the ban message for the banned code", () => {
    expect(getOtpErrorMessage("BANNED_USER")).toBe(BANNED_SIGN_IN_MESSAGE);
  });

  it("gives the invalid-code message for anything else", () => {
    expect(getOtpErrorMessage("invalid_code")).toBe(INVALID_OTP_MESSAGE);
    expect(getOtpErrorMessage(undefined)).toBe(INVALID_OTP_MESSAGE);
    expect(getOtpErrorMessage("unknown")).toBe(INVALID_OTP_MESSAGE);
  });

  it("never repeats the same code differently in the OTP form", () => {
    expect(getOtpErrorMessage("invalid_code")).toBe(
      getOtpErrorMessage("invalid_code"),
    );
    expect(getOtpErrorMessage("BANNED_USER")).toBe(
      getOtpErrorMessage("BANNED_USER"),
    );
  });
});
