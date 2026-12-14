import "server-only";

import type { Prisma } from "@/src/generated/prisma/client";
import { db } from "@/src/lib/db";

export type TagKeyInput = { key: string; name: string };

/** The tag that already owns a key through its slug or one of its aliases. */
export async function findTagKeyOwner(key: string): Promise<number | null> {
  const tag = await db.tag.findFirst({
    where: { slug: key },
    select: { id: true },
  });

  if (tag) return tag.id;

  const alias = await db.tagAlias.findUnique({
    where: { key },
    select: { tagId: true },
  });

  return alias?.tagId ?? null;
}

/**
 * Turns keys into tag ids, creating a tag for a key that nothing owns yet and
 * keeping the typed name. The database enforces the unique slug, so two users
 * who save the same new tag at the same time end with one row: the insert skips
 * the duplicate and the read after it returns the stored tag.
 *
 * Pass the transaction client to write the tags and the post in one transaction.
 */
export async function resolveTagIds(
  tags: readonly TagKeyInput[],
  client: Prisma.TransactionClient = db,
): Promise<number[]> {
  if (tags.length === 0) return [];

  const keys = Array.from(new Set(tags.map((tag) => tag.key)));
  const known = new Map<string, number>();

  const rows = await client.tag.findMany({
    where: { slug: { in: keys } },
    select: { id: true, slug: true },
  });
  for (const row of rows) {
    known.set(row.slug, row.id);
  }

  const missingKeys = keys.filter((key) => !known.has(key));

  if (missingKeys.length > 0) {
    const aliases = await client.tagAlias.findMany({
      where: { key: { in: missingKeys } },
      select: { key: true, tagId: true },
    });
    for (const alias of aliases) {
      known.set(alias.key, alias.tagId);
    }
  }

  const unknown = tags.filter((tag) => !known.has(tag.key));

  if (unknown.length > 0) {
    const toCreate: TagKeyInput[] = [];
    for (const tag of unknown) {
      if (toCreate.some((entry) => entry.key === tag.key)) continue;
      toCreate.push(tag);
    }

    // A tag created by an author is not a suggestion.
    await client.tag.createMany({
      data: toCreate.map((tag) => ({
        name: tag.name,
        slug: tag.key,
        isSuggested: false,
      })),
      skipDuplicates: true,
    });

    const created = await client.tag.findMany({
      where: { slug: { in: toCreate.map((tag) => tag.key) } },
      select: { id: true, slug: true },
    });
    for (const row of created) {
      known.set(row.slug, row.id);
    }
  }

  const ids: number[] = [];
  const seen = new Set<number>();

  for (const tag of tags) {
    const id = known.get(tag.key);
    if (id === undefined || seen.has(id)) continue;

    seen.add(id);
    ids.push(id);
  }

  return ids;
}
