import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

type PostHeroImageProps = {
  coverImage: string | null;
  cloudName: string | undefined;
  alt: string;
};

export default function PostHeroImage({
  coverImage,
  cloudName,
  alt,
}: PostHeroImageProps) {
  const src =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "hero");

  // No placeholder on the article page: a missing or foreign image renders nothing.
  if (src === null) {
    return null;
  }

  return (
    // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={1600}
      height={900}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
      className="aspect-video w-full rounded-card object-cover"
    />
  );
}
