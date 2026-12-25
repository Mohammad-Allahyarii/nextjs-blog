"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

import { autosaveDraftAction } from "@/src/app/dashboard/posts/actions";
import { useToast } from "@/src/components/ui/toast";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import type {
  PostAutosaveIndicator,
  PostAutosaveState,
} from "@/src/lib/types/post.types";
import {
  AUTOSAVE_RATE_LIMIT_WAIT_MS,
  AUTOSAVE_RETRY_MS,
  getAutosaveDelay,
} from "@/src/lib/utils/autosave-schedule.utils";
import { AUTOSAVE_CONFLICT_MESSAGE } from "@/src/lib/utils/post-autosave.utils";
import { formDataToPostInput } from "@/src/lib/utils/post-form";
import {
  isPostFormDirty,
  readPostFormValues,
  type PostFormValues,
} from "@/src/lib/utils/post-form-values.utils";
import { autosavePostInputSchema } from "@/src/lib/validations/post.schema";

const CHECK_DELAY_MS = 0;
// A committed tag lives in a hidden input of its own; the tag still being
// typed is marked so autosave can leave it dirty.
const COMMITTED_TAG_SELECTOR =
  'input[name="tagNames"]:not([data-pending-tag])';

export type UseDraftAutosaveInput = {
  formRef: RefObject<HTMLFormElement | null>;
  enabled: boolean;
  initialPostId: string | null;
  initialUpdatedAt: string | null;
  initialSlug: string;
  isUploading: boolean;
  resetToken: number;
  /** Called with the snapshot that was sent, to move the unsaved guard baseline. */
  onSaved: (values: PostFormValues) => void;
  /** Called once, when autosave creates the post. */
  onCreated: (postId: string) => void;
};

export type DraftAutosave = {
  indicator: PostAutosaveIndicator;
  getSavedPostId: () => string | null;
  /** Stops the timer; returns false when a manual submit is already running. */
  pauseForManualSubmit: () => boolean;
  waitForInFlight: () => Promise<void>;
  applyManualSave: (saved: { postId: string; updatedAt: string }) => void;
  finishManualSubmit: () => void;
};

function buildAutosaveFormData(
  form: HTMLFormElement,
  postId: string | null,
  expectedUpdatedAt: string | null,
  slug: string,
): FormData {
  const data = new FormData(form);

  // Only committed tags are saved; the pending tag input stays in the DOM and
  // keeps the form dirty.
  data.delete("tagNames");
  const tagInputs = form.querySelectorAll<HTMLInputElement>(
    COMMITTED_TAG_SELECTOR,
  );
  for (const tagInput of tagInputs) {
    data.append("tagNames", tagInput.value);
  }

  data.delete("intent");

  data.delete("id");
  if (postId !== null) data.set("id", postId);

  data.delete("expectedUpdatedAt");
  if (expectedUpdatedAt !== null) {
    data.set("expectedUpdatedAt", expectedUpdatedAt);
  }

  // The slug in the payload is the stored slug, never the typed value. The
  // server ignores it on autosave; it only keeps the sent snapshot comparable
  // with the form so an unsaved slug stays dirty.
  data.delete("slug");
  if (slug !== "") data.set("slug", slug);

  return data;
}

/**
 * Debounced background save of the draft. It never disables inputs or the
 * manual buttons, keeps its own pending state, and clears every timer on
 * unmount or when the route is hidden.
 */
