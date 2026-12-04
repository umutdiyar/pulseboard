import type { Sprint } from "@/types/sprint";
import type { Task } from "@/types/workspace";

export function getActiveSprint(
  sprints: Sprint[],
  projectId: string,
): Sprint | undefined {
  return sprints.find(
    (sprint) => sprint.projectId === projectId && sprint.status === "active",
  );
}

export function getSprintTasks(tasks: Task[], sprintId: string): Task[] {
  return tasks.filter((task) => task.sprintId === sprintId);
}

export function getProjectBacklog(tasks: Task[], projectId: string): Task[] {
  return tasks.filter(
    (task) =>
      task.projectId === projectId && !task.sprintId && task.status !== "Done",
  );
}

export function getSprintProgress(tasks: Task[], sprintId: string) {
  const sprintTasks = getSprintTasks(tasks, sprintId);

  const total = sprintTasks.length;

  const completed = sprintTasks.filter((task) => task.status === "Done").length;

  const remaining = total - completed;

  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    completed,
    remaining,
    progress,
  };
}
