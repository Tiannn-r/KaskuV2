import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Reusable Form Input Component with label and error handling
 */
export const Input = forwardRef(function Input(
  {
    className,
    type = "text",
    label,
    error,
    helperText,
    icon: Icon,
    id,
    disabled = false,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      ) : null}

      <div className="relative rounded-xl">
        {Icon ? (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
            <Icon className="h-4 w-4" />
          </div>
        ) : null}

        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          className={cn(
            "flex h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900 dark:text-slate-100",
            Icon ? "pl-10" : "",
            error
              ? "border-rose-500 focus:border-rose-500 focus:ring-rose-400 dark:border-rose-500"
              : "border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700",
            className
          )}
          {...props}
        />
      </div>

      {error ? (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in">
          {error}
        </p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
});

Input.displayName = "Input";
