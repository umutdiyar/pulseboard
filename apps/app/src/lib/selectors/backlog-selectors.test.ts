import { beforeEach, describe, expect, it } from "vitest";

import type { Sprint } from "@/types/sprint";
import type { Task } from "@/types/workspace";

import { useWorkspaceStore as store } from "@/store/workspace-store";

import {
  filterBacklogTasks,
  getBacklogSprints,
  getBacklogStats,
  getBacklogTaskGroups,
  getSelectedBacklogSprint,
} from "./backlog-selectors";

const baseTask: Task = {
  id: "t-1",
  title: "Auth guard polish",
  description: "Improve workspace authentication",
  project: "PulseBoard App",
  projectId: "p-1",
  sprintId: null,
  assignee: "Demo User",
  priority: "High",
  status: "Todo",
  dueDate: "2026-12-18",
};

const baseSprint: Sprint = {
  id: "s-1",
  projectId: "p-1",
  name: "Sprint 01",
  goal: "Workspace improvements",
  status: "planned",
  startDate: "2026-12-07",
  endDate: "2026-12-18",
  createdAt: "2026-12-05T10:00:00.000Z",
  startedAt: null,
  completedAt: null,
};

const sprints: Sprint[] = [
  baseSprint,
  {
    ...baseSprint,
    id: "s-2",
    projectId: "p-2",
    name: "Backend Sprint",
  },
  {
    ...baseSprint,
    id: "s-3",
    status: "completed",
    startedAt: "2026-12-07T10:00:00.000Z",
    completedAt: "2026-12-18T10:00:00.000Z",
  },
];

const tasks: Task[] = [
  baseTask,

  {
    ...baseTask,
    id: "t-2",
    title: "Workspace switcher",
    priority: "Medium",
    status: "In Progress",
  },

  {
    ...baseTask,
    id: "t-3",
    title: "Dashboard metrics",
    sprintId: "s-1",
    status: "Review",
  },

  {
    ...baseTask,
    id: "t-4",
    title: "Task validation",
    sprintId: "s-1",
    status: "Done",
  },

  {
    ...baseTask,
    id: "t-5",
    title: "Backend integration",
    project: "Backend API",
    projectId: "p-2",
  },

  {
    ...baseTask,
    id: "t-6",
    title: "Completed backlog task",
    status: "Done",
  },

  {
    ...baseTask,
    id: "t-7",
    title: "Unresolved legacy task",
    projectId: null,
  },

  {
    ...baseTask,
    id: "t-8",
    title: "Historical sprint task",
    sprintId: "s-3",
    status: "Done",
  },
];

describe("getBacklogSprints", () => {
  it("returns only sprints of the selected project", () => {
    const result = getBacklogSprints(sprints, "p-1");

    expect(result.map((sprint) => sprint.id)).toEqual(["s-1", "s-3"]);
  });

  it("includes completed sprints for read-only history", () => {
    expect(
      getBacklogSprints(sprints, "p-1").some(
        (sprint) => sprint.status === "completed",
      ),
    ).toBe(true);
  });

  it("returns no sprints for an unknown project", () => {
    expect(getBacklogSprints(sprints, "missing")).toEqual([]);
  });
});

describe("getSelectedBacklogSprint", () => {
  it("returns a sprint belonging to the selected project", () => {
    expect(getSelectedBacklogSprint(sprints, "p-1", "s-1")).toEqual(baseSprint);
  });

  it("rejects a sprint belonging to another project", () => {
    expect(getSelectedBacklogSprint(sprints, "p-1", "s-2")).toBeUndefined();
  });

  it("returns undefined for an unknown sprint", () => {
    expect(getSelectedBacklogSprint(sprints, "p-1", "missing")).toBeUndefined();
  });
});

