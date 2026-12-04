import { CalendarRange, Clock3, PlayCircle, CheckCircle2 } from "lucide-react";

import type { Sprint } from "@/types/sprint";

import { getSprintStats } from "@/lib/selectors/sprint-list-selectors";

type SprintStatsProps = {
  sprints: Sprint[];
};

export function SprintStats({ sprints }: SprintStatsProps) {
  const stats = getSprintStats(sprints);

  const items = [
    {
      label: "Toplam Sprint",
      value: stats.total,
      icon: CalendarRange,
      iconClassName: "bg-slate-100 text-slate-700",
    },
    {
      label: "Planlanan",
      value: stats.planned,
      icon: Clock3,
      iconClassName: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Aktif",
      value: stats.active,
      icon: PlayCircle,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Tamamlanan",
      value: stats.completed,
      icon: CheckCircle2,
      iconClassName: "bg-sky-50 text-sky-600",
    },
  ];

  return (
    <section
      aria-label="Sprint istatistikleri"
      className="grid grid-cols-2 gap-4 xl:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <article
            key={item.label}
            className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                {item.label}
              </p>

              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.iconClassName}`}
              >
                <Icon size={18} />
              </div>
            </div>

            <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
              {item.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}
