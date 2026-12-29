import Avatar from "@/src/components/ui/avatar";
import { formatDate } from "@/src/lib/utils/format-date";
import { formatReadingTime } from "@/src/lib/utils/format-reading-time";

type ArticleMetaProps = {
  authorName: string | null;
  authorImage?: string | null;
  publishedAt: Date;
  readingTimeMinutes: number;
};

export default function ArticleMeta({
  authorName,
  authorImage = null,
  publishedAt,
  readingTimeMinutes,
}: ArticleMetaProps) {
  const publishedIso = publishedAt.toISOString();

  // The date comes first and the reading time follows it, with the same
  // separator the post cards use on the public pages.
  const details = (
    <div className="flex flex-wrap items-center gap-2 text-body-sm text-subtle-foreground tabular-nums">
      <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
      <span aria-hidden="true">·</span>
      <span>{formatReadingTime(readingTimeMinutes)}</span>
    </div>
  );

  if (authorName === null) {
    return details;
  }

  return (
    <div className="flex items-center gap-3 md:gap-4">
      <Avatar
        name={authorName}
        src={authorImage}
        size="md"
        className="size-control-touch lg:size-control-md"
      />
      <div className="flex flex-col gap-0.5">
        <span className="text-title-md text-foreground">{authorName}</span>
        {details}
      </div>
    </div>
  );
}
