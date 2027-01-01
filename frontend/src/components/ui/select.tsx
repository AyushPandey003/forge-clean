import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type SelectCtx = {
  value: string;
  onValueChange: (v: string) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  labels: Map<string, React.ReactNode>;
  registerLabel: (v: string, label: React.ReactNode) => void;
};

const SelectContext = React.createContext<SelectCtx>({
  value: "",
  onValueChange: () => {},
  open: false,
  setOpen: () => {},
  labels: new Map(),
  registerLabel: () => {},
});

export function Select({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  children,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [labels, setLabels] = React.useState<Map<string, React.ReactNode>>(
    () => new Map(),
  );
  const ref = React.useRef<HTMLDivElement>(null);
  const value = controlledValue ?? inner;

  const handleChange = React.useCallback(
    (v: string) => {
      if (controlledValue === undefined) setInner(v);
      onValueChange?.(v);
      setOpen(false);
    },
    [controlledValue, onValueChange],
  );

  const registerLabel = React.useCallback((v: string, label: React.ReactNode) => {
    setLabels((prev) => {
      if (prev.get(v) === label) return prev;
      const next = new Map(prev);
      next.set(v, label);
      return next;
    });
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <SelectContext.Provider
      value={{ value, onValueChange: handleChange, open, setOpen, labels, registerLabel }}
    >
      <div ref={ref} className="relative">
        {children}
      </div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { open, setOpen } = React.useContext(SelectContext);
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={cn(
        "flex h-9 w-full items-center justify-between gap-2 rounded-sm border border-border bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value, labels } = React.useContext(SelectContext);
  if (!value) return <span className="text-muted-foreground">{placeholder}</span>;
  return <>{labels.get(value) ?? value}</>;
}

export function SelectContent({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  const { open } = React.useContext(SelectContext);
  return (
    <div
      className={cn(
        open
          ? "absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
          : "hidden",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SelectItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { value: selected, onValueChange, registerLabel } =
    React.useContext(SelectContext);
  React.useEffect(() => {
    registerLabel(value, children);
  }, [value, children, registerLabel]);
  const active = selected === value;
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      onClick={() => onValueChange(value)}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-muted",
        active && "bg-muted font-medium",
        className,
      )}
    >
      <span className="truncate">{children}</span>
      {active && <Check className="size-3.5 shrink-0" />}
    </button>
  );
}
