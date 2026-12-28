import Skeleton from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils/ui.utils";

const GROUPS: ReadonlyArray<{
  key: string;
  items: number;
  labelWidth?: string;
}> = [
  { key: "main", items: 3 },
  { key: "content", items: 4, labelWidth: "w-28" },
  { key: "management", items: 4, labelWidth: "w-24" },
];

/** Mirrors NavList: the group labels and the compact sidebar row height. */
export default function SidebarNavSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      {GROUPS.map((group, index) => (
        <div
          key={group.key}
          className={cn(
            "flex flex-col gap-1",
            index > 0 && "mt-3 border-t border-border pt-3",
          )}
        >
          {group.labelWidth !== undefined ? (
            <div className="px-3 pb-1">
              <Skeleton className={`h-5 ${group.labelWidth}`} />
            </div>
          ) : null}
          {Array.from({ length: group.items }).map((_, item) => (
            <Skeleton key={item} className="h-9 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
