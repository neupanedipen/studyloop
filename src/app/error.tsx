"use client";

import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/8 p-8 text-center shadow-[0_24px_80px_rgba(2,6,23,0.5)] backdrop-blur-xl">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-rose-200" />
        <h1 className="mt-5 text-2xl font-semibold">Something unexpected happened</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          {error.message || "An unknown error interrupted the experience."}
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
