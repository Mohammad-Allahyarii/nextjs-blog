export type TaxonomyItem = {
  id: number;
  name: string;
  slug: string;
  postCount: number;
};

export type TaxonomyOption = {
  id: number;
  name: string;
};

export type TaxonomyActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "slug", string[]>>;
};

export const initialTaxonomyActionState: TaxonomyActionState = { status: "idle" };

export type TaxonomyAction = (
  previousState: TaxonomyActionState,
  formData: FormData,
) => Promise<TaxonomyActionState>;
