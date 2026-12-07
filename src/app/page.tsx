import type { Metadata } from "next";

// The title and description come from the root layout, so the home page only
// has to state its own canonical URL.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return <h1 className="text-headline-lg">Hi</h1>;
}
