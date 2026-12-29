// Shared active state of the dashboard autosave badge. The post editor owns
// the real autosave eligibility, so it publishes it here and the topbar badge
// reads it without moving the editor state into the server layout.
let active = false;
const listeners = new Set<() => void>();

export function setAutosaveBadgeActive(next: boolean): void {
  if (active === next) return;

  active = next;
  for (const listener of listeners) listener();
}

export function subscribeAutosaveBadge(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getAutosaveBadgeSnapshot(): boolean {
  return active;
}

// Server render and first client render both read false, so hydration matches.
export function getAutosaveBadgeServerSnapshot(): boolean {
  return false;
}
