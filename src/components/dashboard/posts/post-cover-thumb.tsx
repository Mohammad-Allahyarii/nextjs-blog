import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const THUMB_CLASS =
  "aspect-video w-24 shrink-0 rounded-control border border-border";

type PostCoverThumbProps = {
  coverImage: string | null;
  cloudName: string | undefined;
  className?: string;
};

export default function PostCoverThumb({
  coverImage,
  cloudName,
  className,
}: PostCoverThumbProps) {
  const src =
    coverImage === null || cloudName === undefined
      ? null
      : buildCoverImageUrl(coverImage, cloudName, "card");

  if (src === null) {
    return (
      <div
        aria-hidden="true"
        className={cn(THUMB_CLASS, "bg-surface-notebook", className)}
      />
    );
  }

  return (
    // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={96}
      height={54}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={cn(THUMB_CLASS, "object-cover", className)}
    />
  );
}
