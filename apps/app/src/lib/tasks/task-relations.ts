import type { Project, Task } from "@/types/workspace";

export function resolveTaskProjectId(
  task: Pick<Task, "project" | "projectId">,
  projects: Project[],
): string | null {
  if (task.projectId !== undefined) {
    return projects.some((project) => project.id === task.projectId)
      ? task.projectId
      : null;
  }

  const matches = projects.filter((project) => project.name === task.project);

  return matches.length === 1 ? matches[0].id : null;
}

export function normalizeTaskRelations(task: Task, projects: Project[]): Task {
  return {
    ...task,
    projectId: resolveTaskProjectId(task, projects),
    sprintId: task.sprintId ?? null,
  };
}

export function normalizeTasks(tasks: Task[], projects: Project[]): Task[] {
  return tasks.map((task) => normalizeTaskRelations(task, projects));
}
