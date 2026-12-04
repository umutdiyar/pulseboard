import { beforeEach, describe, expect, it } from "vitest";

import { useWorkspaceStore as store } from "./workspace-store";

import {
  getProjectBacklog,
  getSprintProgress,
} from "@/lib/selectors/sprint-selectors";

function createTestSprint(
  projectId = store.getState().projects[0].id,
  name = "Sprint 1",
) {
  return store.getState().createSprint({
    projectId,
    name,
    goal: "Test sprint goal",
    startDate: "2026-12-07",
    endDate: "2026-12-18",
  });
}

function createTestTask(projectId: string) {
  const project = store
    .getState()
    .projects.find((item) => item.id === projectId)!;

  return store.getState().addTask({
    title: "Sprint test task",
    description: "Test description",
    project: project.name,
    projectId: project.id,
    assignee: "Demo User",
    priority: "Medium",
    status: "Todo",
    dueDate: "2026-12-15",
  });
}

beforeEach(() => {
  store.getState().resetDemoData();
});

describe("Sprint actions", () => {
  it("creates a planned sprint and activity", () => {
    const sprint = createTestSprint();

    expect(sprint.status).toBe("planned");
    expect(sprint.startedAt).toBeNull();
    expect(sprint.completedAt).toBeNull();

    expect(store.getState().sprints[0]).toEqual(sprint);

    expect(store.getState().activities[0]).toMatchObject({
      action: "created",
      entityType: "sprint",
      entityId: sprint.id,
    });
  });

  it("rejects unknown projects", () => {
    expect(() => createTestSprint("missing")).toThrow();
    expect(store.getState().sprints).toHaveLength(0);
  });

  it("rejects empty sprint names", () => {
    expect(() =>
      createTestSprint(store.getState().projects[0].id, "   "),
    ).toThrow();
  });

  it("rejects invalid sprint dates", () => {
    expect(() =>
      store.getState().createSprint({
        projectId: store.getState().projects[0].id,
        name: "Invalid sprint",
        goal: "",
        startDate: "2026-12-18",
        endDate: "2026-12-07",
      }),
    ).toThrow();
  });

  it("starts a planned sprint", () => {
    const sprint = createTestSprint();

    store.getState().startSprint(sprint.id);

    expect(store.getState().sprints[0]).toMatchObject({
      id: sprint.id,
      status: "active",
    });

    expect(store.getState().sprints[0].startedAt).not.toBeNull();
  });

  it("allows only one active sprint per project", () => {
    const first = createTestSprint();
    const second = createTestSprint();

    store.getState().startSprint(first.id);

    expect(() => store.getState().startSprint(second.id)).toThrow();

    expect(
      store.getState().sprints.filter((sprint) => sprint.status === "active"),
    ).toHaveLength(1);
  });

  it("allows active sprints in different projects", () => {
    const projects = store.getState().projects;

    const first = createTestSprint(projects[0].id);
    const second = createTestSprint(projects[1].id);

    store.getState().startSprint(first.id);
    store.getState().startSprint(second.id);

    expect(
      store.getState().sprints.filter((sprint) => sprint.status === "active"),
    ).toHaveLength(2);
  });

  it("rejects completion of a planned sprint", () => {
    const sprint = createTestSprint();

    expect(() => store.getState().completeSprint(sprint.id)).toThrow();
  });

  it("assigns a task from the same project", () => {
    const sprint = createTestSprint();
    const task = createTestTask(sprint.projectId);

    store.getState().assignTaskToSprint(task.id, sprint.id);

    expect(
      store.getState().tasks.find((item) => item.id === task.id)?.sprintId,
    ).toBe(sprint.id);

    expect(store.getState().activities[0]).toMatchObject({
      action: "sprint_assigned",
      entityId: task.id,
    });
  });

  it("rejects tasks from a different project", () => {
    const sprint = createTestSprint();

    const otherProject = store
      .getState()
      .projects.find((project) => project.id !== sprint.projectId)!;

    const task = createTestTask(otherProject.id);

    expect(() =>
      store.getState().assignTaskToSprint(task.id, sprint.id),
    ).toThrow();
  });

  it("does not assign a task to multiple sprints", () => {
    const first = createTestSprint();
    const second = createTestSprint();

    const task = createTestTask(first.projectId);

    store.getState().assignTaskToSprint(task.id, first.id);

    expect(() =>
      store.getState().assignTaskToSprint(task.id, second.id),
    ).toThrow();
  });

  it("returns a task to the backlog", () => {
    const sprint = createTestSprint();
    const task = createTestTask(sprint.projectId);

    store.getState().assignTaskToSprint(task.id, sprint.id);

    store.getState().removeTaskFromSprint(task.id);

    expect(
      getProjectBacklog(store.getState().tasks, sprint.projectId).some(
        (item) => item.id === task.id,
      ),
    ).toBe(true);
  });

  it("completes a sprint and returns unfinished tasks", () => {
    const sprint = createTestSprint();

    const completed = createTestTask(sprint.projectId);
    const unfinished = createTestTask(sprint.projectId);

    store.getState().assignTaskToSprint(completed.id, sprint.id);

    store.getState().assignTaskToSprint(unfinished.id, sprint.id);

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(completed.id, "Done");
    store.getState().moveTask(unfinished.id, "In Progress");

    expect(getSprintProgress(store.getState().tasks, sprint.id)).toEqual({
      total: 2,
      completed: 1,
      remaining: 1,
      progress: 50,
    });

    store.getState().completeSprint(sprint.id);

    const state = store.getState();

    expect(state.sprints[0].status).toBe("completed");
    expect(state.sprints[0].completedAt).not.toBeNull();

    expect(state.tasks.find((task) => task.id === completed.id)).toMatchObject({
      sprintId: sprint.id,
      status: "Done",
    });

    expect(state.tasks.find((task) => task.id === unfinished.id)).toMatchObject(
      {
        sprintId: null,
        status: "In Progress",
      },
    );
  });

  it("rejects assignments to completed sprints", () => {
    const sprint = createTestSprint();

    store.getState().startSprint(sprint.id);
    store.getState().completeSprint(sprint.id);

    const task = createTestTask(sprint.projectId);

    expect(() =>
      store.getState().assignTaskToSprint(task.id, sprint.id),
    ).toThrow();
  });

  it("preserves completed sprint history", () => {
    const sprint = createTestSprint();
    const task = createTestTask(sprint.projectId);

    store.getState().assignTaskToSprint(task.id, sprint.id);
    store.getState().startSprint(sprint.id);
    store.getState().moveTask(task.id, "Done");
    store.getState().completeSprint(sprint.id);

    expect(() => store.getState().removeTaskFromSprint(task.id)).toThrow();

    store.getState().moveTask(task.id, "Todo");

    expect(
      store.getState().tasks.find((item) => item.id === task.id)?.status,
    ).toBe("Done");
  });

  it("handles empty sprint progress", () => {
    const sprint = createTestSprint();

    expect(getSprintProgress(store.getState().tasks, sprint.id)).toEqual({
      total: 0,
      completed: 0,
      remaining: 0,
      progress: 0,
    });
  });

  it("resets sprint data with the workspace", () => {
    createTestSprint();

    store.getState().resetDemoData();

    expect(store.getState().sprints).toEqual([]);
    expect(store.getState().activities).toEqual([]);
  });
});
