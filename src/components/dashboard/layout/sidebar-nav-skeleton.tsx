import Skeleton from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils/ui.utils";

const GROUPS = [
  { key: "content", items: 3, labelWidth: "w-28" },
  { key: "account", items: 1, labelWidth: "w-24" },
  { key: "admin", items: 5, labelWidth: "w-24" },
];

/** Mirrors NavList: the group labels and the sidebar link height per group. */
export default function SidebarNavSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      {GROUPS.map((group, index) => (
        <div
          key={group.key}
          className={cn("flex flex-col gap-1", index > 0 && "mt-4")}
        >
          <div className="px-3 pb-1">
            <Skeleton className={`h-5 ${group.labelWidth}`} />
          </div>
          {Array.from({ length: group.items }).map((_, item) => (
            <Skeleton key={item} className="h-11 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
