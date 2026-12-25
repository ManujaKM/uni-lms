/** Faint line drawing of a campus building, for cards without a photo. */
export function BuildingArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 160 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      className={className ?? "absolute inset-0 size-full text-white/20"}
      preserveAspectRatio="xMidYMid slice"
    >
      {/* sun + clouds */}
      <circle cx="122" cy="34" r="10" />
      <path d="M22 40h22M30 46h22" strokeLinecap="round" />
      {/* main block with pediment and columns */}
      <path d="M30 78 80 52l50 26" />
      <path d="M34 78h92v8H34z" />
      <path d="M42 86v52M58 86v52M74 86v52M86 86v52M102 86v52M118 86v52" />
      <path d="M30 138h100v8H30zM24 146h112v6H24z" />
      {/* door */}
      <path d="M74 152v-14h12v14" />
      {/* side wings */}
      <path d="M4 152v-44h20v44M136 152v-44h20v44" />
      <path d="M9 116h10M9 126h10M9 136h10M141 116h10M141 126h10M141 136h10" />
      {/* palms */}
      <path d="M14 152c0-14 2-22 6-30M20 122c-6-4-12-3-16 1M20 122c5-5 11-5 15-2M20 122c-2-6-7-8-12-8" />
      <path d="M146 152c0-12-1-20-4-26M142 126c5-4 10-3 14 0M142 126c-5-4-10-4-14-1" />
      {/* ground */}
      <path d="M0 152h160" />
    </svg>
  );
}
