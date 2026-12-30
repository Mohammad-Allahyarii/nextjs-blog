import type { ComponentType } from "react";
import ArticleIcon from "./article-icon";
import AutoStoriesIcon from "./auto-stories-icon";
import BarChartIcon from "./bar-chart-icon";
import BoldIcon from "./bold-icon";
import BookmarkIcon from "./bookmark-icon";
import BulletListIcon from "./bullet-list-icon";
import ChatBubbleIcon from "./chat-bubble-icon";
import CloseIcon from "./close-icon";
import CodeIcon from "./code-icon";
import DashboardIcon from "./dashboard-icon";
import EditDocumentIcon from "./edit-document-icon";
import EditNoteIcon from "./edit-note-icon";
import EditSquareIcon from "./edit-square-icon";
import FilterOffIcon from "./filter-off-icon";
import ForumIcon from "./forum-icon";
import GroupIcon from "./group-icon";
import HeadingIcon from "./heading-icon";
import ImageIcon from "./image-icon";
import InsightsIcon from "./insights-icon";
import LibraryBooksIcon from "./library-books-icon";
import LinkIcon from "./link-icon";
import LockIcon from "./lock-icon";
import LogoutIcon from "./logout-icon";
import MenuIcon from "./menu-icon";
import NotificationsIcon from "./notifications-icon";
import OrderedListIcon from "./ordered-list-icon";
import QuoteIcon from "./quote-icon";
import RuleIcon from "./rule-icon";
import SearchIcon from "./search-icon";
import SettingsIcon from "./settings-icon";
import ShareIcon from "./share-icon";
import StarIcon from "./star-icon";
import UserIcon from "./user-icon";
import type { IconProps } from "./icon.types";

export type IconName =
  | "article"
  | "auto_stories"
  | "bar_chart"
  | "bold"
  | "bookmark"
  | "bullet_list"
  | "chat_bubble"
  | "close"
  | "code"
  | "dashboard"
  | "edit_document"
  | "edit_note"
  | "edit_square"
  | "filter_off"
  | "forum"
  | "group"
  | "heading"
  | "image"
  | "insights"
  | "library_books"
  | "link"
  | "lock"
  | "logout"
  | "menu"
  | "notifications"
  | "ordered_list"
  | "quote"
  | "rule"
  | "search"
  | "settings"
  | "share"
  | "star"
  | "user";

const icons: Record<IconName, ComponentType<IconProps>> = {
  article: ArticleIcon,
  auto_stories: AutoStoriesIcon,
  bar_chart: BarChartIcon,
  bold: BoldIcon,
  bookmark: BookmarkIcon,
  bullet_list: BulletListIcon,
  chat_bubble: ChatBubbleIcon,
  close: CloseIcon,
  code: CodeIcon,
  dashboard: DashboardIcon,
  edit_document: EditDocumentIcon,
  edit_note: EditNoteIcon,
  edit_square: EditSquareIcon,
  filter_off: FilterOffIcon,
  forum: ForumIcon,
  group: GroupIcon,
  heading: HeadingIcon,
  image: ImageIcon,
  insights: InsightsIcon,
  library_books: LibraryBooksIcon,
  link: LinkIcon,
  lock: LockIcon,
  logout: LogoutIcon,
  menu: MenuIcon,
  notifications: NotificationsIcon,
  ordered_list: OrderedListIcon,
  quote: QuoteIcon,
  rule: RuleIcon,
  search: SearchIcon,
  settings: SettingsIcon,
  share: ShareIcon,
  star: StarIcon,
  user: UserIcon,
};

type IconPropsWithName = IconProps & {
  name: IconName;
};

export default function Icon({ name, className }: IconPropsWithName) {
  const Glyph = icons[name];

  return <Glyph className={className} />;
}
