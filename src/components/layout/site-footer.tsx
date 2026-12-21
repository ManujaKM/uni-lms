import { cacheLife } from "next/cache";
import Link from "next/link";

import { siteConfig } from "@/lib/site";

// Cache Components (on in next.config.ts) forbids reading the clock during
// prerender, so the year is cached and refreshed daily.
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await currentYear();

  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {year} {siteConfig.name}. All rights reserved.
        </p>
        <nav className="flex gap-6">
          <Link href="/courses" className="hover:text-foreground">
            Courses
          </Link>
          <Link href="/dashboard" className="hover:text-foreground">
            My dashboard
          </Link>
        </nav>
      </div>
    </footer>
  );
}
