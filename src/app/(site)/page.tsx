import type { Metadata } from "next";

import FeaturedPost from "@/src/components/home/featured-post";
import HomeCategories from "@/src/components/home/home-categories";
import HomeHero from "@/src/components/home/home-hero";
import LatestPosts from "@/src/components/home/latest-posts";
import WriteCta from "@/src/components/home/write-cta";
import {
  getCachedFeaturedPost,
  getCachedPublicCategories,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { pickHomePosts } from "@/src/lib/utils/home-posts";
import { selectCategoryGridItems } from "@/src/lib/utils/public-categories.utils";

// The title and description come from the root layout, so the home page only
// has to state its own canonical URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const LATEST_POSTS_COUNT = 6;

export default async function Home() {
  // An admin-picked published post gets the featured card; without one the
  // newest post does. The next six posts fill the grid.
  const [{ items }, selected, allCategories] = await Promise.all([
    getPublishedPostsPage(1),
    getCachedFeaturedPost(),
    getCachedPublicCategories(),
  ]);
  const { featured, latestPosts } = pickHomePosts({
    selected,
    items,
    latestCount: LATEST_POSTS_COUNT,
  });
  // Only categories that already have a published post get a tile.
  const categories = selectCategoryGridItems(allCategories);
  const cloudName = getCloudinaryCloudName();

  return (
    <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter py-section">
      <HomeHero />
      {featured !== null ? (
        <FeaturedPost cloudName={cloudName ?? ""} post={featured} />
      ) : null}
      <HomeCategories categories={categories} cloudName={cloudName ?? ""} />
      <LatestPosts posts={latestPosts} cloudName={cloudName} />
      <WriteCta />
    </div>
  );
}
