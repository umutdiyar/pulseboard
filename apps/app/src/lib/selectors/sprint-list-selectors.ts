import type { Sprint } from "@/types/sprint";
import type { Project } from "@/types/workspace";

type SprintFilters = {
  search: string;
  projectId: string;
  status: string;
};

function normalizeSearch(value: string): string {
  return value.trim().toLocaleLowerCase("tr-TR");
}

export function filterSprints(
  sprints: Sprint[],
  projects: Project[],
  filters: SprintFilters,
): Sprint[] {
  const search = normalizeSearch(filters.search);

  const projectNames = new Map(
    projects.map((project) => [project.id, project.name]),
  );

  return sprints.filter((sprint) => {
    const projectName = projectNames.get(sprint.projectId) ?? "";

    const matchesSearch =
      !search ||
      [sprint.name, sprint.goal, projectName].some((value) =>
        normalizeSearch(value).includes(search),
      );

    const matchesProject =
      !filters.projectId ||
      filters.projectId === "all" ||
      sprint.projectId === filters.projectId;

    const matchesStatus =
      !filters.status ||
      filters.status === "all" ||
      sprint.status === filters.status;

    return matchesSearch && matchesProject && matchesStatus;
  });
}

export function getSprintStats(sprints: Sprint[]) {
  return {
    total: sprints.length,

    planned: sprints.filter((sprint) => sprint.status === "planned").length,

    active: sprints.filter((sprint) => sprint.status === "active").length,

    completed: sprints.filter((sprint) => sprint.status === "completed").length,
  };
}
