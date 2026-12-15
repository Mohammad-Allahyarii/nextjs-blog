"use client";

import NextTopLoader from "nextjs-toploader";

// Shows a slim progress bar at the top of the page on link navigation.
export function TopProgressBar() {
  return (
    <NextTopLoader
      color="var(--color-primary)"
      height={3}
      showSpinner={false}
      shadow={false}
      crawl={true}
      crawlSpeed={200}
      speed={200}
      easing="ease"
      initialPosition={0.08}
    />
  );
}
