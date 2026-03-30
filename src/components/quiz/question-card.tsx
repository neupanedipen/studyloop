import {
  BookmarkIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  NumberedListIcon,
} from "@heroicons/react/24/outline";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/quiz/helpers";
import type { QuizQuestion, UserQuestionState } from "@/types/quiz";

type QuestionCardProps = {
  question: QuizQuestion;
  response: UserQuestionState;
  questionNumber: number;
  totalQuestions: number;
  displayOptions: string[];
  canGoPrevious: boolean;
  canGoNext: boolean;
  remainingUnanswered: number;
  onToggleOption: (option: string) => void;
  onSubmit: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  onToggleBookmark: () => void;
};

export function QuestionCard({
  question,
  response,
  questionNumber,
  totalQuestions,
  displayOptions,
  canGoPrevious,
  canGoNext,
  remainingUnanswered,
  onToggleOption,
  onSubmit,
  onPrevious,
  onNext,
  onFinish,
  onToggleBookmark,
}: QuestionCardProps) {
  const isSingle = question.kind === "single";
  const isLast = questionNumber === totalQuestions;
  const canFinish = remainingUnanswered === 0;

  return (
    <section className="relative overflow-hidden rounded-[2.1rem] border border-white/12 bg-white/8 p-5 shadow-[0_30px_90px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:p-7">
      <div className="absolute inset-x-20 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/70 to-transparent" />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>
              Question {questionNumber} of {totalQuestions}
            </Badge>
            <Badge>{isSingle ? "Single answer" : "Multiple answers"}</Badge>
          </div>
          <h2 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
            {question.question}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            {isSingle ? "Choose one answer and check it when ready." : "Choose all correct answers before checking."}
          </p>
        </div>

        <Button variant={response.bookmarked ? "success" : "secondary"} className="gap-2 self-start" onClick={onToggleBookmark}>
          <BookmarkIcon className="h-5 w-5" />
          {response.bookmarked ? "Bookmarked" : "Bookmark"}
        </Button>
      </div>

      <div className="mt-8 space-y-3">
        {displayOptions.map((option, index) => {
          const isSelected = response.selected.includes(option);
          const isCorrect = question.answers.includes(option);
          const isWrongSelection = response.submitted && isSelected && isCorrect === false;
          const showCorrect = response.submitted && isCorrect;

          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggleOption(option)}
              disabled={response.submitted}
              className={cn(
                "group flex w-full items-start gap-4 rounded-[1.4rem] border px-4 py-4 text-left transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-default",
                showCorrect
                  ? "border-emerald-300/60 bg-emerald-300/10 shadow-[0_0_0_1px_rgba(110,231,183,0.28)]"
                  : isWrongSelection
                    ? "border-rose-300/55 bg-rose-300/10 shadow-[0_0_0_1px_rgba(253,164,175,0.28)]"
                    : isSelected
                      ? "border-cyan-300/60 bg-cyan-300/10 shadow-[0_0_0_1px_rgba(103,232,249,0.22)]"
                      : "border-white/10 bg-slate-950/40 hover:border-white/18 hover:bg-white/8",
              )}
              aria-pressed={isSelected}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  showCorrect
                    ? "border-emerald-200 bg-emerald-200 text-slate-950"
                    : isWrongSelection
                      ? "border-rose-200 bg-rose-200 text-slate-950"
                      : isSelected
                        ? "border-cyan-200 bg-cyan-200 text-slate-950"
                        : "border-white/15 bg-white/5 text-slate-300",
                )}
              >
                {isSingle ? String.fromCharCode(65 + index) : index + 1}
              </div>
              <div className="flex-1">
                <p className="text-base leading-7 text-white">{option}</p>
                {response.submitted && showCorrect ? (
                  <p className="mt-2 flex items-center gap-2 text-sm text-emerald-200">
                    <CheckCircleIcon className="h-5 w-5" />
                    Correct answer
                  </p>
                ) : null}
                {response.submitted && isWrongSelection ? (
                  <p className="mt-2 flex items-center gap-2 text-sm text-rose-200">
                    <ExclamationTriangleIcon className="h-5 w-5" />
                    Your choice was not correct
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {response.submitted ? (
        <div
          className={cn(
            "mt-6 rounded-[1.5rem] border p-5",
            response.isCorrect ? "border-emerald-300/35 bg-emerald-300/10" : "border-amber-300/35 bg-amber-300/10",
          )}
        >
          <div className="flex items-start gap-3">
            {response.isCorrect ? (
              <CheckCircleIcon className="mt-0.5 h-6 w-6 text-emerald-200" />
            ) : (
              <InformationCircleIcon className="mt-0.5 h-6 w-6 text-amber-200" />
            )}
            <div>
              <h3 className="text-lg font-semibold text-white">{response.isCorrect ? "Nice work" : "Keep going"}</h3>
              <p className="mt-1 text-sm leading-6 text-slate-200">
                {response.isCorrect
                  ? "You matched the correct answer set for this question."
                  : "Correct answer" + (question.answers.length > 1 ? "s" : "") + ": " + question.answers.join(", ") + "."}
              </p>
              {question.explanation ? (
                <p className="mt-3 text-sm leading-6 text-slate-300">{question.explanation}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex items-center gap-2 text-sm text-slate-400">
          <NumberedListIcon className="h-5 w-5 text-cyan-200" />
          <span>Shortcut tips: press Enter to submit and B to bookmark this question.</span>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <Button variant="secondary" onClick={onPrevious} disabled={canGoPrevious === false} className="gap-2">
            <ChevronLeftIcon className="h-5 w-5" />
            Previous
          </Button>
          {response.submitted === false ? (
            <Button onClick={onSubmit} disabled={response.selected.length === 0}>
              Check answer
            </Button>
          ) : isLast ? (
            <Button variant={canFinish ? "success" : "secondary"} onClick={onFinish}>
              {canFinish ? "Finish quiz" : "Answer remaining " + remainingUnanswered}
            </Button>
          ) : (
            <Button onClick={onNext} disabled={canGoNext === false} className="gap-2">
              Next
              <ChevronRightIcon className="h-5 w-5" />
            </Button>
          )}
        </div>

        <p className="text-sm text-slate-400">
          {remainingUnanswered === 0
            ? "Everything has been checked. Finish when ready."
            : String(remainingUnanswered) + " question" + (remainingUnanswered === 1 ? "" : "s") + " still need to be submitted."}
        </p>
      </div>
    </section>
  );
}
