import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POSTS_PAGE_SIZE } from "@/src/lib/constants/post.constants";
import { db } from "@/src/lib/db";
import type {
  StaffPostDetail,
  StaffPostListItem,
  StaffPostListResult,
} from "@/src/lib/types/post-review.types";

type ListStaffPostsInput = {
  q?: string;
  status?: PostStatus;
  page: number;
};

// Never select more columns than the screens render.
const staffPostListSelect = {
  id: true,
  title: true,
  slug: true,
  status: true,
  updatedAt: true,
  author: { select: { name: true, image: true } },
} satisfies Prisma.PostSelect;

const staffPostDetailSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  content: true,
  coverImage: true,
  status: true,
  rejectionReason: true,
  publishedAt: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
  authorId: true,
  author: { select: { name: true, image: true } },
  reviewedBy: { select: { name: true } },
  category: { select: { name: true } },
  tags: { select: { id: true, name: true }, orderBy: { name: "asc" } },
} satisfies Prisma.PostSelect;

type StaffPostListRow = Prisma.PostGetPayload<{
  select: typeof staffPostListSelect;
}>;

type StaffPostDetailRow = Prisma.PostGetPayload<{
  select: typeof staffPostDetailSelect;
}>;

const toStaffPostListItem = (row: StaffPostListRow): StaffPostListItem => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  status: row.status,
  updatedAt: row.updatedAt,
  authorName: row.author.name,
  authorImage: row.author.image,
});

const toStaffPostDetail = (row: StaffPostDetailRow): StaffPostDetail => ({
  id: row.id,
  title: row.title,
  slug: row.slug,
  excerpt: row.excerpt,
  content: row.content,
  coverImage: row.coverImage,
  status: row.status,
  rejectionReason: row.rejectionReason,
  publishedAt: row.publishedAt,
  reviewedAt: row.reviewedAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  authorId: row.authorId,
  authorName: row.author.name,
  authorImage: row.author.image,
  reviewerName: row.reviewedBy?.name ?? null,
  categoryName: row.category?.name ?? null,
  tags: row.tags.map((tag) => ({ id: tag.id, name: tag.name })),
});

export async function listStaffPosts(
  input: ListStaffPostsInput,
): Promise<StaffPostListResult> {
  // Staff see every author's posts, so the filter never contains an author.
  const where: Prisma.PostWhereInput = {
    ...(input.q ? { title: { contains: input.q, mode: "insensitive" } } : {}),
    ...(input.status ? { status: input.status } : {}),
  };

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / POSTS_PAGE_SIZE));
  const page = Math.min(Math.max(1, input.page), pageCount);

  // The pending queue is a queue: the oldest submission is reviewed first.
  const direction = input.status === PostStatus.PENDING ? "asc" : "desc";

  const rows = await db.post.findMany({
    where,
    orderBy: [{ updatedAt: direction }, { id: direction }],
    skip: (page - 1) * POSTS_PAGE_SIZE,
    take: POSTS_PAGE_SIZE,
    select: staffPostListSelect,
  });

  return { items: rows.map(toStaffPostListItem), total, page, pageCount };
}

export async function getStaffPostForReview(
  id: number,
): Promise<StaffPostDetail | null> {
  const row = await db.post.findUnique({
    where: { id },
    select: staffPostDetailSelect,
  });

  if (!row) {
    return null;
  }

  return toStaffPostDetail(row);
}
