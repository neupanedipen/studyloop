import {
  ArrowPathIcon,
  BookmarkSquareIcon,
  ChartBarSquareIcon,
  EyeIcon,
  FireIcon,
} from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { ConfettiCanvas } from "@/components/ui/confetti-canvas";
import { formatPercentage } from "@/lib/quiz/helpers";
import type { QuizDocument, SessionStats } from "@/types/quiz";

type ResultsScreenProps = {
  quiz: QuizDocument;
  stats: SessionStats;
  onReview: () => void;
  onRestart: () => void;
  onRetryWrong: () => void;
  onStudyBookmarked: () => void;
  hasWrongAnswers: boolean;
  hasBookmarked: boolean;
};

export function ResultsScreen({
  quiz,
  stats,
  onReview,
  onRestart,
  onRetryWrong,
  onStudyBookmarked,
  hasWrongAnswers,
  hasBookmarked,
}: ResultsScreenProps) {
  const message =
    stats.percentage === 100
      ? "Perfect sweep. That set is locked in."
      : stats.percentage >= 75
        ? "Strong result. A quick review should close the gaps."
        : "Good reps. Review the misses and run it back.";

  return (
    <section className="relative overflow-hidden rounded-[2.2rem] border border-white/12 bg-white/8 p-6 shadow-[0_30px_90px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:p-8">
      <ConfettiCanvas />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(250,204,21,0.14),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(103,232,249,0.12),transparent_32%)]" />

      <div className="relative z-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="rounded-[1.8rem] border border-white/10 bg-slate-950/55 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-300/20 text-amber-200">
              <FireIcon className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-200/75">Session complete</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">{quiz.title ?? "Quiz complete"}</h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-300">{message}</p>

          <div className="mt-6 flex justify-center">
            <ProgressRing value={stats.percentage} label="Score" size={140} />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <p className="text-sm text-slate-400">Correct</p>
              <p className="mt-2 text-3xl font-semibold text-white">{stats.correct}</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/6 p-4">
              <p className="text-sm text-slate-400">Incorrect</p>
              <p className="mt-2 text-3xl font-semibold text-white">{stats.incorrect}</p>
            </article>
          </div>
        </div>

        <div className="rounded-[1.8rem] border border-white/10 bg-slate-950/55 p-6">
          <h3 className="text-xl font-semibold text-white">Wrap-up</h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <ChartBarSquareIcon className="h-6 w-6 text-cyan-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{formatPercentage(stats.percentage)}</p>
              <p className="mt-1 text-sm text-slate-400">Accuracy</p>
            </article>
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <EyeIcon className="h-6 w-6 text-emerald-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{stats.answered}</p>
              <p className="mt-1 text-sm text-slate-400">Reviewed</p>
            </article>
            <article className="rounded-2xl border border-white/8 bg-white/6 p-4">
              <BookmarkSquareIcon className="h-6 w-6 text-amber-200" />
              <p className="mt-3 text-2xl font-semibold text-white">{stats.bookmarked}</p>
              <p className="mt-1 text-sm text-slate-400">Bookmarked</p>
            </article>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button onClick={onReview}>Review answers</Button>
            <Button variant="secondary" className="gap-2" onClick={onRestart}>
              <ArrowPathIcon className="h-5 w-5" />
              Restart full quiz
            </Button>
            <Button variant="ghost" onClick={onRetryWrong} disabled={hasWrongAnswers === false}>
              Retry wrong answers
            </Button>
            <Button variant="ghost" onClick={onStudyBookmarked} disabled={hasBookmarked === false}>
              Study bookmarked
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
