import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Compound Card Component
 * Uses composition over prop drilling for flexible card layouts.
 */
export const Card = forwardRef(function Card({ className, children, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white text-slate-900 shadow-card transition-shadow dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});
Card.displayName = "Card";

Card.Header = function CardHeader({ className, children, ...props }) {
  return (
    <div
      className={cn("flex flex-col space-y-1.5 p-6 pb-4", className)}
      {...props}
    >
      {children}
    </div>
  );
};
Card.Header.displayName = "Card.Header";

Card.Title = function CardTitle({ className, children, ...props }) {
  return (
    <h3
      className={cn(
        "font-semibold text-lg leading-none tracking-tight text-slate-900 dark:text-slate-100",
        className
      )}
      {...props}
    >
      {children}
    </h3>
  );
};
Card.Title.displayName = "Card.Title";

Card.Description = function CardDescription({ className, children, ...props }) {
  return (
    <p
      className={cn("text-xs text-slate-500 dark:text-slate-400 mt-1", className)}
      {...props}
    >
      {children}
    </p>
  );
};
Card.Description.displayName = "Card.Description";

Card.Content = function CardContent({ className, children, ...props }) {
  return (
    <div className={cn("p-6 pt-0", className)} {...props}>
      {children}
    </div>
  );
};
Card.Content.displayName = "Card.Content";

Card.Footer = function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn("flex items-center p-6 pt-0 border-t border-slate-100 dark:border-slate-800/80 mt-4", className)}
      {...props}
    >
      {children}
    </div>
  );
};
Card.Footer.displayName = "Card.Footer";
