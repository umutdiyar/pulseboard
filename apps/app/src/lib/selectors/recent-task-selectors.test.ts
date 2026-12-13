import { describe, expect, it } from "vitest";

import { getRecentTasks } from "./recent-task-selectors";

import type { Activity, Task } from "@/types/workspace";

function createTask(id: string): Task {
  return {
    id,
    title: `Task ${id}`,
    description: "",
    project: "Test project",
    projectId: "p-1",
    sprintId: null,
    assignee: "Demo User",
    priority: "Medium",
    status: "Todo",
    dueDate: "2026-12-18",
  };
}

function createActivity(
  id: string,
  entityId: string,
  createdAt: string,
  overrides: Partial<Activity> = {},
): Activity {
  return {
    id,
    entityId,
    entityName: entityId,
    actorName: "Demo User",
    entityType: "task",
    action: "created",
    createdAt,
    ...overrides,
  };
}

describe("Recent task selectors", () => {
  const tasks = [createTask("t-1"), createTask("t-2"), createTask("t-3")];

  it("returns tasks ordered by latest activity", () => {
    const activities = [
      createActivity("a-1", "t-1", "2026-12-07T10:00:00Z"),

      createActivity("a-2", "t-2", "2026-12-08T10:00:00Z"),
    ];

    expect(getRecentTasks(tasks, activities).map((task) => task.id)).toEqual([
      "t-2",
      "t-1",
    ]);
  });

  it("does not return duplicate tasks", () => {
    const activities = [
      createActivity("a-1", "t-1", "2026-12-07T10:00:00Z"),

      createActivity("a-2", "t-1", "2026-12-08T10:00:00Z", {
        action: "status_changed",
      }),
    ];

    expect(getRecentTasks(tasks, activities)).toEqual([tasks[0]]);
  });

  it("ignores non-task activities", () => {
    const activities = [
      createActivity("a-1", "t-1", "2026-12-07T10:00:00Z", {
        entityType: "project",
      }),
    ];

    expect(getRecentTasks(tasks, activities)).toEqual([]);
  });

  it("ignores missing tasks", () => {
    const activities = [
      createActivity("a-1", "missing", "2026-12-07T10:00:00Z"),
    ];

    expect(getRecentTasks(tasks, activities)).toEqual([]);
  });

  it("respects the result limit", () => {
    const activities = [
      createActivity("a-1", "t-1", "2026-12-07T10:00:00Z"),

      createActivity("a-2", "t-2", "2026-12-08T10:00:00Z"),
    ];

    expect(getRecentTasks(tasks, activities, 1)).toEqual([tasks[1]]);
  });

  it("returns an empty list without activity history", () => {
    expect(getRecentTasks(tasks, [])).toEqual([]);
  });

  it("returns an empty list for a zero limit", () => {
    expect(getRecentTasks(tasks, [], 0)).toEqual([]);
  });
});
