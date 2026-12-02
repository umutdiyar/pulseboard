import { expect, it } from "vitest";
import { getDashboardCounts, getLeadStageMetrics } from "./dashboard-selectors";
import { useWorkspaceStore as store } from "@/store/workspace-store";

it("derives dashboard counts from current state and reflects transitions", () => {
  store.getState().resetDemoData();
  expect(getDashboardCounts(store.getState())).toEqual([2, 4, 2, 2]);
  store.getState().moveTask("t-1", "Done");
  store.getState().moveLead("l-1", "Won");
  store.getState().inviteMember({ email: "pending@example.com", role: "Member" });
  expect(getDashboardCounts(store.getState())).toEqual([2, 3, 1, 2]);
  expect(getLeadStageMetrics(store.getState().leads, "Won")).toEqual({ count: 2, value: 40 });
});

it("handles empty datasets without invalid percentages", () => {
  expect(getDashboardCounts({ projects: [], tasks: [], leads: [], members: [] })).toEqual([0, 0, 0, 0]);
  expect(getLeadStageMetrics([], "New")).toEqual({ count: 0, value: 0 });
});
