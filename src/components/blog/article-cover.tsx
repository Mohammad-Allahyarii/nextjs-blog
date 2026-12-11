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
    <div className="w-[80%] mx-auto overflow-hidden rounded-card bg-surface-muted shadow-card">
      {/* The URL is already an optimized Cloudinary delivery URL, so next/image is not needed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        className="aspect-video w-full object-cover md:aspect-video"
      />
    </div>
  );
}
