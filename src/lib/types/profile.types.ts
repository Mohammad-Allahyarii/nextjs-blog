export type ProfileFieldName = "firstName" | "lastName";

export type ProfileFormState = {
  status?: "idle" | "error" | "success";
  fieldErrors?: Partial<Record<ProfileFieldName, string[]>>;
  formError?: string;
  /** The normalized first name returned after a successful onboarding save. */
  firstName?: string;
};

export const initialProfileFormState: ProfileFormState = { status: "idle" };
