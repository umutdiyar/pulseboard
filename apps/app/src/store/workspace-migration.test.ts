import { beforeEach, expect, it } from "vitest";

import { useWorkspaceStore as store } from "./workspace-store";
import { migrateWorkspace } from "./workspace-migration";
import { normalizeTasks } from "@/lib/tasks/task-relations";

const STORAGE_KEY = "pulseboard-workspace-data";

beforeEach(() => {
  store.getState().resetDemoData();
});

it("migrates v3 records to v5 without losing data", async () => {
  const current = store.getState();

  const project = {
    ...current.projects[0],
    id: "legacy-project",
    name: "Legacy Project",
  };

  const legacyTask = {
    id: "legacy-task",
    title: "Legacy Task",
    description: "Existing user data",
    project: project.name,
    assignee: "Demo User",
    priority: "Medium",
    status: "Todo",
    dueDate: "2026-12-15",
  } as const;

  const legacyActivity = {
    id: "activity-existing",
    actorName: "Demo User",
    action: "created" as const,
    entityType: "task" as const,
    entityId: legacyTask.id,
    entityName: legacyTask.title,
    createdAt: "2026-12-01T10:00:00.000Z",
  };

  const legacyState = {
    projects: [...current.projects, project],
    tasks: [...current.tasks, legacyTask],
    leads: current.leads,
    members: current.members,
    activities: [legacyActivity],
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      state: legacyState,
      version: 3,
    }),
  );

  await store.persist.rehydrate();

  const migrated = store.getState();

  expect(migrated.projects).toEqual(legacyState.projects);

  expect(migrated.tasks).toEqual(
    normalizeTasks(legacyState.tasks, legacyState.projects),
  );

  expect(migrated.leads).toEqual(legacyState.leads);
  expect(migrated.members).toEqual(legacyState.members);
  expect(migrated.activities).toEqual(legacyState.activities);
  expect(migrated.sprints).toEqual([]);

  expect(migrated.tasks.find((task) => task.id === legacyTask.id)).toEqual({
    ...legacyTask,
    projectId: project.id,
    sprintId: null,
  });

  const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY)!);

  expect(persisted.version).toBe(5);
});

it("migrates v4 records while preserving sprint data", async () => {
  const current = store.getState();

  const sprint = {
    id: "legacy-sprint",
    projectId: current.projects[0].id,
    name: "Existing Sprint",
    goal: "Preserve existing sprint",
    status: "planned" as const,
    startDate: "2026-12-07",
    endDate: "2026-12-18",
    createdAt: "2026-12-04T10:00:00.000Z",
    startedAt: null,
    completedAt: null,
  };

  const legacyState = {
    projects: current.projects,
    tasks: current.tasks,
    leads: current.leads,
    members: current.members,
    activities: current.activities,
    sprints: [sprint],
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      state: legacyState,
      version: 4,
    }),
  );

  await store.persist.rehydrate();

  expect(store.getState().sprints).toEqual([sprint]);
  expect(store.getState().projects).toEqual(legacyState.projects);

  expect(store.getState().tasks).toEqual(
    normalizeTasks(legacyState.tasks, legacyState.projects),
  );

  const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY)!);

  expect(persisted.version).toBe(5);
});

it("rejects invalid migration data", () => {
  expect(() => migrateWorkspace(null, 4)).toThrow();
  expect(() => migrateWorkspace({}, 4)).toThrow();
});

it("rejects unsupported storage versions", () => {
  expect(() => migrateWorkspace({}, 99)).toThrow();
});

it("preserves sprint assignments after rehydration", async () => {
  const project = store.getState().projects[0];

  const sprint = store.getState().createSprint({
    projectId: project.id,
    name: "Persisted Sprint",
    goal: "",
    startDate: "2026-12-07",
    endDate: "2026-12-18",
  });

  const task = store.getState().addTask({
    title: "Persisted Task",
    description: "Persistence test",
    project: project.name,
    projectId: project.id,
    assignee: "Demo User",
    priority: "Medium",
    status: "Todo",
    dueDate: "2026-12-15",
  });

  store.getState().assignTaskToSprint(task.id, sprint.id);

  const saved = localStorage.getItem(STORAGE_KEY)!;

  store.getState().resetDemoData();

  localStorage.setItem(STORAGE_KEY, saved);

  await store.persist.rehydrate();

  expect(store.getState().sprints).toContainEqual(sprint);

  expect(
    store.getState().tasks.find((item) => item.id === task.id)?.sprintId,
  ).toBe(sprint.id);
});
