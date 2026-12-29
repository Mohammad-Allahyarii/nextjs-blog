import type { ReactNode } from "react";

import Chip from "@/src/components/ui/chip";
import { getCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import ArticleMeta from "./article-meta";

type ArticleHeaderProps = {
  title: string;
  /** Lead paragraph under the title; omitted when the post has no excerpt. */
  excerpt?: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  authorName: string | null;
  authorImage?: string | null;
  publishedAt: Date;
  readingTimeMinutes: number;
  /** Like and share buttons, rendered at the end of the meta row. */
  actions?: ReactNode;
};

export default function ArticleHeader({
  title,
  excerpt = null,
  categoryName,
  categorySlug,
  authorName,
  authorImage = null,
  publishedAt,
  readingTimeMinutes,
  actions,
}: ArticleHeaderProps) {
  const lead = excerpt?.trim() ?? "";
  const categoryLink =
    categoryName !== null && categorySlug !== null ? (
      <Chip href={getCategoryPath(categorySlug)}>
        {categoryName}
      </Chip>
    ) : null;

  return (
    <header className="flex w-full flex-col gap-4 font-sans md:gap-6">
      {categoryLink !== null ? (
        <div className="flex items-center">{categoryLink}</div>
      ) : null}

      <h1 className="text-headline-lg text-foreground text-balance md:text-display-lg">
        {title}
      </h1>

      {lead !== "" ? (
        <p className="text-body-md text-muted-foreground text-pretty md:text-body-lg">
          {lead}
        </p>
      ) : null}

      <div className="flex flex-col gap-4 border-t border-border pt-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <ArticleMeta
          authorName={authorName}
          authorImage={authorImage}
          publishedAt={publishedAt}
          readingTimeMinutes={readingTimeMinutes}
        />
        {actions !== undefined ? actions : null}
      </div>
    </header>
  );
}
