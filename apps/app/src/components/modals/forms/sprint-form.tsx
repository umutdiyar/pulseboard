"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarRange, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { sprintSchema, type SprintFormValues } from "@/schemas/sprint-schema";

import { useModalStore } from "@/store/modal-store";
import { useWorkspaceStore } from "@/store/workspace-store";

import { FormFieldError } from "./form-field-error";

const fieldClassName =
  "h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 shadow-none transition-colors placeholder:text-slate-400 focus-visible:border-indigo-400 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-indigo-100";

const selectClassName =
  "h-12 w-full rounded-2xl border-slate-200 bg-slate-50 px-4 shadow-none focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100";

export function SprintForm() {
  const closeModal = useModalStore((state) => state.closeModal);

  const projects = useWorkspaceStore((state) => state.projects);

  const createSprint = useWorkspaceStore((state) => state.createSprint);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SprintFormValues>({
    resolver: zodResolver(sprintSchema),

    defaultValues: {
      projectId: "",
      name: "",
      goal: "",
      startDate: "",
      endDate: "",
    },
  });

  const projectId = useWatch({
    control,
    name: "projectId",
  });

  const startDate = useWatch({
    control,
    name: "startDate",
  });

  function onSubmit(values: SprintFormValues) {
    try {
      const sprint = createSprint(values);

      toast.success("Sprint oluşturuldu", {
        description: `${sprint.name} başarıyla planlandı.`,
      });

      reset();
      closeModal();
    } catch (error) {
      toast.error("Sprint oluşturulamadı", {
        description:
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu.",
      });
    }
  }

  return (
    <form
      id="create-sprint-form"
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <CalendarRange size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-indigo-950">
              Sprint planlama
            </p>

            <p className="mt-1 text-xs leading-5 text-indigo-700">
              Yeni sprint planlanan durumda oluşturulur. Backlog üzerinden
              sprint kapsamına görev ekleyebilir ve çalışma dönemini
              planlayabilirsiniz.{" "}
            </p>
          </div>
        </div>
      </div>

      {projects.length === 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Sprint oluşturabilmek için önce bir proje oluşturmalısınız.
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sprint-project">Proje</Label>

          <Select
            value={projectId}
            onValueChange={(value) =>
              setValue("projectId", value, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          >
            <SelectTrigger
              id="sprint-project"
              className={selectClassName}
              aria-invalid={!!errors.projectId}
            >
              <SelectValue placeholder="Proje seçin" />
            </SelectTrigger>

            <SelectContent position="popper" side="bottom" sideOffset={6}>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <FormFieldError message={errors.projectId?.message} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sprint-name">Sprint adı</Label>

          <Input
            id="sprint-name"
            placeholder="Örn. Sprint 01"
            className={fieldClassName}
            maxLength={100}
            aria-invalid={!!errors.name}
            {...register("name")}
          />

          <FormFieldError message={errors.name?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="sprint-goal">Sprint hedefi</Label>

        <Textarea
          id="sprint-goal"
          placeholder="Bu sprint sonunda neyi tamamlamayı hedefliyorsunuz?"
          maxLength={500}
          aria-invalid={!!errors.goal}
          className="min-h-32 resize-none rounded-2xl border-slate-200 bg-slate-50 px-4 py-3 shadow-none focus-visible:border-indigo-400 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-indigo-100"
          {...register("goal")}
        />

        <FormFieldError message={errors.goal?.message} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sprint-start-date">Başlangıç tarihi</Label>

          <Input
            id="sprint-start-date"
            type="date"
            className={fieldClassName}
            aria-invalid={!!errors.startDate}
            {...register("startDate")}
          />

          <FormFieldError message={errors.startDate?.message} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sprint-end-date">Bitiş tarihi</Label>

          <Input
            id="sprint-end-date"
            type="date"
            min={startDate || undefined}
            className={fieldClassName}
            aria-invalid={!!errors.endDate}
            {...register("endDate")}
          />

          <FormFieldError message={errors.endDate?.message} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={closeModal}
          className="h-11 rounded-xl"
        >
          İptal
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting || projects.length === 0}
          className="h-11 rounded-xl bg-slate-950 px-6 text-white hover:bg-slate-800"
        >
          {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          Sprint oluştur
        </Button>
      </div>
    </form>
  );
}
