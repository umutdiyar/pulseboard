import { describe, expect, it } from "vitest";

import {
  getDashboardActiveSprints,
  getDashboardSelectedSprint,
  getLatestCompletedSprint,
  getSprintStatusDistribution,
} from "./dashboard-sprint-selectors";

import type { Sprint } from "@/types/sprint";

import type { Task } from "@/types/workspace";

function createSprint(overrides: Partial<Sprint> = {}): Sprint {
  return {
    id: "s-1",
    projectId: "p-1",
    name: "Sprint 1",
    goal: "Test sprint",
    status: "planned",
    startDate: "2026-12-07",
    endDate: "2026-12-18",
    createdAt: "2026-12-01T10:00:00Z",
    startedAt: null,
    completedAt: null,
    completionSnapshot: null,
    ...overrides,
  };
}

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t-1",
    title: "Test task",
    description: "Test description",
    project: "Test project",
    projectId: "p-1",
    sprintId: "s-1",
    assignee: "Demo User",
    priority: "Medium",
    status: "Todo",
    dueDate: "2026-12-18",
    ...overrides,
  };
}

describe("Dashboard sprint selectors", () => {
  it("returns only active sprints", () => {
    const sprints = [
      createSprint({
        id: "planned",
      }),

      createSprint({
        id: "active",
        status: "active",
      }),

      createSprint({
        id: "completed",
        status: "completed",
      }),
    ];

    expect(
      getDashboardActiveSprints(sprints).map((sprint) => sprint.id),
    ).toEqual(["active"]);
  });

  it("sorts active sprints by latest start date without mutating the input", () => {
    const older = createSprint({
      id: "older",
      status: "active",
      startedAt: "2026-12-07T10:00:00Z",
    });

    const newer = createSprint({
      id: "newer",
      projectId: "p-2",
      status: "active",
      startedAt: "2026-12-08T10:00:00Z",
    });

    const sprints = [older, newer];

    expect(getDashboardActiveSprints(sprints)).toEqual([newer, older]);

    expect(sprints).toEqual([older, newer]);
  });

  it("uses the selected active sprint", () => {
    const first = createSprint({
      id: "first",
      status: "active",
    });

    const second = createSprint({
      id: "second",
      projectId: "p-2",
      status: "active",
    });

    expect(getDashboardSelectedSprint([first, second], second.id)).toEqual(
      second,
    );
  });

  it("falls back to another active sprint when the selected sprint completes", () => {
    const completed = createSprint({
      id: "completed",
      status: "completed",
    });

    const active = createSprint({
      id: "active",
      status: "active",
    });

    expect(
      getDashboardSelectedSprint([completed, active], completed.id),
    ).toEqual(active);
  });

  it("returns undefined when no active sprint exists", () => {
    expect(getDashboardSelectedSprint([createSprint()], "")).toBeUndefined();
  });

  it("returns the latest completed sprint", () => {
    const older = createSprint({
      id: "older",
      status: "completed",
      completedAt: "2026-12-07T10:00:00Z",
    });

    const newer = createSprint({
      id: "newer",
      status: "completed",
      completedAt: "2026-12-08T10:00:00Z",
    });

    const active = createSprint({
      id: "active",
      status: "active",
    });

    expect(getLatestCompletedSprint([older, active, newer])).toEqual(newer);
  });

  it("returns undefined when no completed sprint exists", () => {
    expect(getLatestCompletedSprint([createSprint()])).toBeUndefined();
  });

  it("counts only tasks belonging to the selected sprint", () => {
    const tasks = [
      createTask({
        id: "t-1",
        status: "Todo",
      }),

      createTask({
        id: "t-2",
        status: "In Progress",
      }),

      createTask({
        id: "t-3",
        status: "Review",
      }),

      createTask({
        id: "t-4",
        status: "Done",
      }),

      createTask({
        id: "t-5",
        status: "Done",
        sprintId: "s-2",
      }),

      createTask({
        id: "t-6",
        sprintId: null,
      }),
    ];

    expect(getSprintStatusDistribution(tasks, "s-1")).toEqual({
      Todo: 1,
      "In Progress": 1,
      Review: 1,
      Done: 1,
    });
  });

  it("returns zero counts for an empty sprint", () => {
    expect(getSprintStatusDistribution([], "s-1")).toEqual({
      Todo: 0,
      "In Progress": 0,
      Review: 0,
      Done: 0,
    });
  });
});
