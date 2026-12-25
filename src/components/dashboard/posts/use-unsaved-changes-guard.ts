"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

import {
  isPostFormDirty,
  readPostFormValues,
  type PostFormValues,
} from "@/src/lib/utils/post-form-values.utils";

// Native confirm is the only way to veto a navigation synchronously, which is
// required for the capture-phase click handler and the back/forward handler.
// The project's ConfirmDialog is a state-driven React component and cannot
// block a click at the moment it happens.
const CONFIRM_MESSAGE =
  "تغییرات ذخیره‌نشده دارید. اگر صفحه را ترک کنی، این تغییرات از بین می‌روند. مطمئنی؟";

type UnsavedChangesGuard = {
  markSaved: () => void;
  /** Sets the clean baseline to the snapshot that was actually saved. */
  markSavedSnapshot: (values: PostFormValues) => void;
};

/**
 * Guards the post form against losing uncommitted changes. While the form
 * differs from the snapshot taken on mount, tab close/refresh, in-app links and
 * the browser back button all ask for confirmation before leaving.
 */
export function useUnsavedChangesGuard(
  formRef: RefObject<HTMLFormElement | null>,
  resetToken = 0,
): UnsavedChangesGuard {
  const initialValuesRef = useRef<ReturnType<typeof readPostFormValues> | null>(
    null,
  );
  const [isDirty, setIsDirty] = useState(false);

  // Re-read the form after React has committed a change; hidden inputs (tags,
  // cover, the editor's Markdown) only update the DOM once the state settles.
  const scheduleCheck = useCallback(() => {
    window.setTimeout(() => {
      const form = formRef.current;
      const initial = initialValuesRef.current;
      if (form === null || initial === null) return;
      setIsDirty(isPostFormDirty(readPostFormValues(new FormData(form)), initial));
    }, 0);
  }, [formRef]);

  // Take the initial snapshot once, after the editor has mounted, and again
  // when the form is reset for a fresh create page.
  useEffect(() => {
    const form = formRef.current;
    if (form === null) return;
    initialValuesRef.current = readPostFormValues(new FormData(form));
    setIsDirty(false);
    scheduleCheck();

    // Interactions can change hidden inputs (cover upload, tag selection, the
    // Markdown editor) without a bubbling form event, so a check is scheduled
    // after any interaction as well.
    const events = ["input", "change", "click", "keyup"] as const;
    for (const name of events) {
      document.addEventListener(name, scheduleCheck, true);
    }
    return () => {
      for (const name of events) {
        document.removeEventListener(name, scheduleCheck, true);
      }
    };
  }, [formRef, scheduleCheck, resetToken]);

  // Beforeunload: the browser shows its own generic text, which cannot be
  // customized. Only registered while dirty.
  useEffect(() => {
    if (!isDirty) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // In-app links: one capture-phase listener on the document. Only plain
  // same-origin navigations that change the path or search are intercepted.
  useEffect(() => {
    if (!isDirty) return;

    function handleClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      if (window.confirm(CONFIRM_MESSAGE)) return;

      event.preventDefault();
      event.stopPropagation();
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isDirty]);

  // Browser back/forward: push one guard entry while dirty. On popstate the
  // confirmation decides whether the navigation proceeds.
  useEffect(() => {
    if (!isDirty) return;

    window.history.pushState(
      { unsavedChangesGuard: true },
      "",
      window.location.href,
    );

    function handlePopState() {
      if (window.confirm(CONFIRM_MESSAGE)) return;
      // Restore the guard entry so the user stays on the form.
      window.history.pushState(
        { unsavedChangesGuard: true },
        "",
        window.location.href,
      );
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [isDirty]);

  const markSaved = useCallback(() => {
    const form = formRef.current;
    if (form === null) return;
    initialValuesRef.current = readPostFormValues(new FormData(form));
    setIsDirty(false);
  }, [formRef]);

  const markSavedSnapshot = useCallback(
    (values: PostFormValues) => {
      initialValuesRef.current = values;
      // Compare with the live DOM after React commits the latest input, so
      // text typed while the request was in flight stays dirty and guarded.
      scheduleCheck();
    },
    [scheduleCheck],
  );

  return { markSaved, markSavedSnapshot };
}
