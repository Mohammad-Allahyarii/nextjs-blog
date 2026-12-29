import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { PostStatus } from "@/src/generated/prisma/enums";
import {
  PUBLIC_POSTS_PAGE_SIZE,
  RELATED_POSTS_CANDIDATE_LIMIT,
} from "@/src/lib/constants/public-post.constants";
import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import { db } from "@/src/lib/db";
import type {
  PublicMostLikedPost,
  PublicPostDetail,
  PublicPostListItem,
  PublicPostListResult,
} from "@/src/lib/types/public-post.types";
import {
  rankRelatedPosts,
  type RelatedPostCandidate,
} from "@/src/lib/utils/related-posts.utils";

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
  author: { select: { firstName: true, lastName: true, image: true } },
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
    authorImage: row.author.image,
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

type SearchCountRow = { total: number | bigint };
type SearchIdRow = { id: number };

/**
 * Searches the published posts by words. Every word must appear in the title, the
 * excerpt, a tag name, an alias key or the category name, and the comparison
 * runs on search_normalize, so both Persian spellings match.
 *
 * One word scores 3 for the title, 2 for a tag, an alias or a category and 1 for
 * the excerpt; the post sum is the score of the row. The `words` CTE keeps the
 * statement identical whatever the number of words, and every value stays a
 * bound parameter of the tagged template.
 */
