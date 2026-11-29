"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

import { serializeFormSnapshot } from "@/src/lib/utils/form-snapshot.utils";

type UnsavedChangesGuard = {
  markSaved: () => void;
};

/**
 * Warns before the browser leaves the page while the form differs from the last
 * saved snapshot. In-app link navigation is not intercepted.
 */
export function useUnsavedChangesGuard(
  formRef: RefObject<HTMLFormElement | null>,
): UnsavedChangesGuard {
  const savedSnapshotRef = useRef<string | null>(null);

  useEffect(() => {
    const form = formRef.current;

    if (form === null) {
      return;
    }

    savedSnapshotRef.current = serializeFormSnapshot(new FormData(form));

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      const currentForm = formRef.current;

      if (
        currentForm === null ||
        serializeFormSnapshot(new FormData(currentForm)) ===
          savedSnapshotRef.current
      ) {
        return;
      }

      event.preventDefault();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [formRef]);

  const markSaved = useCallback(() => {
    const form = formRef.current;

    if (form === null) {
      return;
    }

    savedSnapshotRef.current = serializeFormSnapshot(new FormData(form));
  }, [formRef]);

  return { markSaved };
}
