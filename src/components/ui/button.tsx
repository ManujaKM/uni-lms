import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-transparent bg-clip-padding text-[15px] font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 outline-none select-none focus-visible:ring-3 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 motion-safe:active:not-aria-[haspopup]:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(11_21_51/0.12)] hover:bg-primary-hover",
        primary:
          "bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(11_21_51/0.12)] hover:bg-primary-hover",
        secondary:
          "border-border bg-surface text-ink shadow-[0_1px_2px_rgb(11_21_51/0.05)] hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover aria-expanded:bg-primary-soft",
        outline:
          "border-border bg-surface text-ink hover:border-primary/40 hover:bg-primary-soft hover:text-primary-hover aria-expanded:bg-primary-soft",
        ghost:
          "text-ink hover:bg-primary-soft hover:text-primary-hover aria-expanded:bg-primary-soft",
        white:
          "bg-white text-primary-hover shadow-[0_1px_2px_rgb(11_21_51/0.12)] hover:bg-primary-soft",
        /* Gold with ink text: only on dark (navy/photo) backgrounds. */
        gold: "bg-gold text-ink shadow-[0_1px_2px_rgb(11_21_51/0.2)] hover:bg-[#F7C24A]",
        /* White outline: only on dark backgrounds. */
        "outline-white":
          "border-white/70 bg-white/5 text-white hover:border-white hover:bg-white/15",
        destructive:
          "bg-danger-soft text-danger hover:bg-danger/15 focus-visible:ring-danger/30",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-5",
        xs: "h-8 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-11 sm:size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
