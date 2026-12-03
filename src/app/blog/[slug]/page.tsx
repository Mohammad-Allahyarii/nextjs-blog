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
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { getCachedPublishedPost } from "@/src/lib/cache/public-posts.cache";
import {
  buildCoverImageUrl,
  getCloudinaryCloudName,
} from "@/src/lib/utils/cloudinary.utils";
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

  return (
    <div className="flex flex-col gap-grid">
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

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt.toISOString(),
      ...(heroImage !== null ? { images: [heroImage] } : {}),
    },
  };
}
