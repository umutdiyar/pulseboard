"use client";

import { Suspense } from "react";

import Link from "next/link";

import {
  CalendarRange,
  CheckCircle2,
  FolderKanban,
  Layers,
  ListTodo,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { useRequireAuth } from "@/lib/auth/auth-guard";

import { useWorkspaceStore } from "@/store/workspace-store";
import { useModalStore } from "@/store/modal-store";

import { useQueryFilters } from "@/hooks/use-query-filters";

import { FilterBar } from "@/components/filters/filter-bar";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import { ClearFiltersButton } from "@/components/filters/clear-filters-button";

import { EmptyState } from "@/components/shared/empty-state";

import { BacklogHeader } from "@/components/backlog/backlog-header";
import { BacklogTaskList } from "@/components/backlog/backlog-task-list";

import {
  SprintStatusBadge,
  sprintStatusLabels,
} from "@/components/sprints/sprint-status-badge";

import {
  filterBacklogTasks,
  getBacklogSprints,
  getBacklogStats,
  getBacklogTaskGroups,
  getSelectedBacklogSprint,
} from "@/lib/selectors/backlog-selectors";

const filterKeys = ["q", "priority"] as const;

const priorityOptions = [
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
];

function BacklogLoading() {
  return (
    <div role="status" className="flex min-h-72 items-center justify-center">
      <p className="text-sm text-slate-500">Backlog yükleniyor...</p>
    </div>
  );
}

export default function BacklogPage() {
  return (
    <Suspense fallback={<BacklogLoading />}>
      <BacklogPageContent />
    </Suspense>
  );
}

function BacklogPageContent() {
  const { canRenderProtected } = useRequireAuth("/login");

  const projects = useWorkspaceStore((state) => state.projects);

  const tasks = useWorkspaceStore((state) => state.tasks);

  const sprints = useWorkspaceStore((state) => state.sprints);

  const assignTaskToSprint = useWorkspaceStore(
    (state) => state.assignTaskToSprint,
  );

  const removeTaskFromSprint = useWorkspaceStore(
    (state) => state.removeTaskFromSprint,
  );

  const openModal = useModalStore((state) => state.openModal);

  const { getFilter, setFilter, setFilters, clearFilters, hasFilters } =
    useQueryFilters(filterKeys);

  const requestedProjectId = getFilter("project");

  const requestedSprintId = getFilter("sprint");

  const search = getFilter("q");

  const priority = getFilter("priority");

  const selectedProject = projects.find(
    (project) => project.id === requestedProjectId,
  );

  const projectId = selectedProject?.id ?? "";

  const projectSprints = getBacklogSprints(sprints, projectId);

  const selectedSprint = getSelectedBacklogSprint(
    projectSprints,
    projectId,
    requestedSprintId,
  );

  const selectedSprintId = selectedSprint?.id ?? "";

  const { backlogTasks, sprintTasks } = getBacklogTaskGroups(
    tasks,
    projectId,
    selectedSprint,
  );

  const filteredBacklogTasks = filterBacklogTasks(backlogTasks, {
    search,
    priority,
  });

  const filteredSprintTasks = filterBacklogTasks(sprintTasks, {
    search,
    priority,
  });

  const stats = getBacklogStats(backlogTasks, sprintTasks);

  const isCompletedSprint = selectedSprint?.status === "completed";

  const canAssign = !!selectedSprint && !isCompletedSprint;

  const canRemove = !!selectedSprint && !isCompletedSprint;

  const projectOptions = projects.map((project) => ({
    label: project.name,
    value: project.id,
  }));

  const sprintOptions = projectSprints.map((sprint) => ({
    label: `${sprint.name} · ${sprintStatusLabels[sprint.status]}`,
    value: sprint.id,
  }));

  function handleProjectChange(value: string) {
    setFilters({
      project: value,
      sprint: "",
    });
  }

  function handleSprintChange(value: string) {
    setFilter("sprint", value);
  }

  function handleAssignTask(taskId: string) {
    if (!selectedSprint || !canAssign) {
      toast.error("Görev atanabilecek bir sprint seçmelisiniz.");

      return;
    }

    try {
      assignTaskToSprint(taskId, selectedSprint.id);

      toast.success("Görev sprint'e eklendi", {
        description: selectedSprint.name,
      });
    } catch (error) {
      toast.error("Görev atanamadı", {
        description:
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu.",
      });
    }
  }

  function handleRemoveTask(taskId: string) {
    if (!selectedSprint || !canRemove) {
      toast.error("Bu sprint üzerinde değişiklik yapılamaz.");

      return;
    }

    const task = useWorkspaceStore
      .getState()
      .tasks.find((item) => item.id === taskId);

    if (!task || task.sprintId !== selectedSprint.id) {
      toast.error("Görev seçilen sprint içerisinde bulunamadı.");

      return;
    }

    try {
      removeTaskFromSprint(taskId);

      toast.success(
        task.status === "Done"
          ? "Görev sprint'ten çıkarıldı"
          : "Görev backlog'a döndürüldü",
        {
          description: task.title,
        },
      );
    } catch (error) {
      toast.error("Görev çıkarılamadı", {
        description:
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu.",
      });
    }
  }

  if (!canRenderProtected) {
    return <BacklogLoading />;
  }

  const statItems = [
    {
      label: "Backlog",
      value: stats.backlog,
      icon: Layers,
      iconClassName: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Sprint kapsamı",
      value: stats.assigned,
      icon: CalendarRange,
      iconClassName: "bg-sky-50 text-sky-600",
    },
    {
      label: "Tamamlanan",
      value: stats.completed,
      icon: CheckCircle2,
      iconClassName: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      <BacklogHeader onCreateTask={() => openModal("task")} />

      <section
        aria-label="Backlog çalışma alanı"
        className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Proje</p>

            <SelectFilter
              value={projectId}
              onChange={handleProjectChange}
              placeholder="Proje seçin"
              options={projectOptions}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Hedef Sprint</p>

            <SelectFilter
              value={selectedSprintId}
              onChange={handleSprintChange}
              placeholder="Sprint seçin"
              options={sprintOptions}
            />
          </div>
        </div>

        {selectedProject && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
            <FolderKanban size={16} />

            <span>{selectedProject.name}</span>

            {selectedSprint && (
              <>
                <span>/</span>

                <span className="font-medium text-slate-900">
                  {selectedSprint.name}
                </span>

                <SprintStatusBadge status={selectedSprint.status} />
              </>
            )}
          </div>
        )}
      </section>

      {!selectedProject ? (
        <EmptyState
          icon={FolderKanban}
          title={
            projects.length === 0
              ? "Henüz proje oluşturulmadı"
              : "Bir proje seçin"
          }
          description="Backlog görevlerini görüntülemek ve sprint kapsamını yönetmek için önce bir proje seçmelisiniz."
        />
      ) : (
        <>
          <section
            aria-label="Backlog istatistikleri"
            className="grid gap-4 sm:grid-cols-3"
          >
            {statItems.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.label}
                  className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-slate-500">
                      {item.label}
                    </p>

                    <div
                      className={`flex size-10 items-center justify-center rounded-xl ${item.iconClassName}`}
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

          {projectSprints.length === 0 && (
            <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-indigo-950">
                  Bu projeye ait sprint bulunmuyor.
                </p>

                <p className="mt-1 text-xs leading-5 text-indigo-700">
                  Görevleri planlamak için önce bu proje adına bir sprint
                  oluşturun.
                </p>
              </div>

              <Button
                variant="outline"
                className="rounded-xl bg-white"
                onClick={() => openModal("sprint")}
              >
                <CalendarRange size={16} />
                Yeni Sprint
              </Button>
            </div>
          )}

          {isCompletedSprint && (
            <div
              role="status"
              className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              Bu sprint tamamlanmıştır. Geçmiş görev kayıtları görüntülenebilir
              ancak sprint kapsamı değiştirilemez.
            </div>
          )}

          <FilterBar>
            <SearchFilter
              value={search}
              onChange={(value) => setFilter("q", value)}
              placeholder="Görevlerde ara..."
            />

            <SelectFilter
              value={priority}
              onChange={(value) => setFilter("priority", value)}
              placeholder="Tüm öncelikler"
              options={priorityOptions}
            />

            <ClearFiltersButton visible={hasFilters()} onClear={clearFilters} />
          </FilterBar>

          <div className="grid items-start gap-6 xl:grid-cols-2">
            <BacklogTaskList
              title="Project Backlog"
              description="Henüz bir sprint'e dahil edilmemiş, tamamlanmamış proje görevleri."
              tasks={filteredBacklogTasks}
              totalCount={backlogTasks.length}
              mode="backlog"
              emptyTitle="Backlog boş"
              emptyDescription="Bu projeye ait sprint'e atanabilecek görev bulunmuyor."
              disabled={!canAssign}
              disabledReason={
                isCompletedSprint
                  ? "Tamamlanan sprint değiştirilemez."
                  : "Önce hedef sprint seçin."
              }
              onTaskAction={handleAssignTask}
            />

            {selectedSprint ? (
              <BacklogTaskList
                title={selectedSprint.name}
                description="Seçilen sprint'in mevcut görev kapsamı."
                tasks={filteredSprintTasks}
                totalCount={sprintTasks.length}
                mode="sprint"
                emptyTitle="Sprint kapsamı boş"
                emptyDescription="Project Backlog içerisinden görev ekleyerek sprint kapsamını oluşturabilirsiniz."
                disabled={!canRemove}
                disabledReason="Tamamlanan sprint değiştirilemez."
                onTaskAction={handleRemoveTask}
              />
            ) : (
              <div className="space-y-4">
                <EmptyState
                  icon={ListTodo}
                  title="Bir sprint seçin"
                  description="Görev kapsamını görüntülemek için seçili projeye ait bir sprint belirleyin."
                />

                <Button asChild variant="outline" className="w-full rounded-xl">
                  <Link
                    href={`/sprints?${new URLSearchParams({
                      project: projectId,
                    }).toString()}`}
                  >
                    <CalendarRange size={16} />
                    Projenin sprintlerini görüntüle
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
