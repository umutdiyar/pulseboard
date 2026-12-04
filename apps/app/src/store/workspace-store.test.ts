import { beforeEach, expect, it } from "vitest";
import { useWorkspaceStore as store } from "./workspace-store";
import { getActivityDescription } from "@/lib/activities/activity-utils";

beforeEach(() => store.getState().resetDemoData());

it("moves tasks through every status, preserving other tasks and recording transitions", () => {
  const task = store.getState().tasks[0];
  const others = store.getState().tasks.slice(1);
  for (const status of ["Todo", "In Progress", "Review", "Done"] as const) {
    const from = store.getState().tasks[0].status;
    store.getState().moveTask(task.id, status);
    expect(store.getState().tasks[0]).toEqual({ ...task, status });
    expect(store.getState().tasks.slice(1)).toEqual(others);
    if (from !== status)
      expect(store.getState().activities[0]).toMatchObject({
        entityId: task.id,
        metadata: { from, to: status },
      });
  }
});

it("moves leads through every stage and records transitions", () => {
  const lead = store.getState().leads[0];
  for (const stage of ["New", "Qualified", "Proposal", "Won"] as const) {
    const from = store.getState().leads[0].stage;
    store.getState().moveLead(lead.id, stage);
    expect(store.getState().leads[0]).toEqual({ ...lead, stage });
    if (from !== stage)
      expect(store.getState().activities[0]).toMatchObject({
        entityId: lead.id,
        metadata: { from, to: stage },
      });
  }
});

it("ignores unchanged and missing entities", () => {
  const initial = store.getState();
  initial.moveTask(initial.tasks[0].id, initial.tasks[0].status);
  initial.moveLead(initial.leads[0].id, initial.leads[0].stage);
  initial.moveTask("missing", "Done");
  initial.moveLead("missing", "Won");
  expect(store.getState()).toBe(initial);
});

it("creates entities, increments project task count and records newest activities first", () => {
  const initial = store.getState();
  const project = initial.addProject({
    ...initial.projects[0],
    name: "Regression project",
  });
  const task = initial.addTask({
    ...initial.tasks[0],
    project: project.name,
    projectId: project.id,
  });
  const lead = initial.addLead(initial.leads[0]);
  const member = initial.inviteMember({
    email: "new.member@example.com",
    role: "Member",
  });
  expect(store.getState().projects[0].tasks).toBe(1);
  expect(store.getState().tasks[0]).toEqual(task);
  expect(store.getState().leads[0]).toEqual(lead);
  expect(member).toMatchObject({ name: "New Member", status: "Pending" });
  expect(store.getState().activities.map((a) => a.entityId)).toEqual([
    member.id,
    lead.id,
    task.id,
    project.id,
  ]);
  expect(getActivityDescription(store.getState().activities[0])).toContain(
    "davet etti",
  );
  const persisted = JSON.parse(
    localStorage.getItem("pulseboard-workspace-data")!,
  );
  expect(persisted.version).toBe(5);
  expect(persisted.state.activities).toEqual(store.getState().activities);
});

it("caps activity history at 50 and resets demo data", () => {
  const original = store.getState();
  for (let i = 0; i < 55; i++)
    original.inviteMember({ email: `member${i}@example.com`, role: "Member" });
  expect(store.getState().activities).toHaveLength(50);
  expect(store.getState().activities[0].entityName).toBe("Member54");
  original.resetDemoData();
  expect(store.getState().members).toEqual(original.members);
  expect(store.getState().activities).toEqual([]);
});
