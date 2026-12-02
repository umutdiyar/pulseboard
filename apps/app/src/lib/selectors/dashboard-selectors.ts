import type { Lead, Project, Task, TeamMember } from "@/types/workspace";

export function getDashboardCounts(state: {
  projects: Project[];
  tasks: Task[];
  leads: Lead[];
  members: TeamMember[];
}) {
  return [
    state.projects.filter((project) => project.status === "Active").length,
    state.tasks.filter((task) => task.status !== "Done").length,
    state.leads.filter((lead) => lead.stage === "New").length,
    state.members.filter((member) => member.status === "Active").length,
  ];
}

export function getLeadStageMetrics(leads: Lead[], stage: string) {
  const count = leads.filter((lead) => lead.stage === stage).length;
  return { count, value: leads.length ? Math.round(count / leads.length * 100) : 0 };
}
