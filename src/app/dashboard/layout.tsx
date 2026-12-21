import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getProfile, isProfileComplete, requireUser } from "@/lib/auth/session";

// Server-side guard (the proxy also checks, but never rely on it alone).
async function StudentGate({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  const profile = await getProfile();
  if (!profile || !isProfileComplete(profile)) redirect("/complete-profile");
  return children;
}

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StudentGate>{children}</StudentGate>
    </Suspense>
  );
}

function PageSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:px-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
      <div className="h-32 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}
