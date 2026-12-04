import { z } from "zod";

import { isValidDateOnly } from "@/lib/sprints/sprint-rules";

export const sprintSchema = z
  .object({
    projectId: z.string().min(1, "Proje seçmelisiniz."),

    name: z
      .string()
      .trim()
      .min(1, "Sprint adı zorunludur.")
      .max(100, "Sprint adı en fazla 100 karakter olabilir."),

    goal: z
      .string()
      .trim()
      .max(500, "Sprint hedefi en fazla 500 karakter olabilir."),

    startDate: z.string().refine(isValidDateOnly, {
      message: "Geçerli bir başlangıç tarihi seçmelisiniz.",
    }),

    endDate: z.string().refine(isValidDateOnly, {
      message: "Geçerli bir bitiş tarihi seçmelisiniz.",
    }),
  })
  .superRefine((values, context) => {
    if (
      isValidDateOnly(values.startDate) &&
      isValidDateOnly(values.endDate) &&
      values.endDate < values.startDate
    ) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Bitiş tarihi başlangıç tarihinden önce olamaz.",
      });
    }
  });

export type SprintFormValues = z.infer<typeof sprintSchema>;