describe("getBacklogTaskGroups", () => {
  it("returns only unfinished unassigned tasks of the project", () => {
    const result = getBacklogTaskGroups(tasks, "p-1", baseSprint);

    expect(result.backlogTasks.map((task) => task.id)).toEqual(["t-1", "t-2"]);
  });

  it("returns all assigned tasks of the selected sprint", () => {
    const result = getBacklogTaskGroups(tasks, "p-1", baseSprint);

    expect(result.sprintTasks.map((task) => task.id)).toEqual(["t-3", "t-4"]);
  });

  it("returns an empty sprint scope when no sprint is selected", () => {
    const result = getBacklogTaskGroups(tasks, "p-1");

    expect(result.sprintTasks).toEqual([]);
  });

  it("rejects a sprint from another project", () => {
    const result = getBacklogTaskGroups(tasks, "p-2", baseSprint);

    expect(result.sprintTasks).toEqual([]);

    expect(result.backlogTasks.map((task) => task.id)).toEqual(["t-5"]);
  });

  it("excludes inconsistent cross-project sprint relations", () => {
    const inconsistentTask: Task = {
      ...baseTask,
      id: "inconsistent",
      projectId: "p-2",
      sprintId: "s-1",
    };

    const result = getBacklogTaskGroups(
      [...tasks, inconsistentTask],
      "p-1",
      baseSprint,
    );

    expect(result.sprintTasks.some((task) => task.id === "inconsistent")).toBe(
      false,
    );
  });

  it("does not include unresolved legacy tasks", () => {
    const result = getBacklogTaskGroups(tasks, "p-1");

    expect(result.backlogTasks.some((task) => task.id === "t-7")).toBe(false);
  });
});

describe("filterBacklogTasks", () => {
  it("returns all tasks without filters", () => {
    expect(
      filterBacklogTasks(tasks, {
        search: "",
        priority: "",
      }),
    ).toEqual(tasks);
  });

  it("searches task titles", () => {
    const result = filterBacklogTasks(tasks, {
      search: "  AUTH GUARD  ",
      priority: "",
    });

    expect(result.map((task) => task.id)).toEqual(["t-1"]);
  });

  it("searches task descriptions", () => {
    const result = filterBacklogTasks([baseTask], {
      search: "authentication",
      priority: "",
    });

    expect(result).toEqual([baseTask]);
  });

  it("searches task assignees", () => {
    const result = filterBacklogTasks(tasks, {
      search: "demo user",
      priority: "",
    });

    expect(result).toEqual(tasks);
  });

  it("filters tasks by priority", () => {
    const result = filterBacklogTasks(tasks, {
      search: "",
      priority: "Medium",
    });

    expect(result.map((task) => task.id)).toEqual(["t-2"]);
  });

  it("combines search and priority filters", () => {
    const result = filterBacklogTasks(tasks, {
      search: "switcher",
      priority: "Medium",
    });

    expect(result.map((task) => task.id)).toEqual(["t-2"]);
  });

  it("treats all priorities as an inactive filter", () => {
    expect(
      filterBacklogTasks(tasks, {
        search: "",
        priority: "all",
      }),
    ).toEqual(tasks);
  });

  it("returns an empty list when no task matches", () => {
    expect(
      filterBacklogTasks(tasks, {
        search: "unknown task",
        priority: "",
      }),
    ).toEqual([]);
  });
});

describe("getBacklogStats", () => {
  it("calculates backlog and sprint scope counts", () => {
    const groups = getBacklogTaskGroups(tasks, "p-1", baseSprint);

    expect(getBacklogStats(groups.backlogTasks, groups.sprintTasks)).toEqual({
      backlog: 2,
      assigned: 2,
      completed: 1,
      remaining: 1,
    });
  });

  it("returns zero counts for empty lists", () => {
    expect(getBacklogStats([], [])).toEqual({
      backlog: 0,
      assigned: 0,
      completed: 0,
      remaining: 0,
    });
  });
});

