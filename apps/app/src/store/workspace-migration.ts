import type {
  Activity,
  Lead,
  Project,
  Task,
  TeamMember,
} from "@/types/workspace";
import type { Sprint } from "@/types/sprint";
import { normalizeTasks } from "@/lib/tasks/task-relations";

export const WORKSPACE_STORAGE_VERSION = 5;

export type PersistedWorkspaceData = {
  projects: Project[];
  tasks: Task[];
  leads: Lead[];
  members: TeamMember[];
  activities: Activity[];
  sprints: Sprint[];
};

export function migrateWorkspace(
  persistedState: unknown,
  version: number,
): PersistedWorkspaceData {
  if (
    typeof persistedState !== "object" ||
    persistedState === null ||
    Array.isArray(persistedState)
  ) {
    throw new Error("Geçersiz workspace kaydı.");
  }

  if (version !== 3 && version !== 4) {
    throw new Error(`Desteklenmeyen workspace sürümü: ${version}`);
  }

  const previous = persistedState as Record<string, unknown>;

  const requiredCollections = [
    "projects",
    "tasks",
    "leads",
    "members",
    "activities",
  ] as const;

  for (const collection of requiredCollections) {
    if (!Array.isArray(previous[collection])) {
      throw new Error(`Geçersiz workspace koleksiyonu: ${collection}`);
    }
  }

  if (version === 4 && !Array.isArray(previous.sprints)) {
    throw new Error("Geçersiz sprint koleksiyonu.");
  }

  const projects = previous.projects as Project[];
  const tasks = previous.tasks as Task[];

  return {
    projects,
    tasks: normalizeTasks(tasks, projects),
    leads: previous.leads as Lead[],
    members: previous.members as TeamMember[],
    activities: previous.activities as Activity[],
    sprints: version === 4 ? (previous.sprints as Sprint[]) : [],
  };
}
