"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import {
  AVATAR_CONFIRM_FAILED_MESSAGE,
  AVATAR_CONFIRM_INVALID_MESSAGE,
  AVATAR_REMOVED_MESSAGE,
  AVATAR_REMOVE_FAILED_MESSAGE,
  AVATAR_SAVED_MESSAGE,
  AVATAR_SAVE_FAILED_MESSAGE,
  AVATAR_SIGNATURE_FAILED_MESSAGE,
} from "@/src/lib/constants/avatar.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import {
  deleteAvatar,
  isAvatarUrl,
  signAvatarUpload,
  verifyAvatarAsset,
} from "@/src/lib/avatar-storage";
import { requireActiveUser, requireUser } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type {
  AvatarFormState,
  AvatarUploadSignatureResult,
  ProfileNameFormState,
} from "@/src/lib/types/profile-settings.types";
import { profileSchema } from "@/src/lib/validations/profile.schema";

// The dashboard layout renders the name and the avatar, so it must be part of
// the revalidation or the topbar and the sidebar stay on the old values.
const DASHBOARD_PATH = "/dashboard";
const PROFILE_PATH = "/dashboard/settings/profile";

const NAME_SAVED_MESSAGE = "نام نمایشی ذخیره شد.";
const NAME_UNCHANGED_MESSAGE = "تغییری برای ذخیره وجود ندارد.";
const NAME_ERROR_MESSAGE = "ذخیره‌ی نام انجام نشد. لطفاً دوباره تلاش کنید.";

function revalidateProfile(): void {
  revalidatePath(DASHBOARD_PATH, "layout");
  revalidatePath(PROFILE_PATH);
}

export async function updateProfileNameAction(
  _previousState: ProfileNameFormState,
  formData: FormData,
): Promise<ProfileNameFormState> {
  // The id always comes from the session, never from the form.
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const parsed = profileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { firstName, lastName } = parsed.data;

  try {
    // Read first so an unchanged submit does not touch the row or the cache.
    const current = await db.user.findUnique({
      where: { id: user.id },
      select: { firstName: true, lastName: true },
    });
    if (!current) return { status: "error", message: NAME_ERROR_MESSAGE };

    if (current.firstName === firstName && current.lastName === lastName) {
      return { status: "unchanged", message: NAME_UNCHANGED_MESSAGE };
    }

    await db.user.update({
      where: { id: user.id },
      data: {
        firstName,
        lastName,
        // Better Auth renders `name` in the shell, so it moves with the fields.
        name: `${firstName} ${lastName}`,
      },
    });
  } catch (error) {
    console.error("[profile] failed to update the name", error);
    return { status: "error", message: NAME_ERROR_MESSAGE };
  }

  revalidateProfile();
  return { status: "success", message: NAME_SAVED_MESSAGE };
}

// No form fields either: the user id comes from the session and every signed
// parameter is fixed in the storage helper.
export async function getAvatarUploadSignatureAction(): Promise<AvatarUploadSignatureResult> {
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.avatarUpdate, user.id),
    RATE_LIMITS.avatarUpdate,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  const signature = signAvatarUpload(user.id);
  if (!signature) {
    console.error("[profile] could not sign an avatar upload");
    return { status: "error", message: AVATAR_SIGNATURE_FAILED_MESSAGE };
  }

  return { status: "success", signature };
}

// The browser uploaded the file itself, so this action trusts nothing: it reads
// the real asset of the session user and only then writes the URL.
export async function confirmAvatarUploadAction(): Promise<AvatarFormState> {
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const asset = await verifyAvatarAsset(user.id);
  if (!asset.ok) {
    if (asset.status === "invalid") {
      // A signed upload can still deliver a wrong file: remove it at once, so
      // the fixed public id never holds an asset we refuse to show.
      try {
        await deleteAvatar(user.id);
      } catch (error) {
        console.error("[profile] failed to delete the rejected avatar", error);
      }

      return { status: "error", message: AVATAR_CONFIRM_INVALID_MESSAGE };
    }

    return { status: "error", message: AVATAR_CONFIRM_FAILED_MESSAGE };
  }

  try {
    // The version segment of the stored URL is new on every upload, so the
    // browser and the CDN show the new picture without a cache-busting query.
    await db.user.update({
      where: { id: user.id },
      data: { image: asset.url },
    });
  } catch (error) {
    console.error("[profile] failed to save the avatar URL", error);
    return { status: "error", message: AVATAR_SAVE_FAILED_MESSAGE };
  }

  revalidateProfile();
  return { status: "success", message: AVATAR_SAVED_MESSAGE, image: asset.url };
}

// No form fields: the only input is the session, so there is nothing to read.
export async function removeAvatarAction(): Promise<AvatarFormState> {
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { status: "error", message: BANNED_USER_MESSAGE };

  const rateLimit = await checkRateLimit(
    userRateLimitKey(RATE_LIMIT_ACTIONS.avatarRemove, user.id),
    RATE_LIMITS.avatarRemove,
  );
  if (!rateLimit.ok) return { status: "error", message: RATE_LIMITED_MESSAGE };

  try {
    const current = await db.user.findUnique({
      where: { id: user.id },
      select: { image: true },
    });
    if (!current) return { status: "error", message: AVATAR_REMOVE_FAILED_MESSAGE };

    if (current.image === null) {
      return { status: "success", message: AVATAR_REMOVED_MESSAGE };
    }

    // Clearing the row is what the user asked for, so it happens first.
    await db.user.update({ where: { id: user.id }, data: { image: null } });

    // Only our own avatar assets are deleted: a Google photo is never touched.
    if (isAvatarUrl(current.image)) {
      try {
        await deleteAvatar(user.id);
      } catch (error) {
        // The row is already clear, so a stuck asset must only be reported.
        console.error("[profile] failed to delete the avatar asset", error);
      }
    }
  } catch (error) {
    console.error("[profile] failed to remove the avatar", error);
    return { status: "error", message: AVATAR_REMOVE_FAILED_MESSAGE };
  }

  revalidateProfile();
  return { status: "success", message: AVATAR_REMOVED_MESSAGE };
}
