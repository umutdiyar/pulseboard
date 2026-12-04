import { beforeEach, expect, it } from "vitest";
import { useWorkspaceStore } from "./workspace-store";

const STORAGE_KEY = "pulseboard-workspace-data";

beforeEach(() => {
  useWorkspaceStore.getState().resetDemoData();
});

it("migrates v3 data to v4 without losing workspace records", async () => {
  const current = useWorkspaceStore.getState();

  const legacyProject = {
    ...current.projects[0],
    id: "project-user-created",
    name: "Kullanıcının Projesi",
  };

  const legacyTask = {
    ...current.tasks[0],
    id: "task-user-created",
    project: legacyProject.name,
  };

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
    projects: [...current.projects, legacyProject],
    tasks: [...current.tasks, legacyTask],
    leads: current.leads,
    members: current.members,
    activities: [legacyActivity],
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ state: legacyState, version: 3 }),
  );

  await useWorkspaceStore.persist.rehydrate();

  const migrated = useWorkspaceStore.getState();

  expect(migrated.projects).toEqual(legacyState.projects);
  expect(migrated.tasks).toEqual(legacyState.tasks);
  expect(migrated.leads).toEqual(legacyState.leads);
  expect(migrated.members).toEqual(legacyState.members);
  expect(migrated.activities).toEqual(legacyState.activities);
  expect(migrated.sprints).toEqual([]);

  const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY)!);

  expect(persisted.version).toBe(4);
  expect(persisted.state.sprints).toEqual([]);
});
