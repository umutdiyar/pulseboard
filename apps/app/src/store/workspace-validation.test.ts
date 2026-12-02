import { beforeEach, expect, it } from "vitest";
import { useWorkspaceStore as store } from "./workspace-store";
import { useAuthStore } from "./auth-store";
import type { Task, Lead } from "@/types/workspace";

beforeEach(() => {
  store.getState().resetDemoData();
  useAuthStore.getState().logout();
});

it("rejects duplicate invitations regardless of casing or whitespace without changing state", () => {
  const initial = store.getState();
  expect(() => initial.inviteMember({ email: ` ${initial.members[0].email.toUpperCase()} `, role: "Member" })).toThrow();
  expect(store.getState()).toBe(initial);
  initial.inviteMember({ email: "new@example.com", role: "Member" });
  const invited = store.getState();
  expect(() => invited.inviteMember({ email: "NEW@example.com", role: "Admin" })).toThrow();
  expect(store.getState()).toBe(invited);
});

it("rejects malformed invitations and invalid task/lead transitions", () => {
  const initial = store.getState();
  expect(() => initial.inviteMember({ email: "invalid", role: "Member" })).toThrow();
  initial.moveTask(initial.tasks[0].id, "Invalid" as Task["status"]);
  initial.moveLead(initial.leads[0].id, "Invalid" as Lead["stage"]);
  expect(store.getState()).toBe(initial);
});

it("uses the current demo user for new activities without rewriting history", () => {
  const initial = store.getState();
  initial.inviteMember({ email: "first@example.com", role: "Member" });
  const previous = store.getState().activities[0];
  useAuthStore.getState().loginAsDemo();
  initial.moveTask(initial.tasks[0].id, "Done");
  expect(store.getState().activities[0].actorName).toBe(useAuthStore.getState().user?.name);
  expect(store.getState().activities[1]).toEqual(previous);
});