describe("backlog store integration", () => {
  beforeEach(() => {
    store.getState().resetDemoData();
  });

  function createFixture() {
    const state = store.getState();

    const project = state.projects[0];

    const sprint = state.createSprint({
      projectId: project.id,
      name: "Backlog Integration Sprint",
      goal: "Test backlog assignment",
      startDate: "2026-12-07",
      endDate: "2026-12-18",
    });

    const task = state.addTask({
      title: "Backlog integration task",
      description: "Test task assignment",
      project: project.name,
      projectId: project.id,
      assignee: "Demo User",
      priority: "High",
      status: "Todo",
      dueDate: "2026-12-18",
    });

    return {
      project,
      sprint,
      task,
    };
  }

  it("moves a task from backlog to sprint without duplicating it", () => {
    const { project, sprint, task } = createFixture();

    const before = store.getState();

    expect(
      getBacklogTaskGroups(before.tasks, project.id, sprint).backlogTasks.some(
        (item) => item.id === task.id,
      ),
    ).toBe(true);

    before.assignTaskToSprint(task.id, sprint.id);

    const after = store.getState();

    const groups = getBacklogTaskGroups(after.tasks, project.id, sprint);

    expect(groups.backlogTasks.some((item) => item.id === task.id)).toBe(false);

    expect(
      groups.sprintTasks.find((item) => item.id === task.id),
    ).toMatchObject({
      sprintId: sprint.id,
      status: task.status,
    });

    expect(after.tasks).toHaveLength(before.tasks.length);

    expect(after.activities[0]).toMatchObject({
      action: "sprint_assigned",
      entityId: task.id,
    });
  });

  it("returns an unfinished task to backlog", () => {
    const { project, sprint, task } = createFixture();

    store.getState().assignTaskToSprint(task.id, sprint.id);

    store.getState().removeTaskFromSprint(task.id);

    const state = store.getState();

    const groups = getBacklogTaskGroups(state.tasks, project.id, sprint);

    expect(
      groups.backlogTasks.find((item) => item.id === task.id),
    ).toMatchObject({
      sprintId: null,
      status: "Todo",
    });

    expect(groups.sprintTasks.some((item) => item.id === task.id)).toBe(false);

    expect(state.activities[0]).toMatchObject({
      action: "sprint_unassigned",
      entityId: task.id,
    });
  });

  it("does not return a completed task to the unfinished backlog", () => {
    const { project, sprint, task } = createFixture();

    store.getState().assignTaskToSprint(task.id, sprint.id);

    store.getState().moveTask(task.id, "Done");

    store.getState().removeTaskFromSprint(task.id);

    const state = store.getState();

    const groups = getBacklogTaskGroups(state.tasks, project.id, sprint);

    expect(groups.backlogTasks.some((item) => item.id === task.id)).toBe(false);

    expect(state.tasks.find((item) => item.id === task.id)).toMatchObject({
      status: "Done",
      sprintId: null,
    });
  });

  it("preserves project task counters during assignment and removal", () => {
    const { project, sprint, task } = createFixture();

    const before = store
      .getState()
      .projects.find((item) => item.id === project.id);

    store.getState().assignTaskToSprint(task.id, sprint.id);

    store.getState().removeTaskFromSprint(task.id);

    const after = store
      .getState()
      .projects.find((item) => item.id === project.id);

    expect(after).toEqual(before);
  });

  it("preserves completed sprint history", () => {
    const { project, sprint, task } = createFixture();

    store.getState().assignTaskToSprint(task.id, sprint.id);

    store.getState().startSprint(sprint.id);

    store.getState().moveTask(task.id, "Done");

    store.getState().completeSprint(sprint.id);

    const state = store.getState();

    const completedSprint = state.sprints.find((item) => item.id === sprint.id);

    expect(completedSprint?.status).toBe("completed");

    const groups = getBacklogTaskGroups(
      state.tasks,
      project.id,
      completedSprint,
    );

    expect(groups.sprintTasks.some((item) => item.id === task.id)).toBe(true);

    expect(() => state.removeTaskFromSprint(task.id)).toThrow();

    expect(store.getState()).toBe(state);
  });
});
