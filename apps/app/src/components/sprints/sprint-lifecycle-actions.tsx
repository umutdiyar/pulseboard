"use client";

import { useRef } from "react";

import { Flag, Play, X } from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { useWorkspaceStore } from "@/store/workspace-store";

import { getSprintProgress } from "@/lib/selectors/sprint-selectors";

type SprintLifecycleActionsProps = {
  sprintId: string;
};

export function SprintLifecycleActions({
  sprintId,
}: SprintLifecycleActionsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const sprint = useWorkspaceStore((state) =>
    state.sprints.find((item) => item.id === sprintId),
  );

  const sprints = useWorkspaceStore((state) => state.sprints);

  const tasks = useWorkspaceStore((state) => state.tasks);

  if (!sprint || sprint.status === "completed") {
    return null;
  }

  const isStarting = sprint.status === "planned";

  const hasOtherActiveSprint = sprints.some(
    (item) =>
      item.id !== sprint.id &&
      item.projectId === sprint.projectId &&
      item.status === "active",
  );

  const blocked = isStarting && hasOtherActiveSprint;

  const progress = getSprintProgress(tasks, sprint.id);

  const actionLabel = isStarting ? "Sprint'i başlat" : "Sprint'i tamamla";

  const ActionIcon = isStarting ? Play : Flag;

  function handleConfirm() {
    try {
      const state = useWorkspaceStore.getState();

      if (isStarting) {
        state.startSprint(sprintId);
      } else {
        state.completeSprint(sprintId);
      }

      dialogRef.current?.close();

      toast.success(isStarting ? "Sprint başlatıldı" : "Sprint tamamlandı");
    } catch (error) {
      toast.error("İşlem gerçekleştirilemedi", {
        description:
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu.",
      });
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        className="w-full rounded-xl"
        disabled={blocked}
        onClick={() => dialogRef.current?.showModal()}
      >
        <ActionIcon size={16} />
        {actionLabel}
      </Button>

      {blocked && (
        <p className="text-xs leading-5 text-amber-700">
          Bu projede başka bir aktif sprint bulunuyor.
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-label={actionLabel}
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl backdrop:bg-slate-950/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ActionIcon size={22} />
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Kapat"
            onClick={() => dialogRef.current?.close()}
          >
            <X size={18} />
          </Button>
        </div>

        <h2 className="mt-5 text-xl font-semibold text-slate-950">
          {actionLabel}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {isStarting
            ? `${sprint.name} aktif duruma geçirilecek.`
            : `${sprint.name} tamamlanacak ve sprint geçmişi salt okunur hale getirilecek.`}
        </p>

        <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Toplam görev</span>
            <strong>{progress.total}</strong>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-slate-500">Tamamlanan</span>
            <strong>{progress.completed}</strong>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-slate-500">
              {isStarting ? "Kalan görev" : "Backlog'a dönecek"}
            </span>
            <strong>{progress.remaining}</strong>
          </div>

          {!isStarting && (
            <div className="flex justify-between border-t border-slate-200 pt-3">
              <span>Sprint ilerlemesi</span>
              <strong>%{progress.progress}</strong>
            </div>
          )}
        </div>

        {!isStarting && (
          <p className="mt-4 text-xs leading-5 text-amber-700">
            Tamamlanmamış görevler backlog&apos;a döndürülecek. Tamamlanan
            görevler sprint geçmişinde kalacak.
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            İptal
          </Button>

          <Button type="button" disabled={blocked} onClick={handleConfirm}>
            {actionLabel}
          </Button>
        </div>
      </dialog>
    </div>
  );
}
