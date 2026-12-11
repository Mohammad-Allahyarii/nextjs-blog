// src/lib/email.ts

type OtpType =
  | "sign-in"
  | "email-verification"
  | "forget-password"
  | "change-email";

// No email provider is configured yet. In development the OTP is printed to
// the terminal, so no email is needed. When a real sender is added, enable
// email OTP login here.
export const EMAIL_OTP_ENABLED = process.env.NODE_ENV === "development";

// The signature is kept so a real sender can be plugged in later without
// touching the call sites. Lint reports the three unused arguments until then.
export async function sendOtpEmail(email: string, otp: string, type: OtpType) {
  // In development auth.ts prints the code to the terminal, so no email is
  // sent. The code is never logged here, otherwise it would end up in
  // production logs.
  if (process.env.NODE_ENV === "development") return;

  throw new Error("No email provider is configured");
}
