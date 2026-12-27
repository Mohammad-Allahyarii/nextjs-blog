import Input from "@/src/components/common/input";
import { Button } from "@/src/components/common/Button";
import SearchIcon from "@/src/components/icons/search-icon";
import { SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_QUERY_MAX_LENGTH } from "@/src/lib/constants/public-post.constants";

/**
 * Hero search: a plain GET form to the search page, so it works without
 * client JavaScript and lands on /search?q=…
 */
export default function HomeSearch() {
  return (
    <form
      role="search"
      action={SEARCH_PATH}
      method="get"
      className="flex w-full max-w-md flex-col items-start gap-3 pt-2 sm:flex-row sm:items-end"
    >
      {/* The hero search shows no focus ring on purpose: the blinking caret is
          the focus indicator. The submit button keeps its own focus ring. */}
      <Input
        type="search"
        variant="notebook"
        label="جستجو در مقاله‌ها"
        hideLabel
        hideFocusRing
        name="q"
        placeholder="دنبال چه می‌گردی؟"
        maxLength={SEARCH_QUERY_MAX_LENGTH}
        autoComplete="off"
        enterKeyHint="search"
        startAdornment={<SearchIcon className="size-5" />}
        className="flex-1"
      />
      <Button type="submit" variant="outline" size="md">
        جستجو
      </Button>
    </form>
  );
}
