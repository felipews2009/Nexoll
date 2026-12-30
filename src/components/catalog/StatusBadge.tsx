import { statusLabels, type Status } from "~/domain/catalog/labels";

const styles: Record<Status, string> = {
  aberto: "bg-primary text-on-primary",
  em_breve: "bg-accent text-on-accent",
  a_confirmar: "bg-surface-muted text-text",
  encerrado: "border border-border text-text-muted",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${styles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
