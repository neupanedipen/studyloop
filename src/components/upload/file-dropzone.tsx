"use client";

import { ArrowUpTrayIcon, DocumentArrowDownIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/quiz/helpers";

type FileDropzoneProps = {
  onFileSelect: (file: File) => void;
  onUseSample: () => void;
  isBusy: boolean;
};

export function FileDropzone({ onFileSelect, onUseSample, isBusy }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-white/8 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.38)] backdrop-blur-xl sm:p-8">
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent" />
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200/80">Upload a quiz</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Bring your JSON file and start a focused study session
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Drag a local JSON quiz file here or pick one manually. StudyLoop validates the structure, restores your
            progress after refresh, and lets you review mistakes afterwards.
          </p>
        </div>
        <div className="hidden rounded-2xl border border-white/10 bg-white/8 p-3 text-cyan-100/90 lg:block">
          <SparklesIcon className="h-8 w-8" />
        </div>
      </div>

      <div
        className={cn(
          "group rounded-[1.75rem] border border-dashed px-6 py-10 text-center transition duration-300",
          isDragging
            ? "border-cyan-300 bg-cyan-300/10 shadow-[0_0_0_8px_rgba(103,232,249,0.08)]"
            : "border-white/15 bg-slate-950/35 hover:border-cyan-200/50 hover:bg-slate-950/45",
        )}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);

          const file = event.dataTransfer.files[0];
          if (file) {
            onFileSelect(file);
          }
        }}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/10 text-cyan-200 shadow-[0_18px_30px_rgba(8,145,178,0.15)] transition group-hover:-translate-y-0.5">
          <ArrowUpTrayIcon className="h-8 w-8" />
        </div>
        <h3 className="mt-5 text-xl font-semibold text-white">Drop your quiz here</h3>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-300">
          Supports the exact schema you specified, including single-answer and multi-answer questions inferred from the
          answers array.
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button onClick={() => inputRef.current?.click()} disabled={isBusy} className="gap-2">
            <ArrowUpTrayIcon className="h-5 w-5" />
            Choose JSON file
          </Button>
          <Button variant="secondary" onClick={onUseSample} disabled={isBusy} className="gap-2">
            <DocumentArrowDownIcon className="h-5 w-5" />
            Load sample quiz
          </Button>
        </div>

        <p className="mt-5 text-xs uppercase tracking-[0.22em] text-slate-500">JSON only • validated in browser • no upload to server</p>

        <input
          ref={inputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onFileSelect(file);
            }

            event.currentTarget.value = "";
          }}
        />
      </div>
    </section>
  );
}
