import { Badge } from "@/components/ui/badge";

import type { SprintStatus } from "@/types/sprint";

export const sprintStatusLabels: Record<SprintStatus, string> = {
  planned: "Planlandı",
  active: "Aktif",
  completed: "Tamamlandı",
};

const statusClasses: Record<SprintStatus, string> = {
  planned: "border-indigo-100 bg-indigo-50 text-indigo-700 hover:bg-indigo-50",

  active:
    "border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-50",

  completed: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100",
};

type SprintStatusBadgeProps = {
  status: SprintStatus;
};

export function SprintStatusBadge({ status }: SprintStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={`rounded-full px-3 py-1 font-medium ${statusClasses[status]}`}
    >
      {sprintStatusLabels[status]}
    </Badge>
  );
}
