import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth/session";

// Server-side guard (the proxy also checks, but never rely on it alone).
// Admin server actions must call requireAdmin() themselves as well.
async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        </div>
      }
    >
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
