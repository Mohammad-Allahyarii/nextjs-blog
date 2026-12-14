import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { PostStatus } from "@/src/generated/prisma/enums";
import { PUBLIC_POSTS_PAGE_SIZE } from "@/src/lib/constants/public-post.constants";
import { db } from "@/src/lib/db";
import type {
  PublicPostDetail,
  PublicPostListItem,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";

// The single visibility rule of the public blog: a post is readable only while
// it is published and carries a publication date.
export const publishedPostWhere: Prisma.PostWhereInput = {
  status: PostStatus.PUBLISHED,
  publishedAt: { not: null },
};

// The list never needs the body, so `content` is only selected on the detail query.
const publicPostListSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  publishedAt: true,
  readingTimeMinutes: true,
  author: { select: { firstName: true, lastName: true } },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.PostSelect;

const publicPostDetailSelect = {
  ...publicPostListSelect,
  content: true,
  updatedAt: true,
  tags: {
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  },
} satisfies Prisma.PostSelect;

type PublicPostListRow = Prisma.PostGetPayload<{
  select: typeof publicPostListSelect;
}>;

type PublicPostDetailRow = Prisma.PostGetPayload<{
  select: typeof publicPostDetailSelect;
}>;

// The public name is the same pair the onboarding flow requires: first and last name.
function buildAuthorName(author: PublicPostListRow["author"]): string | null {
  const name = [author.firstName, author.lastName]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part !== "")
    .join(" ");

  return name === "" ? null : name;
}

function toListItem(row: PublicPostListRow): PublicPostListItem | null {
  // The filter already requires a date; a row without one is treated as not
  // visible instead of being shown with an empty date.
  if (row.publishedAt === null) {
    return null;
  }

  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    publishedAt: row.publishedAt,
    authorName: buildAuthorName(row.author),
    categoryName: row.category?.name ?? null,
    categorySlug: row.category?.slug ?? null,
    readingTimeMinutes: row.readingTimeMinutes,
  };
}

function toDetail(row: PublicPostDetailRow): PublicPostDetail | null {
  const item = toListItem(row);

  if (item === null) {
    return null;
  }

  return {
    ...item,
    content: row.content,
    updatedAt: row.updatedAt,
    tags: row.tags,
  };
}

export async function listPublishedPosts(input: {
  page: number;
  categorySlug?: string | null;
  tagSlug?: string | null;
}): Promise<PublicPostListResult> {
  // The count and the rows share one filter, so the page count always matches
  // the rows the reader gets. A tag wins over a category when both arrive.
  let where: Prisma.PostWhereInput = publishedPostWhere;

  if (input.tagSlug !== undefined && input.tagSlug !== null) {
    where = { ...publishedPostWhere, tags: { some: { slug: input.tagSlug } } };
  } else if (input.categorySlug !== undefined && input.categorySlug !== null) {
    where = { ...publishedPostWhere, category: { slug: input.categorySlug } };
  }

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / PUBLIC_POSTS_PAGE_SIZE));
  const page = Math.min(Math.max(1, input.page), pageCount);

  const rows = await db.post.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * PUBLIC_POSTS_PAGE_SIZE,
    take: PUBLIC_POSTS_PAGE_SIZE,
    select: publicPostListSelect,
  });

  const items = rows
    .map(toListItem)
    .filter((item): item is PublicPostListItem => item !== null);

  return { items, total, page, pageCount };
}

// The sitemap needs every published slug, which the paginated list never returns.
const publicPostSitemapSelect = {
  slug: true,
  updatedAt: true,
} satisfies Prisma.PostSelect;

export type PublicPostSitemapItem = {
  slug: string;
  updatedAt: Date;
};

export async function listPublishedPostSlugs(): Promise<
  PublicPostSitemapItem[]
> {
  return db.post.findMany({
    where: publishedPostWhere,
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    select: publicPostSitemapSelect,
  });
}

export async function getPublishedPostBySlug(
  slug: string,
): Promise<PublicPostDetail | null> {
  const row = await db.post.findFirst({
    where: { ...publishedPostWhere, slug },
    select: publicPostDetailSelect,
  });

  if (!row) {
    return null;
  }

  return toDetail(row);
}
