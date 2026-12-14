import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import {
  TAG_MERGE_OPTIONS_LIMIT,
  TAXONOMY_PAGE_SIZE,
} from "@/src/lib/constants/taxonomy.constants";
import { db } from "@/src/lib/db";
import type {
  TaxonomyItem,
  TaxonomyOption,
} from "@/src/lib/types/taxonomy.types";

export type TaxonomyTagSuggestedFilter = "all" | "yes" | "no";

export type TaxonomyListFilters = {
  q?: string;
  page: number;
  /** Tags only: the suggested-state filter of the list. */
  suggested?: TaxonomyTagSuggestedFilter;
};

export type TaxonomyListResult = {
  items: TaxonomyItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type TaxonomyConflicts = {
  nameTaken: boolean;
  slugTaken: boolean;
};

// Never select more columns than the management screens render.
const categorySelect = {
  id: true,
  name: true,
  slug: true,
  showInFilter: true,
  coverImage: true,
  description: true,
  _count: { select: { posts: true } },
} satisfies Prisma.CategorySelect;

const tagSelect = {
  id: true,
  name: true,
  slug: true,
  isSuggested: true,
  _count: { select: { posts: true } },
} satisfies Prisma.TagSelect;

type TaxonomyRow = {
  id: number;
  name: string;
  slug: string;
  _count: { posts: number };
};

type CategoryRow = TaxonomyRow & {
  showInFilter: boolean;
  coverImage: string | null;
  description: string | null;
};

type TagRow = TaxonomyRow & { isSuggested: boolean };

const toItem = (row: TaxonomyRow): TaxonomyItem => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  postCount: row._count.posts,
  // Tags have no display fields, so they never mark a row for the filter.
  showInFilter: false,
  coverImage: null,
  description: null,
  isSuggested: false,
});

const toCategoryItem = (row: CategoryRow): TaxonomyItem => ({
  ...toItem(row),
  showInFilter: row.showInFilter,
  coverImage: row.coverImage,
  description: row.description,
  isSuggested: false,
});

const toTagItem = (row: TagRow): TaxonomyItem => ({
  ...toItem(row),
  isSuggested: row.isSuggested,
});

export async function listCategories(
  filters: TaxonomyListFilters,
): Promise<TaxonomyListResult> {
  const where: Prisma.CategoryWhereInput = filters.q
    ? {
        OR: [
          { name: { contains: filters.q, mode: "insensitive" } },
          { slug: { contains: filters.q, mode: "insensitive" } },
        ],
      }
    : {};

  // The count runs first so an out-of-range page can be clamped before the
  // rows are read, instead of showing an empty page.
  const total = await db.category.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / TAXONOMY_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page), pageCount);

  const rows = await db.category.findMany({
    where,
    orderBy: { id: "desc" },
    take: TAXONOMY_PAGE_SIZE,
    skip: (page - 1) * TAXONOMY_PAGE_SIZE,
    select: categorySelect,
  });

  return { items: rows.map(toCategoryItem), total, page, pageCount };
}

export async function listTags(
  filters: TaxonomyListFilters,
): Promise<TaxonomyListResult> {
  // The search and the suggested-state filter always apply together.
  const where: Prisma.TagWhereInput = {
    ...(filters.suggested === "yes"
      ? { isSuggested: true }
      : filters.suggested === "no"
        ? { isSuggested: false }
        : {}),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { slug: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const total = await db.tag.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / TAXONOMY_PAGE_SIZE));
  const page = Math.min(Math.max(1, filters.page), pageCount);

  const rows = await db.tag.findMany({
    where,
    orderBy: { id: "desc" },
    take: TAXONOMY_PAGE_SIZE,
    skip: (page - 1) * TAXONOMY_PAGE_SIZE,
    select: tagSelect,
  });

  return { items: rows.map(toTagItem), total, page, pageCount };
}

export async function getCategoryById(id: number): Promise<TaxonomyItem | null> {
  const row = await db.category.findUnique({
    where: { id },
    select: categorySelect,
  });

  return row ? toCategoryItem(row) : null;
}

// The cap on filter chips needs the count of the other categories, so the row
// being edited is left out of it.
export async function countFilterCategories(
  excludeId?: number,
): Promise<number> {
  return db.category.count({
    where: {
      showInFilter: true,
      ...(excludeId === undefined ? {} : { NOT: { id: excludeId } }),
    },
  });
}

export async function getTagById(id: number): Promise<TaxonomyItem | null> {
  const row = await db.tag.findUnique({ where: { id }, select: tagSelect });

  return row ? toTagItem(row) : null;
}

type ConflictInput = {
  name: string;
  slug: string;
  excludeId?: number;
};

// Names are unique case-insensitively, which the database does not enforce, so
// one query resolves both checks for the caller.
export async function findCategoryConflicts({
  name,
  slug,
  excludeId,
}: ConflictInput): Promise<TaxonomyConflicts> {
  const rows = await db.category.findMany({
    where: {
      AND: [
        excludeId === undefined ? {} : { NOT: { id: excludeId } },
        {
          OR: [
            { name: { equals: name, mode: "insensitive" } },
            { slug },
          ],
        },
      ],
    },
    select: { name: true, slug: true },
  });

  const lowered = name.toLowerCase();

  return {
    nameTaken: rows.some((row) => row.name.toLowerCase() === lowered),
    slugTaken: rows.some((row) => row.slug === slug),
  };
}

export async function findTagConflicts({
  name,
  slug,
  excludeId,
}: ConflictInput): Promise<TaxonomyConflicts> {
  const rows = await db.tag.findMany({
    where: {
      AND: [
        excludeId === undefined ? {} : { NOT: { id: excludeId } },
        {
          OR: [
            { name: { equals: name, mode: "insensitive" } },
            { slug },
          ],
        },
      ],
    },
    select: { name: true, slug: true },
  });

  const lowered = name.toLowerCase();

  return {
    nameTaken: rows.some((row) => row.name.toLowerCase() === lowered),
    slugTaken: rows.some((row) => row.slug === slug),
  };
}

export async function listTagMergeOptions(): Promise<TaxonomyOption[]> {
  return db.tag.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
    take: TAG_MERGE_OPTIONS_LIMIT,
  });
}
