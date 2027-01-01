import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

type AccordionCtx = {
  open: Set<string>;
  toggle: (value: string) => void;
};

const AccordionContext = React.createContext<AccordionCtx>({
  open: new Set(),
  toggle: () => {},
});

const ItemContext = React.createContext<{ value: string }>({ value: "" });

export function Accordion({
  type = "single",
  defaultValue,
  className,
  children,
}: {
  type?: "single" | "multiple";
  collapsible?: boolean;
  defaultValue?: string | string[];
  className?: string;
  children: React.ReactNode;
}) {
  const initial = React.useMemo(() => {
    if (!defaultValue) return new Set<string>();
    return new Set(Array.isArray(defaultValue) ? defaultValue : [defaultValue]);
  }, [defaultValue]);
  const [open, setOpen] = React.useState<Set<string>>(initial);

  const toggle = React.useCallback(
    (value: string) => {
      setOpen((prev) => {
        const next = new Set(type === "multiple" ? prev : []);
        if (prev.has(value)) next.delete(value);
        else next.add(value);
        return next;
      });
    },
    [type],
  );

  return (
    <AccordionContext.Provider value={{ open, toggle }}>
      <div className={cn("divide-y divide-border", className)}>{children}</div>
    </AccordionContext.Provider>
  );
}

export function AccordionItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <ItemContext.Provider value={{ value }}>
      <div className={cn("py-1", className)}>{children}</div>
    </ItemContext.Provider>
  );
}

export function AccordionTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { open, toggle } = React.useContext(AccordionContext);
  const { value } = React.useContext(ItemContext);
  const isOpen = open.has(value);
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => toggle(value)}
      className={cn(
        "flex w-full items-center justify-between py-3 text-left text-sm font-medium transition-colors hover:text-foreground",
        className,
      )}
    >
      <span>{children}</span>
      <ChevronDown
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
          isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

export function AccordionContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = React.useContext(AccordionContext);
  const { value } = React.useContext(ItemContext);
  if (!open.has(value)) return null;
  return <div className={cn("pb-3 text-sm", className)}>{children}</div>;
}
