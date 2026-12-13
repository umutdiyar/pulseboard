import type { Activity, Task } from "@/types/workspace";

export function getRecentTasks(
  tasks: Task[],
  activities: Activity[],
  limit = 4,
): Task[] {
  if (limit <= 0) {
    return [];
  }

  const taskMap = new Map(tasks.map((task) => [task.id, task]));

  const seenTaskIds = new Set<string>();

  const recentTasks: Task[] = [];

  const taskActivities = activities
    .filter((activity) => activity.entityType === "task")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  for (const activity of taskActivities) {
    if (seenTaskIds.has(activity.entityId)) {
      continue;
    }

    const task = taskMap.get(activity.entityId);

    if (!task) {
      continue;
    }

    seenTaskIds.add(task.id);
    recentTasks.push(task);

    if (recentTasks.length >= limit) {
      break;
    }
  }

  return recentTasks;
}
