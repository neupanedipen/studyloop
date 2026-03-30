import { ArrowPathIcon, BookmarkSquareIcon, CheckBadgeIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { QuizDocument, QuizSettings } from "@/types/quiz";

type QuizPreviewProps = {
  quiz: QuizDocument;
  fileName: string | null;
  settings: QuizSettings;
  onSettingsChange: (settings: QuizSettings) => void;
  onStart: () => void;
  onReset: () => void;
  hasResumeData: boolean;
  onResume: () => void;
};

export function QuizPreview({
  quiz,
  fileName,
  settings,
  onSettingsChange,
  onStart,
  onReset,
  hasResumeData,
  onResume,
}: QuizPreviewProps) {
  const singleAnswerCount = quiz.questions.filter((question) => question.kind === "single").length;
  const multipleAnswerCount = quiz.questions.length - singleAnswerCount;

  return (
    <section className="rounded-[2rem] border border-white/12 bg-white/8 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.38)] backdrop-blur-xl sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-emerald-200/75">Import preview</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {quiz.title ?? "Untitled quiz"}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            The quiz is valid and ready to study. You can start immediately or lightly customize the session below.
          </p>
          {fileName ? <p className="mt-3 text-sm text-slate-400">Source file: {fileName}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{quiz.questions.length} questions</Badge>
          <Badge>{singleAnswerCount} single-answer</Badge>
          <Badge>{multipleAnswerCount} multi-answer</Badge>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/55 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <DocumentTextIcon className="h-6 w-6 text-cyan-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{quiz.questions.length}</p>
              <p className="mt-1 text-sm text-slate-400">Total prompts</p>
            </article>
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <CheckBadgeIcon className="h-6 w-6 text-emerald-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{singleAnswerCount}</p>
              <p className="mt-1 text-sm text-slate-400">Single-answer questions</p>
            </article>
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <BookmarkSquareIcon className="h-6 w-6 text-amber-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{multipleAnswerCount}</p>
              <p className="mt-1 text-sm text-slate-400">Multiple-answer questions</p>
            </article>
          </div>

          <div className="mt-5 rounded-[1.4rem] border border-white/10 bg-white/5 p-4">
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">Question preview</h3>
            <ul className="mt-4 space-y-3">
              {quiz.questions.slice(0, 3).map((question, index) => (
                <li key={question.id} className="rounded-2xl border border-white/8 bg-slate-950/50 px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-white">
                      {index + 1}. {question.question}
                    </p>
                    <Badge className="shrink-0">{question.kind === "single" ? "Single" : "Multiple"}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="rounded-[1.6rem] border border-white/10 bg-slate-950/55 p-5">
          <h3 className="text-lg font-semibold text-white">Session options</h3>
          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <input
                type="checkbox"
                checked={settings.shuffleQuestions}
                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    shuffleQuestions: event.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent text-cyan-300 focus:ring-cyan-300"
              />
              <span>
                <span className="block text-sm font-semibold text-white">Shuffle questions</span>
                <span className="mt-1 block text-sm text-slate-400">Great for repeat practice and spaced recall.</span>
              </span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
              <input
                type="checkbox"
                checked={settings.shuffleOptions}
                onChange={(event) =>
                  onSettingsChange({
                    ...settings,
                    shuffleOptions: event.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 rounded border-white/20 bg-transparent text-cyan-300 focus:ring-cyan-300"
              />
              <span>
                <span className="block text-sm font-semibold text-white">Shuffle options</span>
                <span className="mt-1 block text-sm text-slate-400">Keeps repeated attempts from feeling memorized.</span>
              </span>
            </label>
          </div>

          <div className="mt-6 space-y-3">
            <Button fullWidth onClick={onStart}>
              Start studying
            </Button>
            {hasResumeData ? (
              <Button fullWidth variant="secondary" className="gap-2" onClick={onResume}>
                <ArrowPathIcon className="h-5 w-5" />
                Resume current session
              </Button>
            ) : null}
            <Button fullWidth variant="ghost" onClick={onReset}>
              Clear import
            </Button>
          </div>
        </aside>
      </div>
    </section>
  );
}
