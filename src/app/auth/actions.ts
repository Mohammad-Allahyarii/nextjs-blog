"use server";

import { z } from "zod";
import { getOtpErrorMessage } from "@/src/lib/constants/auth-error.constants";
import { emailSchema, otpSchema } from "@/src/lib/validations/auth.schema";
import type { AuthFormState } from "@/src/lib/types/auth.types";
import { auth } from "@/src/lib/auth";
import { EMAIL_OTP_ENABLED } from "@/src/lib/email";
import { isAPIError } from "better-auth/api";

const EMAIL_OTP_DISABLED_MESSAGE =
  "ورود با ایمیل فعلاً در دسترس نیست. لطفاً با گوگل وارد شوید.";

// Always validate on the server; client validation can be bypassed.
export async function requestOtpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!EMAIL_OTP_ENABLED) {
    return { status: "error", message: EMAIL_OTP_DISABLED_MESSAGE };
  }

  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";
  const result = emailSchema.safeParse({ email });

  if (!result.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(result.error).fieldErrors,
      values: { email },
    };
  }

  try {
    await auth.api.sendVerificationOTP({
      body: {
        email: email.trim().toLocaleLowerCase(),
        type: "sign-in",
      },
    });
  } catch {
    console.error("requestOtpAction failed");
    return {
      status: "error",
      message: "ارسال کد تایید ناموفق بود.",
      values: { email: result.data.email },
    };
  }

  return { status: "success", values: { email: result.data.email } };
}

// Always validate on the server; client validation can be bypassed.
export async function verifyOtpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!EMAIL_OTP_ENABLED) {
    return { status: "error", message: EMAIL_OTP_DISABLED_MESSAGE };
  }

  const rawCode = formData.get("code");
  const rawEmail = formData.get("email");
  const code = typeof rawCode === "string" ? rawCode : "";
  const email = typeof rawEmail === "string" ? rawEmail : "";

  const emailResult = emailSchema.safeParse({ email });
  const codeResult = otpSchema.safeParse({ code });

  if (!emailResult.success || !codeResult.success) {
    return {
      status: "error",
      fieldErrors: {
        ...(emailResult.success
          ? {}
          : z.flattenError(emailResult.error).fieldErrors),
        ...(codeResult.success ? {} : z.flattenError(codeResult.error).fieldErrors),
      },
    };
  }

  try {
    await auth.api.signInEmailOTP({
      body: {
        email: emailResult.data.email.toLocaleLowerCase(),
        otp: codeResult.data.code,
      },
    });
  } catch (error) {
    console.error("OTP verification failed:", error);

    // A banned account is rejected where the session is created, with the code
    // BANNED_USER; the form shows the same Persian message as the /auth page.
    const code = isAPIError(error) ? error.body?.code : undefined;

    return { status: "error", message: getOtpErrorMessage(code) };
  }

  return { status: "success" };
}
