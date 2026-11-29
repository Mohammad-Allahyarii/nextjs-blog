import { Fragment } from "react";

import { formatDate } from "@/src/lib/utils/format-date";

type PostMetaProps = {
  authorName: string | null;
  categoryName: string | null;
  publishedAt: Date;
};

export default function PostMeta({
  authorName,
  categoryName,
  publishedAt,
}: PostMetaProps) {
  const items: { key: string; text: string }[] = [];

  if (authorName !== null) {
    items.push({ key: "author", text: `نویسنده: ${authorName}` });
  }

  if (categoryName !== null) {
    items.push({ key: "category", text: categoryName });
  }

  items.push({ key: "date", text: formatDate(publishedAt.toISOString()) });

  return (
    <p className="flex flex-wrap items-center gap-2 text-body-sm text-muted-foreground">
      {items.map((item, index) => (
        <Fragment key={item.key}>
          {index > 0 ? <span aria-hidden="true">·</span> : null}
          <span>{item.text}</span>
        </Fragment>
      ))}
    </p>
  );
}
