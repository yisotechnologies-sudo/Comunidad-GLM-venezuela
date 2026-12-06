import type { ProjectStatus } from "@/lib/db/schema";

const STATUS_META: Record<ProjectStatus, { className: string; icon: string; label: string }> = {
  pending: { className: "glm-status glm-status-pending", icon: "bi-hourglass-split", label: "En revisión" },
  approved: { className: "glm-status glm-status-approved", icon: "bi-check-circle-fill", label: "Aprobado" },
  rejected: { className: "glm-status glm-status-rejected", icon: "bi-x-circle-fill", label: "Rechazado" },
};

export function statusLabel(status: ProjectStatus): string {
  return STATUS_META[status].label;
}

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className={meta.className}>
      <i className={`bi ${meta.icon} me-1`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
