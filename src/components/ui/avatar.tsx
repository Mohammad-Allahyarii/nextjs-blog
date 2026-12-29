"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/src/lib/utils/ui.utils";

export type AvatarSize = "sm" | "md" | "lg";

const sizeStyles: Record<AvatarSize, string> = {
  sm: "size-8 min-w-8 min-h-8 text-label-sm",
  md: "size-10 min-w-10 min-h-10 text-label-md",
  lg: "size-14 min-w-14 min-h-14 text-title-lg",
};

// Keeps the intrinsic size in the markup; the CSS classes still set the final size.
const sizePixels: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 56,
};

/** The fallback is always the first letter of the name. */
export function getAvatarInitial(name: string): string {
  const trimmed = name.trim();
  if (trimmed === "") return "";

  return Array.from(trimmed)[0] ?? "";
}

/**
 * The image is used only while its own URL has not failed. Comparing the URL
 * instead of a boolean lets a new avatar recover after a broken one without an
 * effect.
 */
export function isAvatarImageUsable(
  src: string | null | undefined,
  failedSrc: string | null,
): src is string {
  return typeof src === "string" && src !== "" && src !== failedSrc;
}

type AvatarProps = {
  name: string;
  src?: string | null;
  size?: AvatarSize;
  className?: string;
};

export default function Avatar({
  name,
  src,
  size = "md",
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // A remote image can fail before hydration, and `onError` never fires for a
  // request the browser already finished. The image loads eagerly: a lazy image
  // inside a hidden responsive layout never starts, reports `complete` with no
  // width, and would wrongly fall back to a letter. With eager loading a
  // finished image with no width has really failed.
  useEffect(() => {
    if (typeof src !== "string" || src === "") return;

    const image = imageRef.current;
    if (image !== null && image.complete && image.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  const showImage = isAvatarImageUsable(src, failedSrc);

  return (
    <span
      className={cn(
        "inline-grid aspect-square shrink-0 place-items-center overflow-hidden rounded-chip border border-border bg-primary-soft font-medium text-primary-soft-foreground",
        sizeStyles[size],
        className,
      )}
    >
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element -- avatars render arbitrary remote URLs (Google/Cloudinary), so next/image would need remotePatterns for no benefit. */
        <img
          ref={imageRef}
          src={src}
          alt={name}
          width={sizePixels[size]}
          height={sizePixels[size]}
          decoding="async"
          // Google rejects a picture request that carries our origin as the
          // referrer, so the request goes out without one.
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{getAvatarInitial(name)}</span>
      )}
    </span>
  );
}
