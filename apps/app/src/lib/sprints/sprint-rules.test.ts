import { describe, expect, it } from "vitest";

import type { Sprint } from "@/types/sprint";
import {
  canTransitionSprint,
  getProjectSprints,
  hasActiveSprint,
  isValidDateOnly,
  validateSprintDates,
} from "./sprint-rules";

const exampleSprint: Sprint = {
  id: "s-1",
  projectId: "p-1",
  name: "Sprint 1",
  goal: "İlk sürümü tamamlamak",
  status: "active",
  startDate: "2026-12-07",
  endDate: "2026-12-18",
  createdAt: "2026-12-03T12:00:00.000Z",
  startedAt: "2026-12-07T09:00:00.000Z",
  completedAt: null,
};

describe("Sprint domain rules", () => {
  it("accepts valid calendar dates", () => {
    expect(isValidDateOnly("2026-12-03")).toBe(true);
    expect(isValidDateOnly("2026-02-29")).toBe(false);
    expect(isValidDateOnly("2028-02-29")).toBe(true);
    expect(isValidDateOnly("03/12/2026")).toBe(false);
  });

  it("rejects invalid date ranges", () => {
    expect(() => validateSprintDates("2026-12-18", "2026-12-07")).toThrow();

    expect(() => validateSprintDates("2026-02-29", "2026-03-01")).toThrow();

    expect(() => validateSprintDates("2026-12-07", "2026-12-18")).not.toThrow();
  });

  it("allows only planned-active-completed transitions", () => {
    expect(canTransitionSprint("planned", "active")).toBe(true);
    expect(canTransitionSprint("active", "completed")).toBe(true);
    expect(canTransitionSprint("planned", "completed")).toBe(false);
    expect(canTransitionSprint("completed", "active")).toBe(false);
    expect(canTransitionSprint("active", "active")).toBe(false);
  });

  it("detects active sprint within the same project", () => {
    expect(hasActiveSprint([exampleSprint], "p-1")).toBe(true);
    expect(hasActiveSprint([exampleSprint], "p-2")).toBe(false);
  });

  it("filters sprints by project", () => {
    expect(getProjectSprints([exampleSprint], "p-1")).toEqual([exampleSprint]);
    expect(getProjectSprints([exampleSprint], "p-2")).toEqual([]);
  });
});
