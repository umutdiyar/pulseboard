"use client";

import { ArrowLeft, ArrowRight, CalendarDays, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import type { Task } from "@/types/workspace";

const priorityLabels: Record<Task["priority"], string> = {
  Low: "Düşük",
  Medium: "Orta",
  High: "Yüksek",
};

const priorityClasses: Record<Task["priority"], string> = {
  Low: "border-slate-200 bg-slate-100 text-slate-600",

  Medium: "border-amber-100 bg-amber-50 text-amber-700",

  High: "border-rose-100 bg-rose-50 text-rose-700",
};

const statusLabels: Record<Task["status"], string> = {
  Todo: "Yapılacak",
  "In Progress": "Devam Ediyor",
  Review: "İncelemede",
  Done: "Tamamlandı",
};

const statusClasses: Record<Task["status"], string> = {
  Todo: "border-slate-200 bg-slate-100 text-slate-600",

  "In Progress": "border-indigo-100 bg-indigo-50 text-indigo-700",

  Review: "border-amber-100 bg-amber-50 text-amber-700",

  Done: "border-emerald-100 bg-emerald-50 text-emerald-700",
};

type BacklogTaskCardProps = {
  task: Task;

  mode: "backlog" | "sprint";

  disabled?: boolean;

  disabledReason?: string;

  onAction: (taskId: string) => void;
};

export function BacklogTaskCard({
  task,
  mode,
  disabled = false,
  disabledReason,
  onAction,
}: BacklogTaskCardProps) {
  const isBacklog = mode === "backlog";

  const ActionIcon = isBacklog ? ArrowRight : ArrowLeft;

  const actionLabel = isBacklog
    ? "Sprint'e ekle"
    : task.status === "Done"
      ? "Sprint'ten çıkar"
      : "Backlog'a döndür";

  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className={`rounded-full ${priorityClasses[task.priority]}`}
        >
          {priorityLabels[task.priority]}
        </Badge>

        <Badge
          variant="outline"
          className={`rounded-full ${statusClasses[task.status]}`}
        >
          {statusLabels[task.status]}
        </Badge>
      </div>

      <h3 className="mt-3 break-words text-sm font-semibold leading-6 text-slate-950">
        {task.title}
      </h3>

      {task.description && (
        <p className="mt-1 line-clamp-3 break-words text-xs leading-5 text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
        <div className="flex min-w-0 items-center gap-2">
          <UserRound size={14} className="shrink-0" />

          <span className="break-all">{task.assignee}</span>
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays size={14} />

          <span>{task.dueDate}</span>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <Button
          type="button"
          variant={isBacklog ? "default" : "outline"}
          className="w-full rounded-xl"
          disabled={disabled}
          aria-label={`${task.title}: ${actionLabel}`}
          onClick={() => onAction(task.id)}
        >
          {!isBacklog && <ActionIcon size={15} />}

          {actionLabel}

          {isBacklog && <ActionIcon size={15} />}
        </Button>

        {disabled && disabledReason && (
          <p className="mt-2 text-center text-xs leading-5 text-slate-400">
            {disabledReason}
          </p>
        )}
      </div>
    </article>
  );
}
