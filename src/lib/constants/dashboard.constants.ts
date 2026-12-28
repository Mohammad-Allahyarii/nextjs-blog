import type { PermissionInput } from "@/src/lib/permissions";
import type { NavItem } from "@/src/lib/types/dashboardUi.types";

export const DASHBOARD_PROFILE_PATH = "/dashboard/settings/profile";

export type NavGroup = {
  /** Missing means the group has no visible title (the primary group). */
  label?: string;
  /** Missing means every signed-in user may see the group. */
  permission?: PermissionInput;
  items: NavItem[];
};

/* Single source for the sidebar, the bottom bar and the mobile more sheet. */
export const navGroups: NavGroup[] = [
  {
    items: [
      { label: 'پیشخوان', href: '/dashboard', icon: 'dashboard' },
      { label: 'پست‌های من', href: '/dashboard/posts', icon: 'article' },
      { label: 'نظرات', href: '/dashboard/comments', icon: 'chat_bubble', permission: { post: ['create'] } },
    ],
  },
  {
    label: 'محتوا',
    permission: { adminPanel: ['access'] },
    items: [
      { label: 'همه‌ی پست‌ها', href: '/dashboard/admin/posts', icon: 'library_books', permission: { post: ['review'] }, badge: 'pendingPosts' },
      { label: 'مدیریت نظرات', href: '/dashboard/admin/comments', icon: 'rule', permission: { comment: ['moderate'] }, badge: 'pendingComments' },
      { label: 'دسته‌بندی‌ها', href: '/dashboard/admin/categories', icon: 'edit_document', permission: { category: ['manage'] } },
      { label: 'برچسب‌ها', href: '/dashboard/admin/tags', icon: 'bookmark', permission: { tag: ['manage'] } },
    ],
  },
  {
    label: 'مدیریت',
    permission: { adminPanel: ['access'] },
    items: [
      { label: 'نمای کلی', href: '/dashboard/admin', icon: 'dashboard' },
      { label: 'لیست کاربران', href: '/dashboard/admin/users', icon: 'group', permission: { user: ['list'] } },
      { label: 'گزارش فعالیت‌ها', href: '/dashboard/admin/audit-log', icon: 'insights', permission: { auditLog: ['read'] } },
      { label: 'تنظیمات', href: '/dashboard/admin/settings', icon: 'settings', permission: { settings: ['manage'] } },
    ],
  },
  {
    // Shown as a tile in the mobile more sheet; the sidebar user card owns it.
    label: 'حساب',
    items: [
      { label: 'تنظیمات پروفایل', href: DASHBOARD_PROFILE_PATH, icon: 'user' },
    ],
  },
]
