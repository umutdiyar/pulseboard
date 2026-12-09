"use client";

import { AlertCircle, CheckCircle2, Circle, Clock3 } from "lucide-react";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import { toast } from "sonner";

import { TaskColumn } from "./task-column";

import { isTaskStatus } from "@/lib/workspace-dnd";
import { useWorkspaceStore } from "@/store/workspace-store";

import type { Task } from "@/types/workspace";

type TaskBoardProps = {
  tasks: Task[];
  sprintId?: string;
  readOnly?: boolean;
};

export function TaskBoard({
  tasks,
  sprintId,
  readOnly = false,
}: TaskBoardProps) {
  const sprints = useWorkspaceStore((state) => state.sprints);

  const completedSprintIds = new Set(
    sprints
      .filter((sprint) => sprint.status === "completed")
      .map((sprint) => sprint.id),
  );

  const lockedTaskIds = new Set(
    tasks
      .filter((task) => task.sprintId && completedSprintIds.has(task.sprintId))
      .map((task) => task.id),
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor),
  );

  const columns = [
    {
      title: "Todo" as const,
      description: "Planlanan işler",
      icon: Circle,
      tasks: tasks.filter((task) => task.status === "Todo"),
    },
    {
      title: "In Progress" as const,
      description: "Aktif geliştirme",
      icon: Clock3,
      tasks: tasks.filter((task) => task.status === "In Progress"),
    },
    {
      title: "Review" as const,
      description: "Kontrol bekleyenler",
      icon: AlertCircle,
      tasks: tasks.filter((task) => task.status === "Review"),
    },
    {
      title: "Done" as const,
      description: "Tamamlanan işler",
      icon: CheckCircle2,
      tasks: tasks.filter((task) => task.status === "Done"),
    },
  ];

  function handleDragEnd(event: DragEndEvent) {
    if (readOnly || !event.over) {
      return;
    }

    const taskId = String(event.active.id);
    const targetStatus = String(event.over.id);

    if (!isTaskStatus(targetStatus)) {
      return;
    }

    if (!tasks.some((task) => task.id === taskId)) {
      return;
    }

    const state = useWorkspaceStore.getState();

    const task = state.tasks.find((item) => item.id === taskId);

    if (!task || task.status === targetStatus) {
      return;
    }

    const assignedSprint = state.sprints.find(
      (sprint) => sprint.id === task.sprintId,
    );

    if (assignedSprint?.status === "completed") {
      toast.error("Tamamlanmış sprint geçmişi değiştirilemez.");

      return;
    }

    if (sprintId) {
      if (
        task.sprintId !== sprintId ||
        assignedSprint?.status !== "active" ||
        assignedSprint.projectId !== task.projectId
      ) {
        toast.error("Görev aktif sprint kapsamında bulunmuyor.");

        return;
      }
    }

    state.moveTask(taskId, targetStatus);

    const updatedTask = useWorkspaceStore
      .getState()
      .tasks.find((item) => item.id === taskId);

    if (updatedTask?.status !== targetStatus) {
      toast.error("Görev durumu güncellenemedi.");
      return;
    }

    toast.success("Görev durumu güncellendi", {
      description: `${task.title} yeni kolona taşındı.`,
    });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <section className="grid gap-5 xl:grid-cols-4">
        {columns.map((column) => (
          <TaskColumn
            key={column.title}
            column={column}
            lockedTaskIds={lockedTaskIds}
            readOnly={readOnly}
          />
        ))}
      </section>
    </DndContext>
  );
}
