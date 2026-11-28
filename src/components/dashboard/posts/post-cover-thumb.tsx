import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

type PostCoverThumbProps = {
  coverImage: string | null;
  cloudName: string | undefined;
};

export default function PostCoverThumb({
  coverImage,
  cloudName,
}: PostCoverThumbProps) {
  const src =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "card");

  if (src === null) {
    return (
      <div
        aria-hidden="true"
        className="aspect-video w-24 shrink-0 rounded-lg bg-surface-muted"
      />
    );
  }

  return (
    // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="aspect-video w-24 shrink-0 rounded-lg object-cover"
    />
  );
}
