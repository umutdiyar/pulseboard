"use client";

import { Suspense } from "react";

import { CalendarRange, SearchX } from "lucide-react";

import { useRequireAuth } from "@/lib/auth/auth-guard";

import { useModalStore } from "@/store/modal-store";
import { useWorkspaceStore } from "@/store/workspace-store";

import { useQueryFilters } from "@/hooks/use-query-filters";

import { FilterBar } from "@/components/filters/filter-bar";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import { ClearFiltersButton } from "@/components/filters/clear-filters-button";

import { EmptyState } from "@/components/shared/empty-state";

import { SprintHeader } from "@/components/sprints/sprint-header";
import { SprintStats } from "@/components/sprints/sprint-stats";
import { SprintCard } from "@/components/sprints/sprint-card";

import { sprintStatusLabels } from "@/components/sprints/sprint-status-badge";

import { filterSprints } from "@/lib/selectors/sprint-list-selectors";

const filterKeys = ["q", "project", "status"] as const;

const statusOptions = [
  {
    label: sprintStatusLabels.planned,
    value: "planned",
  },
  {
    label: sprintStatusLabels.active,
    value: "active",
  },
  {
    label: sprintStatusLabels.completed,
    value: "completed",
  },
];

function SprintsLoading() {
  return (
    <div role="status" className="flex min-h-72 items-center justify-center">
      <p className="text-sm text-slate-500">Sprintler yükleniyor...</p>
    </div>
  );
}

export default function SprintsPage() {
  return (
    <Suspense fallback={<SprintsLoading />}>
      <SprintsPageContent />
    </Suspense>
  );
}

function SprintsPageContent() {
  const { canRenderProtected } = useRequireAuth("/login");

  const openModal = useModalStore((state) => state.openModal);

  const sprints = useWorkspaceStore((state) => state.sprints);

  const projects = useWorkspaceStore((state) => state.projects);

  const tasks = useWorkspaceStore((state) => state.tasks);

  const { getFilter, setFilter, clearFilters, hasFilters } =
    useQueryFilters(filterKeys);

  const search = getFilter("q");
  const projectId = getFilter("project");
  const status = getFilter("status");

  const filteredSprints = filterSprints(sprints, projects, {
    search,
    projectId,
    status,
  });

  const projectOptions = projects.map((project) => ({
    label: project.name,
    value: project.id,
  }));

  const projectNames = new Map(
    projects.map((project) => [project.id, project.name]),
  );

  if (!canRenderProtected) {
    return <SprintsLoading />;
  }

  return (
    <div className="space-y-8">
      <SprintHeader onCreateSprint={() => openModal("sprint")} />

      <SprintStats sprints={sprints} />

      <FilterBar>
        <SearchFilter
          value={search}
          onChange={(value) => setFilter("q", value)}
          placeholder="Sprintlerde ara..."
        />

        <SelectFilter
          value={projectId}
          onChange={(value) => setFilter("project", value)}
          placeholder="Tüm projeler"
          options={projectOptions}
        />

        <SelectFilter
          value={status}
          onChange={(value) => setFilter("status", value)}
          placeholder="Tüm durumlar"
          options={statusOptions}
        />

        <ClearFiltersButton visible={hasFilters()} onClear={clearFilters} />
      </FilterBar>

      <section aria-label="Sprint listesi" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-slate-950">
            Sprintler
          </h2>

          <p className="text-sm text-slate-500">
            {filteredSprints.length} sprint gösteriliyor
          </p>
        </div>

        {sprints.length === 0 ? (
          <EmptyState
            icon={CalendarRange}
            title="Henüz sprint oluşturulmadı"
            description="İlk sprintini oluşturmak için Yeni Sprint butonunu kullan. Bir proje seç, sprint hedefini belirle ve çalışma tarihlerini planla."
          />
        ) : filteredSprints.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="Sprint bulunamadı"
            description="Arama kriterlerine uygun sprint bulunamadı. Filtreleri değiştirerek tekrar deneyin."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredSprints.map((sprint, index) => (
              <SprintCard
                key={sprint.id}
                sprint={sprint}
                projectName={
                  projectNames.get(sprint.projectId) ?? "Bilinmeyen proje"
                }
                tasks={tasks}
                index={index}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
