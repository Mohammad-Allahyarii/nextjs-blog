-- AlterTable
ALTER TABLE "Post" ADD COLUMN     "readingTimeMinutes" INTEGER NOT NULL DEFAULT 1;
-- One-time backfill: approximate value based on raw Markdown
UPDATE "Post"
SET "readingTimeMinutes" = GREATEST(
  1,
  CEIL(cardinality(regexp_split_to_array(btrim("content", E' \n\r\t'), '\s+')) / 200.0)
)::int;