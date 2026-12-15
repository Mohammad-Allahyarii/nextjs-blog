-- The single text form that the public search compares.
--
-- Two spellings of the same word must produce the same value: NFKC folds the
-- presentation forms, lower() folds the case, the Arabic ي and ك become the
-- Persian ی and ک, Persian and Arabic digits become Latin ones, and the tatweel,
-- the Arabic diacritics, the spaces, the half-space, "_" and "-" are dropped.
-- Symbols such as "#", "+" and "." stay, because a tag like "C#" needs them.
--
-- The function is IMMUTABLE, so it may be used in an expression index later.
CREATE FUNCTION search_normalize(input TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
RETURNS NULL ON NULL INPUT
AS $$
  SELECT regexp_replace(
    translate(
      translate(
        lower(normalize(input, NFKC)),
        E'\u064a\u0643\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9',
        E'\u06cc\u06a9' || '0123456789' || '0123456789'
      ),
      E'\u0640\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670',
      ''
    ),
    E'[[:space:]\u200c_-]+',
    '',
    'g'
  )
$$;

COMMENT ON FUNCTION search_normalize(TEXT) IS
  'Normalized text used by the public post search (NFKC, case, Persian letters, Latin digits, no spaces).';
