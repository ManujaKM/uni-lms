import {
  BookOpenIcon,
  ClockIcon,
  GraduationCapIcon,
  UsersIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getAdminStats } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  const cards = [
    { label: "Students", value: stats.students, icon: UsersIcon },
    {
      label: "Active enrollments",
      value: stats.activeEnrollments,
      icon: GraduationCapIcon,
    },
    {
      label: "Pending payments",
      value: stats.pendingPayments,
      icon: ClockIcon,
      highlight: stats.pendingPayments > 0,
    },
    {
      label: "Courses",
      value: stats.publishedCourses + stats.draftCourses,
      icon: BookOpenIcon,
      note: `${stats.publishedCourses} published · ${stats.draftCourses} draft`,
    },
  ];

  return (
    <div className="grid gap-6 pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Overview
        </h1>
        <Link
          href="/admin/courses/new"
          className={cn(buttonVariants(), "h-11 px-4")}
        >
          New course
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <li
            key={card.label}
            className={cn(
              "rounded-xl border p-4",
              card.highlight && "border-amber-500/50 bg-amber-500/5",
            )}
          >
            <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
              {card.label}
              <card.icon className="size-4" aria-hidden />
            </div>
            <p
              className="mt-2 text-3xl font-semibold tabular-nums"
              data-testid={`stat-${card.label}`}
            >
              {card.value.toLocaleString("en-LK")}
            </p>
            {card.note && (
              <p className="mt-1 text-xs text-muted-foreground">{card.note}</p>
            )}
          </li>
        ))}
      </ul>

      {stats.pendingPayments > 0 && (
        <Link
          href="/admin/payments"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-11 justify-self-start px-4",
          )}
        >
          Review {stats.pendingPayments} pending{" "}
          {stats.pendingPayments === 1 ? "payment" : "payments"} →
        </Link>
      )}
    </div>
  );
}
