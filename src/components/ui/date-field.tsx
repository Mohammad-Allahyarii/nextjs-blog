"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type SyntheticEvent,
  type ToggleEvent,
} from "react";
import { useSyncExternalStore } from "react";

import { DayPicker, faIR } from "@daypicker/persian";
import { UI, type DayButtonProps } from "@daypicker/react";

import { Button } from "@/src/components/common/Button";
import CloseIcon from "@/src/components/icons/close-icon";
import { usePopoverPosition } from "@/src/components/ui/use-popover-position";
import {
  dateToGregorianDay,
  gregorianDayToDate,
  isValidGregorianDay,
  solarHijriLabel,
  tehranTodayDay,
} from "@/src/lib/utils/solar-hijri-day";
import { isTehranDay } from "@/src/lib/utils/tehran-day";
import { cn } from "@/src/lib/utils/ui.utils";

const SHEET_CLASS =
  "fixed inset-x-0 bottom-0 top-auto m-0 max-h-sheet-max w-full max-w-none overflow-hidden rounded-t-card border-0 border-t border-border bg-surface p-0 text-foreground shadow-card-hover open:flex open:flex-col backdrop:bg-foreground/40 lg:hidden";

const POPOVER_CLASS =
  "inset-auto m-0 w-80 rounded-card border border-border bg-surface p-3 text-foreground shadow-card-hover";

const NAV_BUTTON_CLASS =
  "grid size-control-sm max-lg:size-control-touch place-items-center rounded-control text-foreground hover:bg-surface-muted focus-ring motion-fast disabled:opacity-40 aria-disabled:opacity-40";

// The month is a wrapping flex row: previous button, centred caption, next
// button, then the grid on its own full-width line.
const DAY_PICKER_CLASS_NAMES = {
  [UI.Root]: "w-full text-foreground",
  [UI.Months]: "flex flex-col gap-2",
  [UI.Month]: "flex flex-wrap items-center gap-2",
  [UI.MonthCaption]: "flex min-w-0 flex-1 items-center justify-center px-1",
  [UI.CaptionLabel]: "truncate text-title-md text-foreground",
  [UI.Nav]: "flex items-center justify-between gap-2",
  [UI.PreviousMonthButton]: NAV_BUTTON_CLASS,
  [UI.NextMonthButton]: NAV_BUTTON_CLASS,
  [UI.MonthGrid]: "w-full table-fixed border-collapse",
  [UI.Weekdays]: "",
  [UI.Weekday]: "h-8 text-center text-label-sm text-muted-foreground",
  [UI.Weeks]: "",
  [UI.Week]: "",
  [UI.Day]: "p-0 text-center",
};

type DateFieldProps = {
  name: string;
  label?: string;
  hideLabel?: boolean;
  placeholder?: string;
  defaultValue?: string;
  minDay?: string;
  maxDay?: string;
  className?: string;
  disabled?: boolean;
};

/**
 * Native `popoverTarget` toggles the desktop popover on click. Calling
 * `showPopover()` here as well opens the popover and then the native toggle
 * closes it in the same click.
 */
export function runDateFieldTriggerClick({
  isDesktop,
  openSheet,
}: {
  isDesktop: boolean;
  openSheet: () => void;
}): void {
  if (isDesktop) return;
  openSheet();
}

function DateDayButton(props: DayButtonProps) {
  const { modifiers, className, ...buttonProps } = props;
  // `day` is DayPicker data, not a DOM attribute.
  delete (buttonProps as { day?: unknown }).day;
  const ref = useRef<HTMLButtonElement>(null);

  // Keep DayPicker's keyboard focus on the active day.
  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const stateClass = cn(
    modifiers.outside && !modifiers.selected && "text-subtle-foreground opacity-60",
    modifiers.today && "border-primary",
    modifiers.focused && "ring-2 ring-primary",
    modifiers.disabled
      ? "cursor-not-allowed text-muted-foreground opacity-60"
      : modifiers.selected
        ? "bg-primary text-on-primary"
        : "hover:bg-surface-muted",
  );

  return (
    <button
      ref={ref}
      {...buttonProps}
      className={cn(
        "mx-auto grid size-control-md max-lg:size-control-touch place-items-center rounded-control border border-transparent text-body-sm text-foreground motion-fast focus-ring",
        stateClass,
        className,
      )}
    />
  );
}

