import { SITE_NAME, getSiteUrl } from "@/src/lib/constants/site.constants";

// Google truncates a longer description in the result snippet anyway.
export const META_DESCRIPTION_MAX_LENGTH = 160;

/**
 * Builds the description of an article from its excerpt, falling back to the
 * title so a post without an excerpt still has a useful snippet. Every source
 * part is trimmed and the result is capped at the length a snippet shows.
 */
export function buildMetaDescription(
  ...sources: readonly (string | null | undefined)[]
): string {
  const text = sources
    .map((source) => source?.replace(/\s+/g, " ").trim() ?? "")
    .filter((source) => source !== "")
    .join(" ");

  if (text.length <= META_DESCRIPTION_MAX_LENGTH) {
    return text;
  }

  return `${text.slice(0, META_DESCRIPTION_MAX_LENGTH - 1).trimEnd()}…`;
}

export type ArticleJsonLdInput = {
  title: string;
  description: string;
  slug: string;
  authorName: string | null;
  publishedAt: Date;
  updatedAt: Date;
  imageUrl: string | null;
};

/** The Article block a search engine reads from the article page. */
export function buildArticleJsonLd(input: ArticleJsonLdInput) {
  const url = getSiteUrl(`/blog/${input.slug}`);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    datePublished: input.publishedAt.toISOString(),
    dateModified: input.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: input.authorName ?? SITE_NAME,
    },
    publisher: { "@type": "Organization", name: SITE_NAME },
    ...(input.imageUrl !== null ? { image: [input.imageUrl] } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "fa",
  };
}
