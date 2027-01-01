import * as React from "react";
import { cn } from "@/lib/cn";

type ToggleGroupCtx = { value: string; onValueChange: (v: string) => void };
const ToggleGroupContext = React.createContext<ToggleGroupCtx>({
  value: "",
  onValueChange: () => {},
});

export function ToggleGroup({
  value = "",
  onValueChange,
  className,
  children,
}: {
  type?: "single";
  variant?: "default" | "outline";
  size?: "sm" | "default" | "lg";
  value?: string;
  onValueChange?: (v: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <ToggleGroupContext.Provider
      value={{ value, onValueChange: onValueChange ?? (() => {}) }}
    >
      <div
        role="group"
        className={cn(
          "inline-flex items-center rounded-md border border-border bg-card p-0.5",
          className,
        )}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

export function ToggleGroupItem({
  value,
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const ctx = React.useContext(ToggleGroupContext);
  const active = ctx.value === value;
  return (
    <button
      type="button"
      aria-pressed={active}
      data-state={active ? "on" : "off"}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-sm px-3 text-sm font-medium transition-colors",
        active
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
