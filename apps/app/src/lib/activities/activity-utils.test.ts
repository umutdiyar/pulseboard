import { afterEach, expect, it, vi } from "vitest";
import { formatRelativeTime, getActivityDescription, getActivityValueLabel } from "./activity-utils";
import type { Activity } from "@/types/workspace";

afterEach(() => vi.useRealTimers());
it("formats activity transitions and missing metadata", () => {
  const activity: Activity = { id: "1", actorName: "Demo", action: "status_changed", entityType: "task", entityId: "t", entityName: "Task", createdAt: "2026-01-01", metadata: { from: "Todo", to: "Done" } };
  expect(getActivityDescription(activity)).toBe('"Task" görevini "Yapılacak" durumundan "Tamamlandı" durumuna taşıdı.');
  expect(getActivityDescription({ ...activity, metadata: undefined })).toBe('"Task" durumunu güncelledi.');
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
