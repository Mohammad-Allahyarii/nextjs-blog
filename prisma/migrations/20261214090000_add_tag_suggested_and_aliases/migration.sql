-- Add the suggestion flag and the alias table.

-- AlterTable
ALTER TABLE "Tag" ADD COLUMN "isSuggested" BOOLEAN NOT NULL DEFAULT false;

-- Every tag that exists before this migration was created by staff, so all of
-- them are suggested in the post editor.
UPDATE "Tag" SET "isSuggested" = true;

-- CreateTable
CREATE TABLE "TagAlias" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "tagId" INTEGER NOT NULL,

    CONSTRAINT "TagAlias_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TagAlias_key_key" ON "TagAlias"("key");

-- CreateIndex
CREATE INDEX "TagAlias_tagId_idx" ON "TagAlias"("tagId");

-- AddForeignKey
ALTER TABLE "TagAlias" ADD CONSTRAINT "TagAlias_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Rebuild every slug from the tag name with the key rules of
-- src/lib/utils/tag-key.ts, and keep the old slug as an alias.
--
-- A tag is skipped and keeps its slug when its new key is empty, when two tags
-- produce the same key, or when the key is the slug of another tag. A skip can
-- never fail, so this migration always completes.

CREATE TEMP TABLE "_tag_key_plan" AS
WITH "displayName" AS (
  SELECT
    "id",
    "slug",
    -- NFKC, trim, drop a leading "#", collapse spaces, use the Persian letters
    -- that are stored in the product, then drop control characters and bidi marks.
    translate(
      regexp_replace(
        translate(
          regexp_replace(
            btrim(regexp_replace(btrim(normalize("name", NFKC)), '^#', '')),
            '[[:space:]]+', ' ', 'g'
          ),
          E'\u064a\u0643', E'\u06cc\u06a9'
        ),
        '[[:cntrl:]]', '', 'g'
      ),
      E'\u200e\u200f\u061c\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069',
      ''
    ) AS "value"
  FROM "Tag"
),
"keyed" AS (
  SELECT
    "id",
    "slug",
    btrim(
      regexp_replace(
        translate(
          translate(
            lower("value"),
            E'\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9',
            '01234567890123456789'
          ),
          E'\u0640\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670',
          ''
        ),
        E'[[:space:]\u200c_-]+', '-', 'g'
      ),
      '-'
    ) AS "key"
  FROM "displayName"
),
"decided" AS (
  SELECT "keyed"."id", "keyed"."slug", "keyed"."key"
  FROM (
    SELECT "id", "slug", "key", count(*) OVER (PARTITION BY "key") AS "shared"
    FROM "keyed"
  ) "keyed"
  WHERE "keyed"."key" <> ''
    AND "keyed"."shared" = 1
    AND NOT EXISTS (
      SELECT 1
      FROM "Tag" "other"
      WHERE "other"."slug" = "keyed"."key" AND "other"."id" <> "keyed"."id"
    )
)
SELECT "id", "slug" AS "oldSlug", "key" AS "newKey"
FROM "decided"
WHERE "slug" <> "key";

-- Every new key is unique and is not the old slug of another tag, so the single
-- UPDATE statement cannot collide with the unique index.
UPDATE "Tag" SET "slug" = "_tag_key_plan"."newKey"
FROM "_tag_key_plan"
WHERE "Tag"."id" = "_tag_key_plan"."id";

INSERT INTO "TagAlias" ("key", "tagId")
SELECT "oldSlug", "id" FROM "_tag_key_plan"
ON CONFLICT ("key") DO NOTHING;

DROP TABLE "_tag_key_plan";
