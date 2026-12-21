// Shared open state for the dashboard mobile drawer. The mobile header button
// and the bottom bar "more" item both open the same drawer, so one small store
// keeps them in sync without moving the open state up into the server layout.
let isOpen = false;
const listeners = new Set<() => void>();

export function setDashboardDrawerOpen(open: boolean): void {
  if (isOpen === open) return;

  isOpen = open;
  for (const listener of listeners) listener();
}

export function subscribeDashboardDrawer(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getDashboardDrawerSnapshot(): boolean {
  return isOpen;
}

// Server render and first client render both read false, so hydration matches.
export function getDashboardDrawerServerSnapshot(): boolean {
  return false;
}
