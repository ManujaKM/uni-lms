import { Suspense } from "react";

import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth/session";

// Server-side guard (the proxy also checks, but never rely on it alone).
// Every admin query and server action calls requireAdmin() as well.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* usePathname() is URL data, so it streams in behind a static fallback. */}
      <Suspense fallback={<AdminNavLinks pathname="" />}>
        <AdminNav />
      </Suspense>
      <Suspense
        fallback={
          <div className="grid gap-4 pt-6">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
            <div className="h-40 animate-pulse rounded-xl bg-muted" />
          </div>
        }
      >
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}
