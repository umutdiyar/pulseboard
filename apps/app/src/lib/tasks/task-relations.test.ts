import { describe, expect, it } from "vitest";

import type { Project, Task } from "@/types/workspace";
import {
  normalizeTaskRelations,
  normalizeTasks,
  resolveTaskProjectId,
} from "./task-relations";

const project: Project = {
  id: "p-1",
  name: "PulseBoard App",
  description: "Demo project",
  status: "Active",
  progress: 0,
  owner: "Demo User",
  tasks: 0,
  completedTasks: 0,
  dueDate: "2026-12-31",
};

const task: Task = {
  id: "t-1",
  title: "Test task",
  description: "Test description",
  project: "PulseBoard App",
  assignee: "Demo User",
  priority: "Medium",
  status: "Todo",
  dueDate: "2026-12-15",
};

describe("Task relations", () => {
  it("resolves a unique legacy project name", () => {
    expect(resolveTaskProjectId(task, [project])).toBe("p-1");
  });

  it("preserves an existing valid project ID", () => {
    const renamedProject = {
      ...project,
      name: "Renamed Project",
    };

    expect(
      resolveTaskProjectId({ ...task, projectId: "p-1" }, [renamedProject]),
    ).toBe("p-1");
  });

  it("does not guess missing project relations", () => {
    expect(
      resolveTaskProjectId({ ...task, project: "Unknown project" }, [project]),
    ).toBeNull();
  });

  it("does not guess ambiguous project relations", () => {
    expect(
      resolveTaskProjectId(task, [project, { ...project, id: "p-2" }]),
    ).toBeNull();
  });

  it("rejects invalid existing project IDs", () => {
    expect(
      resolveTaskProjectId({ ...task, projectId: "missing" }, [project]),
    ).toBeNull();
  });

  it("preserves explicitly unresolved relations", () => {
    expect(
      resolveTaskProjectId({ ...task, projectId: null }, [project]),
    ).toBeNull();
  });

  it("adds relations without changing existing task data", () => {
    expect(normalizeTaskRelations(task, [project])).toEqual({
      ...task,
      projectId: "p-1",
      sprintId: null,
    });
  });

  it("preserves an existing sprint relation", () => {
    expect(
      normalizeTaskRelations({ ...task, sprintId: "s-1" }, [project]).sprintId,
    ).toBe("s-1");
  });

  it("preserves every task during normalization", () => {
    const tasks = [task, { ...task, id: "t-2", project: "Unknown" }];

    const normalized = normalizeTasks(tasks, [project]);

    expect(normalized).toHaveLength(2);
    expect(normalized[0].projectId).toBe("p-1");
    expect(normalized[1].projectId).toBeNull();
    expect(normalized[1].project).toBe("Unknown");
  });
});
