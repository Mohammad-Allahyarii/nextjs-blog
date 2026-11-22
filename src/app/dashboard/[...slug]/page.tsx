import { notFound } from "next/navigation";

// Unmatched URLs under /dashboard must render the dashboard not-found inside the shell.
export default function DashboardUnmatchedPage() {
  notFound();
}
