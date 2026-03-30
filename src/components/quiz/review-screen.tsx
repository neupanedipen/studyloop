import { CheckCircleIcon, ExclamationTriangleIcon, SparklesIcon } from "@heroicons/react/24/outline";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/quiz/helpers";
import type { QuizDocument, ReviewFilter, UserQuestionState } from "@/types/quiz";

type ReviewScreenProps = {
  quiz: QuizDocument;
  responses: Record<string, UserQuestionState>;
  filter: ReviewFilter;
  onFilterChange: (filter: ReviewFilter) => void;
  onBackToResults: () => void;
};

const FILTERS: Array<{ value: ReviewFilter; label: string }> = [
  { value: "all", label: "All questions" },
  { value: "incorrect", label: "Incorrect only" },
  { value: "bookmarked", label: "Bookmarked" },
];

export function ReviewScreen({ quiz, responses, filter, onFilterChange, onBackToResults }: ReviewScreenProps) {
  const filteredQuestions = quiz.questions.filter((question) => {
    const response = responses[question.id];
    if (response === undefined) {
      return filter === "all";
    }

    if (filter === "incorrect") {
      return response.submitted && response.isCorrect === false;
    }

    if (filter === "bookmarked") {
      return response.bookmarked;
    }

    return true;
  });

  return (
    <section className="rounded-[2.1rem] border border-white/12 bg-white/8 p-6 shadow-[0_30px_90px_rgba(2,6,23,0.42)] backdrop-blur-xl sm:p-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200/75">Review mode</p>
          <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Inspect every answer, explanation, and gap</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Use filters to focus on weak spots or just revisit the whole quiz at your own pace.
          </p>
        </div>
        <Button variant="secondary" onClick={onBackToResults}>
          Back to results
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => onFilterChange(item.value)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300",
              filter === item.value ? "bg-cyan-300 text-slate-950" : "bg-white/8 text-slate-200 hover:bg-white/12",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-8 text-center">
            <SparklesIcon className="mx-auto h-9 w-9 text-cyan-200" />
            <h3 className="mt-4 text-lg font-semibold text-white">Nothing in this filter yet</h3>
            <p className="mt-2 text-sm text-slate-400">Try another filter or add bookmarks while studying.</p>
          </div>
        ) : null}

        {filteredQuestions.map((question, index) => {
          const response = responses[question.id];
          const selected = response?.selected ?? [];

          return (
            <article key={question.id} className="rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>Question {index + 1}</Badge>
                    <Badge>{question.kind === "single" ? "Single answer" : "Multiple answers"}</Badge>
                    {response?.bookmarked ? <Badge className="border-amber-300/20 bg-amber-300/12 text-amber-100">Bookmarked</Badge> : null}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white">{question.question}</h3>
                </div>

                {response?.submitted ? (
                  <div
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm",
                      response.isCorrect ? "bg-emerald-300/12 text-emerald-100" : "bg-rose-300/12 text-rose-100",
                    )}
                  >
                    {response.isCorrect ? <CheckCircleIcon className="h-5 w-5" /> : <ExclamationTriangleIcon className="h-5 w-5" />}
                    {response.isCorrect ? "Correct" : "Incorrect"}
                  </div>
                ) : (
                  <div className="rounded-full bg-white/8 px-3 py-1 text-sm text-slate-300">Not submitted</div>
                )}
              </div>

              <div className="mt-4 space-y-3">
                {question.options.map((option) => {
                  const isSelected = selected.includes(option);
                  const isCorrect = question.answers.includes(option);

                  return (
                    <div
                      key={option}
                      className={cn(
                        "rounded-2xl border px-4 py-3 text-sm",
                        isCorrect
                          ? "border-emerald-300/40 bg-emerald-300/10 text-white"
                          : isSelected
                            ? "border-rose-300/30 bg-rose-300/10 text-white"
                            : "border-white/8 bg-white/5 text-slate-300",
                      )}
                    >
                      <span>{option}</span>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs">
                        {isCorrect ? <span className="text-emerald-200">Correct answer</span> : null}
                        {isSelected ? <span className="text-cyan-100">Your selection</span> : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {question.explanation ? (
                <div className="mt-4 rounded-2xl border border-white/8 bg-white/5 p-4 text-sm leading-6 text-slate-300">
                  <span className="font-semibold text-white">Explanation:</span> {question.explanation}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
