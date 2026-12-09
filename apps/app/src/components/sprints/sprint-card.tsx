"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  Target,
} from "lucide-react";

import type { Sprint } from "@/types/sprint";
import type { Task } from "@/types/workspace";

import {
  getSprintProgress,
  getSprintDisplayProgress,
} from "@/lib/selectors/sprint-selectors";
import { isValidDateOnly } from "@/lib/sprints/sprint-rules";

import { SprintStatusBadge } from "./sprint-status-badge";
import { Button } from "@/components/ui/button";
import { SprintLifecycleActions } from "./sprint-lifecycle-actions";

type SprintCardProps = {
  sprint: Sprint;
  projectName: string;
  tasks: Task[];
  index: number;
};

function formatSprintDate(value: string): string {
  if (!isValidDateOnly(value)) {
    return "Geçersiz tarih";
  }

  return new Intl.DateTimeFormat("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00.000Z`));
}

export function SprintCard({
  sprint,
  projectName,
  tasks,
  index,
}: SprintCardProps) {
  const displayProgress = getSprintDisplayProgress(sprint, tasks);
  const progress = displayProgress ?? getSprintProgress(tasks, sprint.id);

  const isCompleted = sprint.status === "completed";
  const backlogHref = `/backlog?${new URLSearchParams({
    project: sprint.projectId,
    sprint: sprint.id,
  }).toString()}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.3),
      }}
      className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500">
          <FolderKanban size={15} className="shrink-0" />

          <span className="truncate" title={projectName}>
            {projectName}
          </span>
        </div>

        <SprintStatusBadge status={sprint.status} />
      </div>

      <h3 className="mt-4 break-words text-lg font-semibold tracking-tight text-slate-950">
        {sprint.name}
      </h3>

      <div className="mt-3 flex items-start gap-2">
        <Target size={15} className="mt-0.5 shrink-0 text-slate-400" />

        <p className="min-h-12 break-words text-sm leading-6 text-slate-500">
          {sprint.goal || "Bu sprint için henüz hedef belirlenmedi."}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
        <CalendarDays size={16} className="shrink-0 text-slate-500" />

        <span>
          {formatSprintDate(sprint.startDate)}
          {" – "}
          {formatSprintDate(sprint.endDate)}
        </span>
      </div>

      <div className="mt-auto pt-6">
        {!displayProgress ? (
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-600">
              Sprint tamamlandı
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Bu sprint için tarihsel ilerleme kaydı bulunmuyor.{" "}
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span>Sprint ilerlemesi</span>

              <span className="font-semibold text-slate-700">
                %{progress.progress}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label={`${sprint.name} ilerlemesi`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.progress}
              className="h-2 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-300"
                style={{
                  width: `${progress.progress}%`,
                }}
              />
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ListTodo size={14} />

              {isCompleted && !displayProgress
                ? "Kayıtlı görev"
                : "Toplam görev"}
            </div>

            <p className="mt-1 text-lg font-semibold text-slate-950">
              {progress.total}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 p-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <CheckCircle2 size={14} />
              Tamamlanan
            </div>

            <p className="mt-1 text-lg font-semibold text-slate-950">
              {progress.completed}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <Button asChild variant="outline" className="w-full rounded-xl">
            <Link href={`/sprints/${encodeURIComponent(sprint.id)}`}>
              {sprint.status === "active"
                ? "Sprint Board"
                : sprint.status === "completed"
                  ? "Sprint geçmişi"
                  : "Sprint detayları"}

              <ArrowRight size={16} />
            </Link>
          </Button>

          <Button asChild variant="outline" className="w-full rounded-xl">
            <Link href={backlogHref}>
              {isCompleted ? "Sprint kapsamını görüntüle" : "Backlog'u yönet"}
            </Link>
          </Button>

          <SprintLifecycleActions sprintId={sprint.id} />
        </div>
      </div>
    </motion.article>
  );
}
