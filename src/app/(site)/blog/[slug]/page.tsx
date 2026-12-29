import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BlogPostSkeleton } from "@/src/components/blog/blog-skeletons";
import ArticleActions from "@/src/components/blog/article-actions";
import ArticleBody from "@/src/components/blog/article-body";
import ArticleCover from "@/src/components/blog/article-cover";
import ArticleHeader from "@/src/components/blog/article-header";
import ArticleTags from "@/src/components/blog/article-tags";
import ArticleToc from "@/src/components/blog/article-toc";
import CommentSection, {
  CommentSectionSkeleton,
} from "@/src/components/blog/comments/comment-section";
import ReadingProgress from "@/src/components/blog/reading-progress";
import RelatedPosts from "@/src/components/blog/related-posts";
import RelatedPostsSection from "@/src/components/blog/related-posts-section";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import { getCachedPublishedPost } from "@/src/lib/cache/public-posts.cache";
import { extractArticleHeadings } from "@/src/lib/utils/article-toc.utils";
import {
  buildCoverImageUrl,
  getCloudinaryCloudName,
} from "@/src/lib/utils/cloudinary.utils";
import { serializeJsonLd } from "@/src/lib/utils/json-ld.utils";
import {
  buildArticleJsonLd,
  buildMetaDescription,
} from "@/src/lib/utils/seo.utils";
import { publicPostSlugSchema } from "@/src/lib/validations/public-post.schema";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

// Header, cover and body share one column. The column carries the article font
// and size so `ch` in max-w-article resolves against the article typography.
const ARTICLE_COLUMN =
  "mx-auto w-full min-w-0 max-w-article font-article text-body-article";

export default function BlogPostPage({ params }: BlogPostPageProps) {
  return (
    <div className="mx-auto w-full max-w-canvas px-gutter py-section">
      <Suspense fallback={<BlogPostSkeleton />}>
        <BlogPostContent params={params} />
      </Suspense>
    </div>
  );
}

async function BlogPostContent({ params }: BlogPostPageProps) {
  const { slug } = await params;

  // The route param is untrusted: an invalid slug never reaches the database.
  const parsedSlug = publicPostSlugSchema.safeParse(slug);
  if (!parsedSlug.success) notFound();

  const post = await getCachedPublishedPost(parsedSlug.data);
  if (!post) notFound();

  const cloudName = getCloudinaryCloudName();
  const description = buildMetaDescription(post.excerpt, post.title);
  const heroImage =
    post.coverImage !== null && cloudName !== undefined
      ? buildCoverImageUrl(post.coverImage, cloudName, "hero")
      : null;
  const jsonLd = buildArticleJsonLd({
    title: post.title,
    description,
    slug: post.slug,
    authorName: post.authorName,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    imageUrl: heroImage,
  });
  const headings = extractArticleHeadings(post.content);

  return (
    <div className="flex flex-col gap-section">
      {/* The one raw block allowed: JSON-LD is data for a crawler, and
          serializeJsonLd escapes every "<" so the text cannot close it. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <ReadingProgress />

      <article className="flex flex-col gap-section">
        {/* In RTL the grid starts at the right: the spacer balances the sticky
            table of contents on the inline-end side. Header, cover and body use
            the same grid column and width, so they stay aligned in one column.
            On mobile the table of contents sits between the cover and the body. */}
        <div className="grid grid-cols-1 gap-x-grid gap-y-section lg:grid-cols-12 lg:items-start">
          <div
            className={`${ARTICLE_COLUMN} flex flex-col gap-section lg:col-span-7 lg:col-start-3 lg:row-start-1`}
          >
            <ArticleHeader
              title={post.title}
              excerpt={post.excerpt}
              categoryName={post.categoryName}
              categorySlug={post.categorySlug}
              authorName={post.authorName}
              authorImage={post.authorImage}
              publishedAt={post.publishedAt}
              readingTimeMinutes={post.readingTimeMinutes}
              actions={<ArticleActions postId={post.id} title={post.title} />}
            />

            <ArticleCover
              coverImage={post.coverImage}
              cloudName={cloudName}
              alt={post.title}
            />
          </div>

          <ArticleToc headings={headings} />

          <div
            className={`${ARTICLE_COLUMN} lg:col-span-7 lg:col-start-3 lg:row-start-2`}
          >
            <ArticleBody source={post.content} cloudName={cloudName} />
          </div>

          <div
            aria-hidden="true"
            className="hidden lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:block"
          />
        </div>
      </article>

      <ArticleTags tags={post.tags} />

      {/* Own boundary: the related query streams in after the article body. */}
      <Suspense fallback={<RelatedPosts />}>
        <RelatedPostsSection
          postId={post.id}
          categorySlug={post.categorySlug}
          tagIds={post.tags.map((tag) => tag.id)}
          cloudName={cloudName}
        />
      </Suspense>

      {/* Its own boundary: the comments read the viewer and the clock, while
          the article above stays in the public cache. */}
      <Suspense fallback={<CommentSectionSkeleton />}>
        <CommentSection postId={post.id} />
      </Suspense>
    </div>
  );
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;

  const parsedSlug = publicPostSlugSchema.safeParse(slug);
  if (!parsedSlug.success) return {};

  const post = await getCachedPublishedPost(parsedSlug.data);
  if (!post) return {};

  const cloudName = getCloudinaryCloudName();
  const heroImage =
    post.coverImage !== null && cloudName !== undefined
      ? buildCoverImageUrl(post.coverImage, cloudName, "hero")
      : null;

  const description = buildMetaDescription(post.excerpt, post.title);

  return {
    title: post.title,
    description,
    alternates: { canonical: getBlogPostPath(post.slug) },
    openGraph: {
      type: "article",
      locale: "fa_IR",
      siteName: SITE_NAME,
      title: post.title,
      description,
      url: getBlogPostPath(post.slug),
      publishedTime: post.publishedAt.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: post.authorName !== null ? [post.authorName] : undefined,
      tags: post.tags.length > 0 ? post.tags.map((tag) => tag.name) : undefined,
      ...(heroImage !== null ? { images: [heroImage] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      ...(heroImage !== null ? { images: [heroImage] } : {}),
    },
  };
}
