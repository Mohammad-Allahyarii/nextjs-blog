import Chip from "@/src/components/ui/chip";
import { getBlogTagPath } from "@/src/lib/constants/blog-routes.constants";

type BlogTagChipProps = {
  name: string;
  /** The current tag key of the filter. */
  slug: string;
};

/** One suggested tag: a chip that turns the list into that tag filter. */
export default function BlogTagChip({ name, slug }: BlogTagChipProps) {
  return (
    <Chip
      href={getBlogTagPath(slug)}
      variant="with-icon"
      icon={<span>#</span>}
    >
      {name}
    </Chip>
  );
}
