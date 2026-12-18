import type { Metadata } from "next";

import FeaturedPost from "@/src/components/home/featured-post";
import HomeHero from "@/src/components/home/home-hero";
import LatestPosts from "@/src/components/home/latest-posts";
import WriteCta from "@/src/components/home/write-cta";
import {
  getCachedFeaturedPost,
  getPublishedPostsPage,
} from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";
import { pickHomePosts } from "@/src/lib/utils/home-posts";

// The title and description come from the root layout, so the home page only
// has to state its own canonical URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const LATEST_POSTS_COUNT = 6;

export default async function Home() {
  // An admin-picked published post gets the featured card; without one the
  // newest post does. The next six posts fill the grid.
  const [{ items }, selected] = await Promise.all([
    getPublishedPostsPage(1),
    getCachedFeaturedPost(),
  ]);
  const { featured, latestPosts } = pickHomePosts({
    selected,
    items,
    latestCount: LATEST_POSTS_COUNT,
  });
  const cloudName = getCloudinaryCloudName();

  return (
    <div className="flex flex-col gap-section pb-section">
      <HomeHero />

      <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter">
        {featured !== null ? <FeaturedPost cloudName={cloudName ?? ""} post={featured} /> : null}
        <LatestPosts posts={latestPosts} cloudName={cloudName} />
        <WriteCta />
      </div>
    </div>
  );
}
