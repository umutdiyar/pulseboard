import { describe, expect, it } from "vitest";

import { sprintSchema } from "./sprint-schema";

const validInput = {
  projectId: "p-1",
  name: "Sprint 01",
  goal: "Sprint hedefi",
  startDate: "2026-12-07",
  endDate: "2026-12-18",
};

describe("sprintSchema", () => {
  it("accepts valid sprint input", () => {
    expect(sprintSchema.safeParse(validInput).success).toBe(true);
  });

  it("trims sprint name and goal", () => {
    const result = sprintSchema.parse({
      ...validInput,
      name: "  Sprint 01  ",
      goal: "  Sprint hedefi  ",
    });

    expect(result.name).toBe("Sprint 01");
    expect(result.goal).toBe("Sprint hedefi");
  });

  it("rejects missing project", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        projectId: "",
      }).success,
    ).toBe(false);
  });

  it("rejects empty sprint name", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        name: "   ",
      }).success,
    ).toBe(false);
  });

  it("rejects sprint names over 100 characters", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        name: "a".repeat(101),
      }).success,
    ).toBe(false);
  });

  it("accepts an empty sprint goal", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        goal: "",
      }).success,
    ).toBe(true);
  });

  it("rejects goals over 500 characters", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        goal: "a".repeat(501),
      }).success,
    ).toBe(false);
  });

  it("rejects missing dates", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        startDate: "",
        endDate: "",
      }).success,
    ).toBe(false);
  });

  it("rejects invalid calendar dates", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        startDate: "2026-02-30",
      }).success,
    ).toBe(false);
  });

  it("rejects an end date before the start date", () => {
    const result = sprintSchema.safeParse({
      ...validInput,
      endDate: "2026-12-01",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.issues.some((issue) => issue.path[0] === "endDate"),
      ).toBe(true);
    }
  });

  it("accepts equal start and end dates", () => {
    expect(
      sprintSchema.safeParse({
        ...validInput,
        endDate: validInput.startDate,
      }).success,
    ).toBe(true);
  });
});
