import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

type ArticleCoverProps = {
  coverImage: string | null;
  cloudName: string | undefined;
  alt: string;
};

export default function ArticleCover({
  coverImage,
  cloudName,
  alt,
}: ArticleCoverProps) {
  const src =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "hero");

  // No placeholder on the article page: a missing or foreign image renders nothing.
  if (src === null) {
    return null;
  }

  return (
    <figure className="mx-auto w-full max-w-5xl">
      <div className="aspect-video w-full overflow-hidden rounded-card border border-border bg-surface-muted shadow-card">
        {/* The URL is already an optimized Cloudinary delivery URL, so next/image is not needed. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      </div>
    </figure>
  );
}
