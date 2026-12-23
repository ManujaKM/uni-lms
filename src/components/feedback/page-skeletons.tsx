import { CourseGridSkeleton } from "@/components/courses/course-card";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading shells. Same outer size as the real pages, so nothing jumps. */

export function CourseListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading courses"
      className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-10 sm:px-6"
    >
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-12 w-72 max-w-full" />
      <Skeleton className="h-[106px] rounded-card lg:h-[90px]" />
      <CourseGridSkeleton count={6} />
    </div>
  );
}

export function CourseDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading course">
      <div className="bg-primary-soft/60">
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-12 sm:px-6">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-12 w-full max-w-2xl" />
          <Skeleton className="h-5 w-full max-w-xl" />
          <Skeleton className="h-9 w-80 max-w-full rounded-full" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid content-start gap-4">
          <Skeleton className="h-40 rounded-card" />
          <Skeleton className="h-72 rounded-card" />
        </div>
        <Skeleton className="hidden h-96 rounded-card lg:block" />
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your dashboard"
      className="mx-auto grid w-full max-w-7xl gap-4 px-4 pt-6 pb-10 sm:px-6"
    >
      <Skeleton className="h-14 w-64" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-16 rounded-card" />
        <Skeleton className="h-16 rounded-card" />
        <Skeleton className="h-16 rounded-card" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-3">
          <Skeleton className="h-11 rounded-lg" />
          <Skeleton className="h-12 rounded-card" />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-32 rounded-card" />
            <Skeleton className="h-32 rounded-card" />
            <Skeleton className="h-32 rounded-card" />
          </div>
        </div>
        <Skeleton className="hidden h-64 rounded-card lg:block" />
      </div>
    </div>
  );
}

export function PlayerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading lesson"
      className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-6 sm:px-6"
    >
      <Skeleton className="h-16 rounded-card" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid content-start gap-4">
          <Skeleton className="aspect-video rounded-card" />
          <Skeleton className="h-8 w-2/3" />
        </div>
        <Skeleton className="hidden h-96 rounded-card lg:block" />
      </div>
    </div>
  );
}
