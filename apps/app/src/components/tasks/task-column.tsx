"use client";

import type { TaskColumn as TaskColumnType } from "@/data/tasks-data";
import { TaskCard } from "@/components/tasks/task-card";
import { DraggableTask } from "@/components/tasks/draggable-task";
import { TaskDropZone } from "@/components/tasks/task-drop-zone";

type TaskColumnProps = {
  column: TaskColumnType;
  lockedTaskIds?: ReadonlySet<string>;
  readOnly?: boolean;
};

export function TaskColumn({
  column,
  lockedTaskIds,
  readOnly = false,
}: TaskColumnProps) {
  const Icon = column.icon;

  return (
    <section className="min-w-0 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm ring-1 ring-slate-200">
            <Icon size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-950">
              {column.title}
            </h2>

            <p className="text-xs text-slate-500">{column.description}</p>
          </div>
        </div>

        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
          {column.tasks.length}
        </span>
      </div>

      <TaskDropZone status={column.title}>
        <div className="min-h-32 space-y-3">
          {column.tasks.length > 0 ? (
            column.tasks.map((task, index) => {
              const locked = readOnly || lockedTaskIds?.has(task.id);

              return (
                <div key={task.id}>
                  <DraggableTask task={task} disabled={locked}>
                    <TaskCard task={task} index={index} />
                  </DraggableTask>

                  {locked && (
                    <p className="mt-1 px-2 text-xs text-slate-400">
                      Salt okunur görev
                    </p>
                  )}
                </div>
              );
            })
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-6 text-center">
              <p className="text-sm font-medium text-slate-700">Boş kolon</p>

              <p className="mt-1 text-xs text-slate-400">
                {readOnly
                  ? "Bu kolonda görev bulunmuyor."
                  : "Buraya görev sürüklenebilir."}
              </p>
            </div>
          )}
        </div>
      </TaskDropZone>
    </section>
  );
}
