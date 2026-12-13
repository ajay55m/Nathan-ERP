import { cn } from "cn"

/** Loading placeholder. Pulses gently; static when reduced motion is on. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("animate-pulse rounded-xl bg-surface-subtle", className)}
      {...props}
    />
  )
}

export { Skeleton }
