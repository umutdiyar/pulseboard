"use client";

import { Inbox, ListTodo, SearchX } from "lucide-react";

import type { Task } from "@/types/workspace";

import { BacklogTaskCard } from "./backlog-task-card";

type BacklogTaskListProps = {
  title: string;

  description: string;

  tasks: Task[];

  totalCount: number;

  mode: "backlog" | "sprint";

  emptyTitle: string;

  emptyDescription: string;

  disabled?: boolean;

  disabledReason?: string;

  onTaskAction: (taskId: string) => void;
};

export function BacklogTaskList({
  title,
  description,
  tasks,
  totalCount,
  mode,
  emptyTitle,
  emptyDescription,
  disabled = false,
  disabledReason,
  onTaskAction,
}: BacklogTaskListProps) {
  const isFilteredEmpty = tasks.length === 0 && totalCount > 0;

  const EmptyIcon = isFilteredEmpty ? SearchX : Inbox;

  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ListTodo size={18} className="shrink-0 text-slate-500" />

            <h2 className="break-words text-base font-semibold tracking-tight text-slate-950">
              {title}
            </h2>
          </div>

          <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
        </div>

        <span className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
          {tasks.length}/{totalCount}
        </span>
      </div>

      {tasks.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-8 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100">
            <EmptyIcon className="size-5 text-slate-400" />
          </div>

          <h3 className="mt-4 text-sm font-semibold text-slate-950">
            {isFilteredEmpty ? "Görev bulunamadı" : emptyTitle}
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-6 text-slate-500">
            {isFilteredEmpty
              ? "Arama ve filtre kriterlerini değiştirerek tekrar deneyin."
              : emptyDescription}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <BacklogTaskCard
              key={task.id}
              task={task}
              mode={mode}
              disabled={disabled}
              disabledReason={disabledReason}
              onAction={onTaskAction}
            />
          ))}
        </div>
      )}
    </section>
  );
}
