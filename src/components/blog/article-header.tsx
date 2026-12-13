import Link from "next/link";

import Badge from "@/src/components/ui/badge";
import { getBlogCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import ArticleMeta from "./article-meta";

type ArticleHeaderProps = {
  title: string;
  categoryName: string | null;
  categorySlug: string | null;
  authorName: string | null;
  publishedAt: Date;
  readingTimeMinutes: number;
};

export default function ArticleHeader({
  title,
  categoryName,
  categorySlug,
  authorName,
  publishedAt,
  readingTimeMinutes,
}: ArticleHeaderProps) {
  const categoryLink =
    categoryName !== null && categorySlug !== null ? (
      <Link
        href={getBlogCategoryPath(categorySlug)}
        className="mb-4 inline-flex rounded-chip focus-ring"
      >
        <Badge variant="info" className="px-3 py-1">
          {categoryName}
        </Badge>
      </Link>
    ) : null;

  return (
    <header className="mx-auto flex w-full max-w-reading flex-col items-start">
      {categoryLink}

      <h1 className="mb-6 text-headline-md text-foreground md:text-headline-xl">
        {title}
      </h1>

      <ArticleMeta
        authorName={authorName}
        publishedAt={publishedAt}
        readingTimeMinutes={readingTimeMinutes}
      />
    </header>
  );
}
