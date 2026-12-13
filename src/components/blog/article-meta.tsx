import Avatar from "@/src/components/ui/avatar";
import { formatDate } from "@/src/lib/utils/format-date";
import { formatReadingTime } from "@/src/lib/utils/format-reading-time";

type ArticleMetaProps = {
  authorName: string | null;
  publishedAt: Date;
  readingTimeMinutes: number;
};

export default function ArticleMeta({
  authorName,
  publishedAt,
  readingTimeMinutes,
}: ArticleMetaProps) {
  const publishedIso = publishedAt.toISOString();

  // The date comes first and the reading time follows it, with the same
  // separator the post cards use on the public pages.
  const details = (
    <>
      <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
      <span aria-hidden="true">·</span>
      <span>{formatReadingTime(readingTimeMinutes)}</span>
    </>
  );

  if (authorName === null) {
    // flex-wrap keeps both items on their own lines on a narrow screen.
    return (
      <div className="flex flex-wrap items-center gap-1.5 text-body-sm text-muted-foreground">
        {details}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Avatar name={authorName} size="md" />
      <div className="flex flex-col">
        <span className="text-body-md font-semibold text-foreground">
          {authorName}
        </span>
        <div className="flex flex-wrap items-center gap-1.5 text-label text-muted-foreground">
          {details}
        </div>
      </div>
    </div>
  );
}