function DayPickerChevron({
  orientation = "left",
  className,
}: {
  orientation?: "left" | "right" | "up" | "down";
  className?: string;
}) {
  const path =
    orientation === "left"
      ? "M15 6 L9 12 L15 18"
      : orientation === "right"
        ? "M9 6 L15 12 L9 18"
        : orientation === "up"
          ? "M6 15 L12 9 L18 15"
          : "M6 9 L12 15 L18 9";

  return (
    <svg
      aria-hidden="true"
      className={cn("size-icon-sm text-foreground", className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function useIsDesktop() {
  return useSyncExternalStore(
    (callback) => {
      const mediaQuery = window.matchMedia("(min-width: 64rem)");
      mediaQuery.addEventListener("change", callback);
      return () => mediaQuery.removeEventListener("change", callback);
    },
    () => window.matchMedia("(min-width: 64rem)").matches,
    () => true,
  );
}

export default function DateField({
  name,
  label,
  hideLabel = false,
  placeholder = "انتخاب تاریخ",
  defaultValue,
  minDay,
  maxDay,
  className,
  disabled = false,
}: DateFieldProps) {
  const fieldId = useId();
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isDesktop = useIsDesktop();

  const [value, setValue] = useState(() =>
    defaultValue && isTehranDay(defaultValue) ? defaultValue : "",
  );
  const [mode, setMode] = useState<null | "popover" | "sheet">(null);

  const open = mode !== null;

  // Track the last default so a changed URL value resets the field, while a
  // value the user just picked is kept.
  const lastDefaultRef = useRef(defaultValue);
  useEffect(() => {
    if (defaultValue === lastDefaultRef.current) return;
    lastDefaultRef.current = defaultValue;
    setValue(defaultValue && isTehranDay(defaultValue) ? defaultValue : "");
  }, [defaultValue]);

  usePopoverPosition({
    open: mode === "popover",
    triggerRef,
    panelRef,
  });

  function closeField() {
    if (mode === "popover") {
      panelRef.current?.hidePopover();
      triggerRef.current?.focus();
    } else if (mode === "sheet") {
      dialogRef.current?.close();
    }
  }

  function handleSelect(selected: Date | undefined) {
    setValue(selected ? dateToGregorianDay(selected) : "");
    closeField();
  }

  function handleClear() {
    setValue("");
    closeField();
  }

  // Desktop: native popover. Escape closes it and returns focus to the trigger.
  function handleToggle(event: ToggleEvent<HTMLDivElement>) {
    setMode(event.newState === "open" ? "popover" : null);
  }

  // Mobile: native dialog bottom sheet.
  function handleSheetClose() {
    previousFocusRef.current?.focus();
    setMode(null);
  }

  function handleSheetCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    dialogRef.current?.close();
  }

  function handleBackdropClick(
    event: React.MouseEvent<HTMLDialogElement>,
  ) {
    if (event.target === dialogRef.current) dialogRef.current?.close();
  }

  function handleTriggerClick() {
    runDateFieldTriggerClick({
      isDesktop,
      openSheet: () => setMode("sheet"),
    });
  }

  // Reset the open state when the viewport crosses the lg breakpoint, so the
  // other pattern starts closed. React unmounts the old panel on that switch.
  const [lastDesktop, setLastDesktop] = useState(isDesktop);
  if (lastDesktop !== isDesktop) {
    setLastDesktop(isDesktop);
    if (mode !== null) setMode(null);
  }

  // Mobile dialog open/close lifecycle.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) return;

    if (mode === "sheet") {
      if (!dialog.open) {
        previousFocusRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        dialog.showModal();
      }
      return;
    }

    if (dialog.open) dialog.close();
  }, [mode]);

  // Desktop Escape handling.
  useEffect(() => {
    if (mode !== "popover") return;

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      panelRef.current?.hidePopover();
      triggerRef.current?.focus();
    }

    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [mode]);

  const selectedDate =
    value !== "" && isValidGregorianDay(value)
      ? gregorianDayToDate(value)
      : undefined;
  const todayDate = gregorianDayToDate(tehranTodayDay());
  const displayLabel =
    value !== "" && isValidGregorianDay(value)
      ? solarHijriLabel(value)
      : placeholder;

  const minDaySafe = minDay && isTehranDay(minDay) ? minDay : undefined;
  const maxDaySafe = maxDay && isTehranDay(maxDay) ? maxDay : undefined;

  const calendar = (
    <DayPicker
      mode="single"
      selected={selectedDate}
      onSelect={handleSelect}
      defaultMonth={selectedDate ?? todayDate}
      today={todayDate}
      dir="rtl"
      locale={faIR}
      numerals="arabext"
      navLayout="around"
      autoFocus
      disabled={(date) => {
        const day = dateToGregorianDay(date);
        if (minDaySafe !== undefined && day < minDaySafe) return true;
        if (maxDaySafe !== undefined && day > maxDaySafe) return true;
        return false;
      }}
      classNames={DAY_PICKER_CLASS_NAMES}
      components={{ Chevron: DayPickerChevron, DayButton: DateDayButton }}
    />
  );

  const fieldBody = (
    <div className="mx-auto w-full max-w-xs">
      {calendar}
      <footer className="mt-3 flex justify-end border-t border-border pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
          پاک کردن
        </Button>
      </footer>
    </div>
  );

  return (
    <div className={cn("flex w-full flex-col gap-1.5 text-start", className)}>
      {label !== undefined ? (
        <label
          htmlFor={fieldId}
          className={cn("text-label-md text-foreground", hideLabel && "sr-only")}
        >
          {label}
        </label>
      ) : null}

      <button
        id={fieldId}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={isDesktop ? popoverId : undefined}
        aria-label={
          label !== undefined
            ? `${label}: ${value !== "" ? displayLabel : placeholder}`
            : displayLabel
        }
        onClick={handleTriggerClick}
        popoverTarget={isDesktop ? popoverId : undefined}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-control border bg-surface text-foreground motion-fast",
          "h-control-md max-lg:h-control-touch px-4",
          "border-border hover:not-focus-within:border-border-strong field-ring",
          "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60",
          value === "" ? "text-subtle-foreground" : "text-foreground",
        )}
      >
        <span className="min-w-0 truncate text-body-md max-lg:text-body-lg">
          {displayLabel}
        </span>
      </button>

      <input type="hidden" name={name} value={value} />

      {isDesktop ? (
        <div
          ref={panelRef}
          id={popoverId}
          popover="auto"
          onToggle={handleToggle}
          role="dialog"
          aria-label={label ?? "تقویم"}
          className={POPOVER_CLASS}
        >
          {open ? fieldBody : null}
        </div>
      ) : (
        <dialog
          ref={dialogRef}
          data-bottom-sheet=""
          onClose={handleSheetClose}
          onCancel={handleSheetCancel}
          onClick={handleBackdropClick}
          aria-label={label ?? "تقویم"}
          className={SHEET_CLASS}
        >
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex shrink-0 justify-center pt-2">
              <span
                aria-hidden="true"
                className="h-1 w-10 rounded-chip bg-border"
              />
            </div>
            <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-1">
              <span className="truncate text-title-lg text-foreground">
                {label ?? "تقویم"}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="بستن"
                onClick={() => dialogRef.current?.close()}
              >
                <CloseIcon />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-4 pt-2">
              {open ? fieldBody : null}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}

