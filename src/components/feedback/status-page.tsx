import { LogoMark } from "@/components/brand/logo";

/** Full-width message page used by 404 and error screens. */
export function StatusPage({
  code,
  title,
  description,
  actions,
  footnote,
}: {
  code: string;
  title: string;
  description: React.ReactNode;
  actions: React.ReactNode;
  footnote?: React.ReactNode;
}) {
  return (
    <section className="mx-auto flex min-h-[70svh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <LogoMark className="size-14" />
      <p className="mt-8 font-heading text-sm font-semibold tracking-widest text-primary uppercase">
        {code}
      </p>
      <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">
        {title}
      </h1>
      <div className="mt-3 text-lg leading-relaxed text-muted-foreground">
        {description}
      </div>
      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
        {actions}
      </div>
      {footnote && (
        <div className="mt-6 text-sm text-muted-foreground">{footnote}</div>
      )}
    </section>
  );
}
