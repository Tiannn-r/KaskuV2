"use client";

import { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";

const TabsContext = createContext(null);

export function useTabs() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tabs compound subcomponents must be rendered inside <Tabs>");
  }
  return context;
}

/**
 * Compound Tabs Component
 * Supports uncontrolled or controlled tab switching with clean child components.
 */
export function Tabs({ defaultValue, value, onValueChange, children, className }) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  const currentValue = value !== undefined ? value : activeTab;
  const changeTab = (tab) => {
    if (value === undefined) setActiveTab(tab);
    onValueChange?.(tab);
  };

  return (
    <TabsContext.Provider value={{ activeTab: currentValue, changeTab }}>
      <div className={cn("w-full space-y-4", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

Tabs.List = function TabsList({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "inline-flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/60 dark:border-slate-800 gap-1 overflow-x-auto max-w-full",
        className
      )}
      role="tablist"
      {...props}
    >
      {children}
    </div>
  );
};
Tabs.List.displayName = "Tabs.List";

Tabs.Trigger = function TabsTrigger({ value, children, className, icon: Icon, ...props }) {
  const { activeTab, changeTab } = useTabs();
  const isActive = activeTab === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => changeTab(value)}
      className={cn(
        "inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-150 select-none whitespace-nowrap",
        isActive
          ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm font-semibold"
          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/50",
        className
      )}
      {...props}
    >
      {Icon ? <Icon className="w-4 h-4 shrink-0" /> : null}
      {children}
    </button>
  );
};
Tabs.Trigger.displayName = "Tabs.Trigger";

Tabs.Content = function TabsContent({ value, children, className, ...props }) {
  const { activeTab } = useTabs();
  if (activeTab !== value) return null;

  return (
    <div
      role="tabpanel"
      className={cn("animate-in fade-in-50 duration-200 focus:outline-none", className)}
      {...props}
    >
      {children}
    </div>
  );
};
Tabs.Content.displayName = "Tabs.Content";
