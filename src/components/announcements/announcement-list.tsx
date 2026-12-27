import { MegaphoneIcon } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { formatDateTime } from "@/lib/courses/format";
import {
  isNewAnnouncement,
  type AnnouncementItem,
} from "@/lib/announcements/queries";

const URL_RE = /(https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]])/g;

/** Plain text with web links made clickable (no HTML from the message is used). */
export function Linkified({ text }: { text: string }) {
  const parts = text.split(URL_RE);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="font-medium break-all text-primary underline underline-offset-4"
          >
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export function AnnouncementList({
  items,
  showCourse = true,
  emptyText = "No announcements yet.",
}: {
  items: AnnouncementItem[];
  showCourse?: boolean;
  emptyText?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-card border border-dashed bg-surface p-6 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }
  return (
    <ul className="grid gap-4">
      {items.map((a) => (
        <li
          key={a.id}
          className="grid gap-2 rounded-card border bg-surface p-4 shadow-card"
          data-testid="announcement"
        >
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <MegaphoneIcon className="size-3.5" aria-hidden />
            {showCourse &&
              (a.course ? (
                <Link
                  href={`/learn/${a.course.slug}`}
                  className="font-medium text-primary hover:underline"
                >
                  {a.course.title}
                </Link>
              ) : (
                <span className="font-medium text-foreground">Everyone</span>
              ))}
            <time dateTime={a.created_at}>{formatDateTime(a.created_at)}</time>
            {isNewAnnouncement(a.created_at) && (
              <span className="rounded-full bg-primary px-2 py-1 text-sm font-semibold text-primary-foreground uppercase">
                New
              </span>
            )}
          </div>
          <h3 className="font-heading font-semibold text-foreground">
            {a.title}
          </h3>
          <p className="text-sm whitespace-pre-line text-muted-foreground">
            <Linkified text={a.message} />
          </p>
        </li>
      ))}
    </ul>
  );
}
