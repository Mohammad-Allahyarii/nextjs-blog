// Shared open state for the dashboard mobile more sheet. The mobile header
// button and the bottom bar "more" item both open the same sheet, so one small
// store keeps them in sync without moving the open state up into the server
// layout.
let isOpen = false;
const listeners = new Set<() => void>();

export function setDashboardMoreSheetOpen(open: boolean): void {
  if (isOpen === open) return;

  isOpen = open;
  for (const listener of listeners) listener();
}

export function subscribeDashboardMoreSheet(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getDashboardMoreSheetSnapshot(): boolean {
  return isOpen;
}

// Server render and first client render both read false, so hydration matches.
export function getDashboardMoreSheetServerSnapshot(): boolean {
  return false;
}
