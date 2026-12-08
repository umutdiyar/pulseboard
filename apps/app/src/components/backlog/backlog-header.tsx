"use client";

import Link from "next/link";

import {
  CalendarRange,
  Layers,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";

type BacklogHeaderProps = {
  onCreateTask: () => void;
};

export function BacklogHeader({
  onCreateTask,
}: BacklogHeaderProps) {
  return (
    <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
      <div className="relative p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_circle_at_90%_10%,rgba(99,102,241,0.14),transparent_40%),radial-gradient(800px_circle_at_10%_100%,rgba(16,185,129,0.12),transparent_45%)]" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
              <Layers size={22} />
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Backlog
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Projelerine ait görevleri planla,
              sprint kapsamını oluştur ve
              çalışma dönemlerine dahil edilecek
              görevleri yönet.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              variant="outline"
              className="rounded-2xl bg-white"
            >
              <Link href="/sprints">
                <CalendarRange size={17} />
                Sprintler
              </Link>
            </Button>

            <Button
              className="rounded-2xl"
              onClick={onCreateTask}
            >
              <Plus size={18} />
              Yeni Görev
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}