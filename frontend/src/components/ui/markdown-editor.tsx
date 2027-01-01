import { cn } from "@/lib/cn";

export const fullMarkdownEditorConfig = {} as const;

export function MarkdownEditor({
  value,
  onChange,
  contentClassName,
  className,
  variant: _variant,
  config: _config,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  config?: unknown;
  variant?: string;
  contentClassName?: string;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      className={cn(
        "w-full resize-none bg-transparent font-mono text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground",
        contentClassName,
        className,
      )}
    />
  );
}
