import { cn } from "@/lib/utils";

/**
 * Soft wave between two sections. Its fill is `currentColor`: give it the
 * colour of the section it leads into (text-surface, text-foreground, text-background)
 * and put it at the bottom of the section above.
 */
export function WaveDivider({
  className,
  flip,
}: {
  className?: string;
  /** Mirror left/right, so consecutive waves don't look identical. */
  flip?: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      className={cn(
        "pointer-events-none block h-6 w-full sm:h-10 lg:h-12",
        flip && "-scale-x-100",
        className,
      )}
    >
      <path
        fill="currentColor"
        d="M0 30c160-22 320-30 480-18s300 34 480 30 320-26 480-30v36H0z"
      />
    </svg>
  );
}
