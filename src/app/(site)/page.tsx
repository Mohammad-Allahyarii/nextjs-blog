import type { Metadata } from "next";

import FeaturedPost from "@/src/components/home/featured-post";
import HomeHero from "@/src/components/home/home-hero";
import LatestPosts from "@/src/components/home/latest-posts";
import WriteCta from "@/src/components/home/write-cta";
import { getPublishedPostsPage } from "@/src/lib/cache/public-posts.cache";
import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";

// The title and description come from the root layout, so the home page only
// has to state its own canonical URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const LATEST_POSTS_COUNT = 6;

export default async function Home() {
  // The newest post gets the featured card; the next six fill the grid.
  const { items } = await getPublishedPostsPage(1);
  const [featured, ...rest] = items;
  const latestPosts = rest.slice(0, LATEST_POSTS_COUNT);
  const cloudName = getCloudinaryCloudName();

  return (
    <div className="flex flex-col gap-section pb-section">
      <HomeHero />

      <div className="mx-auto flex w-full max-w-canvas flex-col gap-section px-gutter">
        {featured !== undefined ? <FeaturedPost cloudName={cloudName ?? ""} post={featured} /> : null}
        <LatestPosts posts={latestPosts} cloudName={cloudName} />
        <WriteCta />
      </div>
    </div>
  );
}
