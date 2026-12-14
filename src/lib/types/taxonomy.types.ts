export type TaxonomyItem = {
  id: number;
  name: string;
  slug: string;
  postCount: number;
  /**
   * Display fields of a category. Tags have no such columns, so their rows carry
   * empty values and the list keeps one row shape.
   */
  showInFilter: boolean;
  coverImage: string | null;
  description: string | null;
  /** Tags only: whether the post editor offers this tag. */
  isSuggested: boolean;
};

export type TaxonomyOption = {
  id: number;
  name: string;
};

export type TaxonomyFieldName = "name" | "slug" | "description" | "coverImage";

export type TaxonomyActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<TaxonomyFieldName, string[]>>;
};

export const initialTaxonomyActionState: TaxonomyActionState = { status: "idle" };

export type TaxonomyAction = (
  previousState: TaxonomyActionState,
  formData: FormData,
) => Promise<TaxonomyActionState>;
