import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { db } from "@/src/lib/db";
import { publishedPostWhere } from "@/src/lib/db/public-posts";
import type { PublicTag } from "@/src/lib/types/public-tag.types";

// The aliases travel with the tag, so one read answers a current key and every
// old key of it. The count is filtered in the same query, so the search dialog
// needs no second read per tag.
const publicTagSelect = {
  id: true,
  name: true,
  slug: true,
  isSuggested: true,
  aliases: { select: { key: true } },
  _count: { select: { posts: { where: publishedPostWhere } } },
} satisfies Prisma.TagSelect;

type PublicTagRow = Prisma.TagGetPayload<{ select: typeof publicTagSelect }>;

// The order is only stable for the cache; the page looks the tag up by key.
export async function getPublicTags(): Promise<PublicTag[]> {
  const rows = await db.tag.findMany({
    orderBy: { name: "asc" },
    select: publicTagSelect,
  });

  return rows.map((row: PublicTagRow) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    aliasKeys: row.aliases.map((alias) => alias.key),
    isSuggested: row.isSuggested,
    publishedPostCount: row._count.posts,
  }));
}
