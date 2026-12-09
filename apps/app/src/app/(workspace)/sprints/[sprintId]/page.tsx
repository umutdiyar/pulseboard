"use client";

import { Suspense } from "react";

import Link from "next/link";

import { useParams } from "next/navigation";

import { ArrowLeft, CalendarRange, Layers } from "lucide-react";

import { Button } from "@/components/ui/button";

import { TaskBoard } from "@/components/tasks/task-board";

import { SprintStatusBadge } from "@/components/sprints/sprint-status-badge";

import { SprintLifecycleActions } from "@/components/sprints/sprint-lifecycle-actions";

import { EmptyState } from "@/components/shared/empty-state";

import { FilterBar } from "@/components/filters/filter-bar";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import { ClearFiltersButton } from "@/components/filters/clear-filters-button";

import { useQueryFilters } from "@/hooks/use-query-filters";

import { useRequireAuth } from "@/lib/auth/auth-guard";

import {
  getSprintTasks,
  getSprintDisplayProgress,
} from "@/lib/selectors/sprint-selectors";

import { filterTasks } from "@/lib/selectors/task-selectors";

import { useWorkspaceStore } from "@/store/workspace-store";

const filterKeys = ["q", "priority", "assignee"] as const;

function SprintBoardLoading() {
  return (
    <div className="flex min-h-72 items-center justify-center">
      <p className="text-sm text-slate-500">Sprint yükleniyor...</p>
    </div>
  );
}

export default function SprintBoardPage() {
  return (
    <Suspense fallback={<SprintBoardLoading />}>
      <SprintBoardContent />
    </Suspense>
  );
}

function SprintBoardContent() {
  const { canRenderProtected } = useRequireAuth("/login");

  const { sprintId } = useParams<{ sprintId: string }>();

  const sprint = useWorkspaceStore((state) =>
    state.sprints.find((item) => item.id === sprintId),
  );

  const projects = useWorkspaceStore((state) => state.projects);

  const tasks = useWorkspaceStore((state) => state.tasks);

  const { getFilter, setFilter, clearFilters, hasFilters } =
    useQueryFilters(filterKeys);

  const search = getFilter("q");
  const priority = getFilter("priority");
  const assignee = getFilter("assignee");

  if (!canRenderProtected) {
    return <SprintBoardLoading />;
  }

  if (!sprint) {
    return (
      <div className="space-y-4">
        <EmptyState
          icon={CalendarRange}
          title="Sprint bulunamadı"
          description="Aradığınız sprint mevcut değil."
        />

        <Button asChild variant="outline">
          <Link href="/sprints">
            <ArrowLeft size={16} />
            Sprintlere dön
          </Link>
        </Button>
      </div>
    );
  }

  const project = projects.find((item) => item.id === sprint.projectId);

  const sprintTasks = getSprintTasks(tasks, sprint.id).filter(
    (task) => task.projectId === sprint.projectId,
  );

  const progress = getSprintDisplayProgress(sprint, tasks);

  const filteredTasks = filterTasks(sprintTasks, {
    search,
    priority,
    assignee,
  });

  const readOnly = sprint.status !== "active";

  const backlogHref = `/backlog?${new URLSearchParams({
    project: sprint.projectId,
    sprint: sprint.id,
  }).toString()}`;

  const assignees = [
    ...new Set(sprintTasks.map((task) => task.assignee).filter(Boolean)),
  ];

  return (
    <div className="space-y-8">
      <Button asChild variant="outline">
        <Link href="/sprints">
          <ArrowLeft size={16} />
          Sprintler
        </Link>
      </Button>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-500">
                {project?.name ?? "Proje bulunamadı"}
              </span>

              <SprintStatusBadge status={sprint.status} />
            </div>

            <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight text-slate-950">
              {sprint.name}
            </h1>

            <p className="mt-2 break-words text-sm leading-6 text-slate-500">
              {sprint.goal || "Sprint hedefi belirlenmedi."}
            </p>

            <p className="mt-3 text-xs text-slate-500">
              {sprint.startDate} – {sprint.endDate}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 lg:w-56">
            <Button asChild variant="outline" className="rounded-xl">
              <Link href={backlogHref}>
                <Layers size={16} />

                {sprint.status === "completed"
                  ? "Kapsamı görüntüle"
                  : "Backlog'u yönet"}
              </Link>
            </Button>

            <SprintLifecycleActions sprintId={sprint.id} />
          </div>
        </div>

        {progress ? (
          <div className="mt-8">
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-slate-500">Sprint ilerlemesi</span>

              <strong>%{progress.progress}</strong>
            </div>

            <div
              role="progressbar"
              aria-label="Sprint ilerlemesi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.progress}
              className="h-2 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 transition-all"
                style={{
                  width: `${progress.progress}%`,
                }}
              />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Toplam görev",
                  value: progress.total,
                },
                {
                  label: "Tamamlanan",
                  value: progress.completed,
                },
                {
                  label:
                    sprint.status === "completed"
                      ? "Backlog'a dönen"
                      : "Kalan görev",
                  value: progress.remaining,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">{item.label}</p>

                  <p className="mt-2 text-2xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">
            Bu eski sprint için tarihsel ilerleme kaydı bulunmuyor.
          </p>
        )}
      </section>

      {readOnly && (
        <div
          role="status"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          {sprint.status === "planned"
            ? "Sprint henüz başlatılmadı. Görev kapsamını backlog üzerinden düzenleyebilirsiniz."
            : "Sprint tamamlandı. Bu pano salt okunur durumdadır."}
        </div>
      )}

      <FilterBar>
        <SearchFilter
          value={search}
          onChange={(value) => setFilter("q", value)}
          placeholder="Sprint görevlerinde ara..."
        />

        <SelectFilter
          value={priority}
          onChange={(value) => setFilter("priority", value)}
          placeholder="Tüm öncelikler"
          options={[
            {
              label: "Düşük",
              value: "Low",
            },
            {
              label: "Orta",
              value: "Medium",
            },
            {
              label: "Yüksek",
              value: "High",
            },
          ]}
        />

        <SelectFilter
          value={assignee}
          onChange={(value) => setFilter("assignee", value)}
          placeholder="Tüm üyeler"
          options={assignees.map((name) => ({
            label: name,
            value: name,
          }))}
        />

        <ClearFiltersButton visible={hasFilters()} onClear={clearFilters} />
      </FilterBar>

      {sprintTasks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Sprint kapsamı boş"
          description={
            sprint.status === "completed"
              ? "Bu sprint içerisinde kayıtlı görev bulunmuyor."
              : "Backlog üzerinden sprint'e görev ekleyebilirsiniz."
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Görev bulunamadı"
          description="Arama ve filtre kriterlerini değiştirerek tekrar deneyin."
        />
      ) : (
        <TaskBoard
          tasks={filteredTasks}
          sprintId={sprint.id}
          readOnly={readOnly}
        />
      )}
    </div>
  );
}
