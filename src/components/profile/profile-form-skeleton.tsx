import Skeleton from "@/src/components/ui/skeleton";

const FIELDS = [0, 1];

/** Mirrors ProfileForm: two labelled fields and the full-width submit button. */
export default function ProfileFormSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4 md:gap-5">
      {FIELDS.map((key) => (
        <div key={key} className="flex flex-col gap-1.5">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
        </div>
      ))}
      <Skeleton className="mt-1 h-control-touch w-full" />
    </div>
  );
}
