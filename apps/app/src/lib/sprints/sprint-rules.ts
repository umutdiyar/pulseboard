import type { Sprint, SprintStatus } from "@/types/sprint";

export function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function validateSprintDates(startDate: string, endDate: string): void {
  if (!isValidDateOnly(startDate) || !isValidDateOnly(endDate)) {
    throw new Error("Sprint tarihleri YYYY-MM-DD formatında olmalıdır.");
  }

  if (endDate < startDate) {
    throw new Error("Bitiş tarihi başlangıç tarihinden önce olamaz.");
  }
}

export function hasActiveSprint(sprints: Sprint[], projectId: string): boolean {
  return sprints.some(
    (sprint) => sprint.projectId === projectId && sprint.status === "active",
  );
}

export function canTransitionSprint(
  current: SprintStatus,
  next: SprintStatus,
): boolean {
  return (
    (current === "planned" && next === "active") ||
    (current === "active" && next === "completed")
  );
}

export function getProjectSprints(
  sprints: Sprint[],
  projectId: string,
): Sprint[] {
  return sprints.filter((sprint) => sprint.projectId === projectId);
}
