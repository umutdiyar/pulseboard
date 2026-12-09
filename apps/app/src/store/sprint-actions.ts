import type { Sprint } from "@/types/sprint";
import type { Activity, Project, Task } from "@/types/workspace";

import {
  canTransitionSprint,
  hasActiveSprint,
  validateSprintDates,
} from "@/lib/sprints/sprint-rules";
import { getSprintProgress } from "@/lib/selectors/sprint-selectors";

export type CreateSprintInput = Pick<
  Sprint,
  "projectId" | "name" | "goal" | "startDate" | "endDate"
>;

export type SprintActions = {
  createSprint: (input: CreateSprintInput) => Sprint;
  startSprint: (sprintId: string) => void;
  completeSprint: (sprintId: string) => void;
  assignTaskToSprint: (taskId: string, sprintId: string) => void;
  removeTaskFromSprint: (taskId: string) => void;
};

type SprintState = {
  projects: Project[];
  tasks: Task[];
  sprints: Sprint[];
  activities: Activity[];
};

type SprintActionDependencies = {
  get: () => SprintState;

  set: (updater: (state: SprintState) => Partial<SprintState>) => void;

  createId: (prefix: string) => string;

  createActivity: (input: Omit<Activity, "id" | "createdAt">) => Activity;

  getActorName: () => string;
  maxActivityCount: number;
};

export function createSprintActions({
  get,
  set,
  createId,
  createActivity,
  getActorName,
  maxActivityCount,
}: SprintActionDependencies): SprintActions {
  function requireSprint(sprintId: string): Sprint {
    const sprint = get().sprints.find((item) => item.id === sprintId);

    if (!sprint) {
      throw new Error("Sprint bulunamadı.");
    }

    return sprint;
  }

  function requireTask(taskId: string): Task {
    const task = get().tasks.find((item) => item.id === taskId);

    if (!task) {
      throw new Error("Görev bulunamadı.");
    }

    return task;
  }

  function appendActivity(
    activities: Activity[],
    activity: Activity,
  ): Activity[] {
    return [activity, ...activities].slice(0, maxActivityCount);
  }

  return {
    createSprint: (input) => {
      const name = input.name.trim();
      const goal = input.goal.trim();

      if (!name || name.length > 100) {
        throw new Error("Sprint adı 1-100 karakter arasında olmalıdır.");
      }

      if (goal.length > 500) {
        throw new Error("Sprint hedefi en fazla 500 karakter olabilir.");
      }

      const projectExists = get().projects.some(
        (project) => project.id === input.projectId,
      );

      if (!projectExists) {
        throw new Error("Proje bulunamadı.");
      }

      validateSprintDates(input.startDate, input.endDate);

      const sprint: Sprint = {
        id: createId("sprint"),
        projectId: input.projectId,
        name,
        goal,
        status: "planned",
        startDate: input.startDate,
        endDate: input.endDate,
        createdAt: new Date().toISOString(),
        startedAt: null,
        completedAt: null,
        completionSnapshot: null,
      };

      const activity = createActivity({
        actorName: getActorName(),
        action: "created",
        entityType: "sprint",
        entityId: sprint.id,
        entityName: sprint.name,
      });

      set((state) => ({
        sprints: [sprint, ...state.sprints],
        activities: appendActivity(state.activities, activity),
      }));

      return sprint;
    },

    startSprint: (sprintId) => {
      const sprint = requireSprint(sprintId);

      if (!canTransitionSprint(sprint.status, "active")) {
        throw new Error("Yalnızca planlanan sprint başlatılabilir.");
      }

      if (hasActiveSprint(get().sprints, sprint.projectId)) {
        throw new Error("Bu projede zaten aktif bir sprint bulunuyor.");
      }

      const activity = createActivity({
        actorName: getActorName(),
        action: "status_changed",
        entityType: "sprint",
        entityId: sprint.id,
        entityName: sprint.name,
        metadata: {
          from: "planned",
          to: "active",
        },
      });

      const startedAt = new Date().toISOString();

      set((state) => ({
        sprints: state.sprints.map((item) =>
          item.id === sprintId
            ? {
                ...item,
                status: "active",
                startedAt,
              }
            : item,
        ),

        activities: appendActivity(state.activities, activity),
      }));
    },

    completeSprint: (sprintId) => {
      const sprint = requireSprint(sprintId);

      if (!canTransitionSprint(sprint.status, "completed")) {
        throw new Error("Yalnızca aktif sprint tamamlanabilir.");
      }

      const progress = getSprintProgress(get().tasks, sprintId);

      const completionSnapshot = {
        totalTasks: progress.total,
        completedTasks: progress.completed,
        returnedTasks: progress.remaining,
        progress: progress.progress,
      };

      const activity = createActivity({
        actorName: getActorName(),
        action: "status_changed",
        entityType: "sprint",
        entityId: sprint.id,
        entityName: sprint.name,
        metadata: {
          from: "active",
          to: "completed",
        },
      });

      const completedAt = new Date().toISOString();

      set((state) => ({
        sprints: state.sprints.map((item) =>
          item.id === sprintId
            ? {
                ...item,
                status: "completed",
                completedAt,
                completionSnapshot,
              }
            : item,
        ),

        tasks: state.tasks.map((task) =>
          task.sprintId === sprintId && task.status !== "Done"
            ? {
                ...task,
                sprintId: null,
              }
            : task,
        ),

        activities: appendActivity(state.activities, activity),
      }));
    },

    assignTaskToSprint: (taskId, sprintId) => {
      const task = requireTask(taskId);
      const sprint = requireSprint(sprintId);

      if (sprint.status === "completed") {
        throw new Error("Tamamlanmış sprint'e görev atanamaz.");
      }

      if (task.projectId !== sprint.projectId) {
        throw new Error("Görev ve sprint aynı projeye ait olmalıdır.");
      }

      if (task.sprintId === sprintId) {
        return;
      }

      if (task.sprintId) {
        throw new Error("Görev zaten başka bir sprint'e atanmış.");
      }

      if (task.status === "Done") {
        throw new Error("Tamamlanmış görev sprint'e atanamaz.");
      }

      const activity = createActivity({
        actorName: getActorName(),
        action: "sprint_assigned",
        entityType: "task",
        entityId: task.id,
        entityName: task.title,
        metadata: {
          to: sprint.name,
        },
      });

      set((state) => ({
        tasks: state.tasks.map((item) =>
          item.id === taskId ? { ...item, sprintId } : item,
        ),

        activities: appendActivity(state.activities, activity),
      }));
    },

    removeTaskFromSprint: (taskId) => {
      const task = requireTask(taskId);

      if (!task.sprintId) {
        return;
      }

      const sprint = requireSprint(task.sprintId);

      if (sprint.status === "completed") {
        throw new Error("Tamamlanmış sprint geçmişi değiştirilemez.");
      }

      const activity = createActivity({
        actorName: getActorName(),
        action: "sprint_unassigned",
        entityType: "task",
        entityId: task.id,
        entityName: task.title,
        metadata: {
          from: sprint.name,
        },
      });

      set((state) => ({
        tasks: state.tasks.map((item) =>
          item.id === taskId ? { ...item, sprintId: null } : item,
        ),

        activities: appendActivity(state.activities, activity),
      }));
    },
  };
}
