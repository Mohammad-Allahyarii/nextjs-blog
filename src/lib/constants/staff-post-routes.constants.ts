export const STAFF_POSTS_PATH = "/dashboard/admin/posts";

export function getStaffPostPath(id: number | string): string {
  return `${STAFF_POSTS_PATH}/${id}`;
}
