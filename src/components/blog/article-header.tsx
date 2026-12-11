import Badge from "@/src/components/ui/badge";
import ArticleMeta from "./article-meta";

type ArticleHeaderProps = {
  title: string;
  categoryName: string | null;
  authorName: string | null;
  publishedAt: Date;
};

export default function ArticleHeader({
  title,
  categoryName,
  authorName,
  publishedAt,
}: ArticleHeaderProps) {
  return (
    <header className="mx-auto flex w-full max-w-reading flex-col items-start">
      {categoryName !== null ? (
        // TODO(logic): link to the category page
        <Badge variant="info" className="mb-4 px-3 py-1">
          {categoryName}
        </Badge>
      ) : null}

      <h1 className="mb-6 text-headline-md text-foreground md:text-headline-xl">
        {title}
      </h1>

      <ArticleMeta authorName={authorName} publishedAt={publishedAt} />
    </header>
  );
}
