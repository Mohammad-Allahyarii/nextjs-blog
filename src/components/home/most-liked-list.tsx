import Link from "next/link";

import NotebookCover from "@/src/components/blog/notebook-cover";
import HeartIcon from "@/src/components/icons/heart-icon";
import SectionTitle from "@/src/components/ui/section-title";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicMostLikedPost } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

/** Most rows the list shows. */
export const MOST_LIKED_LIMIT = 5;

/** Below this many liked posts the section stays out of the page. */
export const MOST_LIKED_MIN_POSTS = 3;

const SECTION_ID = "most-liked-heading";

type MostLikedListProps = {
  posts: PublicMostLikedPost[];
  cloudName: string | undefined;
};

function Thumbnail({
  post,
  cloudName,
}: {
  post: PublicMostLikedPost;
  cloudName: string | undefined;
}) {
  const coverSrc =
    post.coverImage !== null && cloudName !== undefined
      ? buildCoverImageUrl(post.coverImage, cloudName, "card")
      : null;

  if (coverSrc !== null) {
    return (
      // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={coverSrc}
        // The title sits next to the thumbnail, so the image says nothing extra.
        alt=""
        loading="lazy"
        decoding="async"
        className="size-14 shrink-0 rounded-control border border-border object-cover md:size-16"
      />
    );
  }

  const placeholderLetter = Array.from(post.title.trim())[0] ?? "";

  if (placeholderLetter === "") return null;

  return (
    <div className="size-14 shrink-0 overflow-hidden rounded-control md:size-16">
      <NotebookCover letter={placeholderLetter} />
    </div>
  );
}

export default function MostLikedList({ posts, cloudName }: MostLikedListProps) {
  if (posts.length < MOST_LIKED_MIN_POSTS) return null;

  const shown = posts.slice(0, MOST_LIKED_LIMIT);

  return (
    <section aria-labelledby={SECTION_ID} className="flex flex-col gap-grid">
      <SectionTitle title="محبوب‌ترین‌ها" id={SECTION_ID} />

      <ol className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card">
        {shown.map((post, index) => {
          const likeCount = toPersianDigits(String(post.likeCount));
          const rank = toPersianDigits(String(index + 1));
          const metaParts = [post.authorName, post.categoryName].filter(
            (part): part is string => part !== null && part.trim() !== "",
          );

          return (
            <li
              key={post.id}
              className="flex items-center justify-between gap-3 p-4 motion-fast hover:bg-surface-notebook md:gap-6 md:p-card"
            >
              <div className="flex min-w-0 flex-1 items-start gap-2 md:items-center md:gap-6">
                <span
                  aria-hidden="true"
                  className="w-6 shrink-0 pt-0.5 text-center text-title-lg tabular-nums text-primary md:w-8 md:pt-0 md:text-headline-md"
                >
                  {rank}
                </span>

                <div className="flex min-w-0 flex-col gap-1">
                  <Link
                    href={getBlogPostPath(post.slug)}
                    className="focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-title-md text-foreground hover:text-primary lg:min-h-0"
                  >
                    {post.title}
                  </Link>

                  {metaParts.length > 0 ? (
                    <p className="text-body-sm text-subtle-foreground">
                      {metaParts.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3 md:gap-4">
                <span
                  aria-label={`${likeCount} پسند`}
                  className="inline-flex items-center gap-1 text-body-sm tabular-nums text-subtle-foreground"
                >
                  <HeartIcon className="size-4 shrink-0 text-primary" />
                  <span aria-hidden="true">{likeCount}</span>
                </span>

                <Thumbnail post={post} cloudName={cloudName} />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
