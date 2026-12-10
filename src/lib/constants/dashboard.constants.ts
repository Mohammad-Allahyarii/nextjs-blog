import type { PermissionInput } from "@/src/lib/permissions";
import type { NavItem } from "@/src/lib/types/dashboardUi.types";


export type NavGroup = {
  label: string;
  /** Missing means every signed-in user may see the group. */
  permission?: PermissionInput;
  items: NavItem[];
}
/* Single source for the sidebar and the mobile drawer. Routes are placeholders. */
export const navGroups: NavGroup[] = [
  {
    label: 'نگارش و محتوا',
    items: [
      { label: 'پست‌های من', href: '/dashboard/posts', icon: 'article' },
      { label: 'نوشته‌ی جدید', href: '/dashboard/posts/new', icon: 'edit_square' },
      { label: 'نظرات', href: '/dashboard/comments', icon: 'chat_bubble', permission: { post: ['create'] } },
    ],
  },
  {
    label: 'حساب کاربری',
    items: [
      { label: 'تنظیمات پروفایل', href: '/dashboard/settings/profile', icon: 'user' },
    ],
  },
  {
    label: 'مدیریت کلان',
    permission: { adminPanel: ['access'] },
    items: [
      { label: 'نمای کلی', href: '/dashboard/admin', icon: 'dashboard' },
      { label: 'همه‌ی پست‌ها', href: '/dashboard/admin/posts', icon: 'library_books', permission: { post: ['review'] }, badge: 'pendingPosts' },
      { label: 'مدیریت نظرات', href: '/dashboard/admin/comments', icon: 'rule', permission: { comment: ['moderate'] }, badge: 'pendingComments' },
      { label: 'لیست کاربران', href: '/dashboard/admin/users', icon: 'group', permission: { user: ['list'] } },
      { label: 'دسته‌بندی‌ها', href: '/dashboard/admin/categories', icon: 'edit_document', permission: { category: ['manage'] } },
      { label: 'برچسب‌ها', href: '/dashboard/admin/tags', icon: 'bookmark', permission: { tag: ['manage'] } },
      { label: 'تنظیمات', href: '/dashboard/admin/settings', icon: 'settings', permission: { settings: ['manage'] } },
      { label: 'گزارش فعالیت‌ها', href: '/dashboard/admin/audit-log', icon: 'insights', permission: { auditLog: ['read'] } },
    ],
  },
]
