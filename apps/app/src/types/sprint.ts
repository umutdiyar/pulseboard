export type SprintStatus = "planned" | "active" | "completed";

export type SprintCompletionSnapshot = {
  totalTasks: number;
  completedTasks: number;
  returnedTasks: number;
  progress: number;
};

export type Sprint = {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  completionSnapshot?: SprintCompletionSnapshot | null;
};
