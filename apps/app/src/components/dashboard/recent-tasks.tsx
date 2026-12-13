"use client";

import Link from "next/link";

import { motion } from "framer-motion";

import { ArrowRight, ListTodo } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";

import { useWorkspaceStore } from "@/store/workspace-store";

import { getRecentTasks } from "@/lib/selectors/recent-task-selectors";

import { getActivityValueLabel } from "@/lib/activities/activity-utils";

export function RecentTasks() {
  const tasks = useWorkspaceStore((state) => state.tasks);

  const activities = useWorkspaceStore((state) => state.activities);

  const projects = useWorkspaceStore((state) => state.projects);

  const recentTasks = getRecentTasks(tasks, activities);

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: 0.25,
      }}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Recent Tasks</h2>

          <p className="mt-1 text-sm text-slate-500">
            Son hareket gören görevler.
          </p>
        </div>

        <div className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <ListTodo size={18} />
        </div>
      </div>

      {recentTasks.length === 0 ? (
        <div className="mt-6 flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 px-4 text-center">
          <ListTodo size={22} className="text-slate-400" />

          <p className="mt-3 text-sm font-medium text-slate-700">
            Henüz görev aktivitesi yok
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Görev oluşturduğunda veya mevcut görevleri güncellediğinde burada
            görünecekler.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {recentTasks.map((task) => {
            const projectName =
              projects.find((project) => project.id === task.projectId)?.name ??
              task.project;

            return (
              <div
                key={task.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {task.title}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">{projectName}</p>

                  <p className="mt-1 text-xs text-slate-500">
                    {getActivityValueLabel(task.status)}
                  </p>
                </div>

                <Badge
                  variant="secondary"
                  className="shrink-0 rounded-full bg-white"
                >
                  {task.priority}
                </Badge>
              </div>
            );
          })}
        </div>
      )}

      <Button asChild variant="outline" className="mt-5 w-full rounded-xl">
        <Link href="/tasks">
          Tüm görevleri görüntüle
          <ArrowRight size={16} />
        </Link>
      </Button>
    </motion.section>
  );
}
