import { afterEach, expect, it, vi } from "vitest";
import {
  formatRelativeTime,
  getActivityDescription,
  getActivityValueLabel,
} from "./activity-utils";
import type { Activity } from "@/types/workspace";

afterEach(() => vi.useRealTimers());
it("formats activity transitions and missing metadata", () => {
  const activity: Activity = {
    id: "1",
    actorName: "Demo",
    action: "status_changed",
    entityType: "task",
    entityId: "t",
    entityName: "Task",
    createdAt: "2026-01-01",
    metadata: { from: "Todo", to: "Done" },
  };
  expect(getActivityDescription(activity)).toBe(
    '"Task" görevini "Yapılacak" durumundan "Tamamlandı" durumuna taşıdı.',
  );
  expect(getActivityDescription({ ...activity, metadata: undefined })).toBe(
    '"Task" durumunu güncelledi.',
  );
  expect(getActivityValueLabel("future")).toBe("future");
});
it("formats relative time boundaries", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-02T12:00:00Z"));
  expect(formatRelativeTime("2026-01-02T11:59:59Z")).toBe("Az önce");
  expect(formatRelativeTime("2026-01-02T11:59:00Z")).toBe("1 dk önce");
  expect(formatRelativeTime("2026-01-02T11:00:00Z")).toBe("1 sa önce");
  expect(formatRelativeTime("2026-01-01T12:00:00Z")).toBe("1 gün önce");
});

const sprintActivity: Activity = {
  id: "sprint-activity",
  actorName: "Demo User",
  action: "status_changed",
  entityType: "sprint",
  entityId: "s-1",
  entityName: "Sprint 1",
  createdAt: "2026-12-08T10:00:00Z",
};

it("formats sprint start activities", () => {
  expect(
    getActivityDescription({
      ...sprintActivity,
      metadata: {
        from: "planned",
        to: "active",
      },
    }),
  ).toBe(`"Sprint 1" sprint'i "Planlandı" durumundan "Aktif" durumuna taşıdı.`);
});

it("formats sprint completion activities", () => {
  expect(
    getActivityDescription({
      ...sprintActivity,
      metadata: {
        from: "active",
        to: "completed",
      },
    }),
  ).toBe(
    `"Sprint 1" sprint'i "Aktif" durumundan "Tamamlandı" durumuna taşıdı.`,
  );
});

it("formats task assignment to a sprint", () => {
  expect(
    getActivityDescription({
      ...sprintActivity,
      entityType: "task",
      entityId: "t-1",
      entityName: "Test Task",
      action: "sprint_assigned",
      metadata: {
        to: "Sprint 1",
      },
    }),
  ).toBe(`"Test Task" görevini "Sprint 1" sprint'ine atadı.`);
});

it("formats task removal from a sprint", () => {
  expect(
    getActivityDescription({
      ...sprintActivity,
      entityType: "task",
      entityId: "t-1",
      entityName: "Test Task",
      action: "sprint_unassigned",
      metadata: {
        from: "Sprint 1",
      },
    }),
  ).toBe(`"Test Task" görevini "Sprint 1" sprint'inden çıkardı.`);
});
