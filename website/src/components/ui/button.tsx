import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * Buttons. Default height is 44px (h-11) so every primary action meets the
 * 44px touch-target rule; `sm` is for dense desktop toolbars only.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-control border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  {
    variants: {
      variant: {
        /** Primary CTA – brand red */
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        /** Neutral secondary action */
        outline:
          "border-border-strong bg-surface text-ink hover:border-ink-subtle hover:bg-surface-subtle aria-expanded:bg-surface-subtle",
        /** Outline in brand colour – e.g. "Add to cart" next to "Buy now" */
        "outline-primary":
          "border-primary bg-surface text-primary hover:bg-primary-soft",
        secondary: "bg-surface-subtle text-ink hover:bg-border",
        ghost: "text-ink hover:bg-surface-subtle aria-expanded:bg-surface-subtle",
        destructive: "bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline",
        /** White button for dark surfaces */
        inverse: "bg-surface text-ink hover:bg-surface-subtle",
        whatsapp: "bg-whatsapp text-primary-foreground hover:bg-whatsapp-hover",
      },
      size: {
        default: "h-11 px-5",
        xs: "h-8 gap-1 rounded-lg px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 rounded-lg px-3 text-[13px] [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 px-6 text-[15px]",
        xl: "h-12 px-6 text-base sm:h-14 sm:px-8",
        icon: "size-11",
        "icon-xs": "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9 rounded-lg",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
