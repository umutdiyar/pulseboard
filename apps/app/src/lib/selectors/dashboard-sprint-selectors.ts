import type { Sprint } from "@/types/sprint";
import type { Task, TaskStatus } from "@/types/workspace";

import { getSprintTasks } from "./sprint-selectors";

export function getDashboardActiveSprints(sprints: Sprint[]): Sprint[] {
  return sprints
    .filter((sprint) => sprint.status === "active")
    .sort((a, b) => {
      const aDate = a.startedAt ?? a.createdAt;
      const bDate = b.startedAt ?? b.createdAt;

      return bDate.localeCompare(aDate) || a.id.localeCompare(b.id);
    });
}

export function getDashboardSelectedSprint(
  sprints: Sprint[],
  selectedSprintId: string,
): Sprint | undefined {
  const activeSprints = getDashboardActiveSprints(sprints);

  return (
    activeSprints.find((sprint) => sprint.id === selectedSprintId) ??
    activeSprints[0]
  );
}

export function getLatestCompletedSprint(
  sprints: Sprint[],
): Sprint | undefined {
  return sprints
    .filter((sprint) => sprint.status === "completed")
    .sort((a, b) => {
      const aDate = a.completedAt ?? "";
      const bDate = b.completedAt ?? "";

      return bDate.localeCompare(aDate) || a.id.localeCompare(b.id);
    })[0];
}

export function getSprintStatusDistribution(
  tasks: Task[],
  sprintId: string,
): Record<TaskStatus, number> {
  const distribution: Record<TaskStatus, number> = {
    Todo: 0,
    "In Progress": 0,
    Review: 0,
    Done: 0,
  };

  for (const task of getSprintTasks(tasks, sprintId)) {
    distribution[task.status] += 1;
  }

  return distribution;
}
