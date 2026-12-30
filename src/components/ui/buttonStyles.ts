const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2 text-base font-semibold";

export const buttonStyles = {
  accent: `${base} bg-accent text-on-accent hover:brightness-95`,
  primary: `${base} bg-primary text-on-primary hover:opacity-90`,
  outline: `${base} border border-border bg-surface text-text hover:bg-surface-muted`,
} as const;
