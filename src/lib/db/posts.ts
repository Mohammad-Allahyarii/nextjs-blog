import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import type { PostStatus } from "@/src/generated/prisma/enums";
import {
  POST_FORM_OPTIONS_LIMIT,
  POSTS_PAGE_SIZE,
} from "@/src/lib/constants/post.constants";
import { db } from "@/src/lib/db";
import type {
  PostEditorData,
  PostFormOptions,
  PostListItem,
  PostListResult,
} from "@/src/lib/types/post.types";
import type { PostId } from "@/src/lib/validations/post.schema";

type ListOwnPostsInput = {
  userId: string;
  q?: string;
  status?: PostStatus;
  page: number;
};

// Never select more columns than the screens render.
const postListSelect = {
  id: true,
  title: true,
  slug: true,
  coverImage: true,
  status: true,
  updatedAt: true,
  publishedAt: true,
  rejectionReason: true,
} satisfies Prisma.PostSelect;

const postEditorSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  coverImage: true,
  status: true,
  categoryId: true,
  publishedAt: true,
  updatedAt: true,
  rejectionReason: true,
  tags: { select: { name: true }, orderBy: { name: "asc" } },
} satisfies Prisma.PostSelect;

type PostListRow = Prisma.PostGetPayload<{ select: typeof postListSelect }>;

const toListItem = (row: PostListRow): PostListItem => ({
  id: String(row.id),
  title: row.title,
  slug: row.slug,
  coverImage: row.coverImage,
  status: row.status,
  updatedAt: row.updatedAt,
  publishedAt: row.publishedAt,
  rejectionReason: row.rejectionReason,
});

export async function listOwnPosts(
  input: ListOwnPostsInput,
): Promise<PostListResult> {
  // Ownership is part of the filter: a post that is not ours is never read.
  const where: Prisma.PostWhereInput = {
    authorId: input.userId,
    ...(input.q ? { title: { contains: input.q, mode: "insensitive" } } : {}),
    ...(input.status ? { status: input.status } : {}),
  };

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / POSTS_PAGE_SIZE));
  const page = Math.min(Math.max(1, input.page), pageCount);

  const rows = await db.post.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * POSTS_PAGE_SIZE,
    take: POSTS_PAGE_SIZE,
    select: postListSelect,
  });

  return { items: rows.map(toListItem), total, page, pageCount };
}

export async function getOwnPostForEdit(
  userId: string,
  id: PostId,
): Promise<PostEditorData | null> {
  const row = await db.post.findFirst({
    where: { id, authorId: userId },
    select: postEditorSelect,
  });

  if (!row) {
    return null;
  }

  return {
    id: String(row.id),
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt ?? "",
    content: row.content,
    coverImage: row.coverImage,
    status: row.status,
    categoryId: row.categoryId,
    tags: row.tags.map((tag) => tag.name),
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    rejectionReason: row.rejectionReason,
  };
}

// Bounded LIKE check: the cover URL and the body both store the public path,
// so either column can still reference an asset. Category covers live in the
// same cloud folder, so they count as a reference too.
export async function isImagePathReferenced(
  publicPath: string,
): Promise<boolean> {
  const [postCount, categoryCount] = await Promise.all([
    db.post.count({
      where: {
        OR: [
          { coverImage: { contains: publicPath } },
          { content: { contains: publicPath } },
        ],
      },
    }),
    db.category.count({ where: { coverImage: { contains: publicPath } } }),
  ]);

  return postCount > 0 || categoryCount > 0;
}

export async function listPostFormOptions(): Promise<PostFormOptions> {
  const [categories, tags] = await Promise.all([
    db.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
      take: POST_FORM_OPTIONS_LIMIT,
    }),
    // Only suggested tags are offered. A tag the author already used is added
    // by the editor itself, so an unsuggested one still shows on its post.
    db.tag.findMany({
      where: { isSuggested: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
      take: POST_FORM_OPTIONS_LIMIT,
    }),
  ]);

  return { categories, tags };
}

export async function categoryExists(id: number): Promise<boolean> {
  return (await db.category.count({ where: { id } })) > 0;
}
