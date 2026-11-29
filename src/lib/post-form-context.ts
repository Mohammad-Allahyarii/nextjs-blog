import "server-only";

import { PostStatus } from "@/src/generated/prisma/enums";
import { hasPermission } from "@/src/lib/dal";
import { listPostFormOptions } from "@/src/lib/db/posts";
import { getSiteSettings } from "@/src/lib/db/settings";
import { resolvePublishStatus } from "@/src/lib/post-status";
import type { PostFormOptions } from "@/src/lib/types/post.types";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";

type PostFormContext = {
  options: PostFormOptions;
  cloudName: string | undefined;
  publishesImmediately: boolean;
};

/**
 * Everything both editor pages need from the server. The publish rule is read
 * per author, so it is evaluated for a submit on a new post, the same way the
 * write actions do it.
 */
export async function getPostFormContext(): Promise<PostFormContext> {
  const [options, canPublish, settings] = await Promise.all([
    listPostFormOptions(),
    hasPermission({ post: ["publish"] }),
    getSiteSettings(),
  ]);

  const submitTarget = resolvePublishStatus({
    intent: "submit",
    currentStatus: null,
    canPublish,
    requireApproval: settings.requirePostApproval,
  });

  return {
    options,
    cloudName: getCloudinaryCloudName(),
    publishesImmediately: submitTarget === PostStatus.PUBLISHED,
  };
}
