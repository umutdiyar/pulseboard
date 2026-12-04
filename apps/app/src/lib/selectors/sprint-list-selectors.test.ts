import { describe, expect, it } from "vitest";

import type { Sprint } from "@/types/sprint";
import type { Project } from "@/types/workspace";

import { filterSprints, getSprintStats } from "./sprint-list-selectors";

const projects: Project[] = [
  {
    id: "p-1",
    name: "PulseBoard App",
    description: "Workspace application",
    status: "Active",
    progress: 0,
    owner: "Demo User",
    tasks: 0,
    completedTasks: 0,
    dueDate: "2026-12-31",
  },
  {
    id: "p-2",
    name: "Backend API",
    description: "Backend services",
    status: "Planning",
    progress: 0,
    owner: "Demo User",
    tasks: 0,
    completedTasks: 0,
    dueDate: "2026-12-31",
  },
];

const baseSprint: Sprint = {
  id: "s-1",
  projectId: "p-1",
  name: "Frontend Sprint",
  goal: "Improve workspace interface",
  status: "planned",
  startDate: "2026-12-07",
  endDate: "2026-12-18",
  createdAt: "2026-12-04T10:00:00.000Z",
  startedAt: null,
  completedAt: null,
};

const sprints: Sprint[] = [
  baseSprint,
  {
    ...baseSprint,
    id: "s-2",
    name: "API Sprint",
    projectId: "p-2",
    goal: "Database integration",
    status: "active",
    startedAt: "2026-12-07T10:00:00.000Z",
  },
  {
    ...baseSprint,
    id: "s-3",
    name: "Initial Sprint",
    goal: "Project foundation",
    status: "completed",
    startedAt: "2026-12-07T10:00:00.000Z",
    completedAt: "2026-12-18T10:00:00.000Z",
  },
];

const emptyFilters = {
  search: "",
  projectId: "",
  status: "",
};

describe("filterSprints", () => {
  it("returns all sprints without filters", () => {
    expect(filterSprints(sprints, projects, emptyFilters)).toEqual(sprints);
  });

  it("searches sprint names", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      search: "  FRONTEND  ",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-1"]);
  });

  it("searches sprint goals", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      search: "Database",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-2"]);
  });

  it("searches project names", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      search: "Backend",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-2"]);
  });

  it("filters by project ID", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      projectId: "p-1",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-1", "s-3"]);
  });

  it("filters by sprint status", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      status: "active",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-2"]);
  });

  it("combines project and status filters", () => {
    const result = filterSprints(sprints, projects, {
      ...emptyFilters,
      projectId: "p-1",
      status: "completed",
    });

    expect(result.map((sprint) => sprint.id)).toEqual(["s-3"]);
  });

  it("treats all as an inactive filter", () => {
    expect(
      filterSprints(sprints, projects, {
        search: "",
        projectId: "all",
        status: "all",
      }),
    ).toEqual(sprints);
  });

  it("returns an empty array for unmatched filters", () => {
    expect(
      filterSprints(sprints, projects, {
        ...emptyFilters,
        search: "unknown sprint",
      }),
    ).toEqual([]);
  });

  it("handles missing project references", () => {
    const result = filterSprints(sprints, [], emptyFilters);

    expect(result).toEqual(sprints);
  });

  it("does not mutate the original sprint array", () => {
    const original = [...sprints];

    filterSprints(sprints, projects, {
      ...emptyFilters,
      status: "active",
    });

    expect(sprints).toEqual(original);
  });
});

describe("getSprintStats", () => {
  it("returns counts for each sprint status", () => {
    expect(getSprintStats(sprints)).toEqual({
      total: 3,
      planned: 1,
      active: 1,
      completed: 1,
    });
  });

  it("returns zero counts for an empty list", () => {
    expect(getSprintStats([])).toEqual({
      total: 0,
      planned: 0,
      active: 0,
      completed: 0,
    });
  });
});
