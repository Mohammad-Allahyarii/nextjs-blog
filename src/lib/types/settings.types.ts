export type SettingsActionState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "unchanged"; message: string }
  | { status: "error"; message: string };
