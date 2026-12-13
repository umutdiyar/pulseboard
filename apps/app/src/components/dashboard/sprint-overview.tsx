"use client";

import { useState } from "react";
import Link from "next/link";

import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SelectFilter } from "@/components/filters/select-filter";
import { SprintStatusBadge } from "@/components/sprints/sprint-status-badge";
import { useWorkspaceStore } from "@/store/workspace-store";
import { getSprintDisplayProgress } from "@/lib/selectors/sprint-selectors";
import {
  getDashboardActiveSprints,
  getDashboardSelectedSprint,
  getLatestCompletedSprint,
  getSprintStatusDistribution,
} from "@/lib/selectors/dashboard-sprint-selectors";
import type { TaskStatus } from "@/types/workspace";

const statusItems: {
  status: TaskStatus;
  label: string;
  color: string;
}[] = [
  {
    status: "Todo",
    label: "Yapılacak",
    color: "bg-slate-400",
  },
  {
    status: "In Progress",
    label: "Devam Ediyor",
    color: "bg-indigo-500",
  },
  {
    status: "Review",
    label: "İncelemede",
    color: "bg-amber-500",
  },
  {
    status: "Done",
    label: "Tamamlandı",
    color: "bg-emerald-500",
  },
];

export function SprintOverview() {
  const [selectedSprintId, setSelectedSprintId] = useState("");

  const sprints = useWorkspaceStore((state) => state.sprints);

  const projects = useWorkspaceStore((state) => state.projects);

  const tasks = useWorkspaceStore((state) => state.tasks);

  const activeSprints = getDashboardActiveSprints(sprints);

  const selectedSprint = getDashboardSelectedSprint(sprints, selectedSprintId);

  const latestCompletedSprint = getLatestCompletedSprint(sprints);

  const progress = selectedSprint
    ? getSprintDisplayProgress(selectedSprint, tasks)
    : null;

  const completedProgress = latestCompletedSprint
    ? getSprintDisplayProgress(latestCompletedSprint, tasks)
    : null;

  const distribution = selectedSprint
    ? getSprintStatusDistribution(tasks, selectedSprint.id)
    : null;

  function getProjectName(projectId: string) {
    return (
      projects.find((project) => project.id === projectId)?.name ??
      "Proje bulunamadı"
    );
  }

  const sprintOptions = activeSprints.map((sprint) => ({
    label: `${getProjectName(sprint.projectId)} — ${sprint.name}`,
    value: sprint.id,
  }));

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.15 }}
      className="min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Sprint Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Aktif sprintlerini ve görev ilerlemesini takip et.
          </p>
        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <CalendarRange size={19} />
        </div>
      </div>

      {selectedSprint && progress && distribution ? (
        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">Aktif Sprint</p>

            <SelectFilter
              value={selectedSprint.id}
              onChange={setSelectedSprintId}
              placeholder="Sprint seçin"
              options={sprintOptions}
            />
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                <FolderKanban size={15} className="shrink-0" />

                <span className="break-words">
                  {getProjectName(selectedSprint.projectId)}
                </span>
              </div>

              <SprintStatusBadge status={selectedSprint.status} />
            </div>

            <h3 className="mt-3 break-words text-lg font-semibold text-slate-950">
              {selectedSprint.name}
            </h3>

            {selectedSprint.goal && (
              <div className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-500">
                <Target size={15} className="mt-0.5 shrink-0" />

                <span className="break-words">{selectedSprint.goal}</span>
              </div>
            )}

            <p className="mt-3 text-xs text-slate-500">
              {selectedSprint.startDate}
              {" – "}
              {selectedSprint.endDate}
            </p>
          </div>

          <div>
            <div className="mb-2 flex justify-between gap-3 text-sm">
              <span className="text-slate-500">Sprint ilerlemesi</span>

              <strong className="text-slate-950">%{progress.progress}</strong>
            </div>

            <div
              role="progressbar"
              aria-label="Aktif sprint ilerlemesi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.progress}
              className="h-3 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all duration-300"
                style={{
                  width: `${progress.progress}%`,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              {
                label: "Toplam",
                value: progress.total,
              },
              {
                label: "Tamamlanan",
                value: progress.completed,
              },
              {
                label: "Kalan",
                value: progress.remaining,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-2xl bg-slate-50 p-3"
              >
                <p className="break-words text-xs text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-xl font-semibold text-slate-950">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ListTodo size={16} />
              Görev dağılımı
            </h3>

            {statusItems.map((item) => {
              const count = distribution[item.status];

              const percentage = progress.total
                ? (count / progress.total) * 100
                : 0;

              return (
                <div key={item.status} className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{item.label}</span>
                    <span>{count}</span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${item.color}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Button asChild className="w-full rounded-xl">
            <Link href={`/sprints/${encodeURIComponent(selectedSprint.id)}`}>
              Sprint Board&apos;u aç
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
            <CalendarRange size={22} />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-950">
            Aktif sprint bulunmuyor
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-6 text-slate-500">
            Sprintler sayfasından bir çalışma dönemi oluşturabilir veya
            planlanan bir sprinti başlatabilirsin.
          </p>

          <Button
            asChild
            variant="outline"
            className="mt-5 rounded-xl bg-white"
          >
            <Link href="/sprints">
              Sprintleri görüntüle
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      )}

      {latestCompletedSprint && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <CheckCircle2 size={17} className="text-emerald-600" />
            Son tamamlanan sprint
          </div>

          <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words text-xs text-slate-500">
                  {getProjectName(latestCompletedSprint.projectId)}
                </p>

                <h3 className="mt-1 break-words text-sm font-semibold text-slate-950">
                  {latestCompletedSprint.name}
                </h3>
              </div>

              {completedProgress && (
                <span className="shrink-0 text-lg font-semibold text-emerald-700">
                  %{completedProgress.progress}
                </span>
              )}
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              {completedProgress
                ? `${completedProgress.completed}/${completedProgress.total} görev tamamlandı. ${completedProgress.remaining} görev backlog'a döndü.`
                : "Tarihsel ilerleme kaydı bulunmuyor."}
            </p>

            <Button
              asChild
              variant="outline"
              className="mt-4 w-full rounded-xl bg-white"
            >
              <Link
                href={`/sprints/${encodeURIComponent(
                  latestCompletedSprint.id,
                )}`}
              >
                Sprint geçmişi
                <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </motion.section>
  );
}
