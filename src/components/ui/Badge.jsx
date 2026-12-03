import { cn } from "@/lib/utils";

/**
 * Reusable Badge Component with explicit semantic variants.
 */
export function Badge({
  children,
  variant = "neutral",
  size = "md",
  className,
  dot = false,
  ...props
}) {
  const variants = {
    neutral:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200/60 dark:border-slate-700",
    success:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-200/60 dark:border-emerald-800/60",
    danger:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border-rose-200/60 dark:border-rose-800/60",
    warning:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border-amber-200/60 dark:border-amber-800/60",
    info:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400 border-blue-200/60 dark:border-blue-800/60",
    brand:
      "bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 border-brand-200/60 dark:border-brand-800/60",
  };

  const dotColors = {
    neutral: "bg-slate-500",
    success: "bg-emerald-500",
    danger: "bg-rose-500",
    warning: "bg-amber-500",
    info: "bg-blue-500",
    brand: "bg-brand-500",
  };

  const sizes = {
    sm: "text-[11px] px-2 py-0.5 rounded-md",
    md: "text-xs px-2.5 py-1 rounded-lg",
    lg: "text-sm px-3 py-1.5 rounded-xl font-medium",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium border transition-colors",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot ? (
        <span
          className={cn("h-1.5 w-1.5 rounded-full shrink-0", dotColors[variant])}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
