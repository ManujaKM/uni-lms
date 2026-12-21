import {
  ArrowDownIcon,
  ArrowUpIcon,
  CalendarIcon,
  ExternalLinkIcon,
  FileTextIcon,
  PencilIcon,
  PlayCircleIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActionButton } from "@/components/admin/action-button";
import { CourseForm } from "@/components/admin/course-form";
import {
  AddSectionForm,
  RenameSectionForm,
} from "@/components/admin/section-forms";
import { FormAlert } from "@/components/auth/form-parts";
import { buttonVariants } from "@/components/ui/button";
import {
  deleteLesson,
  deleteSection,
  moveLesson,
  moveSection,
} from "@/lib/admin/actions";
import { getAdminCourse } from "@/lib/admin/queries";
import { idSchema } from "@/lib/admin/validation";
import { LESSON_TYPE_LABEL, formatLiveAt } from "@/lib/courses/format";
import { cn } from "@/lib/utils";
import type { LessonType } from "@/types";

export const metadata: Metadata = {
  title: "Edit course · Admin",
  robots: { index: false },
};

const ICONS: Record<LessonType, typeof PlayCircleIcon> = {
  video: PlayCircleIcon,
  pdf: FileTextIcon,
  live: CalendarIcon,
};

export default async function EditCoursePage({
  params,
  searchParams,
}: PageProps<"/admin/courses/[courseId]">) {
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  if (!idSchema.safeParse(courseId).success) notFound();

  const data = await getAdminCourse(courseId);
  if (!data) notFound();
  const { course, sections } = data;

  return (
    <div className="grid gap-8 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/courses"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← Courses
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight">
            {course.title}
          </h1>
        </div>
        {course.is_published && (
          <Link
            href={`/courses/${course.slug}`}
            target="_blank"
            className={cn(buttonVariants({ variant: "outline" }), "h-10")}
          >
            <ExternalLinkIcon /> View on site
          </Link>
        )}
      </div>

      {query.created === "1" && (
        <FormAlert message="Course created. Now add sections and lessons below." />
      )}
      {query.saved === "lesson" && <FormAlert message="Lesson saved." />}

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
        <section aria-labelledby="details" className="grid gap-4">
          <h2 id="details" className="font-heading text-lg font-semibold">
            Course details
          </h2>
          <CourseForm course={course} />
        </section>

        <section aria-labelledby="curriculum" className="grid gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="curriculum" className="font-heading text-lg font-semibold">
              Curriculum
            </h2>
            <p className="text-sm text-muted-foreground">
              {sections.length} sections ·{" "}
              {sections.reduce((n, s) => n + s.lessons.length, 0)} lessons
            </p>
          </div>

          {sections.length === 0 && (
            <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No sections yet. Add the first one below.
            </p>
          )}

          <ol className="grid gap-4">
            {sections.map((section, si) => (
              <li
                key={section.id}
                id={`section-${section.id}`}
                className="scroll-mt-20 overflow-hidden rounded-xl border"
                data-testid="admin-section"
              >
                <div className="flex items-start justify-between gap-2 bg-muted/50 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">
                      Section {si + 1}
                    </p>
                    <details className="group">
                      <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">
                        <span data-testid="section-title">{section.title}</span>{" "}
                        <PencilIcon
                          className="inline size-3.5 text-muted-foreground"
                          aria-label="Rename"
                        />
                      </summary>
                      <div className="pt-2">
                        <RenameSectionForm
                          sectionId={section.id}
                          title={section.title}
                        />
                      </div>
                    </details>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <MoveButtons
                      action={moveSection}
                      id={section.id}
                      isFirst={si === 0}
                      isLast={si === sections.length - 1}
                      noun="section"
                    />
                    <ActionButton
                      action={deleteSection}
                      fields={{ sectionId: section.id }}
                      confirm={`Delete section "${section.title}" and its ${section.lessons.length} lessons?`}
                      variant="ghost"
                      size="icon-sm"
                      label={`Delete section ${section.title}`}
                      className="size-11 text-danger sm:size-9"
                    >
                      <Trash2Icon />
                    </ActionButton>
                  </div>
                </div>

                <ul className="divide-y">
                  {section.lessons.map((lesson, li) => {
                    const Icon = ICONS[lesson.type];
                    const detail =
                      lesson.type === "live" && lesson.live_at
                        ? formatLiveAt(lesson.live_at)
                        : lesson.type === "video" && !lesson.bunny_video_id
                          ? "No video ID yet"
                          : lesson.type === "pdf" && !lesson.file_path
                            ? "No file yet"
                            : LESSON_TYPE_LABEL[lesson.type];
                    return (
                      <li
                        key={lesson.id}
                        className="flex items-center gap-2 px-3 py-2"
                        data-testid="admin-lesson"
                      >
                        <Icon
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/admin/courses/${course.id}/lessons/${lesson.id}`}
                            className="text-sm underline-offset-4 hover:underline"
                          >
                            {lesson.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {detail}
                            {lesson.is_free_preview && (
                              <span className="ml-2 rounded bg-emerald-600/10 px-1.5 py-0.5 text-emerald-800">
                                Free preview
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <MoveButtons
                            action={moveLesson}
                            id={lesson.id}
                            isFirst={li === 0}
                            isLast={li === section.lessons.length - 1}
                            noun="lesson"
                          />
                          <ActionButton
                            action={deleteLesson}
                            fields={{ lessonId: lesson.id }}
                            confirm={`Delete lesson "${lesson.title}"?`}
                            variant="ghost"
                            size="icon-sm"
                            label={`Delete lesson ${lesson.title}`}
                            className="size-11 text-danger sm:size-9"
                          >
                            <Trash2Icon />
                          </ActionButton>
                        </div>
                      </li>
                    );
                  })}
                  <li className="p-2">
                    <Link
                      href={`/admin/courses/${course.id}/lessons/new?section=${section.id}`}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-10 w-full justify-start",
                      )}
                    >
                      <PlusIcon /> Add lesson
                    </Link>
                  </li>
                </ul>
              </li>
            ))}
          </ol>

          <AddSectionForm courseId={course.id} />
        </section>
      </div>
    </div>
  );
}

function MoveButtons({
  action,
  id,
  isFirst,
  isLast,
  noun,
}: {
  action: typeof moveSection;
  id: string;
  isFirst: boolean;
  isLast: boolean;
  noun: string;
}) {
  return (
    <>
      {!isFirst && (
        <ActionButton
          action={action}
          fields={{ id, direction: "up" }}
          variant="ghost"
          size="icon-sm"
          label={`Move ${noun} up`}
          className="size-11 sm:size-9"
        >
          <ArrowUpIcon />
        </ActionButton>
      )}
      {!isLast && (
        <ActionButton
          action={action}
          fields={{ id, direction: "down" }}
          variant="ghost"
          size="icon-sm"
          label={`Move ${noun} down`}
          className="size-11 sm:size-9"
        >
          <ArrowDownIcon />
        </ActionButton>
      )}
    </>
  );
}
