import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { db } from "@/src/lib/db";
import { publishedPostWhere } from "@/src/lib/db/public-posts";
import type { PublicCategory } from "@/src/lib/types/public-category.types";

// The count is filtered in the same query, so the chips and the grid never need
// a second read per category.
const publicCategorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  coverImage: true,
  showInFilter: true,
  _count: { select: { posts: { where: publishedPostWhere } } },
} satisfies Prisma.CategorySelect;

type PublicCategoryRow = Prisma.CategoryGetPayload<{
  select: typeof publicCategorySelect;
}>;

// The order here is only stable for the cache; the helpers sort for the page.
export async function getPublicCategories(): Promise<PublicCategory[]> {
  const rows = await db.category.findMany({
    orderBy: { name: "asc" },
    select: publicCategorySelect,
  });

  return rows.map((row: PublicCategoryRow) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    coverImage: row.coverImage,
    showInFilter: row.showInFilter,
    publishedPostCount: row._count.posts,
  }));
}
