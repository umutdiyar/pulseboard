export type SprintStatus = "planned" | "active" | "completed";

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
};