export function useDraftAutosave(
  input: UseDraftAutosaveInput,
): DraftAutosave {
  const { formRef, enabled, isUploading, resetToken } = input;
  const { toast } = useToast();

  const optionsRef = useRef(input);
  const toastRef = useRef(toast);

  // Keep the latest callbacks in refs without touching them during render.
  useEffect(() => {
    optionsRef.current = input;
    toastRef.current = toast;
  });

  const [indicator, setIndicator] = useState<PostAutosaveIndicator>({
    state: "idle",
  });

  const generationRef = useRef(0);
  const postIdRef = useRef<string | null>(input.initialPostId);
  const updatedAtRef = useRef<string | null>(input.initialUpdatedAt);
  const savedSlugRef = useRef(input.initialSlug);
  const lastSavedRef = useRef<PostFormValues | null>(null);
  const lastObservedRef = useRef<PostFormValues | null>(null);
  const lastSavedIndicatorRef = useRef<PostAutosaveIndicator>({
    state: "idle",
  });
  const timerRef = useRef<number | null>(null);
  const checkTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const manualLockRef = useRef(false);
  const conflictRef = useRef(false);
  const retryPendingRef = useRef(false);
  const rateLimitUntilRef = useRef(0);
  const failureToastShownRef = useRef(false);
  const enabledRef = useRef(enabled);
  const isUploadingRef = useRef(isUploading);

  useEffect(() => {
    enabledRef.current = enabled;
    isUploadingRef.current = isUploading;
  }, [enabled, isUploading]);
  const batchStartAtRef = useRef<number | null>(null);
  const lastRequestAtRef = useRef<number | null>(null);
  const initializedTokenRef = useRef<number | null>(null);
  const startAutosaveRef = useRef<() => void>(() => {});

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNormal = useCallback(() => {
    if (!enabledRef.current || conflictRef.current || manualLockRef.current) {
      return;
    }
    if (inFlightRef.current !== null || isUploadingRef.current) return;

    const now = Date.now();
    if (rateLimitUntilRef.current > now) {
      const wait = rateLimitUntilRef.current - now;
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        retryPendingRef.current = false;
        startAutosaveRef.current();
      }, wait);
      return;
    }

    if (batchStartAtRef.current === null) {
      batchStartAtRef.current = now;
    }

    const delay = getAutosaveDelay({
      now,
      batchStartAt: batchStartAtRef.current,
      lastRequestAt: lastRequestAtRef.current,
    });

    clearTimer();
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      retryPendingRef.current = false;
      startAutosaveRef.current();
    }, delay);
  }, [clearTimer]);

  const scheduleRetry = useCallback(
    (delayMs: number) => {
      if (!enabledRef.current || conflictRef.current || manualLockRef.current) {
        return;
      }
      retryPendingRef.current = true;
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        retryPendingRef.current = false;
        startAutosaveRef.current();
      }, delayMs);
    },
    [clearTimer],
  );

  const checkAndSchedule = useCallback(() => {
    const form = formRef.current;
    if (form === null) return;

    // Compare the snapshot autosave would actually send: an unsaved slug or a
    // pending tag stays dirty for the guard but never triggers a request.
    const payload = buildAutosaveFormData(
      form,
      postIdRef.current,
      updatedAtRef.current,
      savedSlugRef.current,
    );
    const snapshot = readPostFormValues(payload);
    const lastSaved = lastSavedRef.current;
    if (lastSaved === null) return;

    if (!isPostFormDirty(snapshot, lastSaved)) {
      clearTimer();
      batchStartAtRef.current = null;
      retryPendingRef.current = false;
      lastObservedRef.current = snapshot;
      return;
    }

    const lastObserved = lastObservedRef.current;
    const changed =
      lastObserved === null || isPostFormDirty(snapshot, lastObserved);

    if (changed) {
      lastObservedRef.current = snapshot;
      // A change after a failed attempt retries on this change instead of
      // waiting for the retry timer.
      if (retryPendingRef.current) {
        clearTimer();
        retryPendingRef.current = false;
        batchStartAtRef.current = null;
      }
      if (batchStartAtRef.current === null) {
        batchStartAtRef.current = Date.now();
      }
      clearTimer();
      scheduleNormal();
      return;
    }

    // Same snapshot as the last event: only recover a missing timer, for
    // example after an upload finishes or the page becomes visible again.
    if (timerRef.current === null) {
      scheduleNormal();
    }
  }, [clearTimer, formRef, scheduleNormal]);

  const scheduleCheck = useCallback(() => {
    if (checkTimerRef.current !== null) return;
    checkTimerRef.current = window.setTimeout(() => {
      checkTimerRef.current = null;
      checkAndSchedule();
    }, CHECK_DELAY_MS);
  }, [checkAndSchedule]);

  const showToastOnce = useCallback((message: string) => {
    if (failureToastShownRef.current) return;
    failureToastShownRef.current = true;
    toastRef.current({ title: message, variant: "danger" });
  }, []);

  const executeAutosave = useCallback(async (): Promise<
    "schedule" | "none"
  > => {
    if (!enabledRef.current || conflictRef.current) return "none";
    if (isUploadingRef.current) {
      batchStartAtRef.current = null;
      return "none";
    }

    const form = formRef.current;
    if (form === null) return "none";

    const payload = buildAutosaveFormData(
      form,
      postIdRef.current,
      updatedAtRef.current,
      savedSlugRef.current,
    );

    const parsed = autosavePostInputSchema.safeParse({
      ...formDataToPostInput(payload),
      id: payload.get("id"),
      expectedUpdatedAt: payload.get("expectedUpdatedAt"),
    });
    if (!parsed.success) {
      // Invalid draft data is skipped silently: no request, no toast, no
      // field errors. The next change schedules another try.
      batchStartAtRef.current = null;
      return "none";
    }

    const sentValues = readPostFormValues(payload);
    const lastSaved = lastSavedRef.current;
    if (lastSaved !== null && !isPostFormDirty(sentValues, lastSaved)) {
      return "none";
    }

    const generation = generationRef.current;
    lastRequestAtRef.current = Date.now();
    batchStartAtRef.current = null;
    rateLimitUntilRef.current = 0;
    const wasCreate = postIdRef.current === null;
    setIndicator({ state: "saving" });

    let result: PostAutosaveState;
    try {
      result = await autosaveDraftAction(payload);
    } catch (error) {
      console.error("[posts] autosave failed", error);
      result = { status: "error", message: POST_MESSAGES.genericError };
    }

    if (generation !== generationRef.current) return "none";

    if (result.status === "success") {
      postIdRef.current = result.postId;
      updatedAtRef.current = result.updatedAt;
      lastSavedRef.current = sentValues;
      lastObservedRef.current = sentValues;
      failureToastShownRef.current = false;
      retryPendingRef.current = false;
      rateLimitUntilRef.current = 0;
      batchStartAtRef.current = null;
      const saved: PostAutosaveIndicator = {
        state: "saved",
        savedAt: result.updatedAt,
      };
      lastSavedIndicatorRef.current = saved;
      setIndicator(saved);
      // The guard baseline is the snapshot that was sent, not the live DOM.
      optionsRef.current.onSaved(sentValues);
      if (wasCreate) optionsRef.current.onCreated(result.postId);
      return "schedule";
    }

    if (result.status === "invalid") {
      batchStartAtRef.current = null;
      setIndicator(lastSavedIndicatorRef.current);
      return "none";
    }

    if (result.status === "conflict") {
      conflictRef.current = true;
      clearTimer();
      batchStartAtRef.current = null;
      setIndicator({ state: "conflict" });
      failureToastShownRef.current = true;
      toastRef.current({ title: AUTOSAVE_CONFLICT_MESSAGE, variant: "danger" });
      return "none";
    }

    if (result.status === "rate-limited") {
      rateLimitUntilRef.current = Date.now() + AUTOSAVE_RATE_LIMIT_WAIT_MS;
      setIndicator({ state: "error" });
      showToastOnce(POST_MESSAGES.rateLimited);
      scheduleRetry(AUTOSAVE_RATE_LIMIT_WAIT_MS);
      return "none";
    }

    setIndicator({ state: "error" });
    showToastOnce(result.message);
    scheduleRetry(AUTOSAVE_RETRY_MS);
    return "none";
  }, [clearTimer, formRef, scheduleRetry, showToastOnce]);

  const startAutosave = useCallback(() => {
    if (inFlightRef.current !== null) return;
    if (!enabledRef.current || conflictRef.current || manualLockRef.current) {
      return;
    }
    if (isUploadingRef.current) {
      batchStartAtRef.current = null;
      return;
    }

    const generation = generationRef.current;
    let run: Promise<void> | null = null;
    run = (async () => {
      const outcome = await executeAutosave();
      if (inFlightRef.current === run) {
        inFlightRef.current = null;
      }
      if (outcome === "schedule" && generation === generationRef.current) {
        checkAndSchedule();
      }
    })();
    inFlightRef.current = run;
  }, [checkAndSchedule, executeAutosave]);

  useEffect(() => {
    startAutosaveRef.current = startAutosave;
  }, [startAutosave]);

  // Initialize on mount and start fresh when the create form is reset.
  useEffect(() => {
    if (initializedTokenRef.current === resetToken) return;
    initializedTokenRef.current = resetToken;

    generationRef.current += 1;
    clearTimer();
    if (checkTimerRef.current !== null) {
      window.clearTimeout(checkTimerRef.current);
      checkTimerRef.current = null;
    }
    inFlightRef.current = null;

    const options = optionsRef.current;
    postIdRef.current = options.initialPostId;
    updatedAtRef.current = options.initialUpdatedAt;
    savedSlugRef.current = options.initialSlug;
    batchStartAtRef.current = null;
    lastRequestAtRef.current = null;
    rateLimitUntilRef.current = 0;
    retryPendingRef.current = false;
    conflictRef.current = false;
    manualLockRef.current = false;
    failureToastShownRef.current = false;
    lastSavedIndicatorRef.current = { state: "idle" };
    setIndicator({ state: "idle" });

    const form = formRef.current;
    const snapshot =
      form === null ? null : readPostFormValues(new FormData(form));
    lastSavedRef.current = snapshot;
    lastObservedRef.current = snapshot;
  }, [clearTimer, formRef, resetToken]);

  // A hidden Activity tree or an unmounted editor must not keep a timer alive.
  useEffect(() => {
    return () => {
      generationRef.current += 1;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (checkTimerRef.current !== null) {
        window.clearTimeout(checkTimerRef.current);
        checkTimerRef.current = null;
      }
      inFlightRef.current = null;
    };
  }, []);

  // Own change signal: normal form events, clicks, tag and cover changes, and
  // the editor's input events all bubble to the document.
  useEffect(() => {
    const events = ["input", "change", "click", "keyup"] as const;
    const handleChange = () => scheduleCheck();
    for (const name of events) {
      document.addEventListener(name, handleChange, true);
    }
    scheduleCheck();

    return () => {
      for (const name of events) {
        document.removeEventListener(name, handleChange, true);
      }
    };
  }, [scheduleCheck]);

  // Postpone while a cover or body image upload is in progress, then look at
  // the form again when the upload finishes.
  useEffect(() => {
    isUploadingRef.current = isUploading;
    if (isUploading) {
      clearTimer();
      batchStartAtRef.current = null;
      retryPendingRef.current = false;
    } else {
      scheduleCheck();
    }
  }, [clearTimer, isUploading, scheduleCheck]);

  const getSavedPostId = useCallback(() => postIdRef.current, []);

  const pauseForManualSubmit = useCallback((): boolean => {
    if (manualLockRef.current) return false;
    manualLockRef.current = true;
    clearTimer();
    retryPendingRef.current = false;
    batchStartAtRef.current = null;
    return true;
  }, [clearTimer]);

  const waitForInFlight = useCallback(async (): Promise<void> => {
    const pending = inFlightRef.current;
    if (pending === null) return;
    try {
      await pending;
    } catch {
      // The hook handles its own errors; manual save still runs.
    }
  }, []);

  const applyManualSave = useCallback(
    (saved: { postId: string; updatedAt: string }) => {
      postIdRef.current = saved.postId;
      updatedAtRef.current = saved.updatedAt;

      const form = formRef.current;
      if (form !== null) {
        const snapshot = readPostFormValues(new FormData(form));
        savedSlugRef.current = snapshot.slug;
        lastSavedRef.current = snapshot;
        lastObservedRef.current = snapshot;
      }

      clearTimer();
      batchStartAtRef.current = null;
      retryPendingRef.current = false;
      rateLimitUntilRef.current = 0;
      failureToastShownRef.current = false;
      if (!conflictRef.current) {
        lastSavedIndicatorRef.current = { state: "idle" };
        setIndicator({ state: "idle" });
      }
    },
    [clearTimer],
  );

  const finishManualSubmit = useCallback(() => {
    manualLockRef.current = false;
    checkAndSchedule();
  }, [checkAndSchedule]);

  return {
    indicator,
    getSavedPostId,
    pauseForManualSubmit,
    waitForInFlight,
    applyManualSave,
    finishManualSubmit,
  };
}
