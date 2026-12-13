"use client";
import Link from "next/link";
import { MetricCard } from "@/components/dashboard/metric-card";
import { SprintOverview } from "@/components/dashboard/sprint-overview";
import { LeadPipeline } from "@/components/dashboard/lead-pipeline";
import { RecentTasks } from "@/components/dashboard/recent-tasks";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { useWorkspaceStore } from "@/store/workspace-store";
import { getDashboardCounts } from "@/lib/selectors/dashboard-selectors";
import { metricCards } from "@/data/dashboard-data";
import { useRequireAuth } from "@/lib/auth/auth-guard";
import { useAuthStore } from "@/store/auth-store";
import { getDashboardActiveSprints } from "@/lib/selectors/dashboard-sprint-selectors";

export default function DashboardPage() {
  const { canRenderProtected } = useRequireAuth("/login");
  const projects = useWorkspaceStore((state) => state.projects);
  const tasks = useWorkspaceStore((state) => state.tasks);
  const leads = useWorkspaceStore((state) => state.leads);
  const members = useWorkspaceStore((state) => state.members);
  const counts = getDashboardCounts({ projects, tasks, leads, members });
  const totals = [projects.length, tasks.length, leads.length, members.length];
  const user = useAuthStore((state) => state.user);
  const workspace = useAuthStore((state) => state.workspace);
  const sprints = useWorkspaceStore((state) => state.sprints);

  const activeSprints = getDashboardActiveSprints(sprints);

  if (!canRenderProtected) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Dashboard yükleniyor...</p>
      </main>
    );
  }

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-[0.18em]">
              {workspace?.name ?? "PulseBoard Demo"}
            </p>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
              Hoş geldin, {user?.name ?? "Demo User"}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
              Bugünkü workspace durumun burada. Projeler, sprintler, görevler ve
              lead pipeline tek yerden takip ediliyor.
            </p>
          </div>

          <Link
            href="/sprints"
            className="rounded-2xl bg-slate-950 px-4 py-3 text-white transition hover:bg-slate-800"
          >
            <p className="text-xs text-white/50">Aktif Sprintler</p>

            <p className="mt-1 text-sm font-semibold">
              {activeSprints.length === 0
                ? "Aktif sprint yok"
                : `${activeSprints.length} aktif sprint`}
            </p>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((metric, index) => (
          <MetricCard
            key={metric.title}
            title={metric.title}
            value={String(counts[index])}
            change={`${totals[index] ? Math.round((counts[index] / totals[index]) * 100) : 0}%`}
            description="Mevcut toplam içindeki pay"
            icon={metric.icon}
            delay={index * 0.05}
          />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <SprintOverview />
        <LeadPipeline />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <RecentTasks />
        <ActivityFeed />
      </section>
    </div>
  );
}
