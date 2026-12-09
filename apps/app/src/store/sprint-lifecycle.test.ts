import { beforeEach, describe, expect, it } from "vitest";

import { useWorkspaceStore as store } from "@/store/workspace-store";

import {
  getSprintDisplayProgress,
  getSprintProgress,
} from "@/lib/selectors/sprint-selectors";

import type { Sprint } from "@/types/sprint";

describe("Sprint lifecycle integration", () => {
  beforeEach(() => {
    store.getState().resetDemoData();
  });

  function createFixture() {
    const state = store.getState();

    const project = state.projects[0];

    const sprint = state.createSprint({
      projectId: project.id,
      name: "Lifecycle Sprint",
      goal: "Lifecycle integration test",
      startDate: "2026-12-07",
      endDate: "2026-12-18",
    });

    const tasks = Array.from({ length: 3 }, (_, index) =>
      state.addTask({
        title: `Lifecycle task ${index + 1}`,
        description: "Integration test task",
        project: project.name,
        projectId: project.id,
        assignee: "Demo User",
        priority: "Medium",
        status: "Todo",
        dueDate: "2026-12-18",
      }),
    );

    for (const task of tasks) {
      state.assignTaskToSprint(task.id, sprint.id);
    }

    return {
      project,
      sprint,
      tasks,
    };
  }

  it("creates a sprint without a completion snapshot", () => {
    const { sprint } = createFixture();

    expect(sprint.status).toBe("planned");

    expect(sprint.completionSnapshot).toBeNull();
  });

  it("calculates live progress before completion", () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    const state = store.getState();

    const activeSprint = state.sprints.find((item) => item.id === sprint.id)!;

    expect(getSprintDisplayProgress(activeSprint, state.tasks)).toEqual({
      total: 3,
      completed: 1,
      remaining: 2,
      progress: 33,
    });
  });

  it("captures the sprint scope before returning unfinished tasks", () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    store.getState().completeSprint(sprint.id);

    const state = store.getState();

    const completedSprint = state.sprints.find((item) => item.id === sprint.id);

    expect(completedSprint).toMatchObject({
      status: "completed",
      completionSnapshot: {
        totalTasks: 3,
        completedTasks: 1,
        returnedTasks: 2,
        progress: 33,
      },
    });
  });

  it("preserves historical progress after backlog return", () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    store.getState().completeSprint(sprint.id);

    const state = store.getState();

    const completedSprint = state.sprints.find(
      (item) => item.id === sprint.id,
    )!;

    expect(getSprintProgress(state.tasks, sprint.id).progress).toBe(100);

    expect(getSprintDisplayProgress(completedSprint, state.tasks)).toEqual({
      total: 3,
      completed: 1,
      remaining: 2,
      progress: 33,
    });
  });

  it("preserves completed tasks and returns unfinished tasks", () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    store.getState().moveTask(tasks[1].id, "In Progress");

    store.getState().completeSprint(sprint.id);

    const state = store.getState();

    expect(state.tasks.find((task) => task.id === tasks[0].id)).toMatchObject({
      sprintId: sprint.id,
      status: "Done",
    });

    expect(state.tasks.find((task) => task.id === tasks[1].id)).toMatchObject({
      sprintId: null,
      status: "In Progress",
    });

    expect(state.tasks.find((task) => task.id === tasks[2].id)).toMatchObject({
      sprintId: null,
      status: "Todo",
    });
  });

  it("does not modify completed sprint tasks", () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    store.getState().completeSprint(sprint.id);

    const before = store.getState();

    before.moveTask(tasks[0].id, "Todo");

    expect(store.getState()).toBe(before);
  });

  it("does not overwrite an existing completion snapshot", () => {
    const { sprint } = createFixture();

    store.getState().startSprint(sprint.id);
    store.getState().completeSprint(sprint.id);

    const before = store.getState();

    expect(() => before.completeSprint(sprint.id)).toThrow();

    expect(store.getState()).toBe(before);
  });

  it("supports legacy completed sprints without inventing historical progress", () => {
    const { sprint } = createFixture();

    const legacySprint: Sprint = {
      ...sprint,
      status: "completed",
      completionSnapshot: undefined,
    };

    expect(
      getSprintDisplayProgress(legacySprint, store.getState().tasks),
    ).toBeNull();
  });

  it("records zero progress for an empty completed sprint", () => {
    const state = store.getState();

    const sprint = state.createSprint({
      projectId: state.projects[0].id,
      name: "Empty sprint",
      goal: "",
      startDate: "2026-12-07",
      endDate: "2026-12-18",
    });

    state.startSprint(sprint.id);
    state.completeSprint(sprint.id);

    expect(
      store.getState().sprints.find((item) => item.id === sprint.id)
        ?.completionSnapshot,
    ).toEqual({
      totalTasks: 0,
      completedTasks: 0,
      returnedTasks: 0,
      progress: 0,
    });
  });

  it("persists the completion snapshot after rehydration", async () => {
    const { sprint, tasks } = createFixture();

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(tasks[0].id, "Done");

    store.getState().completeSprint(sprint.id);

    const saved = localStorage.getItem("pulseboard-workspace-data")!;

    expect(JSON.parse(saved).version).toBe(5);

    store.getState().resetDemoData();

    localStorage.setItem("pulseboard-workspace-data", saved);

    await store.persist.rehydrate();

    expect(
      store.getState().sprints.find((item) => item.id === sprint.id)
        ?.completionSnapshot,
    ).toEqual({
      totalTasks: 3,
      completedTasks: 1,
      returnedTasks: 2,
      progress: 33,
    });
  });

  it("allows another sprint to start after completion", () => {
    const { sprint, project } = createFixture();

    store.getState().startSprint(sprint.id);

    const nextSprint = store.getState().createSprint({
      projectId: project.id,
      name: "Next sprint",
      goal: "",
      startDate: "2026-12-21",
      endDate: "2026-12-31",
    });

    expect(() => store.getState().startSprint(nextSprint.id)).toThrow();

    store.getState().completeSprint(sprint.id);

    store.getState().startSprint(nextSprint.id);

    expect(
      store.getState().sprints.find((item) => item.id === nextSprint.id)
        ?.status,
    ).toBe("active");
  });
});
