import Avatar from "@/src/components/ui/avatar";
import { formatDate } from "@/src/lib/utils/format-date";

type ArticleMetaProps = {
  authorName: string | null;
  publishedAt: Date;
};

export default function ArticleMeta({
  authorName,
  publishedAt,
}: ArticleMetaProps) {
  const publishedIso = publishedAt.toISOString();

  if (authorName === null) {
    return (
      <time dateTime={publishedIso} className="text-body-sm text-muted-foreground">
        {formatDate(publishedIso)}
      </time>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar name={authorName} size="md" />
      <div className="flex flex-col">
        <span className="text-body-md font-semibold text-foreground">
          {authorName}
        </span>
        <div className="flex items-center gap-1.5 text-label text-muted-foreground">
          <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
          {/* TODO(logic): reading time from a stored field */}
        </div>
      </div>
    </div>
  );
}
