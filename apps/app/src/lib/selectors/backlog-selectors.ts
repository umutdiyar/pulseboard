import type { Sprint } from "@/types/sprint";
import type { Task } from "@/types/workspace";

import { getProjectBacklog, getSprintTasks } from "./sprint-selectors";

type BacklogFilters = {
  search: string;
  priority: string;
};

export function getBacklogSprints(
  sprints: Sprint[],
  projectId: string,
): Sprint[] {
  return sprints.filter((sprint) => sprint.projectId === projectId);
}

export function getSelectedBacklogSprint(
  sprints: Sprint[],
  projectId: string,
  sprintId: string,
): Sprint | undefined {
  return sprints.find(
    (sprint) => sprint.projectId === projectId && sprint.id === sprintId,
  );
}

export function getBacklogTaskGroups(
  tasks: Task[],
  projectId: string,
  sprint?: Sprint,
) {
  const backlogTasks = getProjectBacklog(tasks, projectId);

  const sprintTasks =
    sprint && sprint.projectId === projectId
      ? getSprintTasks(tasks, sprint.id).filter(
          (task) => task.projectId === projectId,
        )
      : [];

  return {
    backlogTasks,
    sprintTasks,
  };
}

export function filterBacklogTasks(
  tasks: Task[],
  filters: BacklogFilters,
): Task[] {
  const search = filters.search.trim().toLocaleLowerCase("tr-TR");

  return tasks.filter((task) => {
    const matchesSearch =
      !search ||
      [task.title, task.description, task.assignee].some((value) =>
        value.toLocaleLowerCase("tr-TR").includes(search),
      );

    const matchesPriority =
      !filters.priority ||
      filters.priority === "all" ||
      task.priority === filters.priority;

    return matchesSearch && matchesPriority;
  });
}

export function getBacklogStats(backlogTasks: Task[], sprintTasks: Task[]) {
  const completed = sprintTasks.filter((task) => task.status === "Done").length;

  return {
    backlog: backlogTasks.length,
    assigned: sprintTasks.length,
    completed,
    remaining: sprintTasks.length - completed,
  };
}
