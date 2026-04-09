import type { ReactNode } from "react";

const variants: Record<string, string> = {
  default: "bg-surface-elevated text-foreground border-border",
  accent: "bg-accent-muted/30 text-accent border-accent/40",
  danger: "bg-danger/15 text-danger border-danger/30",
  muted: "bg-surface-elevated text-muted border-border",
};

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: keyof typeof variants;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
