import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Comfortable, touch-friendly input sizing used across all forms. */
export const fieldClass = "h-11 rounded-lg bg-white px-3 text-[15px] md:text-sm";

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-[13px] font-semibold text-slate-700">
        {label}
        {required && <span className="text-brand-orange">*</span>}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
