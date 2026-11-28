export const POSTS_PATH = "/dashboard/posts";
export const NEW_POST_PATH = "/dashboard/posts/new";

export function getEditPostPath(id: string | number): string {
  return `${POSTS_PATH}/${id}/edit`;
}
