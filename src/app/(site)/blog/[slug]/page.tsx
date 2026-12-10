import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BlogPostSkeleton } from "@/src/components/blog/blog-skeletons";
import CommentSection, {
  CommentSectionSkeleton,
} from "@/src/components/blog/comments/comment-section";
import PostHeroImage from "@/src/components/blog/post-hero-image";
import PostMeta from "@/src/components/blog/post-meta";
import { ButtonLink } from "@/src/components/common/Button";
import PostContent from "@/src/components/common/post-content";
import {
  BLOG_PATH,
  getBlogPostPath,
} from "@/src/lib/constants/blog-routes.constants";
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
    <div className="mx-auto w-full max-w-reading px-gutter py-section-article">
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
    <div className="flex flex-col gap-grid">
      {/* The one raw block allowed: JSON-LD is data for a crawler, and
          serializeJsonLd escapes every "<" so the text cannot close it. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ButtonLink
        href={BLOG_PATH}
        variant="ghost"
        size="sm"
        className="self-start"
      >
        بازگشت به مقاله‌ها
      </ButtonLink>

      <article className="flex flex-col gap-grid">
        <header className="flex flex-col gap-3">
          <h1 className="text-headline-lg text-foreground md:text-display">
            {post.title}
          </h1>
          <PostMeta
            authorName={post.authorName}
            categoryName={post.categoryName}
            publishedAt={post.publishedAt}
          />
          {post.tags.length > 0 ? (
            <ul className="flex flex-wrap items-center gap-2">
              {post.tags.map((tag) => (
                <li
                  key={tag.id}
                  className="rounded-chip bg-primary-soft px-3 py-1 text-label text-primary-soft-foreground"
                >
                  {tag.name}
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <PostHeroImage
          coverImage={post.coverImage}
          cloudName={cloudName}
          alt={post.title}
        />

        <PostContent source={post.content} cloudName={cloudName} />
      </article>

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
