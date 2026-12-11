"use client";

import { toast } from "sonner";

import Icon from "@/src/components/icons/icon";

const COPY_LABEL = "کپی پیوند";
const SHARE_LABEL = "اشتراک‌گذاری";
const COPIED_MESSAGE = "لینک کپی شد";
const COPY_FAILED_MESSAGE = "کپی انجام نشد";
// One fixed id, so a new click replaces the previous toast instead of stacking.
const FEEDBACK_TOAST_ID = "post-link-copy";

// The same quiet chip look as the other actions. A client module cannot be
// imported by the Server Component above it, so the string is kept in sync here.
const ACTION_BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control bg-background px-2.5 text-body-sm text-foreground motion-fast hover:bg-surface-muted focus-ring sm:h-9 sm:px-3.5";

/** The old selection method, for a browser without the async clipboard API. */
function legacyCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

async function copyText(text: string): Promise<boolean> {
  // The clipboard API needs a secure context; otherwise the fallback is used.
  if (navigator.clipboard !== undefined && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Permission denied or an older implementation: try the fallback.
    }
  }

  return legacyCopy(text);
}

function showFeedback(copied: boolean) {
  if (copied) {
    toast.success(COPIED_MESSAGE, { id: FEEDBACK_TOAST_ID });
    return;
  }

  toast.error(COPY_FAILED_MESSAGE, { id: FEEDBACK_TOAST_ID });
}

type PostShareActionsProps = {
  title: string;
};

/**
 * The share row of the action bar. The URL is read on click, because the server
 * render does not know the final address and a fixed value would mismatch.
 */
export default function PostShareActions({ title }: PostShareActionsProps) {
  function currentUrl(): string {
    // A hash only points at a section of this page, so it is not shared.
    return window.location.href.split("#")[0];
  }

  async function handleCopy() {
    showFeedback(await copyText(currentUrl()));
  }

  async function handleShare() {
    const url = currentUrl();

    if (navigator.share === undefined) {
      showFeedback(await copyText(url));
      return;
    }

    try {
      await navigator.share({ title, url });
    } catch (error) {
      // A cancelled share is not a failure, so it stays silent.
      if (error instanceof DOMException && error.name === "AbortError") return;

      showFeedback(await copyText(url));
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className={`${ACTION_BUTTON} hidden text-muted-foreground hover:text-foreground sm:inline-flex`}
      >
        <Icon name="link" className="size-5" />
        {COPY_LABEL}
      </button>

      <button
        type="button"
        aria-label={SHARE_LABEL}
        title={SHARE_LABEL}
        onClick={handleShare}
        className={`${ACTION_BUTTON} size-11 px-2! text-muted-foreground hover:text-foreground sm:size-9`}
      >
        <Icon name="share" className="size-7" />
      </button>
    </div>
  );
}
