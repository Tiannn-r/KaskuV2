import { cn } from "@/lib/utils";

/**
 * Compound DataTable Component
 * Provides clean semantic HTML table structure with responsive wrapper and styling.
 */
export function DataTable({ className, children, ...props }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="w-full overflow-x-auto">
        <table
          className={cn("w-full text-left text-sm text-slate-600 dark:text-slate-300", className)}
          {...props}
        >
          {children}
        </table>
      </div>
    </div>
  );
}

DataTable.Header = function DataTableHeader({ className, children, ...props }) {
  return (
    <thead
      className={cn(
        "border-b border-slate-200/80 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400",
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
};
DataTable.Header.displayName = "DataTable.Header";

DataTable.Head = function DataTableHead({ className, children, ...props }) {
  return (
    <th className={cn("px-4 py-3.5 whitespace-nowrap", className)} {...props}>
      {children}
    </th>
  );
};
DataTable.Head.displayName = "DataTable.Head";

DataTable.Body = function DataTableBody({ className, children, ...props }) {
  return (
    <tbody
      className={cn("divide-y divide-slate-100 dark:divide-slate-800/80", className)}
      {...props}
    >
      {children}
    </tbody>
  );
};
DataTable.Body.displayName = "DataTable.Body";

DataTable.Row = function DataTableRow({ className, children, hoverable = true, ...props }) {
  return (
    <tr
      className={cn(
        "transition-colors",
        hoverable ? "hover:bg-slate-50/80 dark:hover:bg-slate-800/40" : "",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
};
DataTable.Row.displayName = "DataTable.Row";

DataTable.Cell = function DataTableCell({ className, children, ...props }) {
  return (
    <td className={cn("px-4 py-3.5 align-middle", className)} {...props}>
      {children}
    </td>
  );
};
DataTable.Cell.displayName = "DataTable.Cell";

DataTable.Empty = function DataTableEmpty({ colSpan = 5, message = "Belum ada data tersedia", ...props }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-12 text-center text-sm text-slate-400 dark:text-slate-500"
        {...props}
      >
        <div className="flex flex-col items-center justify-center space-y-2">
          <p>{message}</p>
        </div>
      </td>
    </tr>
  );
};
DataTable.Empty.displayName = "DataTable.Empty";
