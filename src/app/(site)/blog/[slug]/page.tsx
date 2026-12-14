import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BlogPostSkeleton } from "@/src/components/blog/blog-skeletons";
import ArticleActionBar from "@/src/components/blog/article-action-bar";
import ArticleBody from "@/src/components/blog/article-body";
import ArticleCover from "@/src/components/blog/article-cover";
import ArticleHeader from "@/src/components/blog/article-header";
import ArticleTags from "@/src/components/blog/article-tags";
import CommentSection, {
  CommentSectionSkeleton,
} from "@/src/components/blog/comments/comment-section";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import { getCachedPublishedPost } from "@/src/lib/cache/public-posts.cache";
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

export default function BlogPostPage({ params }: BlogPostPageProps) {
  return (
    <div className="mx-auto w-full max-w-canvas px-gutter py-section-article">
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

  return (
    <div className="flex flex-col gap-section-article">
      {/* The one raw block allowed: JSON-LD is data for a crawler, and
          serializeJsonLd escapes every "<" so the text cannot close it. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <ArticleHeader
        title={post.title}
        categoryName={post.categoryName}
        categorySlug={post.categorySlug}
        authorName={post.authorName}
        publishedAt={post.publishedAt}
        readingTimeMinutes={post.readingTimeMinutes}
      />

      <ArticleCover
        coverImage={post.coverImage}
        cloudName={cloudName}
        alt={post.title}
      />

      <ArticleBody source={post.content} cloudName={cloudName} />

      <ArticleTags tags={post.tags} />

      <ArticleActionBar postId={post.id} title={post.title} />

      {/* TODO(logic): author card needs an author role and bio */}

      {/* Its own boundary: the comments read the viewer and the clock, while
          the article above stays in the public cache. */}
      <Suspense fallback={<CommentSectionSkeleton />}>
        <CommentSection postId={post.id} />
      </Suspense>

      {/* TODO(logic): related posts need a related-post query */}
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