export async function searchPublishedPosts(input: {
  page: number;
  words: readonly string[];
}): Promise<PublicPostListResult> {
  const words = [...input.words];

  const countRows = await db.$queryRaw<SearchCountRow[]>`
    WITH "words" AS (
      SELECT DISTINCT search_normalize("input"."word") AS "word"
      FROM unnest(${words}::text[]) AS "input"("word")
      WHERE search_normalize("input"."word") <> ''
    ),
    "matched" AS (
      SELECT
        "post"."id" AS "id",
        max("post"."publishedAt") AS "publishedAt",
        sum(
          CASE
            WHEN strpos(search_normalize("post"."title"), "words"."word") > 0 THEN 3
            WHEN strpos(search_normalize(coalesce("post"."excerpt", '')), "words"."word") > 0 THEN 1
            ELSE 2
          END
        )::int AS "score",
        count(*)::int AS "wordCount"
      FROM "Post" AS "post"
      CROSS JOIN "words"
      WHERE "post"."status" = ${PostStatus.PUBLISHED}::"PostStatus"
        AND "post"."publishedAt" IS NOT NULL
        AND (
          strpos(search_normalize("post"."title"), "words"."word") > 0
          OR strpos(search_normalize(coalesce("post"."excerpt", '')), "words"."word") > 0
          OR EXISTS (
            SELECT 1
            FROM "Category" AS "category"
            WHERE "category"."id" = "post"."categoryId"
              AND strpos(search_normalize("category"."name"), "words"."word") > 0
          )
          OR EXISTS (
            SELECT 1
            FROM "_PostToTag" AS "postTag"
            JOIN "Tag" AS "tag" ON "tag"."id" = "postTag"."B"
            LEFT JOIN "TagAlias" AS "alias" ON "alias"."tagId" = "tag"."id"
            WHERE "postTag"."A" = "post"."id"
              AND (
                strpos(search_normalize("tag"."name"), "words"."word") > 0
                OR (
                  "alias"."key" IS NOT NULL
                  AND strpos(search_normalize("alias"."key"), "words"."word") > 0
                )
              )
          )
        )
      GROUP BY "post"."id"
    )
    SELECT count(*)::int AS "total"
    FROM "matched"
    WHERE "matched"."score" >= "matched"."wordCount"
  `;

  // The count runs first, so an out-of-range page is clamped like the list.
  const total = Number(countRows[0]?.total ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / PUBLIC_POSTS_PAGE_SIZE));
  const page = Math.min(Math.max(1, input.page), pageCount);

  const idRows = await db.$queryRaw<SearchIdRow[]>`
    WITH "words" AS (
      SELECT DISTINCT search_normalize("input"."word") AS "word"
      FROM unnest(${words}::text[]) AS "input"("word")
      WHERE search_normalize("input"."word") <> ''
    ),
    "matched" AS (
      SELECT
        "post"."id" AS "id",
        max("post"."publishedAt") AS "publishedAt",
        sum(
          CASE
            WHEN strpos(search_normalize("post"."title"), "words"."word") > 0 THEN 3
            WHEN strpos(search_normalize(coalesce("post"."excerpt", '')), "words"."word") > 0 THEN 1
            ELSE 2
          END
        )::int AS "score",
        count(*)::int AS "wordCount"
      FROM "Post" AS "post"
      CROSS JOIN "words"
      WHERE "post"."status" = ${PostStatus.PUBLISHED}::"PostStatus"
        AND "post"."publishedAt" IS NOT NULL
        AND (
          strpos(search_normalize("post"."title"), "words"."word") > 0
          OR strpos(search_normalize(coalesce("post"."excerpt", '')), "words"."word") > 0
          OR EXISTS (
            SELECT 1
            FROM "Category" AS "category"
            WHERE "category"."id" = "post"."categoryId"
              AND strpos(search_normalize("category"."name"), "words"."word") > 0
          )
          OR EXISTS (
            SELECT 1
            FROM "_PostToTag" AS "postTag"
            JOIN "Tag" AS "tag" ON "tag"."id" = "postTag"."B"
            LEFT JOIN "TagAlias" AS "alias" ON "alias"."tagId" = "tag"."id"
            WHERE "postTag"."A" = "post"."id"
              AND (
                strpos(search_normalize("tag"."name"), "words"."word") > 0
                OR (
                  "alias"."key" IS NOT NULL
                  AND strpos(search_normalize("alias"."key"), "words"."word") > 0
                )
              )
          )
        )
      GROUP BY "post"."id"
    )
    SELECT "matched"."id" AS "id"
    FROM "matched"
    WHERE "matched"."score" >= "matched"."wordCount"
    ORDER BY "matched"."score" DESC, "matched"."publishedAt" DESC, "matched"."id" DESC
    LIMIT ${PUBLIC_POSTS_PAGE_SIZE} OFFSET ${(page - 1) * PUBLIC_POSTS_PAGE_SIZE}
  `;

  const ids = idRows.map((row) => row.id);

  if (ids.length === 0) {
    return { items: [], total, page, pageCount };
  }

  // The cards come from the same select as the plain list, then the rows are
  // put back in the scored order the search already decided.
  const rows = await db.post.findMany({
    where: { ...publishedPostWhere, id: { in: ids } },
    select: publicPostListSelect,
  });

  const rowsById = new Map(rows.map((row) => [row.id, row]));

  const items = ids
    .map((id) => rowsById.get(id))
    .filter((row): row is PublicPostListRow => row !== undefined)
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

// The admin-picked featured post. The same visibility rule applies: a selected
// post that is no longer published resolves to null, so the home page falls
// back to the latest published post.
export async function getFeaturedPublishedPost(): Promise<PublicPostListItem | null> {
  const row = await db.post.findFirst({
    where: {
      ...publishedPostWhere,
      featuredIn: { some: { id: SITE_SETTINGS_ID } },
    },
    select: publicPostListSelect,
  });

  if (!row) {
    return null;
  }

  return toListItem(row);
}

// The most-liked list only needs the row fields and the like total, never the
// excerpt or the body.
const mostLikedPostSelect = {
  id: true,
  title: true,
  slug: true,
  coverImage: true,
  author: { select: { firstName: true, lastName: true, image: true } },
  category: { select: { name: true } },
  _count: { select: { likes: true } },
} satisfies Prisma.PostSelect;

type MostLikedPostRow = Prisma.PostGetPayload<{
  select: typeof mostLikedPostSelect;
}>;

function toMostLikedPost(row: MostLikedPostRow): PublicMostLikedPost {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    coverImage: row.coverImage,
    authorName: buildAuthorName(row.author),
    authorImage: row.author.image,
    categoryName: row.category?.name ?? null,
    likeCount: row._count.likes,
  };
}

/**
 * Published posts with at least one like, most liked first, then newest.
 * The like total is the count of the PostLike rows of the post.
 */
export async function getMostLikedPosts(
  limit: number,
): Promise<PublicMostLikedPost[]> {
  const rows = await db.post.findMany({
    where: { ...publishedPostWhere, likes: { some: {} } },
    orderBy: [
      { likes: { _count: "desc" } },
      { publishedAt: "desc" },
      { id: "desc" },
    ],
    take: limit,
    select: mostLikedPostSelect,
  });

  return rows.map(toMostLikedPost);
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

// The related cards need the tag ids of each candidate to count shared tags.
const relatedPostSelect = {
  ...publicPostListSelect,
  tags: { select: { id: true } },
} satisfies Prisma.PostSelect;

type RelatedPostRow = Prisma.PostGetPayload<{
  select: typeof relatedPostSelect;
}>;

function toRelatedCandidate(row: RelatedPostRow): RelatedPostCandidate | null {
  const post = toListItem(row);

  if (post === null) {
    return null;
  }

  return { post, tagIds: row.tags.map((tag) => tag.id) };
}

function toRelatedCandidates(
  rows: readonly RelatedPostRow[],
): RelatedPostCandidate[] {
  return rows
    .map(toRelatedCandidate)
    .filter((candidate): candidate is RelatedPostCandidate => candidate !== null);
}

/**
 * Related published posts of one article. Each step reads at most the newest
 * bounded candidates, then the pure ranking fills the slots: same category,
 * other categories sharing a tag, then the newest posts. Step 1 is skipped when
 * the current post has no category, and step 2 when it has no tags.
 */
export async function listRelatedPublishedPosts(input: {
  postId: number;
  categorySlug: string | null;
  tagIds: readonly number[];
  limit: number;
}): Promise<PublicPostListItem[]> {
  const excludeCurrent: Prisma.PostWhereInput = { id: { not: input.postId } };
  const newestFirst = [
    { publishedAt: "desc" },
    { id: "desc" },
  ] satisfies Prisma.PostOrderByWithRelationInput[];

  const sameCategoryRows =
    input.categorySlug === null
      ? []
      : await db.post.findMany({
          where: {
            ...publishedPostWhere,
            ...excludeCurrent,
            category: { slug: input.categorySlug },
          },
          orderBy: newestFirst,
          take: RELATED_POSTS_CANDIDATE_LIMIT,
          select: relatedPostSelect,
        });

  const sharedTagRows =
    input.tagIds.length === 0
      ? []
      : await db.post.findMany({
          where: {
            ...publishedPostWhere,
            ...excludeCurrent,
            tags: { some: { id: { in: [...input.tagIds] } } },
            ...(input.categorySlug === null
              ? {}
              : {
                  OR: [
                    { category: null },
                    {
                      category: {
                        is: { slug: { not: input.categorySlug } },
                      },
                    },
                  ],
                }),
          },
          orderBy: newestFirst,
          take: RELATED_POSTS_CANDIDATE_LIMIT,
          select: relatedPostSelect,
        });

  const newestRows = await db.post.findMany({
    where: { ...publishedPostWhere, ...excludeCurrent },
    orderBy: newestFirst,
    take: RELATED_POSTS_CANDIDATE_LIMIT,
    select: relatedPostSelect,
  });

  return rankRelatedPosts({
    currentPostId: input.postId,
    currentCategorySlug: input.categorySlug,
    currentTagIds: input.tagIds,
    limit: input.limit,
    sameCategory: toRelatedCandidates(sameCategoryRows),
    sharedTag: toRelatedCandidates(sharedTagRows),
    newest: toRelatedCandidates(newestRows),
  });
}
